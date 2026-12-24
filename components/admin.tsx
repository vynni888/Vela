'use client'
import { FormEvent, useEffect, useState } from 'react'
import { db } from '@/lib/supabase'

async function upload(file: File) {
  const path = `${crypto.randomUUID()}.${file.name.split('.').pop()}`
  const { error } = await db.storage.from('vela').upload(path, file)
  if (error) throw error
  return db.storage.from('vela').getPublicUrl(path).data.publicUrl
}

export default function Admin({ works, reload }: { works: { id: string; ar: string; demo?: boolean }[]; reload: () => void }) {
  const [admin, setAdmin] = useState(false)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const check = async () => { const { data } = await db.rpc('is_admin'); setAdmin(!!data); return !!data }
  useEffect(() => { check() }, [])

  const run = (fn: (f: FormData) => Promise<void>) => async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    setBusy(true); setMsg('جاري الرفع…')
    try { await fn(new FormData(form)); form.reset(); setMsg('تم ✓'); reload() }
    catch (err) { setMsg('ما ضبط: ' + (err as Error).message) }
    setBusy(false)
  }
  const login = run(async f => {
    const { error } = await db.auth.signInWithPassword({ email: String(f.get('email')), password: String(f.get('password')) })
    if (error) throw error
    if (!(await check())) throw new Error('هذا الحساب مو أدمن')
  })
  const addWork = run(async f => {
    const cover_url = await upload(f.get('cover') as File)
    const { error } = await db.from('vela_works').insert({ title_ar: f.get('ar'), title_en: f.get('en'), genres: f.getAll('g'), cover_url })
    if (error) throw error
  })
  const addChapter = run(async f => {
    const files = (f.getAll('pages') as File[]).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
    const pages: string[] = []
    for (const file of files) pages.push(await upload(file))
    const { error } = await db.from('vela_chapters').insert({ work_id: f.get('work'), number: Number(f.get('number')), pages })
    if (error) throw error
  })

  if (!admin) return (
    <form className="card form" onSubmit={login}>
      <b>دخول الأدمن</b>
      <input className="search" name="email" type="email" placeholder="الإيميل" required />
      <input className="search" name="password" type="password" placeholder="كلمة السر" required />
      <button className="cta" disabled={busy}>دخول</button><small>{msg}</small>
    </form>
  )
  return (<>
    <form className="card form" onSubmit={addWork}>
      <b>إضافة عمل</b>
      <input className="search" name="ar" placeholder="الاسم بالعربي" required />
      <input className="search" name="en" placeholder="الاسم بالإنجليزي" />
      <div className="row">{[['romance', 'رومانسي'], ['fantasy', 'فانتازيا'], ['shoujo', 'شوجو'], ['action', 'أكشن'], ['drama', 'دراما']].map(([k, a]) => <label key={k} className="pill"><input type="checkbox" name="g" value={k} /> {a}</label>)}</div>
      <label>الغلاف <input name="cover" type="file" accept="image/png,image/jpeg,image/webp" required /></label>
      <button className="cta" disabled={busy}>إضافة</button>
    </form>
    <form className="card form" onSubmit={addChapter}>
      <b>نشر فصل جديد</b>
      <select className="search" name="work" required>{works.filter(w => !w.demo).map(w => <option key={w.id} value={w.id}>{w.ar}</option>)}</select>
      <input className="search" name="number" type="number" step="any" placeholder="رقم الفصل" required />
      <label>الصفحات <input name="pages" type="file" accept="image/*" multiple required /></label>
      <button className="cta" disabled={busy}>نشر</button>
    </form>
    <p>{msg}</p>
    <button className="pill" onClick={async () => { await db.auth.signOut(); setAdmin(false) }}>خروج</button>
  </>)
}

'use client'
import { useEffect, useState } from 'react'
import Admin from '@/components/admin'
import { db } from '@/lib/supabase'

const demo = [
  { id: 'lady-of-truth', ar: 'سيدة الحقيقة', en: 'Lady of Truth', g: ['romance', 'fantasy', 'drama'], r: 9.8, ch: 214 },
  { id: 'crimson-duchess', ar: 'الدوقة القرمزية', en: 'Crimson Duchess', g: ['shoujo', 'drama'], r: 9.67, ch: 51 },
  { id: 'lightning-hunter', ar: 'صياد البرق', en: 'Lightning Hunter', g: ['action', 'fantasy'], r: 9.67, ch: 307 },
  { id: 'shadow-monarch', ar: 'ملك الظلال', en: 'Shadow Monarch', g: ['action'], r: 9.6, ch: 180 },
  { id: 'office-contract', ar: 'عقد المكتب', en: 'Office Contract', g: ['romance', 'drama'], r: 9.4, ch: 88 },
  { id: 'silver-letters', ar: 'رسائل الفضة', en: 'Silver Letters', g: ['romance', 'shoujo'], r: 9.3, ch: 42 },
]
type Work = { id: string; ar: string; en: string; g: string[]; r: number; ch: number; cover?: string; demo?: boolean; chapters?: { number: number; pages: string[] }[] }
const samples: Work[] = demo.map(w => ({ ...w, demo: true }))
const genres = [['romance', '🌸', 'رومانسي', 'Romance'], ['fantasy', '✨', 'فانتازيا', 'Fantasy'], ['shoujo', '🎀', 'شوجو', 'Shoujo'], ['action', '🔥', 'أكشن', 'Action'], ['drama', '💫', 'دراما', 'Drama']]
const lists = [['fav', 'المفضلة', 'Favorites'], ['now', 'أقرأها الآن', 'Reading'], ['later', 'للقراءة لاحقاً', 'Read later'], ['done', 'المقروءة', 'Completed'], ['no', 'لا أرغب بقراءتها', 'Not interested']]
const tabs = [['home', '⌂', 'الرئيسية', 'Home'], ['lists', '🔖', 'قوائمي', 'My lists'], ['recs', '☆', 'التوصيات', 'For you'], ['me', '♙', 'الملف الشخصي', 'Profile']]

export default function Page() {
  const [ar, setAr] = useState(true)
  const [dark, setDark] = useState(false)
  const [tab, setTab] = useState('home')
  const [list, setList] = useState('fav')
  const [saved, setSaved] = useState<Record<string, string[]>>({})
  const [ready, setReady] = useState(false)
  const [q, setQ] = useState('')
  const [genre, setGenre] = useState('')
  const [menu, setMenu] = useState(false)
  const [open, setOpen] = useState<Work | null>(null)
  const [chapter, setChapter] = useState(0)
  const [works, setWorks] = useState<Work[]>(samples)
  const [isAdminPage, setAdminPage] = useState(false)

  const load = async () => {
    const { data } = await db.from('vela_works').select('*, vela_chapters(number, pages)').order('created_at', { ascending: false })
    if (!data?.length) return
    setWorks(data.map(w => {
      const chapters = [...w.vela_chapters].sort((a, b) => b.number - a.number)
      return { id: w.id, ar: w.title_ar, en: w.title_en || w.title_ar, g: w.genres || [], r: 0, ch: chapters[0]?.number || 0, cover: w.cover_url, chapters }
    }))
  }
  useEffect(() => { load(); setAdminPage(location.search.includes('admin')) }, [])

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem('vela') || '{}')
      setAr(s.ar ?? true); setDark(!!s.dark); setSaved(s.saved || {})
    } catch {}
    setReady(true)
  }, [])
  useEffect(() => {
    document.documentElement.dir = ar ? 'rtl' : 'ltr'
    document.documentElement.lang = ar ? 'ar' : 'en'
    if (ready) try { localStorage.setItem('vela', JSON.stringify({ ar, dark, saved })) } catch {}
  }, [ar, dark, saved, ready])

  const t = (a: string, e: string) => (ar ? a : e)
  const name = (w: Work) => (ar ? w.ar : w.en)
  const cover = (w: Work) => w.cover || `/covers/${w.id}.jpg`
  const numbers = (w: Work) => w.chapters ? w.chapters.map(c => c.number) : Array.from({ length: 10 }, (_, i) => w.ch - i)
  const has = (k: string, id: string) => !!saved[k]?.includes(id)
  const toggle = (k: string, id: string) => setSaved(s => ({ ...s, [k]: s[k]?.includes(id) ? s[k].filter(x => x !== id) : [...(s[k] || []), id] }))
  const read = (w: Work, n: number) => { setChapter(n); if (!has('now', w.id)) toggle('now', w.id) }
  const shown = works.filter(w => (!genre || w.g.includes(genre)) && (w.ar + w.en).toLowerCase().includes(q.trim().toLowerCase()))

  const grid = (items: Work[]) => (
    <div className="grid">
      {items.map(w => (
        <div key={w.id} className="card tile">
          <button onClick={() => setOpen(w)}><img src={cover(w)} alt={name(w)} /></button>
          <span className="new">NEW</span>
          {w.r > 0 && <span className="rate"><b>★</b> {w.r}</span>}
          <div><b>{t('الفصل', 'Ch.')} {w.ch}</b></div>
          <button aria-label={t('المفضلة', 'Favorite')} onClick={() => toggle('fav', w.id)}>{has('fav', w.id) ? '💗' : '♡'}</button>
        </div>
      ))}
    </div>
  )
  const go = (k: string) => { setTab(k); setOpen(null); setMenu(false) }
  const hero = works[0]

  return (
    <div className={`app ${dark ? 'dark' : ''}`}>
      <div className="wrap">
        <header className="card head">
          <button aria-label={t('القائمة', 'Menu')} onClick={() => setMenu(true)}>☰</button>
          <b>♡ {t('فيلا - VELA', 'VELA')} ♡</b>
          <div className="row">
            <button aria-label={t('الوضع الليلي', 'Dark mode')} onClick={() => setDark(!dark)}>{dark ? '☀️' : '🌙'}</button>
            <button className="pill" onClick={() => setAr(!ar)}>{t('ENG', 'عربي')}</button>
          </div>
        </header>

        {isAdminPage ? <Admin works={works} reload={load} /> : open ? (<>
          <button className="pill" onClick={() => setOpen(null)}>{t('رجوع', 'Back')}</button>
          <div className="card hero">
            <img src={cover(open)} alt="" />
            <div>
              <h2>{name(open)}</h2>
              {open.r > 0 && <span className="rate"><b>★</b> {open.r}</span>}
              <button className="cta" disabled={!numbers(open).length} onClick={() => read(open, Math.min(...numbers(open)))}>{t('اقرأ العمل', 'Read')}</button>
            </div>
          </div>
          <div className="row">{lists.map(([k, a, e]) => <button key={k} className={`pill ${has(k, open.id) ? 'on' : ''}`} onClick={() => toggle(k, open.id)}>{t(a, e)}</button>)}</div>
          {numbers(open).map(n => (
            <button key={n} className="card line" onClick={() => read(open, n)}>
              <img src={cover(open)} alt="" /><b>{t('الفصل', 'Chapter')} {n}</b>
            </button>
          ))}
        </>) : tab === 'home' ? (<>
          <div className="card hero">
            <img src={cover(hero)} alt="" />
            <div>
              <h2>{hero.ar}</h2><b>{hero.en}</b>
              <small>{t('اقرأ أحدث الفصول', 'Read the latest chapters')}</small>
              {hero.r > 0 && <span className="rate"><b>★</b> {hero.r}</span>}
              <button className="cta" onClick={() => setOpen(hero)}>{t('اقرأ الآن', 'Read now')}</button>
            </div>
          </div>
          <input className="search" value={q} onChange={e => setQ(e.target.value)} placeholder={t('ابحثي عن عمل…', 'Search titles…')} />
          <div className="row">{genres.map(([k, i, a, e]) => <button key={k} className={`pill ${genre === k ? 'on' : ''}`} onClick={() => setGenre(genre === k ? '' : k)}>{i} #{t(a, e)}</button>)}</div>
          <h3>{t('أحدث الأعمال والمانهوا', 'Latest releases')}</h3>
          {shown.length ? grid(shown) : <p className="card line">{t('ما فيه نتائج، جربي كلمة ثانية', 'No results, try another word')}</p>}
        </>) : tab === 'lists' ? (<>
          <div className="row">{lists.map(([k, a, e]) => <button key={k} className={`pill ${list === k ? 'on' : ''}`} onClick={() => setList(k)}>{t(a, e)}</button>)}</div>
          {saved[list]?.length ? grid(works.filter(w => has(list, w.id))) : <div className="card line">{t('القائمة فاضية', 'This list is empty')} <button className="cta" onClick={() => go('home')}>{t('تصفحي الأعمال', 'Browse')}</button></div>}
        </>) : tab === 'recs' ? (<>
          <h3>{t('قد يعجبك', 'You may like')}</h3>
          {grid(works.filter(w => !has('fav', w.id) && !has('no', w.id)))}
        </>) : (<>
          <img className="logo" src="/vela-logo.png" alt="VELA" />
          <div className="grid">{lists.slice(0, 3).map(([k, a, e]) => <button key={k} className="card tile" onClick={() => { setList(k); go('lists') }}><h2>{saved[k]?.length || 0}</h2>{t(a, e)}</button>)}</div>
        </>)}
      </div>

      <nav className="card nav">{tabs.map(([k, i, a, e]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => go(k)}>{i}<br />{t(a, e)}</button>)}</nav>

      {menu && (
        <div className="shade" onClick={() => setMenu(false)}>
          <aside className="card drawer" onClick={e => e.stopPropagation()}>
            <img className="logo" src="/vela-logo.png" alt="VELA" />
            {lists.map(([k, a, e]) => <button key={k} className="pill" onClick={() => { setList(k); go('lists') }}>{t(a, e)}</button>)}
          </aside>
        </div>
      )}

      {open && chapter > 0 && (
        <div className="reader">
          <div className="bar"><button onClick={() => setChapter(0)}>✕</button><b>{name(open)} {chapter}</b></div>
          {(open.chapters?.find(c => c.number === chapter)?.pages || [1, 2, 3].map(n => `/pages/p${n}.jpg`)).map(src => <img key={`${chapter}-${src}`} src={src} alt="" />)}
          <div className="bar end">
            <button disabled={!numbers(open).some(n => n < chapter)} onClick={() => setChapter(Math.max(...numbers(open).filter(n => n < chapter)))}>{t('السابق', 'Previous')}</button>
            <button disabled={!numbers(open).some(n => n > chapter)} onClick={() => setChapter(Math.min(...numbers(open).filter(n => n > chapter)))}>{t('الفصل التالي', 'Next chapter')}</button>
          </div>
        </div>
      )}
    </div>
  )
}

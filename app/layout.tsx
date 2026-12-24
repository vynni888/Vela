import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = { title: '♡ فيلا - VELA ♡', icons: { icon: '/vela-logo.png', apple: '/vela-logo.png' } }
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@500;800&family=Tajawal:wght@500;800&display=swap" /></head>
      <body>{children}</body>
    </html>
  )
}

import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'TBC X-Ray Detector',
  description: 'RT-DETR vs YOLOv8 — Thorax X-Ray Detection System',
  icons: {
    icon: '/favicon.ico',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        {children}
      </body>
    </html>
  )
}
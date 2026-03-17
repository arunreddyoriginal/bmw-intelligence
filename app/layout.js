import './globals.css'

export const metadata = {
  title: 'BMW Intelligence — Vehicle Analytics',
  description: 'Natural language BI dashboard for BMW vehicle inventory',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

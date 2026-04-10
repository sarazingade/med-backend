export const metadata = {
  title: 'AuraMed API',
  description: 'Backend API for AuraMed',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

import './globals.css'


export const metadata = {
  alternates: { canonical: 'https://portfolio.nathanzd.com/' },
  title: 'Nathan Ferreira (Nathanzd) | Dados, automação e software',
  description: 'Nathan Ferreira | BI, automação e desenvolvimento de software com Python, SQL e Power Platform em São Paulo.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body >{children}</body>
    </html>
  )
}

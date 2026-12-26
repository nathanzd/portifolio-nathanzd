import './globals.css'
import person from './person.json'
import config from './projects.json'

const url = 'https://portfolio.nathanzd.com/'
const title = 'Nathan Ferreira (nathanzd) | Dados, automação e software'
const description = person.description
const image = url + 'nathan-ferreira.png'
const author = { '@id': url + '#nathan' }

export const metadata = {
  verification: {
    google: 'Rbstl7TLlaNGebHZZJgu3KtDR4nHUAOGMjjv4_5u7fs',
    other: { 'msvalidate.01': 'F2C44B79F3C32320079B2FF9676991F0' }
  },
  alternates: { canonical: url },
  title, description,
  authors: [{ name: person.name, url: url + 'sobre/' }],
  openGraph: { type: 'website', siteName: 'Nathanzd', locale: 'pt_BR', url, title, description,
    images: [{ url: image, width: 800, height: 800, alt: person.name }] },
  twitter: { card: 'summary', title, description, images: [image] }
}

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    { ...person, ...author, url, image, mainEntityOfPage: url + 'sobre/' },
    { '@type': 'WebSite', '@id': url + '#website', name: 'Nathanzd', alternateName: person.name,
      url, inLanguage: 'pt-BR', publisher: author },
    { '@type': 'ProfilePage', '@id': url + '#profile', url, name: title, description,
      mainEntity: author, isPartOf: { '@id': url + '#website' },
      hasPart: [{ '@id': url + 'blog/' }] },
    { '@type': 'Blog', '@id': url + 'blog/', url: url + 'blog/', name: 'Blog de Nathan Ferreira', author },
    ...config.projects.filter(p => p.repository).map(p => ({
      '@type': 'SoftwareSourceCode', name: p.title, url: p.url, codeRepository: p.repository,
      description: p.description.pt, creator: author
    }))
  ]
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
        {children}
      </body>
    </html>
  )
}

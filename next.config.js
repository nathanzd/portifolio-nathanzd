const { PHASE_DEVELOPMENT_SERVER } = require('next/constants')

module.exports = phase => {
    if (phase !== PHASE_DEVELOPMENT_SERVER) {
        return {
            output: 'export',
            basePath: (process.env.PAGES_BASE_PATH || '').replace(/\/+$/, ''),
            images: { unoptimized: true },
        }
    }

    const flask = 'http://127.0.0.1:5000'
    return {
        trailingSlash: true,
        async rewrites() {
            return [
                { source: '/blog/', destination: flask + '/blog/' },
                { source: '/blog/:slug/', destination: flask + '/blog/:slug/' },
                { source: '/blog/:file', destination: flask + '/blog/:file' },
                { source: '/sitemap.xml', destination: flask + '/sitemap.xml' },
            ]
        },
    }
}

const { PHASE_DEVELOPMENT_SERVER } = require('next/constants')

module.exports = phase => {
    if (phase !== PHASE_DEVELOPMENT_SERVER) {
        return {
            output: 'export',
            images: { unoptimized: true },
        }
    }

    const flask = 'http://127.0.0.1:5000'
    return {
        trailingSlash: true,
        async rewrites() {
            return [
                ...['/sobre/', '/robots.txt', '/llms.txt', '/nathan-ferreira.png'].map(source => ({source, destination: flask + source})),
                { source: '/blog/images/:file', destination: flask + '/blog/images/:file' },
                { source: '/blog/thumbs/:file', destination: flask + '/blog/thumbs/:file' },
                { source: '/blog/', destination: flask + '/blog/' },
                { source: '/blog/:slug/', destination: flask + '/blog/:slug/' },
                { source: '/blog/:file', destination: flask + '/blog/:file' },
                { source: '/sitemap.xml', destination: flask + '/sitemap.xml' },
            ]
        },
    }
}

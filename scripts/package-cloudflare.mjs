import { cp, mkdir, rm, writeFile } from 'node:fs/promises'
import { isCloudflarePreview } from '../config.mjs'
import { publicPages, unlistedPages } from '../.ssr/entry-server.js'

const source = new URL('../.vercel/output/static/', import.meta.url)
const output = new URL('../dist/', import.meta.url)
await rm(output, { recursive: true, force: true })
await mkdir(output, { recursive: true })
await cp(source, output, { recursive: true })

// Cloudflare serves support/index.html at /support/ and redirects /support to it.
// The canonical tag, sitemap and internal links all use /support, so publish
// support.html instead: Cloudflare then serves /support and redirects both
// /support/ and /support.html to it.
for (const page of [...publicPages, ...unlistedPages]) {
  if (page.path === '/') continue
  const dir = new URL('.' + page.path + '/', output)
  await cp(new URL('index.html', dir), new URL('.' + page.path + '.html', output))
  await rm(dir, { recursive: true, force: true })
}

// 404.html at the root makes Cloudflare return it with a real 404 status for any
// missing URL, so no catch-all rule is needed (and none must be added: a
// `/* /index.html 200` rule would turn every missing URL into the homepage).
const redirects = ['/login', '/login/', '/signup', '/signup/'].map(path => `${path} /sign-in 302`)
await writeFile(new URL('_redirects', output), redirects.join('\n') + '\n')

const preview = isCloudflarePreview()
const headers = [
  '/assets/*\n  Cache-Control: public, max-age=31536000, immutable',
  ...unlistedPages.map(page => page.path + '\n  X-Robots-Tag: noindex'),
  '/404\n  X-Robots-Tag: noindex',
  '/404.html\n  X-Robots-Tag: noindex',
  ...(preview ? ['/*\n  X-Robots-Tag: noindex'] : []),
]
await writeFile(new URL('_headers', output), headers.join('\n\n') + '\n')
console.log('Cloudflare static deployment prepared in dist/.')

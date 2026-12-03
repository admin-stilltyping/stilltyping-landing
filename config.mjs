// The public domain is deliberately independent of Vercel preview URLs.
export const siteUrl = 'https://stilltyping.in'
export const redirectHosts = [
  'www.stilltyping.in',
  'stilltyping-landing.vercel.app',
]

// Cloudflare Pages sets CF_PAGES_BRANCH and Workers Builds sets WORKERS_CI_BRANCH.
// A build from any branch other than main is a preview and must stay noindex.
export function isCloudflarePreview() {
  const branch = process.env.WORKERS_CI_BRANCH || process.env.CF_PAGES_BRANCH
  return Boolean(branch) && branch !== 'main'
}

/**
 * Resolve the canonical site URL.
 *
 * Explicit configuration wins. Vercel exposes its deployment domains through
 * system environment variables, so builds work there without extra setup.
 *
 * @param {Record<string, string | undefined>} [env]
 * @returns {string}
 */
export function resolveSiteUrl(env = process.env) {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim()
  if (explicit) return stripTrailingSlash(explicit)

  const vercel =
    env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_BRANCH_URL || env.VERCEL_URL
  if (vercel) return `https://${stripTrailingSlash(vercel)}`

  return 'http://localhost:3000'
}

/** @param {string} value */
function stripTrailingSlash(value) {
  return value.replace(/\/+$/, '')
}

/**
 * Request-scoped session caching to avoid repeated DB lookups per API call.
 * In a single request lifecycle, the session is fetched once and cached.
 */
import { AsyncLocalStorage } from "async_hooks"

interface SessionCache {
  session: unknown | null
}

/**
 * Wrap an async handler to provide request-scoped session caching.
 * Use run(ctx, fn) to execute fn with caching available via ctx.getSession/setSession.
 */
export function withSessionCache<T>(
  fn: (getCachedSession: () => unknown, setCachedSession: (s: unknown) => void) => Promise<T>
): (request: Request) => Promise<T> {
  const storage = new AsyncLocalStorage<SessionCache>()

  return (request: Request) => {
    const ctx: SessionCache = { session: undefined }
    return storage.run(ctx, () => fn(
      () => ctx.session,
      (s: unknown) => { ctx.session = s }
    ))
  }
}

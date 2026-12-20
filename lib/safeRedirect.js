// Only follow redirects that stay on this site. NextAuth may hand us an
// absolute URL on our own origin; anything pointing elsewhere is ignored.
export function safeRedirect(target, fallback = '/catalogo') {
  if (typeof target !== 'string' || !target) return fallback;
  try {
    const url = new URL(target, window.location.origin);
    if (url.origin !== window.location.origin) return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}

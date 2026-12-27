export function safeRedirect(value, fallback = '/dashboard') {
    if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return fallback;
    try {
      const target = new URL(value, 'https://ictflow.com');
      if (target.pathname.startsWith('//') || /^\/auth(?:\/|$)/i.test(target.pathname) || target.origin !== 'https://ictflow.com') return fallback;
      return `${target.pathname}${target.search}${target.hash}`;
    } catch {
      return fallback;
    }
  }

export async function finishSession(auth, session, target, track, replace) {
  const { data, error } = await auth.getSession()
  if (error || !data?.session?.user?.id || data.session.user.id !== session.user.id) {
    throw new Error('session_storage')
  }
  try { track('email') } catch {}
  replace(target)
}

export async function openRecovery(href, clearLink, client) {
  const url = new URL(href)
  const code = url.searchParams.get('code')
  // Remove the single-use code before the browser client can consume it automatically.
  clearLink(url.pathname)
  if (!code || url.searchParams.has('error') || url.hash.includes('error=')) return null
  const { data, error } = await client().auth.exchangeCodeForSession(code)
  return error ? null : data?.session?.user?.id || null
}

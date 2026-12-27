import { safeRedirect } from '@/lib/auth-flow.mjs'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const requestedNext = searchParams.get('next') ?? '/dashboard'
  const safeNext = safeRedirect(requestedNext)

  if (code) {
    try {
      const response = NextResponse.redirect(origin + safeNext, { headers: { 'Cache-Control': 'private, no-store' } })
      const cookieStore = await cookies()
      const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        {
          cookies: {
            getAll() { return cookieStore.getAll() },
            setAll(cookiesToSet) {
              cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
            },
          },
        }
      )
      const { data, error } = await supabase.auth.exchangeCodeForSession(code)
      if (!error && data?.session) return response
    } catch {
      // A missing verifier or unavailable provider must return to the sign-in form.
    }
  }

  return NextResponse.redirect(`${origin}/auth?error=authentication_failed`, { headers: { 'Cache-Control': 'no-store' } })
}

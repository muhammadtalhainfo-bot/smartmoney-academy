import assert from 'node:assert/strict'
import { createServerClient } from '@supabase/ssr'
import { createClient } from '../lib/supabase.js'

const url = 'https://example.supabase.co'
process.env.NEXT_PUBLIC_SUPABASE_URL = url
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'example'
const server = createServerClient(url, 'example', { cookies: { getAll: () => [], setAll() {} } })
assert.equal(createClient().auth.storageKey, server.auth.storageKey)
console.log('Browser and server session keys match.')

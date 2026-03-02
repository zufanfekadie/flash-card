import { createBrowserClient } from '@supabase/ssr'
import { createMockClient } from './mock'

// Determine whether to use the mock in-memory client instead of talking
// to a real Supabase project. The mock kicks in if:
//   * NEXT_PUBLIC_USE_MOCK_DATA is set to "true", OR
//   * either of the public URL/key env vars are missing
// The latter makes local development easier when you haven't configured
// a Supabase project yet.
function shouldUseMock(): boolean {
  return (
    process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true' ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
}

export function createClient() {
  if (shouldUseMock()) {
    return createMockClient()
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

  return createBrowserClient(url, key)
}

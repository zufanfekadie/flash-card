// Simple in-memory mock implementation of a Supabase-like client.
// This allows the application to run without a real Supabase database.
// Set NEXT_PUBLIC_USE_MOCK_DATA=true (or omit the URL/KEY) to enable.

export function createMockClient(): any {
  console.warn('[supabase mock] using in-memory mock client')

  // a dummy user object returned on auth calls
  const user = { id: 'mock-user', email: 'mock@example.com' }

  const auth = {
    signUp: async ({ email, password, options }: any) => {
      console.log('[supabase mock] signUp', email)
      return { data: { user }, error: null }
    },
    signInWithPassword: async ({ email, password }: any) => {
      console.log('[supabase mock] signInWithPassword', email)
      return { data: { user }, error: null }
    },
    getUser: async () => {
      console.log('[supabase mock] getUser')
      return { data: { user }, error: null }
    },
  }

  const from = () => ({
    select: async () => ({ data: [], error: null }),
    insert: async () => ({ data: [], error: null }),
    update: async () => ({ data: [], error: null }),
    delete: async () => ({ data: [], error: null }),
  })

  return {
    auth,
    from,
    // any other methods your app might call can be stubbed here
  }
}

import { createBrowserClient } from "@supabase/ssr"

export function createSupabaseBrowserClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

export async function signUpClient(
  email: string,
  password: string,
  metadata: { name: string; businessId?: string }
) {
  const supabase = createSupabaseBrowserClient()
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: metadata },
  })
  return { data, error }
}

export async function signInClient(email: string, password: string) {
  const supabase = createSupabaseBrowserClient()
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })
  return { data, error }
}

export async function signOutClient() {
  const supabase = createSupabaseBrowserClient()
  const { error } = await supabase.auth.signOut()
  return { error }
}

export function getSessionClient() {
  const supabase = createSupabaseBrowserClient()
  return supabase.auth.getSession()
}

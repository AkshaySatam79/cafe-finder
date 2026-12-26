import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase.js'

const AuthContext = createContext(null)

function requireClient() {
  if (!supabase) throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your local .env file.')
  return supabase
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(supabase))

  useEffect(() => {
    if (!supabase) {
      return undefined
    }

    let active = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        setUser(session?.user ?? null)
        setLoading(false)
      }
    })

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error) console.error('Unable to restore the Supabase session:', error.message)
      setUser(data?.session?.user ?? null)
      setLoading(false)
    }).catch((error) => {
      if (!active) return
      console.error('Unable to restore the Supabase session:', error)
      setLoading(false)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    isConfigured: isSupabaseConfigured,
    login: async (email, password) => {
      const client = requireClient()
      const { data, error } = await client.auth.signInWithPassword({ email, password })
      if (error) throw error
      setUser(data.user)
      return data
    },
    register: async (fullName, email, password) => {
      const client = requireClient()
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: `${window.location.origin}/profile`,
        },
      })
      if (error) throw error
      if (data.session) setUser(data.user)
      return data
    },
    logout: async () => {
      const client = requireClient()
      const { error } = await client.auth.signOut()
      if (error) throw error
      setUser(null)
    },
    requestPasswordReset: async (email) => {
      const client = requireClient()
      const { error } = await client.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (error) throw error
    },
    updatePassword: async (password) => {
      const client = requireClient()
      const { data, error } = await client.auth.updateUser({ password })
      if (error) throw error
      setUser(data.user)
      return data
    },
    updateProfile: async (fullName) => {
      const client = requireClient()
      if (!user) throw new Error('Sign in to update your profile.')
      const { data, error } = await client
        .from('profiles')
        .update({ full_name: fullName.trim() })
        .eq('id', user.id)
        .select('id, full_name, email, avatar_url, created_at, updated_at')
        .single()
      if (error) throw error

      const { error: metadataError } = await client.auth.updateUser({ data: { full_name: fullName.trim() } })
      if (metadataError) throw metadataError
      return data
    },
  }), [user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}

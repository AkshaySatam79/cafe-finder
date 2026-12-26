import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { supabase } from '../lib/supabase.js'

function ProfilePage() {
  const { user, updateProfile } = useAuth()
  const [fullName, setFullName] = useState(user?.user_metadata?.full_name || '')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function loadProfile() {
      const { data, error: loadError } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single()
      if (!active) return
      if (loadError) setError('Your profile could not be loaded. Check that the profiles migration has been applied.')
      else setFullName(data.full_name || '')
      setLoading(false)
    }
    loadProfile().catch((loadError) => {
      if (!active) return
      setError(loadError.message || 'Your profile could not be loaded.')
      setLoading(false)
    })
    return () => { active = false }
  }, [user.id])

  async function saveProfile(event) {
    event.preventDefault()
    setSaving(true)
    setSaved(false)
    setError('')
    try {
      const formData = new FormData(event.currentTarget)
      const nextName = String(formData.get('fullName') || '').trim()
      if (nextName.length < 2) throw new Error('Enter at least 2 characters for your name.')
      await updateProfile(nextName)
      setFullName(nextName)
      setSaved(true)
    } catch (saveError) {
      setError(saveError.message || 'Your profile could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-[65vh] bg-stone-50 px-5 py-10 sm:px-6 sm:py-14">
      <section className="mx-auto max-w-2xl rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-800">Your CafeFinder</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-stone-900">Profile settings</h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">Update the name shown on your account. Your email is managed by Supabase Authentication.</p>
        {loading ? (
          <p className="mt-7 text-sm text-stone-600" role="status">Loading your profile…</p>
        ) : (
          <form onSubmit={saveProfile} className="mt-7 space-y-5">
            <label className="block text-sm font-medium text-stone-700">
              Full name
              <input name="fullName" value={fullName} onChange={(event) => setFullName(event.target.value)} minLength="2" maxLength="100" required disabled={saving} className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-3 font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:bg-stone-100" />
            </label>
            <label className="block text-sm font-medium text-stone-700">
              Email address
              <input type="email" value={user.email || ''} readOnly className="mt-2 w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-3 font-normal text-stone-600" />
            </label>
            {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
            {saved && <p role="status" className="text-sm text-emerald-800">Profile saved.</p>}
            <button type="submit" disabled={saving} className="rounded-full bg-emerald-800 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:cursor-wait disabled:bg-stone-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">{saving ? 'Saving…' : 'Save changes'}</button>
          </form>
        )}
      </section>
    </main>
  )
}

export default ProfilePage

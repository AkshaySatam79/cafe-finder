import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'

function AuthPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { isConfigured, login, register, requestPasswordReset, updatePassword } = useAuth()
  const mode = location.pathname === '/register'
    ? 'register'
    : location.pathname === '/forgot-password'
      ? 'forgot'
      : location.pathname === '/reset-password'
        ? 'reset'
        : 'login'
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [passwordValue, setPasswordValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') || '').trim().toLowerCase()
    const password = String(form.get('password') || '')

    try {
      if (mode === 'forgot') {
        await requestPasswordReset(email)
        setSuccess('If an account exists for that address, a password reset link will arrive shortly.')
        return
      }

      if (mode === 'reset') {
        const confirmation = String(form.get('confirmPassword') || '')
        if (!isStrongPassword(password)) throw new Error('Use at least 8 characters with uppercase, lowercase, and a number.')
        if (password !== confirmation) throw new Error('Your passwords do not match.')
        await updatePassword(password)
        navigate('/profile', { replace: true })
        return
      }

      if (mode === 'register') {
        const fullName = String(form.get('fullName') || '').trim()
        const confirmation = String(form.get('confirmPassword') || '')
        if (fullName.length < 2) throw new Error('Enter your full name.')
        if (!isStrongPassword(password)) throw new Error('Use at least 8 characters with uppercase, lowercase, and a number.')
        if (password !== confirmation) throw new Error('Your passwords do not match.')
        const result = await register(fullName, email, password)
        if (result.session) {
          navigate(location.state?.from || '/profile', { replace: true })
        } else {
          setSuccess('Check your email to verify your account, then sign in to continue.')
        }
        return
      }

      await login(email, password)
      navigate(location.state?.from || '/profile', { replace: true })
    } catch (submitError) {
      setError(submitError?.message || 'We could not complete that request. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function isStrongPassword(value) {
    return value.length >= 8 && /[A-Z]/.test(value) && /[a-z]/.test(value) && /\d/.test(value)
  }

  const passwordStrength = passwordValue.length === 0
    ? ''
    : !isStrongPassword(passwordValue)
      ? 'Weak'
      : passwordValue.length >= 12 && /[^A-Za-z0-9]/.test(passwordValue)
        ? 'Strong'
        : 'Good'

  const heading = {
    login: 'Welcome back',
    register: 'Create your account',
    forgot: 'Reset your password',
    reset: 'Choose a new password',
  }[mode]

  return (
    <main className="grid min-h-[70vh] place-items-center bg-stone-50 px-5 py-10 sm:py-14">
      <section className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-800">CafeFinder account</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-stone-900">{heading}</h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          {mode === 'register' && 'Save your favorite cafes and keep your account details in sync.'}
          {mode === 'login' && 'Sign in to continue to your saved cafes and profile.'}
          {mode === 'forgot' && 'Enter the email address associated with your account.'}
          {mode === 'reset' && 'Use at least 8 characters, including uppercase, lowercase, and a number.'}
        </p>

        {!isConfigured && (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950" role="status">
            Authentication needs Supabase project settings. Copy `.env.example` to `.env`, then add your project URL and publishable anon key. No demo or local-only login is enabled.
          </div>
        )}

        <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <label className="block text-sm font-medium text-stone-700">
              Full name
              <input name="fullName" autoComplete="name" minLength="2" maxLength="100" required disabled={!isConfigured || loading} className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-3 font-normal disabled:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800" />
            </label>
          )}

          {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
            <label className="block text-sm font-medium text-stone-700">
              Email address
              <input name="email" type="email" autoComplete="email" maxLength="254" required disabled={!isConfigured || loading} className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-3 font-normal disabled:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800" />
            </label>
          )}

          {(mode === 'login' || mode === 'register' || mode === 'reset') && (
            <label className="block text-sm font-medium text-stone-700">
              {mode === 'reset' ? 'New password' : 'Password'}
              <span className="mt-2 flex rounded-lg border border-stone-300 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-emerald-800">
                <input name="password" type={showPassword ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={mode === 'login' ? undefined : '8'} maxLength="128" required disabled={!isConfigured || loading} onChange={(event) => setPasswordValue(event.target.value)} className="min-w-0 flex-1 rounded-l-lg px-3 py-3 font-normal outline-none disabled:bg-stone-100" />
                <button type="button" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? 'Hide password' : 'Show password'} disabled={!isConfigured || loading} className="rounded-r-lg px-3 text-sm font-medium text-emerald-800 disabled:text-stone-400">{showPassword ? 'Hide' : 'Show'}</button>
              </span>
              {(mode === 'register' || mode === 'reset') && <span aria-live="polite" className={`mt-1 block text-xs font-normal ${passwordStrength === 'Weak' ? 'text-red-700' : passwordStrength === 'Strong' ? 'text-emerald-800' : 'text-stone-500'}`}>{passwordStrength ? `Password strength: ${passwordStrength}. ` : ''}Use 8+ characters with uppercase, lowercase, and a number.</span>}
            </label>
          )}

          {(mode === 'register' || mode === 'reset') && (
            <label className="block text-sm font-medium text-stone-700">
              Confirm password
              <span className="mt-2 flex rounded-lg border border-stone-300 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-emerald-800">
                <input name="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} autoComplete="new-password" minLength="8" maxLength="128" required disabled={!isConfigured || loading} className="min-w-0 flex-1 rounded-l-lg px-3 py-3 font-normal outline-none disabled:bg-stone-100" />
                <button type="button" onClick={() => setShowConfirmPassword((shown) => !shown)} aria-label={showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'} disabled={!isConfigured || loading} className="rounded-r-lg px-3 text-sm font-medium text-emerald-800 disabled:text-stone-400">{showConfirmPassword ? 'Hide' : 'Show'}</button>
              </span>
            </label>
          )}

          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
          {success && <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900">{success}</p>}

          <button type="submit" disabled={!isConfigured || loading} className="w-full rounded-full bg-emerald-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-stone-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">
            {loading ? 'Please wait…' : {
              login: 'Sign in',
              register: 'Create account',
              forgot: 'Send reset link',
              reset: 'Update password',
            }[mode]}
          </button>
        </form>

        <div className="mt-6 flex flex-wrap justify-center gap-x-2 gap-y-2 text-sm text-stone-600">
          {mode === 'login' && <><Link to="/forgot-password" className="font-semibold text-emerald-800 hover:text-emerald-950">Forgot password?</Link><span aria-hidden="true">·</span><Link to="/register" className="font-semibold text-emerald-800 hover:text-emerald-950">Create an account</Link></>}
          {mode === 'register' && <><span>Already registered?</span><Link to="/login" className="font-semibold text-emerald-800 hover:text-emerald-950">Sign in</Link></>}
          {(mode === 'forgot' || mode === 'reset') && <Link to="/login" className="font-semibold text-emerald-800 hover:text-emerald-950">Back to sign in</Link>}
        </div>
      </section>
    </main>
  )
}

export default AuthPage

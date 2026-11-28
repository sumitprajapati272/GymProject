import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { api, apiError } from '../lib/api.js'

function AuthShell({ eyebrow, title, copy, children }) {
  return <main className="page-width auth-page"><section className="auth-aside"><div className="section-kicker">{eyebrow}</div><h1>{title}</h1><p>{copy}</p><Link className="arrow-link" to="/about">Discover the FitZone approach <ArrowUpRight size={17} /></Link></section><section className="auth-panel">{children}</section></main>
}

export function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    if (isRegister && data.password !== data.confirmPassword) {
      setMessage('Your passwords do not match.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      if (isRegister) await register({ name: data.name, email: data.email, password: data.password, phone: data.phone })
      else await login({ email: data.email, password: data.password })
      navigate(location.state?.from || '/dashboard', { replace: true })
    } catch (error) { setMessage(apiError(error, isRegister ? 'Registration could not be completed.' : 'Sign in could not be completed.')) }
    finally { setBusy(false) }
  }

  return <AuthShell eyebrow={isRegister ? 'FITZONE / NEW MEMBER' : 'FITZONE / MEMBER ACCESS'} title={isRegister ? <>YOUR NEXT<br /><span>STARTS HERE.</span></> : <>GOOD TO<br /><span>HAVE YOU.</span></>} copy={isRegister ? 'Create your member account to explore plans and manage your membership.' : 'Sign in to see your membership, payments, and member pass.'}>
    <div className="section-kicker">{isRegister ? 'CREATE YOUR ACCOUNT' : 'WELCOME BACK'}</div>
    <h2>{isRegister ? 'Join FitZone' : 'Member sign in'}</h2>
    <form className="form-card auth-form" onSubmit={submit}>
      {isRegister && <label>Full name<input name="name" autoComplete="name" minLength="2" maxLength="80" required /></label>}
      <label>Email address<input type="email" name="email" autoComplete="email" maxLength="254" required /></label>
      {isRegister && <label>Phone <span className="quiet-note">(optional)</span><input type="tel" name="phone" autoComplete="tel" maxLength="24" /></label>}
      <div className="auth-password-field"><label htmlFor={isRegister ? 'register-password' : 'login-password'}>Password</label><div className="password-field"><input id={isRegister ? 'register-password' : 'login-password'} type={showPassword ? 'text' : 'password'} name="password" autoComplete={isRegister ? 'new-password' : 'current-password'} minLength={isRegister ? 10 : 1} maxLength="72" required /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>{isRegister && <span className="field-hint">Use at least 10 characters.</span>}</div>
      {isRegister && <label>Confirm password<input type={showPassword ? 'text' : 'password'} name="confirmPassword" autoComplete="new-password" minLength="10" maxLength="72" required /></label>}
      {!isRegister && <div className="auth-links"><Link to="/forgot-password">Forgot password?</Link></div>}
      <button type="submit" className="button button-orange button-large" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create member account' : 'Sign in'} <ArrowRight size={17} /></button>
      {message && <p role="alert" className="form-error">{message}</p>}
      <p className="auth-switch">{isRegister ? 'Already a member?' : 'New to FitZone?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p>
    </form>
  </AuthShell>
}

export function ForgotPasswordPage() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)
  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    setError(false)
    try {
      const response = await api.post('/auth/forgot-password', { email: new FormData(event.currentTarget).get('email') })
      setMessage(response.data.message)
    } catch (requestError) { setMessage(apiError(requestError)); setError(true) }
    finally { setBusy(false) }
  }
  return <AuthShell eyebrow="FITZONE / ACCOUNT RECOVERY" title={<>A FRESH<br /><span>START.</span></>} copy="Enter the email linked to your member account. If recovery email is configured, we’ll send a one-time reset link."><div className="section-kicker">PASSWORD RESET</div><h2>Recover your account</h2><form className="form-card auth-form" onSubmit={submit}><label>Email address<input type="email" name="email" autoComplete="email" maxLength="254" required /></label><button className="button button-orange button-large" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'} <ArrowRight size={17} /></button>{message && <p role={error ? 'alert' : 'status'} className={error ? 'form-error' : 'form-success'}>{message}</p>}<p className="auth-switch"><Link to="/login">Back to sign in</Link></p></form></AuthShell>
}

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)
  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    setError(false)
    const password = new FormData(event.currentTarget).get('password')
    try {
      const response = await api.post('/auth/reset-password', { token: params.get('token'), password })
      setMessage(response.data.message)
      window.setTimeout(() => navigate('/login', { replace: true }), 1200)
    } catch (requestError) { setMessage(apiError(requestError)); setError(true) }
    finally { setBusy(false) }
  }
  return <AuthShell eyebrow="FITZONE / NEW PASSWORD" title={<>BACK TO<br /><span>YOUR ROUTINE.</span></>} copy="Choose a new password for your FitZone member account."><div className="section-kicker">UPDATE PASSWORD</div><h2>Set a new password</h2><form className="form-card auth-form" onSubmit={submit}><label>New password<input type="password" name="password" autoComplete="new-password" minLength="10" maxLength="72" required /><span className="field-hint">Use at least 10 characters.</span></label><button className="button button-orange button-large" disabled={busy || !params.get('token')}>{busy ? 'Updating…' : 'Update password'} <ArrowRight size={17} /></button>{!params.get('token') && <p role="alert" className="form-error">This reset link is missing its token. Request a new link.</p>}{message && <p role={error ? 'alert' : 'status'} className={error ? 'form-error' : 'form-success'}>{message}</p>}</form></AuthShell>
}

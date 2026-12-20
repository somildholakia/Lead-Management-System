'use client'

import { useState } from 'react'
import { browser } from '../../lib/browser'

export default function Login() {
  const [register, setRegister] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    const form = new FormData(event.currentTarget)
    const credentials = { email: String(form.get('email')).trim(), password: String(form.get('password')) }
    try {
      const { auth } = browser()
      const { data, error } = register
        ? await auth.signUp({ ...credentials, options: { emailRedirectTo: location.origin + '/login' } })
        : await auth.signInWithPassword(credentials)
      if (error) setMessage(error.message)
      else if (data.session) location.replace('/')
      else {
        setRegister(false)
        setMessage('Check your email to confirm your account, then sign in.')
      }
    } catch { setMessage('Connection failed. Please try again.') }
    finally { setBusy(false) }
  }

  return <main className="grid min-h-dvh place-items-center p-5">
    <div className="w-full max-w-sm">
      <div className="brand mb-6 text-center">Lead book<span className="text-orange-700">.</span></div>
      <form onSubmit={submit} className="panel grid gap-5 border-t-4 border-t-orange-300 p-7">
        <h1 className="text-2xl font-semibold">{register ? 'Create an account' : 'Sign in'}</h1>
        <label>Email address<input type="email" name="email" autoComplete="email" required /></label>
        <label>Password<input type="password" name="password" minLength={register ? 8 : 1}
          placeholder={register ? 'At least 8 characters' : ''} autoComplete={register ? 'new-password' : 'current-password'} required /></label>
        {message && <p role="alert" className="text-orange-900">{message}</p>}
        <button className="primary" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
        <button type="button" disabled={busy} className="text-teal-800 hover:underline"
          onClick={() => { setRegister(!register); setMessage('') }}>
          {register ? 'Already registered? Sign in' : 'New here? Create an account'}
        </button>
      </form>
    </div>
  </main>
}

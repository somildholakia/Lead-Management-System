'use client'

import { Brand, Landscape } from '../Brand'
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

  return <main className="grid min-h-dvh place-items-center p-4 sm:p-8">
    <div className="grid w-full max-w-[940px] overflow-hidden rounded-3xl border border-[#eadfc9] bg-white shadow-[0_16px_55px_#69461512] md:grid-cols-2">
      <section className="relative flex flex-col justify-between overflow-hidden bg-[#ffe1ad] md:min-h-[550px]">
        <div className="relative z-10 p-6 md:p-10 md:pb-0">
          <Brand />
          <p className="mt-10 hidden font-serif text-[clamp(38px,4vw,52px)] leading-[1.04] tracking-tight text-teal-950 md:block">
            Every lead,<br/>in one place.
          </p>
        </div>
        <div className="absolute right-0 bottom-0 w-32 md:static md:w-full"><Landscape /></div>
      </section>
      <form onSubmit={submit} className="grid content-center gap-5 p-6 sm:p-10 lg:p-14">
        <div className="mb-2">
          <h1 className="text-3xl font-semibold tracking-tight text-teal-950">{register ? 'Create an account' : 'Welcome back'}</h1>
          <p className="mt-2 text-stone-600">{register ? 'Start keeping track of your leads.' : 'Sign in to manage your leads and follow-ups.'}</p>
        </div>
        <label>Email address<input placeholder="you@company.com" type="email" name="email" autoComplete="email" required /></label>
        <label>Password<input type="password" name="password" minLength={register ? 8 : 1}
          placeholder={register ? 'At least 8 characters' : 'Enter your password'} autoComplete={register ? 'new-password' : 'current-password'} required /></label>
        {message && <p role="alert" className="text-orange-900">{message}</p>}
        <button className="primary mt-1 min-h-12" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
        <button type="button" disabled={busy} className="text-teal-800 hover:underline"
          onClick={() => { setRegister(!register); setMessage('') }}>
          {register ? 'Already registered? Sign in' : 'New here? Create an account'}
        </button>
      </form>
    </div>
  </main>
}

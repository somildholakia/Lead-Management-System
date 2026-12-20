'use client'

import { useEffect, useRef, useState } from 'react'
import { Lead, statuses } from '../lib/leads'

type Props = { lead: Lead | null, close: () => void, saved: (deleted: boolean) => void }

export default function Editor({ lead, close, saved }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [status, setStatus] = useState(lead?.status || 'New')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => { dialog.current?.showModal() }, [])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const deleting = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('name') === 'delete'
    if (deleting && !confirm('Permanently delete ' + lead?.full_name + '?')) return
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/leads' + (lead ? '?id=' + lead.id : ''), {
        method: deleting ? 'DELETE' : lead ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)))
      })
      if (response.status === 401) return location.replace('/login')
      if (!response.ok) setError((await response.json()).error)
      else saved(deleting)
    } catch { setError('Unable to reach the server. Please try again.') }
    finally { setBusy(false) }
  }

  return <dialog ref={dialog} onCancel={event => { event.preventDefault(); if (!busy) close() }}
    aria-labelledby="title" className="panel m-auto w-[min(94%,36rem)] border-t-4 border-t-[#ef9c50] p-6 backdrop:bg-stone-900/35">
    <form onSubmit={submit}>
      <h2 id="title" className="mb-5 text-2xl font-semibold text-teal-950">{lead ? 'Edit lead' : 'Add lead'}</h2>
      <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
        <label>Full name<input name="full_name" required maxLength={120} defaultValue={lead?.full_name} /></label>
        <label>Company name<input name="company" required maxLength={120} defaultValue={lead?.company} /></label>
        <label>Email address<input type="email" name="email" required maxLength={254} defaultValue={lead?.email} /></label>
        <label>Contact number<input type="tel" name="phone" required maxLength={24} defaultValue={lead?.phone} /></label>
        <label>Lead source<input name="source" required maxLength={80} placeholder="e.g. Referral" defaultValue={lead?.source} /></label>
        <label>Status<select name="status" value={status} onChange={e => setStatus(e.target.value)}>
          {statuses.map(s => <option key={s}>{s}</option>)}
        </select></label>
        <label>Follow-up date<input type="date" name="follow_up" required={status === 'Follow-up'} defaultValue={lead?.follow_up || ''} /></label>
        {lead && <label>Created<input readOnly value={new Date(lead.created_at).toLocaleDateString('en-GB')} /></label>}
        <label className="sm:col-span-2">Remarks<textarea name="remarks" rows={3} maxLength={2000} defaultValue={lead?.remarks} /></label>
      </fieldset>
      {error && <p role="alert" className="mt-3 text-red-800">{error}</p>}
      <div className="mt-6 flex flex-wrap items-center justify-end gap-3">

        <button disabled={busy} type="button" onClick={close} className="secondary">Cancel</button>
        <button disabled={busy} className="primary">{busy ? 'Saving…' : lead ? 'Save changes' : 'Add lead'}</button>
        {lead && <button disabled={busy} name="delete" formNoValidate className="order-first mr-auto text-red-800">Delete</button>}
      </div>
    </form>
  </dialog>
}

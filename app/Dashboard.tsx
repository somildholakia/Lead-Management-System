'use client'

import { useEffect, useState } from 'react'
import { Lead, statuses, pageSize } from '../lib/leads'
import type { list } from '../lib/list'
import { browser } from '../lib/browser'
import { Brand, Landscape } from './Brand'
import Editor from './Editor'

const accents = ['#ffca5c', '#2478b4', '#7751bb', '#b26600', '#177454', '#be3f52']
const colors = ['bg-[#ceeaff] text-sky-900', 'bg-[#e8daff] text-violet-900',
  'bg-[#ffe397] text-amber-950', 'bg-[#bbedcf] text-emerald-900', 'bg-[#ffd4d2] text-rose-900']
const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })
type Results = Awaited<ReturnType<typeof list>>

export default function Dashboard({ initial, email }: { initial: Results, email?: string }) {
  const [data, setData] = useState(initial)
  const [editor, setEditor] = useState<Lead | null | undefined>(undefined)
  const [filters, setFilters] = useState({ q: '', status: '', sort: 'newest', page: 1 })
  const [revision, setRevision] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { leads, count, totals, page } = data
  const total = totals.reduce((sum, n) => sum + n, 0)
  const pages = Math.max(1, Math.ceil(count / pageSize))

  function change(values: Partial<typeof filters>) {
    setFilters(old => ({ ...old, page: 1, ...values }))
    setRevision(n => n + 1)
    setBusy(true)
  }

  useEffect(() => {
    if (!revision) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      const params = new URLSearchParams({ ...filters, page: String(filters.page) })
      try {
        const response = await fetch('/api/leads?' + params, { signal: controller.signal })
        if (response.status === 401) return location.replace('/login')
        if (!response.ok) throw new Error()
        const result: Results = await response.json()
        if (controller.signal.aborted) return
        setError('')
        if (result.page > 1 && !result.leads.length) change({ page: Math.max(1, Math.ceil(result.count / pageSize)) })
        else setData(result)
      } catch {
        if (!controller.signal.aborted) setError('Could not refresh your leads.')
      } finally {
        if (!controller.signal.aborted) setBusy(false)
      }
    }, 220)
    return () => { clearTimeout(timer); controller.abort() }
  }, [filters, revision])

  async function logout() {
    const { error } = await browser().auth.signOut({ scope: 'local' })
    if (error) setError('Sign out failed. Please try again.')
    else location.replace('/login')
  }

  return <>
    <header className="border-b border-[#eadfc9] bg-white">
      <div className="mx-auto flex max-w-6xl items-center gap-5 px-4 py-4">
        <div className="mr-auto"><Brand /></div>
        <span className="hidden truncate text-stone-600 sm:block">{email}</span>
        <button className="secondary" onClick={logout}>Sign out</button>
      </div>
    </header>
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-5 flex items-center justify-between">
        <h1 className="text-3xl font-semibold tracking-tight text-teal-950">Dashboard</h1>
        <button className="primary" onClick={() => setEditor(null)}>+ Add lead</button>
      </div>
      <section aria-label="Lead totals" className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {['Total leads', ...statuses].map((s, i) =>
          <button key={s} onClick={() => change({ status: i ? s : '' })} aria-pressed={filters.status === (i ? s : '')}
            className={'rounded-xl p-4 text-left aria-pressed:ring-2 aria-pressed:ring-teal-900 hover:brightness-95 aria-pressed:ring-offset-2 ' +
              (i ? colors[i - 1] : 'bg-teal-900 text-white')}>
            <span className="flex items-center justify-between">{s}<span className="size-2.5 rounded-full" style={{ background: accents[i] }} /></span>
            <span className="mt-2 block text-3xl font-semibold">{i ? totals[i - 1] : total}</span>
          </button>)}
      </section>
      <section className="panel overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 p-5">
          <h2 className="mr-auto w-full text-xl font-semibold text-teal-950 lg:w-auto">Leads ({count})</h2>
          <input className="sm:max-w-xs" type="search" aria-label="Search leads" maxLength={120}
            value={filters.q} placeholder="Search name, email or phone" onChange={e => change({ q: e.target.value })} />
          <select className="w-auto grow sm:grow-0" aria-label="Filter by status" value={filters.status} onChange={e => change({ status: e.target.value })}>
            <option value="">All statuses</option>{statuses.map(s => <option key={s}>{s}</option>)}
          </select>
          <select className="w-auto grow sm:grow-0" aria-label="Sort by date created" value={filters.sort} onChange={e => change({ sort: e.target.value })}>
            <option value="newest">Newest first</option><option value="oldest">Oldest first</option>
          </select>
        </div>
        {error && <p role="alert" className="px-5 pb-4 text-red-800">{error} <button onClick={() => change({ page })}>Retry</button></p>}
        <table aria-busy={busy} className="block w-full table-fixed aria-busy:opacity-50 md:table">
          <thead className="hidden md:table-header-group"><tr>
            <th className="w-[23%]">Name / Company</th><th className="w-[26%]">Contact</th><th>Status</th><th>Follow-up</th><th>Created</th>
          </tr></thead>
          <tbody className="block md:table-row-group">{leads.map(lead =>
            <tr key={lead.id} className="grid gap-2 border-t border-stone-100 p-4 hover:bg-amber-50/70 max-md:[&>td]:p-0 md:table-row">
              <td className="wrap-anywhere">
                <span aria-hidden="true" className={'float-left mr-3 grid size-10 place-items-center rounded-full font-semibold ' + colors[statuses.indexOf(lead.status)]}>
                  {lead.full_name.split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase()}
                </span>
                <button className="text-left font-semibold text-teal-800 hover:underline" onClick={() => setEditor(lead)}>{lead.full_name}</button>
                <div className="text-stone-500">{lead.company}</div></td>
              <td className="wrap-anywhere">{lead.email}<div className="text-stone-500">{lead.phone}</div></td>
              <td><span className={'inline-block rounded-full px-2 py-1 text-xs font-medium ' + colors[statuses.indexOf(lead.status)]}>{lead.status}</span></td>
              <td><span className="md:hidden">Follow-up · </span>{lead.follow_up ? date.format(new Date(lead.follow_up)) : '—'}</td>
              <td className="text-stone-600"><span className="md:hidden">Created · </span>{date.format(new Date(lead.created_at))}</td>
            </tr>)}</tbody>
        </table>
        {!leads.length && !busy && !error && <div className="grid justify-items-center gap-2 px-5 py-10 text-center">
          <div className="mb-2 w-36 overflow-hidden rounded-t-full rounded-b-xl bg-[#ffe1ad]"><Landscape /></div>
          <h3 className="text-lg font-semibold text-teal-950">{total ? 'No matching leads' : 'Add your first lead'}</h3>
          <p className="text-stone-600">{total ? 'Try a different name, email or phone number.' : 'Keep contact details, notes and follow-up dates together.'}</p>
          <button className="mt-2 px-4 py-2 font-semibold text-orange-800 hover:bg-orange-50" onClick={() => total ? change({ q: '', status: '' }) : setEditor(null)}>
            {total ? 'Clear filters' : '+ Add lead'}
          </button>
        </div>}
        <footer className="flex flex-wrap items-center gap-3 border-t border-stone-200 p-4">
          <span className="mr-auto text-stone-600" aria-live="polite">{busy ? 'Updating…' : 'Page ' + page + ' of ' + pages}</span>
          <button className="secondary" disabled={busy || page === 1} onClick={() => change({ page: page - 1 })}>Previous</button>
          <button className="secondary" disabled={busy || page >= pages} onClick={() => change({ page: page + 1 })}>Next</button>
        </footer>
      </section>
      {leads.length > 0 && <p className="mt-3 text-stone-600">Select a name to view, edit or delete a lead.</p>}
    </main>
    {editor !== undefined && <Editor lead={editor} close={() => setEditor(undefined)} saved={deleted => {
      setEditor(undefined)
      change(editor ? { page: deleted && leads.length === 1 ? Math.max(page - 1, 1) : page } : { q: '', status: '', sort: 'newest' })
    }} />}
  </>
}

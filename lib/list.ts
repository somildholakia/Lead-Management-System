import { database } from './server'
import { Lead, statuses, pageSize } from './leads'

export async function list(db: Awaited<ReturnType<typeof database>>, params = new URLSearchParams()) {
  const status = params.get('status') || ''
  const search = (params.get('q') || '').trim().slice(0, 120)
  const page = Math.max(1, Math.min(1000000, Number.parseInt(params.get('page') || '') || 1))
  const start = (page - 1) * pageSize
  const ascending = params.get('sort') === 'oldest'
  let query = db.from('leads').select('*', { count: 'exact' })
  if (statuses.includes(status)) query = query.eq('status', status)
  if (search) {
    // Quote PostgREST values and escape LIKE wildcards.
    const safe = search.replace(/[\\%_*]/g, '\\$&').replace(/["\\]/g, '\\$&')
    const digits = safe.replace(/[ ()+-]/g, '')
    const phone = /^\d+$/.test(digits) ? ',phone.like.%' + digits + '%' : ''
    query = query.or('full_name.ilike."%' + safe + '%",email.ilike."%' + safe + '%"' + phone)
  }
  const [rows, ...counts] = await Promise.all([
    query.order('created_at', { ascending }).order('id', { ascending }).range(start, start + pageSize - 1),
    ...statuses.map(s => db.from('leads').select('id', { count: 'exact', head: true }).eq('status', s))
  ])
  if (rows.error || counts.some(c => c.error)) throw new Error('Could not load leads')
  return { leads: rows.data as Lead[], count: rows.count ?? 0, totals: counts.map(c => c.count ?? 0), page }
}

import { database } from '../../../lib/server'
import { parseLead } from '../../../lib/leads'
import { list } from '../../../lib/list'

function error(message: string, status = 400) {
  return Response.json({ error: message }, { status })
}

async function handle(request: Request) {
  const db = await database()
  const { data: { user } } = await db.auth.getUser()
  if (!user) return error('Please sign in again.', 401)
  const params = new URL(request.url).searchParams
  const method = request.method
  if (method === 'GET') {
    try { return Response.json(await list(db, params)) }
    catch { return error('Could not load leads. Please retry.', 500) }
  }
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json')
    return error('Expected JSON.', 415)
  const id = params.get('id') || ''
  if (method !== 'POST' && !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id))
    return error('Invalid lead ID.')
  let action
  if (method === 'DELETE') {
    action = db.from('leads').delete().eq('id', id)
  } else {
    const body = await request.json().catch(() => null)
    if (!body || typeof body !== 'object') return error('Invalid lead.')
    const lead = parseLead(body)
    if (typeof lead === 'string') return error(lead)
    action = method === 'POST' ? db.from('leads').insert(lead) : db.from('leads').update(lead).eq('id', id)
  }
  const result = await action.select('id').maybeSingle()
  if (result.error) return error('Could not save changes. Please retry.', 500)
  if (!result.data) return error('Lead no longer available.', 404)
  return Response.json(result.data, { status: method === 'POST' ? 201 : 200 })
}

export { handle as GET, handle as POST, handle as PUT, handle as DELETE }

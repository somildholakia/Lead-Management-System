import { redirect } from 'next/navigation'
import { database } from '../lib/server'
import { list } from '../lib/list'
import Dashboard from './Dashboard'

export default async function Home() {
  const db = await database()
  const { data: { user } } = await db.auth.getUser()
  if (!user) redirect('/login')
  const initial = await list(db)
  return <Dashboard email={user.email} initial={initial} />
}

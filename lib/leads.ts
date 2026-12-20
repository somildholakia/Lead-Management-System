export const statuses = ['New', 'Contacted', 'Follow-up', 'Converted', 'Lost']
export const pageSize = 10
export type Lead = {
  id: string
  full_name: string
  email: string
  phone: string
  company: string
  source: string
  status: string
  follow_up: string | null
  remarks: string
  created_at: string
}

export function parseLead(input: Record<string, unknown>) {
  function field(key: string) {
    const value = input[key]
    return typeof value === 'string' ? value.trim() : ''
  }
  const full_name = field('full_name')
  const company = field('company')
  const email = field('email')
  const source = field('source')
  const status = field('status')
  const phone = field('phone').replace(/[ ()-]/g, '')
  const follow_up = field('follow_up') || null
  const remarks = field('remarks')
  if (!full_name || !company || !source || full_name.length > 120 ||
      company.length > 120 || source.length > 80 || remarks.length > 2000)
    return 'Check the name, company, source and remarks.'
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254)
    return 'Enter a valid email address.'
  if (!/^\+?\d{7,15}$/.test(phone)) return 'Enter a phone number with 7 to 15 digits.'
  if (!statuses.includes(status)) return 'Choose a valid status.'
  if (status === 'Follow-up' && !follow_up) return 'Choose a follow-up date.'
  if (follow_up && (!/^\d{4}-\d{2}-\d{2}$/.test(follow_up) ||
      !Number.isFinite(Date.parse(follow_up)) ||
      new Date(follow_up).toISOString().slice(0, 10) !== follow_up)) return 'Invalid date.'
  return { full_name, company, email, source, status, phone, follow_up, remarks }
}

// Backend API layer. Set VITE_API_URL at build time to the deployed Spring Boot API.
// When no API is configured/reachable, the app falls back to browser localStorage (demo mode).
const API = import.meta.env.VITE_API_URL || ''

export const apiEnabled = Boolean(API)

async function req(path, options = {}) {
  const res = await fetch(API + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) throw new Error('API ' + res.status)
  return res.json()
}

export async function fetchAll() {
  const [tenants, rooms, expenses, payments, settings] = await Promise.all([
    req('/api/tenants'),
    req('/api/rooms'),
    req('/api/expenses'),
    req('/api/payments'),
    req('/api/settings'),
  ])
  return { tenants, rooms, expenses, payments, settings }
}

export const syncTenants = (list) =>
  req('/api/tenants/bulk', { method: 'PUT', body: JSON.stringify(list) }).catch(() => {})
export const syncRooms = (list) =>
  req('/api/rooms/bulk', { method: 'PUT', body: JSON.stringify(list) }).catch(() => {})
export const syncExpenses = (list) =>
  req('/api/expenses/bulk', { method: 'PUT', body: JSON.stringify(list) }).catch(() => {})
export const syncPayments = (list) =>
  req('/api/payments/bulk', { method: 'PUT', body: JSON.stringify(list) }).catch(() => {})
export const syncSettings = (s) =>
  req('/api/settings', { method: 'PUT', body: JSON.stringify(s) }).catch(() => {})

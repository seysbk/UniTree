export const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')

export const adminTokenKey = 'unitree_admin_token'

export async function getJson(path) {
  const response = await fetch(`${apiBaseUrl}${path}`)
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.detail || 'Unable to load academic data.')
  return data
}

export async function adminRequest(path, token, options = {}) {
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    Authorization: `Token ${token}`,
  }
  const response = await fetch(`${apiBaseUrl}${path}`, { ...options, headers })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(
      data.detail || (response.status === 403 ? 'Administrator access is required.' : 'The request could not be completed.'),
    )
  }
  return data
}

export function labelForType(type) {
  return type ? type.charAt(0).toUpperCase() + type.slice(1) : ''
}

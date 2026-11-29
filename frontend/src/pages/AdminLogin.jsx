import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { adminTokenKey, apiBaseUrl, getJson } from '../api'

export function AdminLogin() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (sessionStorage.getItem(adminTokenKey)) return <Navigate to="/admin" replace />

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const response = await getJson('/health/')
      if (response.status !== 'ok') throw new Error('Backend unavailable.')
      const loginResponse = await fetch(`${apiBaseUrl}/auth/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await loginResponse.json().catch(() => ({}))
      if (!loginResponse.ok) throw new Error(data.detail || 'Invalid administrator credentials.')
      sessionStorage.setItem(adminTokenKey, data.token)
      navigate('/admin')
    } catch (loginError) {
      setError(loginError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-5 py-16 lg:py-24">
      <Link to="/" className="text-sm font-semibold text-indigo-700">← Back to directory</Link>
      <div className="mt-8 border border-slate-200 bg-white p-7 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-700">Restricted area</p>
        <h1 className="mt-3 text-2xl font-semibold text-slate-950">Administrator sign in</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Sign in with a Django account marked as staff to manage academic structures.
        </p>
        {error && (
          <div className="mt-5 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
        )}
        <form onSubmit={submit} className="mt-7 space-y-5">
          <label className="block text-sm font-medium text-slate-700">
            Username
            <input
              required
              value={form.username}
              onChange={(event) => setForm({ ...form, username: event.target.value })}
              className="mt-2 w-full rounded border border-slate-300 px-3 py-2.5 outline-none focus:border-indigo-700 focus:ring-2 focus:ring-indigo-100"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Password
            <input
              required
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              className="mt-2 w-full rounded border border-slate-300 px-3 py-2.5 outline-none focus:border-indigo-700 focus:ring-2 focus:ring-indigo-100"
            />
          </label>
          <button
            disabled={loading}
            className="w-full rounded bg-indigo-950 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-800 disabled:cursor-wait disabled:opacity-60"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}

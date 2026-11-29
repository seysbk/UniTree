import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import { adminTokenKey, getJson } from './api'
import { AdminDashboard } from './pages/AdminDashboard'
import { AdminLogin } from './pages/AdminLogin'
import { HomePage } from './pages/HomePage'
import { UniversityExplorer } from './pages/UniversityExplorer'

function AdminRoute() {
  const token = sessionStorage.getItem(adminTokenKey)
  return token ? <AdminDashboard token={token} /> : <Navigate to="/admin/login" replace />
}

function Layout() {
  const [health, setHealth] = useState('Checking connection')

  useEffect(() => {
    getJson('/health/')
      .then((data) => setHealth(data.status === 'ok' ? 'Backend connected' : 'Backend unavailable'))
      .catch(() => setHealth('Backend unavailable'))
  }, [])

  return (
    <div className="min-h-screen bg-stone-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-950 text-sm font-bold text-white">
              U
            </span>
            <span>
              <span className="block text-lg font-semibold tracking-tight text-slate-950">UniTree</span>
              <span className="hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400 sm:block">
                Academic directory
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <Link to="/admin/login" className="font-semibold text-indigo-700 hover:text-indigo-950">Admin</Link>
            <span className={`h-2 w-2 rounded-full ${health === 'Backend connected' ? 'bg-emerald-500' : 'bg-amber-400'}`} />
            <span>{health}</span>
          </div>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/universities/:universityId" element={<UniversityExplorer />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminRoute />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="mx-auto max-w-7xl border-t border-slate-200 px-5 py-6 text-xs text-slate-400 lg:px-8">
        UniTree · Explore academic structures with clarity
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  )
}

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
    <div className="site-shell min-h-screen bg-[#f7f7f4] text-slate-900">
      <header className="border-b border-slate-200/80 bg-white">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-950 text-sm font-bold text-white shadow-sm">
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
            <Link
              to="/admin/login"
              className="rounded-md px-3 py-2 font-semibold text-indigo-800 transition-colors hover:bg-indigo-50 hover:text-indigo-950"
            >
              Admin
            </Link>
            <span className="hidden items-center gap-2 sm:flex">
              <span className={`h-2 w-2 rounded-full ${health === 'Backend connected' ? 'bg-emerald-500' : 'bg-amber-400'}`} />
              <span>{health}</span>
            </span>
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
      <footer className="mx-auto mt-8 max-w-7xl border-t border-slate-200/80 px-5 py-6 text-xs text-slate-400 lg:px-8">
        UniTree <span className="px-1 text-slate-300">·</span> Explore academic structures with clarity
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

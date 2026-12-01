/* oxlint-disable react(set-state-in-effect), react-hooks(exhaustive-deps) -- API synchronization effects are intentional. */
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminRequest, adminTokenKey } from '../api'
import { collectBranchIds, findTreePath } from '../appLogic'
import { AdminEditor } from '../components/AdminEditor'
import { ErrorState, LoadingState } from '../components/States'
import { TreeNodeView } from '../components/TreeNodeView'

export function AdminDashboard({ token }) {
  const navigate = useNavigate()
  const [universities, setUniversities] = useState([])
  const [universityId, setUniversityId] = useState('')
  const [tree, setTree] = useState(null)
  const [selected, setSelected] = useState(null)
  const [expandedIds, setExpandedIds] = useState(() => new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadUniversities = async () => {
    const data = await adminRequest('/universities/', token)
    setUniversities(data)
    if (!universityId && data[0]) setUniversityId(data[0].id)
    if (data.length === 0) setLoading(false)
  }

  const loadTree = async (id = universityId, preserveSelection = false) => {
    if (!id) return
    setLoading(true)
    const data = await adminRequest(`/universities/${id}/tree/`, token)
    setTree(data)
    const preservedPath = preserveSelection && selected ? findTreePath(data, selected.id) : null
    setSelected(preservedPath ? preservedPath[preservedPath.length - 1] : data)
    setExpandedIds((current) => {
      if (preserveSelection && current.size > 0) {
        const next = new Set(current)
        next.add(data.id)
        return next
      }
      return new Set([data.id])
    })
    setLoading(false)
  }

  // These effects intentionally synchronize remote API state when the protected page opens or changes university.
  // oxlint-disable-next-line
  useEffect(() => {
    loadUniversities().catch((loadError) => {
      setError(loadError.message)
      setLoading(false)
    })
  }, [])

  // oxlint-disable-next-line
  useEffect(() => {
    if (universityId) {
      loadTree(universityId, false).catch((loadError) => {
        setError(loadError.message)
        setLoading(false)
      })
    }
  }, [universityId])

  const logout = async () => {
    try {
      await adminRequest('/auth/logout/', token, { method: 'POST' })
    } catch {
      /* The local token is still cleared below. */
    }
    sessionStorage.removeItem(adminTokenKey)
    navigate('/admin/login')
  }

  const refresh = async () => {
    setError('')
    setNotice('')
    try {
      await loadTree(universityId, true)
      await loadUniversities()
      setNotice('Academic structure refreshed.')
    } catch (loadError) {
      setError(loadError.message)
      setLoading(false)
    }
  }

  const toggleExpand = (nodeId) => {
    setExpandedIds((current) => {
      const next = new Set(current)
      if (next.has(nodeId)) next.delete(nodeId)
      else next.add(nodeId)
      return next
    })
  }

  if (error && !tree) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 lg:px-8">
        <ErrorState message={error} />
        <button type="button" onClick={logout} className="mt-5 text-sm font-semibold text-indigo-700">
          Return to sign in
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto min-w-0 max-w-7xl px-5 py-10 lg:px-8">
      <div className="flex min-w-0 flex-col justify-between gap-5 border-b border-slate-200 pb-7 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-700">Administration</p>
          <h1 className="mt-2 break-words text-3xl font-semibold tracking-tight text-slate-950">Manage academic structure</h1>
          <p className="mt-2 break-words text-sm text-slate-500">Changes are validated by the N-ary Tree before they are saved.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={refresh}
            className="rounded border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-indigo-300"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={logout}
            className="rounded bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-700"
          >
            Sign out
          </button>
        </div>
      </div>

      {error && <div className="mt-5 min-w-0 break-words rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {notice && (
        <div className="mt-5 min-w-0 break-words rounded border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>
      )}

      <div className="mt-8 flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
        <label className="block min-w-0 text-sm font-semibold text-slate-700">
          University
          <select
            value={universityId}
            onChange={(event) => setUniversityId(event.target.value)}
            className="mt-1.5 block w-full min-w-0 max-w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm font-normal outline-none focus:border-indigo-700 sm:ml-3 sm:mt-0 sm:inline-block sm:w-auto"
          >
            {universities.map((university) => (
              <option key={university.id} value={university.id}>{university.name}</option>
            ))}
          </select>
        </label>
        {universities.length === 0 && !loading && (
          <span className="min-w-0 break-words text-sm text-slate-500">No universities yet. Use the form below to create the first one.</span>
        )}
      </div>

      {loading && (
        <div className="mt-6">
          <LoadingState text="Loading academic structure…" />
        </div>
      )}

      {tree && !loading && (
        <div className="mt-6 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <section className="min-w-0 border border-slate-200 bg-white p-4 shadow-sm sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-semibold text-slate-950">Hierarchy</h2>
                <p className="mt-1 text-xs text-slate-400">Select a node to edit or add a child.</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setExpandedIds(new Set(collectBranchIds(tree)))}
                  className="text-xs font-semibold text-indigo-700 hover:text-indigo-950"
                >
                  Expand all
                </button>
                <span className="text-slate-300">·</span>
                <button
                  type="button"
                  onClick={() => setExpandedIds(new Set([tree.id]))}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                >
                  Collapse
                </button>
              </div>
            </div>
            <div role="tree" className="min-w-0">
              <TreeNodeView
                node={tree}
                selectedId={selected?.id}
                expandedIds={expandedIds}
                onToggleExpand={toggleExpand}
                onSelect={setSelected}
              />
            </div>
          </section>
          <AdminEditor token={token} selected={selected} onChanged={refresh} />
        </div>
      )}

      {!tree && !loading && (
        <div className="mt-6">
          <AdminEditor token={token} selected={null} onChanged={refresh} />
        </div>
      )}
    </div>
  )
}

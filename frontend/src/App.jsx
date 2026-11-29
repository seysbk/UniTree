/* oxlint-disable react(set-state-in-effect), react-hooks(exhaustive-deps) -- API and form synchronization effects are intentional. */
import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { allowedChildren, buildCourseMetadata, extractCourseForm, filterUniversities, findTreePath } from './appLogic'

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')

async function getJson(path) {
  const response = await fetch(`${apiBaseUrl}${path}`)
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.detail || 'Unable to load academic data.')
  return data
}

async function adminRequest(path, token, options = {}) {
  const headers = { ...(options.body ? { 'Content-Type': 'application/json' } : {}), Authorization: `Token ${token}` }
  const response = await fetch(`${apiBaseUrl}${path}`, { ...options, headers })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.detail || (response.status === 403 ? 'Administrator access is required.' : 'The request could not be completed.'))
  return data
}

const labelForType = (type) => type ? type.charAt(0).toUpperCase() + type.slice(1) : ''

function Layout() {
  const [health, setHealth] = useState('Checking connection')
  useEffect(() => {
    getJson('/health/')
      .then((data) => setHealth(data.status === 'ok' ? 'Backend connected' : 'Backend unavailable'))
      .catch(() => setHealth('Backend unavailable'))
  }, [])
  return <div className="min-h-screen bg-stone-50 text-slate-900">
    <header className="border-b border-slate-200 bg-white"><nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
      <Link to="/" className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-950 text-sm font-bold text-white">U</span><span><span className="block text-lg font-semibold tracking-tight text-slate-950">UniTree</span><span className="hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400 sm:block">Academic directory</span></span></Link>
      <div className="flex items-center gap-4 text-xs text-slate-500"><Link to="/admin/login" className="font-semibold text-indigo-700 hover:text-indigo-950">Admin</Link><span className={`h-2 w-2 rounded-full ${health === 'Backend connected' ? 'bg-emerald-500' : 'bg-amber-400'}`} /><span>{health}</span></div>
    </nav></header>
    <main><Routes><Route path="/" element={<HomePage />} /><Route path="/universities/:universityId" element={<UniversityExplorer />} /><Route path="/admin/login" element={<AdminLogin />} /><Route path="/admin" element={<AdminRoute />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></main>
    <footer className="mx-auto max-w-7xl border-t border-slate-200 px-5 py-6 text-xs text-slate-400 lg:px-8">UniTree · Explore academic structures with clarity</footer>
  </div>
}

function HomePage() {
  const [universities, setUniversities] = useState([])
  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [state, setState] = useState({ loading: true, error: '' })
  useEffect(() => {
    getJson('/universities/').then((data) => { setUniversities(data); setState({ loading: false, error: '' }) }).catch((error) => setState({ loading: false, error: error.message }))
  }, [])
  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) return
    let active = true
    const timer = setTimeout(() => {
      setSearching(true)
      getJson(`/search/?q=${encodeURIComponent(trimmed)}`)
        .then((data) => { if (active) setSearchResults(data) })
        .catch(() => { if (active) setSearchResults([]) })
        .finally(() => { if (active) setSearching(false) })
    }, 200)
    return () => { active = false; clearTimeout(timer) }
  }, [query])
  const handleQueryChange = (event) => {
    const nextQuery = event.target.value
    setQuery(nextQuery)
    if (nextQuery.trim().length < 2) { setSearchResults([]); setSearching(false) }
  }
  const filteredUniversities = useMemo(() => {
    return filterUniversities(universities, query)
  }, [query, universities])
  return <>
    <section className="border-b border-slate-200 bg-white"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:py-24">
      <div><p className="mb-5 text-xs font-bold uppercase tracking-[0.24em] text-indigo-700">University academic structure explorer</p><h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-6xl">Find your place in the academic tree.</h1><p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">Browse universities, departments, programmes and courses through one clear, connected hierarchy.</p><a href="#universities" className="mt-8 inline-flex items-center gap-2 rounded-md bg-indigo-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-800">Browse universities <span aria-hidden="true">↓</span></a></div>
      <div className="academic-mark hidden items-center justify-center lg:flex"><div className="relative h-64 w-64 rounded-full border border-indigo-100 bg-indigo-50/60"><div className="absolute left-1/2 top-8 h-14 w-14 -translate-x-1/2 rounded-xl bg-indigo-950 p-3 text-center text-xs font-bold text-white shadow-lg">UNI</div><div className="absolute left-8 top-32 h-px w-48 bg-indigo-200" /><div className="absolute bottom-9 left-8 h-12 w-12 rounded-lg border border-indigo-200 bg-white" /><div className="absolute bottom-9 left-1/2 h-12 w-12 -translate-x-1/2 rounded-lg border border-indigo-200 bg-white" /><div className="absolute bottom-9 right-8 h-12 w-12 rounded-lg border border-indigo-200 bg-white" /><div className="absolute left-1/2 top-[4.5rem] h-16 w-px bg-indigo-200" /></div></div>
    </div></section>
    <section id="universities" className="mx-auto max-w-7xl px-5 py-14 lg:px-8"><div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold text-indigo-700">Directory</p><h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">Available universities</h2><p className="mt-2 text-sm text-slate-500">Select a university to explore its academic structure, or search across courses and programmes.</p></div>{!state.loading && !state.error && <div className="text-sm text-slate-400">{universities.length} {universities.length === 1 ? 'university' : 'universities'}</div>}</div>
      <label className="relative mb-8 block max-w-xl"><span className="sr-only">Search universities, programmes or courses</span><span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-400">⌕</span><input value={query} onChange={handleQueryChange} placeholder="Search universities, departments, programmes or courses" className="w-full rounded-md border border-slate-300 bg-white py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-700 focus:ring-2 focus:ring-indigo-100" /></label>
      {query.trim().length >= 2 && <div className="mb-10 border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-semibold text-slate-950">Tree search results</h3><span className="text-xs text-slate-400">{searching ? 'Traversing trees…' : `${searchResults.length} match${searchResults.length === 1 ? '' : 'es'}`}</span></div>{!searching && searchResults.length === 0 ? <p className="text-sm text-slate-500">No academic nodes match "{query.trim()}".</p> : <div className="divide-y divide-slate-100">{searchResults.slice(0, 12).map((item) => <Link key={item.id} to={`/universities/${item.university_id}?node=${item.id}`} className="flex flex-col gap-1 py-3 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-medium text-slate-900">{item.metadata?.code ? `${item.metadata.code} · ${item.name}` : item.name}</p><p className="text-xs text-slate-400">{(item.path || []).join(' › ')}</p></div><span className="self-start rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:self-center">{labelForType(item.node_type)}</span></Link>)}</div>}</div>}
      {state.loading && <LoadingState text="Loading universities…" />}{state.error && <ErrorState message={state.error} />}{!state.loading && !state.error && filteredUniversities.length === 0 && <EmptyState text={query ? 'No universities match your search.' : 'No universities have been added yet.'} />}<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{filteredUniversities.map((university) => <UniversityCard key={university.id} university={university} />)}</div>
    </section>
  </>
}

function UniversityCard({ university }) { return <Link to={`/universities/${university.id}`} className="group overflow-hidden border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"><div className="p-6"><div className="mb-10 flex items-start justify-between"><span className="rounded bg-indigo-50 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-indigo-700">University</span><span className="text-xl text-slate-300 transition group-hover:text-indigo-700">↗</span></div><h3 className="text-lg font-semibold text-slate-950">{university.name}</h3><p className="mt-2 text-sm text-slate-500">Open academic structure</p></div></Link> }

function UniversityExplorer() {
  const { universityId } = useParams()
  const [searchParams] = useSearchParams()
  const targetNodeId = searchParams.get('node')
  const [tree, setTree] = useState(null)
  const [stats, setStats] = useState(null)
  const [selected, setSelected] = useState(null)
  const [viewMode, setViewMode] = useState('hierarchy')
  const [traversalOrder, setTraversalOrder] = useState('preorder')
  const [traversalData, setTraversalData] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    Promise.all([getJson(`/universities/${universityId}/tree/`), getJson(`/universities/${universityId}/statistics/`)]).then(([treeData, statsData]) => {
      setTree(treeData)
      const initialPath = targetNodeId ? findPath(treeData, targetNodeId) : null
      setSelected(initialPath ? initialPath[initialPath.length - 1] : treeData)
      setStats(statsData)
      setError('')
    }).catch((loadError) => setError(loadError.message))
  }, [universityId, targetNodeId])
  useEffect(() => {
    if (viewMode !== 'traversals') return
    getJson(`/universities/${universityId}/traversals/?order=${traversalOrder}`)
      .then((data) => setTraversalData(data))
      .catch(() => setTraversalData(null))
  }, [universityId, viewMode, traversalOrder])
  const loadingNewUniversity = tree && tree.id !== universityId
  if (error && !loadingNewUniversity) return <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8"><ErrorState message={error} /></div>
  if (!tree || loadingNewUniversity) return <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8"><LoadingState text="Reconstructing academic tree…" /></div>
  const path = findPath(tree, selected?.id) || [tree]
  const expandedIds = new Set(path.slice(0, -1).map((item) => item.id))
  return <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14"><Link to="/" className="text-sm font-semibold text-indigo-700 hover:text-indigo-950">← All universities</Link><div className="mt-8 border-b border-slate-200 pb-8"><p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-700">University explorer</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{tree.name}</h1><p className="mt-3 max-w-2xl text-slate-500">Navigate the academic hierarchy, inspect root-to-node paths, or compare tree traversals.</p></div>{stats && <StatsBar stats={stats} />}<div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]"><section className="min-h-[28rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4"><div className="flex gap-2"><button onClick={() => setViewMode('hierarchy')} className={`rounded px-3 py-1.5 text-xs font-semibold ${viewMode === 'hierarchy' ? 'bg-indigo-950 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>Hierarchy</button><button onClick={() => setViewMode('traversals')} className={`rounded px-3 py-1.5 text-xs font-semibold ${viewMode === 'traversals' ? 'bg-indigo-950 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>Traversals</button></div><span className="text-xs text-slate-400">{viewMode === 'hierarchy' ? 'Select a node' : 'Visit order'}</span></div>{viewMode === 'hierarchy' ? <TreeNodeView node={tree} selectedId={selected?.id} expandedIds={expandedIds} onSelect={setSelected} depth={0} /> : <div><div className="mb-4 flex flex-wrap gap-2">{[['preorder', 'Preorder'], ['postorder', 'Postorder'], ['level_order', 'Level-order']].map(([key, label]) => <button key={key} onClick={() => setTraversalOrder(key)} className={`rounded border px-3 py-1.5 text-xs font-semibold ${traversalOrder === key ? 'border-indigo-700 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}>{label}</button>)}</div>{traversalData ? <ol className="divide-y divide-slate-100">{traversalData.nodes.map((item, index) => <li key={item.id}><button onClick={() => setSelected((findPath(tree, item.id) || [item]).slice(-1)[0])} className={`flex w-full items-center gap-3 py-2 text-left text-sm ${selected?.id === item.id ? 'bg-indigo-50 px-2 rounded' : 'hover:bg-slate-50 px-2 rounded'}`}><span className="w-6 text-xs font-mono text-slate-400">{index + 1}.</span><span className="truncate font-medium text-slate-800">{item.name}</span><span className="ml-auto text-[10px] uppercase tracking-wider text-slate-400">{labelForType(item.node_type)}</span></button></li>)}</ol> : <LoadingState text="Computing traversal…" />}</div>}</section><NodeDetails node={selected} path={path} /></div></div>
}

function TreeNodeView({ node, selectedId, expandedIds, onSelect, depth }) {
  const [manualExpanded, setManualExpanded] = useState(null)
  const expanded = manualExpanded ?? (depth < 1 || Boolean(expandedIds?.has(node.id)))
  const hasChildren = node.children?.length > 0
  const selectNode = () => { onSelect(node); if (hasChildren) setManualExpanded(!expanded) }
  return <div><div className={`tree-row flex items-center gap-2 rounded-md py-2 pr-2 ${selectedId === node.id ? 'bg-indigo-50' : 'hover:bg-slate-50'}`} style={{ paddingLeft: `${depth * 1.25}rem` }}><button aria-label={expanded ? `Collapse ${node.name}` : `Expand ${node.name}`} onClick={() => setManualExpanded(!expanded)} className={`flex h-6 w-6 shrink-0 items-center justify-center text-slate-400 ${!hasChildren ? 'invisible' : 'hover:text-indigo-700'}`}>{expanded ? '⌄' : '›'}</button><button onClick={selectNode} className="flex min-w-0 flex-1 items-center gap-3 text-left"><span className={`tree-dot tree-dot-${node.node_type}`} /><span className="truncate text-sm font-medium text-slate-800">{node.name}</span><span className="ml-auto hidden text-[10px] uppercase tracking-wider text-slate-400 sm:block">{labelForType(node.node_type)}</span></button></div>{expanded && hasChildren && <div>{node.children.map((child) => <TreeNodeView key={child.id} node={child} selectedId={selectedId} expandedIds={expandedIds} onSelect={onSelect} depth={depth + 1} />)}</div>}</div>
}

function NodeDetails({ node, path }) { if (!node) return <aside className="border border-dashed border-slate-300 p-6 text-sm text-slate-500">Select a node from the hierarchy to inspect it.</aside>; return <aside className="self-start border border-slate-200 bg-white p-6 shadow-sm"><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">Selected node</p><h2 className="mt-3 text-xl font-semibold text-slate-950">{node.name}</h2><span className="mt-3 inline-block rounded bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">{labelForType(node.node_type)}</span><div className="mt-7 border-t border-slate-100 pt-5"><p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Academic path</p><div className="mt-3 space-y-2">{path.map((item, index) => <div key={item.id} className="flex gap-2 text-sm"><span className="text-slate-300">{index === path.length - 1 ? '└' : '├'}</span><span className={index === path.length - 1 ? 'font-semibold text-slate-800' : 'text-slate-500'}>{item.name}</span></div>)}</div></div>{Object.keys(node.metadata || {}).length > 0 && <div className="mt-7 border-t border-slate-100 pt-5"><p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Details</p><dl className="mt-3 space-y-2">{Object.entries(node.metadata).map(([key, value]) => <div key={key} className="flex justify-between gap-4 text-sm"><dt className="capitalize text-slate-500">{key.replaceAll('_', ' ')}</dt><dd className="text-right font-medium text-slate-800">{String(value)}</dd></div>)}</dl></div>}</aside> }

function StatsBar({ stats }) { return <div className="mt-7 grid grid-cols-2 border-y border-slate-200 bg-white sm:grid-cols-4 lg:grid-cols-6">{['department', 'programme', 'level', 'semester', 'course'].map((key) => <div key={key} className="border-r border-slate-100 px-4 py-4 last:border-0"><p className="text-xl font-semibold text-slate-950">{stats[key] || 0}</p><p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">{key}s</p></div>)}<div className="px-4 py-4"><p className="text-xl font-semibold text-indigo-700">{stats.total}</p><p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">total nodes</p></div></div> }

const adminTokenKey = 'unitree_admin_token'
function AdminLogin() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  if (sessionStorage.getItem(adminTokenKey)) return <Navigate to="/admin" replace />
  const submit = async (event) => {
    event.preventDefault(); setLoading(true); setError('')
    try {
      const response = await getJson('/health/')
      if (response.status !== 'ok') throw new Error('Backend unavailable.')
      const loginResponse = await fetch(`${apiBaseUrl}/auth/login/`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const data = await loginResponse.json().catch(() => ({}))
      if (!loginResponse.ok) throw new Error(data.detail || 'Invalid administrator credentials.')
      sessionStorage.setItem(adminTokenKey, data.token)
      navigate('/admin')
    } catch (loginError) { setError(loginError.message) } finally { setLoading(false) }
  }
  return <div className="mx-auto max-w-md px-5 py-16 lg:py-24"><Link to="/" className="text-sm font-semibold text-indigo-700">← Back to directory</Link><div className="mt-8 border border-slate-200 bg-white p-7 shadow-sm"><p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-700">Restricted area</p><h1 className="mt-3 text-2xl font-semibold text-slate-950">Administrator sign in</h1><p className="mt-2 text-sm leading-6 text-slate-500">Sign in with a Django account marked as staff to manage academic structures.</p>{error && <div className="mt-5 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}<form onSubmit={submit} className="mt-7 space-y-5"><label className="block text-sm font-medium text-slate-700">Username<input required value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} className="mt-2 w-full rounded border border-slate-300 px-3 py-2.5 outline-none focus:border-indigo-700 focus:ring-2 focus:ring-indigo-100" /></label><label className="block text-sm font-medium text-slate-700">Password<input required type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="mt-2 w-full rounded border border-slate-300 px-3 py-2.5 outline-none focus:border-indigo-700 focus:ring-2 focus:ring-indigo-100" /></label><button disabled={loading} className="w-full rounded bg-indigo-950 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-800 disabled:cursor-wait disabled:opacity-60">{loading ? 'Signing in…' : 'Sign in'}</button></form></div></div>
}

function AdminRoute() {
  const token = sessionStorage.getItem(adminTokenKey)
  return token ? <AdminDashboard token={token} /> : <Navigate to="/admin/login" replace />
}

function AdminDashboard({ token }) {
  const navigate = useNavigate()
  const [universities, setUniversities] = useState([])
  const [universityId, setUniversityId] = useState('')
  const [tree, setTree] = useState(null)
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const loadUniversities = async () => {
    const data = await adminRequest('/universities/', token)
    setUniversities(data)
    if (!universityId && data[0]) setUniversityId(data[0].id)
    if (data.length === 0) setLoading(false)
  }
  const loadTree = async (id = universityId) => { if (!id) return; setLoading(true); const data = await adminRequest(`/universities/${id}/tree/`, token); setTree(data); setSelected(data); setLoading(false) }
  // These effects intentionally synchronize remote API state when the protected page opens or changes university.
  // oxlint-disable-next-line
  useEffect(() => { loadUniversities().catch((loadError) => { setError(loadError.message); setLoading(false) }) }, [])
  // oxlint-disable-next-line
  useEffect(() => { if (universityId) loadTree().catch((loadError) => { setError(loadError.message); setLoading(false) }) }, [universityId])
  const logout = async () => { try { await adminRequest('/auth/logout/', token, { method: 'POST' }) } catch { /* The local token is still cleared below. */ } sessionStorage.removeItem(adminTokenKey); navigate('/admin/login') }
  const refresh = async () => { setError(''); setNotice(''); try { await loadTree(); await loadUniversities(); setNotice('Academic structure refreshed.') } catch (loadError) { setError(loadError.message); setLoading(false) } }
  if (error && !tree) return <div className="mx-auto max-w-3xl px-5 py-16 lg:px-8"><ErrorState message={error} /><button onClick={logout} className="mt-5 text-sm font-semibold text-indigo-700">Return to sign in</button></div>
  return <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8"><div className="flex flex-col justify-between gap-5 border-b border-slate-200 pb-7 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-700">Administration</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Manage academic structure</h1><p className="mt-2 text-sm text-slate-500">Changes are validated by the N-ary Tree before they are saved.</p></div><div className="flex gap-3"><button onClick={refresh} className="rounded border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-indigo-300">Refresh</button><button onClick={logout} className="rounded bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-700">Sign out</button></div></div>{error && <div className="mt-5 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}{notice && <div className="mt-5 rounded border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}<div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"><label className="text-sm font-semibold text-slate-700">University<select value={universityId} onChange={(event) => setUniversityId(event.target.value)} className="ml-3 rounded border border-slate-300 bg-white px-3 py-2 text-sm font-normal outline-none focus:border-indigo-700">{universities.map((university) => <option key={university.id} value={university.id}>{university.name}</option>)}</select></label>{universities.length === 0 && !loading && <span className="text-sm text-slate-500">No universities yet. Use the form below to create the first one.</span>}</div>{loading && <div className="mt-6"><LoadingState text="Loading academic structure…" /></div>}{tree && !loading && <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]"><AdminTree tree={tree} selected={selected} onSelect={setSelected} /><AdminEditor token={token} selected={selected} onChanged={refresh} /></div>}{!tree && !loading && <div className="mt-6"><AdminEditor token={token} selected={null} onChanged={refresh} /></div>}</div>
}

function AdminTree({ tree, selected, onSelect }) { return <section className="border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4"><div><h2 className="font-semibold text-slate-950">Hierarchy</h2><p className="mt-1 text-xs text-slate-400">Select a node to edit or add a child.</p></div><span className="rounded bg-indigo-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-700">Live tree</span></div><AdminTreeNode node={tree} selectedId={selected?.id} onSelect={onSelect} depth={0} /></section> }
function AdminTreeNode({ node, selectedId, onSelect, depth }) { const [expanded, setExpanded] = useState(depth < 1); const hasChildren = node.children?.length > 0; const selectNode = () => { onSelect(node); if (hasChildren) setExpanded((current) => !current) }; return <div><div className={`tree-row flex items-center gap-2 rounded-md py-2 pr-2 ${selectedId === node.id ? 'bg-indigo-50' : 'hover:bg-slate-50'}`} style={{ paddingLeft: `${depth * 1.25}rem` }}><button aria-label={expanded ? `Collapse ${node.name}` : `Expand ${node.name}`} onClick={() => setExpanded(!expanded)} className={`flex h-6 w-6 shrink-0 items-center justify-center text-slate-400 ${!hasChildren ? 'invisible' : 'hover:text-indigo-700'}`}>{expanded ? '⌄' : '›'}</button><button onClick={selectNode} className="flex min-w-0 flex-1 items-center gap-3 text-left"><span className={`tree-dot tree-dot-${node.node_type}`} /><span className="truncate text-sm font-medium text-slate-800">{node.name}</span><span className="ml-auto hidden text-[10px] uppercase tracking-wider text-slate-400 sm:block">{labelForType(node.node_type)}</span></button></div>{expanded && hasChildren && node.children.map((child) => <AdminTreeNode key={child.id} node={child} selectedId={selectedId} onSelect={onSelect} depth={depth + 1} />)}</div> }

function AdminEditor({ token, selected, onChanged }) {
  const [mode, setMode] = useState('add')
  const emptyCourse = { code: '', credits: '', category: 'Core', description: '' }
  const [form, setForm] = useState({ name: '', node_type: '', ...emptyCourse })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const parent = mode === 'add' ? selected : selected?.parent
  const typeOptions = mode === 'add' ? (selected ? allowedChildren[selected.node_type] || [] : ['university']) : (selected ? [selected.node_type] : [])
  // The form mirrors the selected tree node when switching between add and edit modes.
  // oxlint-disable-next-line
  useEffect(() => { if (mode === 'edit' && selected) setForm({ name: selected.name, node_type: selected.node_type, ...extractCourseForm(selected.metadata) }); if (mode === 'add') setForm({ name: '', node_type: typeOptions[0] || '', ...emptyCourse }) }, [mode, selected?.id])
  const submit = async (event) => {
    event.preventDefault(); setSaving(true); setError('')
    try {
      const metadata = form.node_type === 'course' ? buildCourseMetadata(form) : {}
      const payload = { name: form.name, node_type: form.node_type, metadata }
      if (mode === 'add' && parent?.id) payload.parent_id = parent.id
      if (mode === 'add') await adminRequest('/nodes/', token, { method: 'POST', body: JSON.stringify(payload) })
      else await adminRequest(`/nodes/${selected.id}/`, token, { method: 'PATCH', body: JSON.stringify(payload) })
      await onChanged()
      setForm({ name: '', node_type: typeOptions[0] || '', ...emptyCourse })
    } catch (saveError) { setError(saveError.message) } finally { setSaving(false) }
  }
  const deleteSelected = async () => { if (!selected || selected.node_type === 'university' || !window.confirm(`Delete ${selected.name} and its descendants?`)) return; setSaving(true); setError(''); try { await adminRequest(`/nodes/${selected.id}/`, token, { method: 'DELETE' }); await onChanged() } catch (deleteError) { setError(deleteError.message) } finally { setSaving(false) } }
  return <aside className="self-start border border-slate-200 bg-white p-6 shadow-sm"><div className="flex border-b border-slate-100"><button onClick={() => setMode('add')} className={`border-b-2 px-3 pb-3 text-sm font-semibold ${mode === 'add' ? 'border-indigo-700 text-indigo-700' : 'border-transparent text-slate-400'}`}>Add node</button><button disabled={!selected} onClick={() => setMode('edit')} className={`border-b-2 px-3 pb-3 text-sm font-semibold ${mode === 'edit' ? 'border-indigo-700 text-indigo-700' : 'border-transparent text-slate-400 disabled:opacity-50'}`}>Edit node</button></div><p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">{mode === 'add' ? 'Create academic node' : 'Edit selected node'}</p>{mode === 'add' && <p className="mt-2 text-sm text-slate-500">Parent: <span className="font-semibold text-slate-700">{parent?.name || 'New university'}</span></p>}{error && <div className="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}{(mode === 'add' && !typeOptions.length) || (mode === 'edit' && !selected) ? <p className="mt-6 text-sm leading-6 text-slate-500">{mode === 'add' ? 'Courses cannot contain children. Select another node to add a new branch.' : 'Select a node in the hierarchy to edit it.'}</p> : <form onSubmit={submit} className="mt-5 space-y-4"><label className="block text-sm font-medium text-slate-700">Name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-1.5 w-full rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-700 focus:ring-2 focus:ring-indigo-100" /></label><label className="block text-sm font-medium text-slate-700">Node type<select required value={form.node_type} onChange={(event) => setForm({ ...form, node_type: event.target.value })} className="mt-1.5 w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-700">{typeOptions.map((type) => <option key={type} value={type}>{labelForType(type)}</option>)}</select></label>{form.node_type === 'course' && <div className="space-y-3 rounded border border-slate-200 bg-slate-50/70 p-3.5"><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Course details</p><div className="grid grid-cols-2 gap-3"><label className="block text-xs font-medium text-slate-700">Course code<input value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} placeholder="CSC 201" className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-indigo-700" /></label><label className="block text-xs font-medium text-slate-700">Credit hours<input type="number" min="0" max="24" value={form.credits} onChange={(event) => setForm({ ...form, credits: event.target.value })} placeholder="3" className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-indigo-700" /></label></div><label className="block text-xs font-medium text-slate-700">Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-indigo-700"><option value="Core">Core</option><option value="Elective">Elective</option></select></label><label className="block text-xs font-medium text-slate-700">Description<textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows="2" placeholder="Brief course summary" className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-indigo-700" /></label></div>}<button disabled={saving} className="w-full rounded bg-indigo-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60">{saving ? 'Saving…' : mode === 'add' ? 'Add node' : 'Save changes'}</button></form>}{mode === 'edit' && selected && selected.node_type !== 'university' && <button disabled={saving} onClick={deleteSelected} className="mt-6 w-full border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60">Delete node and descendants</button>}</aside>
}

function findPath(node, targetId) { return findTreePath(node, targetId) }
function LoadingState({ text }) { return <div className="border border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500">{text}</div> }
function ErrorState({ message }) { return <div className="border border-red-200 bg-red-50 px-6 py-5 text-sm text-red-700"><p className="font-semibold">Unable to load this directory</p><p className="mt-1">{message}</p></div> }
function EmptyState({ text }) { return <div className="border border-dashed border-slate-300 px-6 py-12 text-center text-sm text-slate-500">{text}</div> }

export default function App() { return <BrowserRouter><Layout /></BrowserRouter> }

import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { getJson, labelForType } from '../api'
import { collectBranchIds, findTreePath } from '../appLogic'
import { NodeDetails } from '../components/NodeDetails'
import { ErrorState, LoadingState } from '../components/States'
import { StatsBar } from '../components/StatsBar'
import { TreeNodeView } from '../components/TreeNodeView'

function DrilldownView({ tree, path, selectedId, onSelectNode }) {
  const currentParent = path[path.length - 1]
  const activeBranch = currentParent?.children?.length ? currentParent : (path[path.length - 2] || tree)
  const activePath = findTreePath(tree, activeBranch.id) || [tree]
  const children = activeBranch.children || []

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-1.5 rounded bg-slate-50 px-3 py-2 text-xs text-slate-500">
        {activePath.map((item, index) => (
          <span key={item.id} className="flex items-center gap-1.5">
            {index > 0 && <span aria-hidden="true">›</span>}
            <button
              type="button"
              onClick={() => onSelectNode(item, false)}
              className={`text-left ${index === activePath.length - 1 ? 'font-semibold text-indigo-700' : 'hover:text-slate-900'}`}
            >
              {item.name}
            </button>
          </span>
        ))}
      </div>
      {children.length === 0 ? (
        <p className="py-6 text-sm text-slate-500">This node has no sub-units.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {children.map((child) => {
            const hasChildren = Boolean(child.children?.length)
            return (
              <li key={child.id}>
                <button
                  type="button"
                  onClick={() => onSelectNode(child, !hasChildren)}
                  className={`flex w-full items-center justify-between gap-3 py-3 text-left ${selectedId === child.id ? 'bg-indigo-50 px-2 rounded' : 'hover:bg-slate-50 px-2 rounded'}`}
                >
                  <span className="flex min-w-0 items-start gap-2.5">
                    <span className={`tree-dot tree-dot-${child.node_type} mt-1.5`} />
                    <span className="min-w-0">
                      <span className="block break-words text-sm font-medium text-slate-800">{child.name}</span>
                      <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                        {labelForType(child.node_type)}
                      </span>
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-slate-400">
                    {hasChildren ? `${child.children.length} ›` : 'Details'}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export function UniversityExplorer() {
  const { universityId } = useParams()
  const [searchParams] = useSearchParams()
  const targetNodeId = searchParams.get('node')
  const [tree, setTree] = useState(null)
  const [stats, setStats] = useState(null)
  const [selected, setSelected] = useState(null)
  const [expandedIds, setExpandedIds] = useState(() => new Set())
  const [viewMode, setViewMode] = useState('hierarchy')
  const [mobileLayout, setMobileLayout] = useState('drilldown')
  const [mobileDetailsOpen, setMobileDetailsOpen] = useState(false)
  const [traversalOrder, setTraversalOrder] = useState('preorder')
  const [traversalData, setTraversalData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([getJson(`/universities/${universityId}/tree/`), getJson(`/universities/${universityId}/statistics/`)])
      .then(([treeData, statsData]) => {
        setTree(treeData)
        const initialPath = targetNodeId ? findTreePath(treeData, targetNodeId) : null
        const initialSelected = initialPath ? initialPath[initialPath.length - 1] : treeData
        setSelected(initialSelected)
        setExpandedIds(new Set(initialPath ? initialPath.slice(0, -1).map((item) => item.id) : [treeData.id]))
        setStats(statsData)
        setError('')
      })
      .catch((loadError) => setError(loadError.message))
  }, [universityId, targetNodeId])

  useEffect(() => {
    if (viewMode !== 'traversals') return
    getJson(`/universities/${universityId}/traversals/?order=${traversalOrder}`)
      .then((data) => setTraversalData(data))
      .catch(() => setTraversalData(null))
  }, [universityId, viewMode, traversalOrder])

  const loadingNewUniversity = tree && tree.id !== universityId
  if (error && !loadingNewUniversity) {
    return (
      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <ErrorState message={error} />
      </div>
    )
  }
  if (!tree || loadingNewUniversity) {
    return (
      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <LoadingState text="Reconstructing academic tree…" />
      </div>
    )
  }

  const path = findTreePath(tree, selected?.id) || [tree]

  const toggleExpand = (nodeId) => {
    setExpandedIds((current) => {
      const next = new Set(current)
      if (next.has(nodeId)) next.delete(nodeId)
      else next.add(nodeId)
      return next
    })
  }

  const expandAll = () => setExpandedIds(new Set(collectBranchIds(tree)))
  const collapseAll = () => setExpandedIds(new Set([tree.id]))

  const handleSelectNode = (node, openMobileDrawer = true) => {
    setSelected(node)
    const nodePath = findTreePath(tree, node.id)
    if (nodePath) {
      setExpandedIds((current) => {
        const next = new Set(current)
        for (const ancestor of nodePath.slice(0, -1)) next.add(ancestor.id)
        return next
      })
    }
    if (openMobileDrawer) setMobileDetailsOpen(true)
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">
      <Link to="/" className="text-sm font-semibold text-indigo-700 hover:text-indigo-950">
        ← All universities
      </Link>
      <div className="mt-8 border-b border-slate-200 pb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-700">University explorer</p>
        <h1 className="mt-2 break-words text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{tree.name}</h1>
        <p className="mt-3 max-w-2xl text-slate-500">
          Navigate the academic hierarchy, inspect root-to-node paths, or compare tree traversals.
        </p>
      </div>

      {stats && <StatsBar stats={stats} />}

      {selected && (
        <div className="mt-6 flex items-center justify-between gap-3 rounded border border-indigo-200 bg-indigo-50/70 px-4 py-3 lg:hidden">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">Selected</p>
            <p className="truncate text-sm font-semibold text-slate-900">{selected.name}</p>
          </div>
          <button
            type="button"
            onClick={() => setMobileDetailsOpen(true)}
            className="shrink-0 rounded bg-indigo-950 px-3 py-1.5 text-xs font-semibold text-white"
          >
            View details
          </button>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="min-h-[28rem] border border-slate-200 bg-white p-4 shadow-sm sm:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setViewMode('hierarchy')}
                className={`rounded px-3 py-1.5 text-xs font-semibold ${viewMode === 'hierarchy' ? 'bg-indigo-950 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                Hierarchy
              </button>
              <button
                type="button"
                onClick={() => setViewMode('traversals')}
                className={`rounded px-3 py-1.5 text-xs font-semibold ${viewMode === 'traversals' ? 'bg-indigo-950 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                Traversals
              </button>
            </div>
            {viewMode === 'hierarchy' ? (
              <div className="flex items-center gap-2">
                <div className="flex rounded border border-slate-200 sm:hidden">
                  <button
                    type="button"
                    onClick={() => setMobileLayout('drilldown')}
                    className={`px-2 py-1 text-[11px] font-semibold ${mobileLayout === 'drilldown' ? 'bg-slate-900 text-white' : 'text-slate-500'}`}
                  >
                    Step
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileLayout('tree')}
                    className={`px-2 py-1 text-[11px] font-semibold ${mobileLayout === 'tree' ? 'bg-slate-900 text-white' : 'text-slate-500'}`}
                  >
                    Tree
                  </button>
                </div>
                <div className={`${mobileLayout === 'drilldown' ? 'hidden sm:flex' : 'flex'} items-center gap-2`}>
                  <button type="button" onClick={expandAll} className="text-xs font-semibold text-indigo-700 hover:text-indigo-950">
                    Expand all
                  </button>
                  <span className="text-slate-300">·</span>
                  <button type="button" onClick={collapseAll} className="text-xs font-semibold text-slate-500 hover:text-slate-900">
                    Collapse
                  </button>
                </div>
              </div>
            ) : (
              <span className="text-xs text-slate-400">Visit order</span>
            )}
          </div>

          {viewMode === 'hierarchy' ? (
            <>
              <div className={mobileLayout === 'drilldown' ? 'sm:hidden' : 'hidden'}>
                <DrilldownView tree={tree} path={path} selectedId={selected?.id} onSelectNode={handleSelectNode} />
              </div>
              <div role="tree" className={mobileLayout === 'drilldown' ? 'hidden sm:block' : 'block'}>
                <TreeNodeView
                  node={tree}
                  selectedId={selected?.id}
                  expandedIds={expandedIds}
                  onToggleExpand={toggleExpand}
                  onSelect={(node) => handleSelectNode(node, !node.children?.length)}
                />
              </div>
            </>
          ) : (
            <div>
              <div className="mb-4 flex flex-wrap gap-2">
                {[
                  ['preorder', 'Preorder'],
                  ['postorder', 'Postorder'],
                  ['level_order', 'Level-order'],
                ].map(([key, label]) => (
                  <button
                    type="button"
                    key={key}
                    onClick={() => setTraversalOrder(key)}
                    className={`rounded border px-3 py-1.5 text-xs font-semibold ${traversalOrder === key ? 'border-indigo-700 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {traversalData ? (
                <ol className="divide-y divide-slate-100">
                  {traversalData.nodes.map((item, index) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectNode((findTreePath(tree, item.id) || [item]).slice(-1)[0], true)}
                        className={`flex w-full items-center gap-3 rounded px-2 py-2 text-left text-sm ${selected?.id === item.id ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}
                      >
                        <span className="w-6 shrink-0 font-mono text-xs text-slate-400">{index + 1}.</span>
                        <span className="min-w-0 flex-1 break-words font-medium text-slate-800">{item.name}</span>
                        <span className="ml-auto shrink-0 text-[10px] uppercase tracking-wider text-slate-400">
                          {labelForType(item.node_type)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              ) : (
                <LoadingState text="Computing traversal…" />
              )}
            </div>
          )}
        </section>

        <NodeDetails
          node={selected}
          path={path}
          onSelectNode={(node) => handleSelectNode(node, false)}
          mobileOpen={mobileDetailsOpen}
          onCloseMobile={() => setMobileDetailsOpen(false)}
        />
      </div>
    </div>
  )
}

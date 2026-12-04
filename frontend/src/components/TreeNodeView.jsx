import { labelForType } from '../api'

export function TreeNodeView({ node, selectedId, expandedIds, onToggleExpand, onSelect, depth = 0 }) {
  const hasChildren = Boolean(node.children?.length)
  const expanded = hasChildren && expandedIds.has(node.id)
  const isSelected = selectedId === node.id

  const handleSelect = () => {
    onSelect(node)
    if (hasChildren) onToggleExpand(node.id)
  }

  return (
    <div role="treeitem" aria-expanded={hasChildren ? expanded : undefined} aria-selected={isSelected}>
      <div
        className={`tree-row flex items-start gap-2 rounded-md py-2 pr-2 sm:items-center ${isSelected ? 'bg-indigo-50 text-indigo-950' : 'hover:bg-indigo-50/40'}`}
        style={{ '--tree-depth': depth }}
      >
        <button
          type="button"
          aria-label={expanded ? `Collapse ${node.name}` : `Expand ${node.name}`}
          onClick={() => onToggleExpand(node.id)}
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center text-slate-400 sm:mt-0 ${!hasChildren ? 'invisible' : 'hover:text-indigo-700'}`}
        >
          {expanded ? '⌄' : '›'}
        </button>
        <button type="button" onClick={handleSelect}         className="flex min-w-0 flex-1 items-start gap-2.5 text-left transition-colors sm:items-center sm:gap-3">
          <span className={`tree-dot tree-dot-${node.node_type} mt-1.5 sm:mt-0`} />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-3">
            <span className="break-words text-sm font-medium leading-snug text-slate-800 sm:truncate">{node.name}</span>
            <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400 sm:ml-auto sm:shrink-0">
              {labelForType(node.node_type)}
            </span>
          </span>
        </button>
      </div>
      {expanded && hasChildren && (
        <div role="group" className="ml-2 border-l border-slate-200/80 pl-1 sm:ml-3">
          {node.children.map((child) => (
            <TreeNodeView
              key={child.id}
              node={child}
              selectedId={selectedId}
              expandedIds={expandedIds}
              onToggleExpand={onToggleExpand}
              onSelect={onSelect}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  )
}

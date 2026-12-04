import { labelForType } from '../api'

function NodeDetailsContent({ node, path, onSelectNode }) {
  return (
    <>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">Selected node</p>
      <h2 className="mt-3 break-words text-xl font-semibold text-slate-950">{node.name}</h2>
      <span className="mt-3 inline-block rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
        {labelForType(node.node_type)}
      </span>
      <div className="mt-7 border-t border-slate-100 pt-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Academic path</p>
        <div className="mt-3 space-y-2">
          {path.map((item, index) => {
            const isCurrent = index === path.length - 1
            return (
              <div key={item.id} className="flex items-start gap-2 text-sm">
                <span className="text-slate-300">{isCurrent ? '└' : '├'}</span>
                {onSelectNode && !isCurrent ? (
                  <button
                    type="button"
                    onClick={() => onSelectNode(item)}
                    className="text-left text-slate-500 underline-offset-2 hover:text-indigo-700 hover:underline"
                  >
                    {item.name}
                  </button>
                ) : (
                  <span className={isCurrent ? 'font-semibold text-slate-800' : 'text-slate-500'}>{item.name}</span>
                )}
              </div>
            )
          })}
        </div>
      </div>
      {Object.keys(node.metadata || {}).length > 0 && (
        <div className="mt-7 border-t border-slate-100 pt-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Details</p>
          <dl className="mt-3 space-y-2">
            {Object.entries(node.metadata).map(([key, value]) => (
              <div key={key} className="flex justify-between gap-4 text-sm">
                <dt className="capitalize text-slate-500">{key.replaceAll('_', ' ')}</dt>
                <dd className="text-right font-medium text-slate-800">{String(value)}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </>
  )
}

export function NodeDetails({ node, path, onSelectNode, mobileOpen = false, onCloseMobile }) {
  if (!node) {
    return (
      <aside className="hidden border border-dashed border-slate-300 p-6 text-sm text-slate-500 lg:block">
        Select a node from the hierarchy to inspect it.
      </aside>
    )
  }

  return (
    <>
      <aside className="hidden self-start rounded-lg border border-slate-200/80 bg-white p-6 shadow-sm lg:block">
        <NodeDetailsContent node={node} path={path} onSelectNode={onSelectNode} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-slate-950/40 lg:hidden" onClick={onCloseMobile}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={node.name}
            className="max-h-[82vh] w-full overflow-y-auto rounded-t-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Node details</span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="rounded px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Close
              </button>
            </div>
            <NodeDetailsContent node={node} path={path} onSelectNode={onSelectNode} />
          </div>
        </div>
      )}
    </>
  )
}

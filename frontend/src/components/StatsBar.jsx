export function StatsBar({ stats }) {
  return (
    <div className="mt-7 grid grid-cols-2 overflow-hidden rounded-lg border border-slate-200/80 bg-white shadow-sm sm:grid-cols-3 lg:grid-cols-6">
      {['department', 'programme', 'level', 'semester', 'course'].map((key) => (
        <div key={key} className="border-b border-r border-slate-100 px-4 py-4 sm:border-b-0">
          <p className="text-xl font-semibold text-slate-950">{stats[key] || 0}</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">{key}s</p>
        </div>
      ))}
      <div className="px-4 py-4">
        <p className="text-xl font-semibold text-indigo-700">{stats.total}</p>
        <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">total nodes</p>
      </div>
    </div>
  )
}

export function LoadingState({ text }) {
  return <div className="border border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500">{text}</div>
}

export function ErrorState({ message }) {
  return (
    <div className="border border-red-200 bg-red-50 px-6 py-5 text-sm text-red-700">
      <p className="font-semibold">Unable to load this directory</p>
      <p className="mt-1">{message}</p>
    </div>
  )
}

export function EmptyState({ text }) {
  return <div className="border border-dashed border-slate-300 px-6 py-12 text-center text-sm text-slate-500">{text}</div>
}

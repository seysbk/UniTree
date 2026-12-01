export function LoadingState({ text }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-center gap-2 border border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500"
    >
      <span
        aria-hidden="true"
        className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-700"
      />
      <span className="break-words">{text}</span>
    </div>
  )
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

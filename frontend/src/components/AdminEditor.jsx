/* oxlint-disable react(set-state-in-effect), react-hooks(exhaustive-deps) -- Form synchronization effect is intentional. */
import { useEffect, useState } from 'react'
import { adminRequest, labelForType } from '../api'
import { allowedChildren, buildCourseMetadata, extractCourseForm } from '../appLogic'

const emptyCourse = { code: '', credits: '', category: 'Core', description: '' }

export function AdminEditor({ token, selected, onChanged }) {
  const [mode, setMode] = useState('add')
  const [form, setForm] = useState({ name: '', node_type: '', ...emptyCourse })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const parent = mode === 'add' ? selected : selected?.parent
  const typeOptions = mode === 'add'
    ? (selected ? allowedChildren[selected.node_type] || [] : ['university'])
    : (selected ? [selected.node_type] : [])
  const defaultAddType = typeOptions[0] || ''

  // Synchronize form fields when switching between add/edit modes or selecting another node.
  // oxlint-disable-next-line
  useEffect(() => {
    if (mode === 'edit' && selected) {
      setForm({ name: selected.name, node_type: selected.node_type, ...extractCourseForm(selected.metadata) })
    } else if (mode === 'add') {
      setForm({ name: '', node_type: defaultAddType, ...emptyCourse })
    }
  }, [mode, selected?.id, defaultAddType])

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const metadata = form.node_type === 'course' ? buildCourseMetadata(form) : {}
      const payload = { name: form.name, node_type: form.node_type, metadata }
      if (mode === 'add' && parent?.id) payload.parent_id = parent.id
      if (mode === 'add') {
        await adminRequest('/nodes/', token, { method: 'POST', body: JSON.stringify(payload) })
      } else {
        await adminRequest(`/nodes/${selected.id}/`, token, { method: 'PATCH', body: JSON.stringify(payload) })
      }
      await onChanged()
      setForm({ name: '', node_type: defaultAddType, ...emptyCourse })
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setSaving(false)
    }
  }

  const deleteSelected = async () => {
    if (!selected || selected.node_type === 'university' || !window.confirm(`Delete ${selected.name} and its descendants?`)) {
      return
    }
    setSaving(true)
    setError('')
    try {
      await adminRequest(`/nodes/${selected.id}/`, token, { method: 'DELETE' })
      await onChanged()
    } catch (deleteError) {
      setError(deleteError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <aside className="min-w-0 w-full self-start rounded-lg border border-slate-200/80 bg-white p-6 shadow-sm">
      <div className="flex border-b border-slate-100">
        <button
          type="button"
          onClick={() => setMode('add')}
          className={`border-b-2 px-3 pb-3 text-sm font-semibold ${mode === 'add' ? 'border-indigo-700 text-indigo-700' : 'border-transparent text-slate-400'}`}
        >
          Add node
        </button>
        <button
          type="button"
          disabled={!selected}
          onClick={() => setMode('edit')}
          className={`border-b-2 px-3 pb-3 text-sm font-semibold ${mode === 'edit' ? 'border-indigo-700 text-indigo-700' : 'border-transparent text-slate-400 disabled:opacity-50'}`}
        >
          Edit node
        </button>
      </div>
      <p className="mt-5 break-words text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">
        {mode === 'add' ? 'Create academic node' : 'Edit selected node'}
      </p>
      {mode === 'add' && (
        <p className="mt-2 min-w-0 break-words text-sm text-slate-500">
          Parent: <span className="break-words font-semibold text-slate-700">{parent?.name || 'New university'}</span>
        </p>
      )}
      {error && <div className="mt-4 min-w-0 break-words rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
      {(mode === 'add' && !typeOptions.length) || (mode === 'edit' && !selected) ? (
        <p className="mt-6 break-words text-sm leading-6 text-slate-500">
          {mode === 'add'
            ? 'Courses cannot contain children. Select another node to add a new branch.'
            : 'Select a node in the hierarchy to edit it.'}
        </p>
      ) : (
        <form onSubmit={submit} className="mt-5 min-w-0 space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Name
            <input
              required
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-indigo-700 focus:ring-2 focus:ring-indigo-100"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Node type
            <select
              required
              value={form.node_type}
              onChange={(event) => setForm({ ...form, node_type: event.target.value })}
              className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-indigo-700 focus:ring-2 focus:ring-indigo-100"
            >
              {typeOptions.map((type) => (
                <option key={type} value={type}>{labelForType(type)}</option>
              ))}
            </select>
          </label>
          {form.node_type === 'course' && (
            <div className="space-y-3 rounded-md border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Course details</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block text-xs font-medium text-slate-700">
                  Course code
                  <input
                    value={form.code}
                    onChange={(event) => setForm({ ...form, code: event.target.value })}
                    placeholder="CSC 201"
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm outline-none transition focus:border-indigo-700 focus:ring-2 focus:ring-indigo-100"
                  />
                </label>
                <label className="block text-xs font-medium text-slate-700">
                  Credit hours
                  <input
                    type="number"
                    min="0"
                    max="24"
                    value={form.credits}
                    onChange={(event) => setForm({ ...form, credits: event.target.value })}
                    placeholder="3"
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm outline-none transition focus:border-indigo-700 focus:ring-2 focus:ring-indigo-100"
                  />
                </label>
              </div>
              <label className="block text-xs font-medium text-slate-700">
                Category
                <select
                  value={form.category}
                  onChange={(event) => setForm({ ...form, category: event.target.value })}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm outline-none transition focus:border-indigo-700 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="Core">Core</option>
                  <option value="Elective">Elective</option>
                </select>
              </label>
              <label className="block text-xs font-medium text-slate-700">
                Description
                <textarea
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                  rows="2"
                  placeholder="Brief course summary"
                  className="mt-1 block w-full max-w-full resize-y rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm outline-none transition focus:border-indigo-700 focus:ring-2 focus:ring-indigo-100"
                />
              </label>
            </div>
          )}
          <button
            disabled={saving}
            className="w-full rounded-md bg-indigo-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-800 disabled:opacity-60"
          >
            {saving ? 'Saving…' : mode === 'add' ? 'Add node' : 'Save changes'}
          </button>
        </form>
      )}
      {mode === 'edit' && selected && selected.node_type !== 'university' && (
        <button
          type="button"
          disabled={saving}
          onClick={deleteSelected}
          className="mt-6 w-full border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
        >
          Delete node and descendants
        </button>
      )}
    </aside>
  )
}

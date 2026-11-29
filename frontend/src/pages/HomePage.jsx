import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getJson, labelForType } from '../api'
import { filterUniversities } from '../appLogic'
import { EmptyState, ErrorState, LoadingState } from '../components/States'

function UniversityCard({ university }) {
  return (
    <Link
      to={`/universities/${university.id}`}
      className="group overflow-hidden border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
    >
      <div className="p-6">
        <div className="mb-10 flex items-start justify-between">
          <span className="rounded bg-indigo-50 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-indigo-700">
            University
          </span>
          <span className="text-xl text-slate-300 transition group-hover:text-indigo-700">↗</span>
        </div>
        <h3 className="text-lg font-semibold text-slate-950">{university.name}</h3>
        <p className="mt-2 text-sm text-slate-500">Open academic structure</p>
      </div>
    </Link>
  )
}

export function HomePage() {
  const [universities, setUniversities] = useState([])
  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [state, setState] = useState({ loading: true, error: '' })

  useEffect(() => {
    getJson('/universities/')
      .then((data) => {
        setUniversities(data)
        setState({ loading: false, error: '' })
      })
      .catch((error) => setState({ loading: false, error: error.message }))
  }, [])

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) return
    let active = true
    const timer = setTimeout(() => {
      setSearching(true)
      getJson(`/search/?q=${encodeURIComponent(trimmed)}`)
        .then((data) => {
          if (active) setSearchResults(data)
        })
        .catch(() => {
          if (active) setSearchResults([])
        })
        .finally(() => {
          if (active) setSearching(false)
        })
    }, 200)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [query])

  const handleQueryChange = (event) => {
    const nextQuery = event.target.value
    setQuery(nextQuery)
    if (nextQuery.trim().length < 2) {
      setSearchResults([])
      setSearching(false)
    }
  }

  const filteredUniversities = useMemo(() => filterUniversities(universities, query), [query, universities])

  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:py-24">
          <div>
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.24em] text-indigo-700">
              University academic structure explorer
            </p>
            <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-6xl">
              Find your place in the academic tree.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
              Browse universities, departments, programmes and courses through one clear, connected hierarchy.
            </p>
            <a
              href="#universities"
              className="mt-8 inline-flex items-center gap-2 rounded-md bg-indigo-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-800"
            >
              Browse universities <span aria-hidden="true">↓</span>
            </a>
          </div>
          <div className="academic-mark hidden items-center justify-center lg:flex">
            <div className="relative h-64 w-64 rounded-full border border-indigo-100 bg-indigo-50/60">
              <div className="absolute left-1/2 top-8 h-14 w-14 -translate-x-1/2 rounded-xl bg-indigo-950 p-3 text-center text-xs font-bold text-white shadow-lg">
                UNI
              </div>
              <div className="absolute left-8 top-32 h-px w-48 bg-indigo-200" />
              <div className="absolute bottom-9 left-8 h-12 w-12 rounded-lg border border-indigo-200 bg-white" />
              <div className="absolute bottom-9 left-1/2 h-12 w-12 -translate-x-1/2 rounded-lg border border-indigo-200 bg-white" />
              <div className="absolute bottom-9 right-8 h-12 w-12 rounded-lg border border-indigo-200 bg-white" />
              <div className="absolute left-1/2 top-[4.5rem] h-16 w-px bg-indigo-200" />
            </div>
          </div>
        </div>
      </section>

      <section id="universities" className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-indigo-700">Directory</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">Available universities</h2>
            <p className="mt-2 text-sm text-slate-500">
              Select a university to explore its academic structure, or search across courses and programmes.
            </p>
          </div>
          {!state.loading && !state.error && (
            <div className="text-sm text-slate-400">
              {universities.length} {universities.length === 1 ? 'university' : 'universities'}
            </div>
          )}
        </div>

        <label className="relative mb-8 block max-w-xl">
          <span className="sr-only">Search universities, programmes or courses</span>
          <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-400">⌕</span>
          <input
            value={query}
            onChange={handleQueryChange}
            placeholder="Search universities, departments, programmes or courses"
            className="w-full rounded-md border border-slate-300 bg-white py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-700 focus:ring-2 focus:ring-indigo-100"
          />
        </label>

        {query.trim().length >= 2 && (
          <div className="mb-10 border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-950">Tree search results</h3>
              <span className="text-xs text-slate-400">
                {searching ? 'Traversing trees…' : `${searchResults.length} match${searchResults.length === 1 ? '' : 'es'}`}
              </span>
            </div>
            {!searching && searchResults.length === 0 ? (
              <p className="text-sm text-slate-500">No academic nodes match "{query.trim()}".</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {searchResults.slice(0, 12).map((item) => (
                  <Link
                    key={item.id}
                    to={`/universities/${item.university_id}?node=${item.id}`}
                    className="flex flex-col gap-1 py-3 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="break-words text-sm font-medium text-slate-900">
                        {item.metadata?.code ? `${item.metadata.code} · ${item.name}` : item.name}
                      </p>
                      <p className="break-words text-xs text-slate-400">{(item.path || []).join(' › ')}</p>
                    </div>
                    <span className="self-start rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:self-center">
                      {labelForType(item.node_type)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {state.loading && <LoadingState text="Loading universities…" />}
        {state.error && <ErrorState message={state.error} />}
        {!state.loading && !state.error && filteredUniversities.length === 0 && (
          <EmptyState text={query ? 'No universities match your search.' : 'No universities have been added yet.'} />
        )}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredUniversities.map((university) => (
            <UniversityCard key={university.id} university={university} />
          ))}
        </div>
      </section>
    </>
  )
}

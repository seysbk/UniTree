import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getJson, labelForType } from '../api'
import { filterUniversities } from '../appLogic'
import { EmptyState, ErrorState, LoadingState } from '../components/States'

function UniversityCard({ university }) {
  return (
    <Link
      to={`/universities/${university.id}`}
      className="group overflow-hidden rounded-lg border border-slate-200/80 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
    >
      <div className="p-6 sm:p-7">
        <div className="mb-9 flex items-start justify-between">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-indigo-700">
            University
          </span>
          <span aria-hidden="true" className="text-xl text-slate-300 transition-colors group-hover:text-indigo-700">↗</span>
        </div>
        <h3 className="text-lg font-semibold text-slate-950">{university.name}</h3>
        <p className="mt-2 text-sm text-slate-500">Explore its academic structure</p>
        <span className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-indigo-700">
          Explore directory <span aria-hidden="true">→</span>
        </span>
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
      <section className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:py-20 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <p className="page-kicker mb-5">
              The academic directory
            </p>
            <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.045em] text-slate-950 sm:text-6xl">
              Every academic path, <span className="text-indigo-800">clearly connected.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              Explore universities, departments, programmes and courses through a thoughtful, connected hierarchy.
            </p>
            <a
              href="#universities"
              className="mt-8 inline-flex items-center gap-3 rounded-md bg-indigo-950 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800 hover:shadow-md"
            >
              Browse universities <span aria-hidden="true" className="text-indigo-200">↓</span>
            </a>
            <p className="mt-5 text-xs font-medium tracking-wide text-slate-400">
              A clearer view of how academic communities fit together.
            </p>
          </div>
          <div className="academic-mark relative hidden min-h-[21rem] overflow-hidden rounded-xl border border-indigo-900/10 p-7 shadow-lg lg:block">
            <div className="absolute left-7 top-7 text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-100/60">
              One connected structure
            </div>
            <svg
              aria-hidden="true"
              viewBox="0 0 480 260"
              className="absolute inset-x-7 bottom-5 h-[78%] w-[calc(100%-3.5rem)]"
              fill="none"
            >
              <path d="M240 62V105M240 105H88V166M240 105V166M240 105H392V166" stroke="#818CF8" strokeOpacity=".5" strokeWidth="1.5" />
              <circle cx="240" cy="105" r="3" fill="#A5B4FC" />
              <circle cx="88" cy="166" r="3" fill="#A5B4FC" />
              <circle cx="240" cy="166" r="3" fill="#A5B4FC" />
              <circle cx="392" cy="166" r="3" fill="#A5B4FC" />
            </svg>
            <div className="absolute left-1/2 top-[4.2rem] -translate-x-1/2 rounded-lg border border-indigo-300/30 bg-indigo-900 px-5 py-3 text-center shadow-lg">
              <span className="block text-[9px] font-bold uppercase tracking-[0.18em] text-indigo-200">Root</span>
              <span className="mt-1 block text-sm font-semibold text-white">University</span>
            </div>
            <div className="absolute bottom-8 left-5 right-5 grid grid-cols-3 gap-2">
              {['Faculties', 'Departments', 'Programmes'].map((label) => (
                <div key={label} className="rounded-lg border border-white/10 bg-white/[0.06] px-2 py-3 text-center backdrop-blur-sm">
                  <span className="mx-auto mb-2 block h-2 w-2 rounded-full bg-indigo-300" />
                  <span className="text-[10px] font-medium text-indigo-50/90">{label}</span>
                </div>
              ))}
            </div>
            <div className="absolute bottom-3 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-white/20" />
          </div>
        </div>
      </section>

      <section id="universities" className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-16">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="page-kicker">Directory</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Find a university</h2>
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
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-lg text-slate-400">⌕</span>
          <input
            value={query}
            onChange={handleQueryChange}
            placeholder="Search universities, departments, programmes or courses"
            className="w-full rounded-lg border border-slate-300/90 bg-white py-3 pl-11 pr-4 text-sm shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-700 focus:ring-2 focus:ring-indigo-100"
          />
        </label>

        {query.trim().length >= 2 && (
          <div className="mb-10 rounded-lg border border-slate-200/80 bg-white p-5 shadow-sm">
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
                    className="flex flex-col gap-1 rounded-md px-2 py-3 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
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

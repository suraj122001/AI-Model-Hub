
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from './services/api'

interface DashboardSummary {
  total_providers: number
  total_categories: number
  total_models: number
  total_pricing_records: number
  total_benchmarks: number
  total_data_sources: number
}

interface AIModel {
  id: number
  name: string
  slug: string
  model_identifier: string
  provider: number
  provider_name: string
  description: string
  model_type: string
  context_window: number | null
  input_modalities: string[]
  output_modalities: string[]
  supports_api: boolean
  is_open_weights: boolean
  license_name: string
  official_url: string
  documentation_url: string
  categories: string[]
}

interface Category {
  id: number
  name: string
  slug: string
}

function App() {
  const navigate = useNavigate()

  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [models, setModels] = useState<AIModel[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedProvider, setSelectedProvider] = useState('all')
  const [selectedModelIds, setSelectedModelIds] = useState<number[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [summaryResponse, modelsResponse, categoriesResponse] =
          await Promise.all([
            api.get('dashboard/summary/'),
            api.get('models/'),
            api.get('categories/'),
          ])

        setSummary(summaryResponse.data)
        setModels(modelsResponse.data)
        setCategories(categoriesResponse.data)
      } catch (err) {
        console.error('Dashboard loading error:', err)
        setError('Unable to load AI Model Hub data. Check that Django is running.')
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  const providers = useMemo(
    () => [...new Set(models.map(model => model.provider_name))].sort(),
    [models]
  )

  const filteredModels = useMemo(() => {
    return models.filter(model => {
      const searchTerm = search.toLowerCase()

      const matchesSearch =
        model.name.toLowerCase().includes(searchTerm) ||
        model.provider_name.toLowerCase().includes(searchTerm) ||
        model.description.toLowerCase().includes(searchTerm) ||
        model.model_type.toLowerCase().includes(searchTerm)

      const matchesCategory =
        selectedCategory === 'all' ||
        model.categories.includes(selectedCategory)

      const matchesProvider =
        selectedProvider === 'all' ||
        model.provider_name === selectedProvider

      return matchesSearch && matchesCategory && matchesProvider
    })
  }, [models, search, selectedCategory, selectedProvider])

  const toggleModelSelection = (modelId: number, checked: boolean) => {
    setSelectedModelIds(current => {
      if (checked) {
        if (current.includes(modelId) || current.length >= 3) {
          return current
        }
        return [...current, modelId]
      }

      return current.filter(id => id !== modelId)
    })
  }

  const compareSelectedModels = () => {
    const params = new URLSearchParams()

    selectedModelIds.forEach(id => {
      params.append('id', String(id))
    })

    navigate(`/compare?${params.toString()}`)
  }

  const stats = [
    { label: 'AI Providers', value: summary?.total_providers ?? 0 },
    { label: 'AI Models', value: summary?.total_models ?? 0 },
    { label: 'Categories', value: summary?.total_categories ?? 0 },
    { label: 'Pricing Records', value: summary?.total_pricing_records ?? 0 },
    { label: 'Benchmarks', value: summary?.total_benchmarks ?? 0 },
    { label: 'Data Sources', value: summary?.total_data_sources ?? 0 },
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        Loading AI Model Hub...
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center gap-4 p-6">
        <h1 className="text-2xl font-bold">Connection Error</h1>
        <p className="text-slate-400">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="bg-blue-600 px-5 py-2 rounded-lg"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 bg-slate-900">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold">
              AI Model <span className="text-blue-400">Hub</span>
            </h1>
            <p className="text-sm text-slate-400">
              Discover. Compare. Evaluate.
            </p>
          </div>
          <span className="text-sm text-emerald-400">
            ● Live database connection
          </span>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-6 py-10">
        <div className="mb-9">
          <h2 className="text-3xl md:text-4xl font-bold mb-3">
            Discover the right AI model
          </h2>
          <p className="text-slate-400">
            Explore AI models from different providers and find the right
            technology for your application.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-12">
          {stats.map(stat => (
            <div
              key={stat.label}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5"
            >
              <p className="text-xs text-slate-400 mb-3">{stat.label}</p>
              <p className="text-3xl font-bold">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col md:flex-row justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold">Explore AI Models</h2>
            <p className="text-sm text-slate-400 mt-1">
              {filteredModels.length} models found
            </p>
          </div>

          <input
            type="text"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Search models or providers..."
            className="w-full md:w-80 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <select
            value={selectedCategory}
            onChange={event => setSelectedCategory(event.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-3"
          >
            <option value="all">All categories</option>
            {categories.map(category => (
              <option key={category.id} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            value={selectedProvider}
            onChange={event => setSelectedProvider(event.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-3"
          >
            <option value="all">All providers</option>
            {providers.map(provider => (
              <option key={provider} value={provider}>
                {provider}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <p className="font-semibold">Model comparison</p>
            <p className="text-sm text-slate-400 mt-1">
              Select 2 or 3 models to compare their specifications, pricing and benchmarks.
            </p>
            <p className="text-sm text-blue-400 mt-2">
              {selectedModelIds.length} of 3 models selected
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setSelectedModelIds([])}
              disabled={selectedModelIds.length === 0}
              className="px-4 py-3 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Clear selection
            </button>

            <button
              type="button"
              onClick={compareSelectedModels}
              disabled={selectedModelIds.length < 2}
              className="px-5 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 font-semibold disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed"
            >
              Compare Selected ({selectedModelIds.length})
            </button>
          </div>
        </div>

        {filteredModels.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center">
            <h3 className="text-xl font-semibold">No models found</h3>
            <p className="text-slate-400 mt-2">
              Try another search or change your filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredModels.map(model => {
              const isSelected = selectedModelIds.includes(model.id)
              const selectionLimitReached = selectedModelIds.length >= 3

              return (
                <article
                  key={model.id}
                  className={`bg-slate-900 border rounded-xl p-6 transition flex flex-col ${
                    isSelected
                      ? 'border-blue-500'
                      : 'border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="flex justify-between items-center gap-3 mb-5">
                    <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        disabled={!isSelected && selectionLimitReached}
                        onChange={event =>
                          toggleModelSelection(model.id, event.target.checked)
                        }
                        className="h-4 w-4 accent-blue-500"
                      />
                      Compare this model
                    </label>

                    {isSelected && (
                      <span className="text-xs bg-blue-950 text-blue-300 px-3 py-1 rounded-full">
                        Selected
                      </span>
                    )}
                  </div>

                  <Link
                    to={`/models/${model.id}`}
                    className="group block flex-1 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    aria-label={`View details for ${model.name}`}
                  >
                    <div className="flex justify-between items-start gap-3 mb-4">
                      <div>
                        <p className="text-sm text-blue-400 font-medium">
                          {model.provider_name}
                        </p>
                        <h3 className="text-xl font-bold mt-1 group-hover:text-blue-400 transition">
                          {model.name}
                        </h3>
                      </div>
                      <span className="text-xs bg-slate-800 text-slate-300 px-3 py-1 rounded-full">
                        {model.model_type}
                      </span>
                    </div>

                    <p className="text-sm text-slate-400 leading-6 mb-5">
                      {model.description || 'Description not yet available.'}
                    </p>

                    <div className="text-sm space-y-2 mb-5">
                      <p>
                        <span className="text-slate-500">Context window:</span>{' '}
                        {model.context_window?.toLocaleString() ?? 'Not specified'}
                      </p>
                      <p>
                        <span className="text-slate-500">API support:</span>{' '}
                        {model.supports_api ? 'Yes' : 'No'}
                      </p>
                      <p>
                        <span className="text-slate-500">Open weights:</span>{' '}
                        {model.is_open_weights ? 'Yes' : 'No'}
                      </p>
                      <p>
                        <span className="text-slate-500">License:</span>{' '}
                        {model.license_name || 'Not specified'}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-5">
                      {model.categories.map(category => (
                        <span
                          key={category}
                          className="text-xs bg-blue-950 text-blue-300 px-3 py-1 rounded-full"
                        >
                          {category}
                        </span>
                      ))}
                    </div>

                    <span className="inline-flex items-center gap-2 text-sm font-medium text-blue-400">
                      View full model details
                      <span aria-hidden="true">→</span>
                    </span>
                  </Link>

                  <div className="flex flex-wrap gap-4 border-t border-slate-800 pt-4 mt-5">
                    {model.official_url && (
                      <a
                        href={model.official_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm text-blue-400 hover:text-blue-300"
                      >
                        Official website ↗
                      </a>
                    )}
                    {model.documentation_url && (
                      <a
                        href={model.documentation_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm text-blue-400 hover:text-blue-300"
                      >
                        Documentation ↗
                      </a>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <footer className="border-t border-slate-800 py-6 text-center text-sm text-slate-500">
        AI Model Hub · Discover and evaluate AI models
      </footer>
    </main>
  )
}

export default App

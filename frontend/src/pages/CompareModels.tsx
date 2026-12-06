
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../services/api'

interface PricingRecord {
  id: number
  billing_unit: string
  price: string
  currency: string
  effective_from: string | null
  source_url: string
  verified_at: string | null
}

interface BenchmarkResult {
  id: number
  benchmark_name: string
  score: string
  score_unit: string
  dataset: string
  methodology: string
  result_type: string
  source_url: string
  tested_at: string | null
}

interface AIModel {
  id: number
  name: string
  provider_name: string
  description: string
  model_type: string
  context_window: number | null
  input_modalities: string[]
  output_modalities: string[]
  supports_api: boolean
  is_open_weights: boolean
  license_name: string
  categories: string[]
  pricing_records: PricingRecord[]
  benchmark_results: BenchmarkResult[]
}

function formatDate(value: string | null) {
  if (!value) return 'Not specified'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString()
}

function formatLabel(value: string) {
  return value ? value.replaceAll('_', ' ') : 'Not specified'
}

export default function CompareModels() {
  const [searchParams] = useSearchParams()
  const [models, setModels] = useState<AIModel[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const ids = [...new Set(searchParams.getAll('id'))].slice(0, 3)
  const idsKey = ids.join(',')

  useEffect(() => {
    let cancelled = false

    async function loadModels() {
      setLoading(true)
      setError('')
      setModels([])

      if (ids.length < 2) {
        setError('Select at least two models to compare.')
        setLoading(false)
        return
      }

      try {
        const responses = await Promise.all(
          ids.map(id => api.get(`models/${id}/`))
        )

        if (!cancelled) {
          setModels(responses.map(response => response.data))
        }
      } catch (err) {
        console.error('Comparison loading error:', err)

        if (!cancelled) {
          setError('Unable to load comparison data. Please try again.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadModels()

    return () => {
      cancelled = true
    }
  }, [idsKey])

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        Loading comparison...
      </main>
    )
  }

  if (error) {
    return (
      <main className="min-h-screen bg-slate-950 text-white p-10">
        <h1 className="text-2xl font-bold">Model Comparison</h1>
        <p className="mt-4 text-red-400">{error}</p>
        <Link to="/" className="inline-block mt-6 text-blue-400">
          ← Back to model discovery
        </Link>
      </main>
    )
  }

  const specifications = [
    {
      label: 'Provider',
      value: (model: AIModel) => model.provider_name,
    },
    {
      label: 'Model type',
      value: (model: AIModel) => formatLabel(model.model_type),
    },
    {
      label: 'Context window',
      value: (model: AIModel) =>
        model.context_window != null
          ? `${model.context_window.toLocaleString()} tokens`
          : 'Not specified',
    },
    {
      label: 'Input modalities',
      value: (model: AIModel) =>
        model.input_modalities?.join(', ') || 'Not specified',
    },
    {
      label: 'Output modalities',
      value: (model: AIModel) =>
        model.output_modalities?.join(', ') || 'Not specified',
    },
    {
      label: 'API support',
      value: (model: AIModel) => model.supports_api ? 'Yes' : 'No',
    },
    {
      label: 'Open weights',
      value: (model: AIModel) => model.is_open_weights ? 'Yes' : 'No',
    },
    {
      label: 'License',
      value: (model: AIModel) => model.license_name || 'Not specified',
    },
    {
      label: 'Categories',
      value: (model: AIModel) => model.categories.join(', ') || 'None',
    },
  ]

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 bg-slate-900 px-6 py-5">
        <div className="mx-auto max-w-7xl">
          <Link to="/" className="text-sm text-blue-400 hover:text-blue-300">
            ← Back to model discovery
          </Link>

          <h1 className="mt-4 text-3xl font-bold">
            Compare <span className="text-blue-400">AI Models</span>
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Evaluate model specifications, pricing, sources and benchmarks side by side.
          </p>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">

        {/* MODEL OVERVIEW */}
        <div className="grid gap-4 md:grid-cols-3">
          {models.map(model => (
            <div
              key={model.id}
              className="rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <p className="text-sm text-blue-400">{model.provider_name}</p>

              <h2 className="mt-2 text-xl font-bold">{model.name}</h2>

              <p className="mt-3 text-sm text-slate-400 line-clamp-3">
                {model.description}
              </p>

              <Link
                to={`/models/${model.id}`}
                className="mt-4 inline-block text-sm text-blue-400 hover:underline"
              >
                View full details →
              </Link>
            </div>
          ))}
        </div>

        {/* SPECIFICATION COMPARISON */}
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-bold">
            Specification comparison
          </h2>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-900">
                <tr>
                  <th className="p-4 text-slate-400">Specification</th>

                  {models.map(model => (
                    <th key={model.id} className="p-4">
                      {model.name}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {specifications.map(spec => (
                  <tr key={spec.label} className="border-t border-slate-800">
                    <td className="p-4 font-medium text-slate-400">
                      {spec.label}
                    </td>

                    {models.map(model => (
                      <td key={model.id} className="p-4 text-slate-200">
                        {spec.value(model)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* PRICING COMPARISON */}
        <section className="mt-10">
          <h2 className="mb-2 text-xl font-bold">Pricing comparison</h2>

          <p className="mb-4 text-sm text-slate-400">
            Review recorded prices, their effective dates and available sources.
          </p>

          <div className="grid gap-4 md:grid-cols-3">
            {models.map(model => (
              <div
                key={model.id}
                className="rounded-xl border border-slate-800 bg-slate-900 p-5"
              >
                <h3 className="font-semibold">{model.name}</h3>

                {model.pricing_records.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-400">
                    No pricing records available.
                  </p>
                ) : (
                  <div className="mt-4 space-y-4">
                    {model.pricing_records.map(record => (
                      <div
                        key={record.id}
                        className="border-t border-slate-800 pt-3"
                      >
                        <p className="text-sm capitalize text-slate-400">
                          {formatLabel(record.billing_unit)}
                        </p>

                        <p className="mt-1 text-lg font-semibold">
                          {record.currency} {record.price}
                        </p>

                        <div className="mt-3 space-y-2 text-xs text-slate-400">
                          <p>
                            Effective from: {formatDate(record.effective_from)}
                          </p>

                          <p>
                            Verification timestamp: {formatDate(record.verified_at)}
                          </p>

                          <p>
                            Verification record: {' '}
                            <span className={record.verified_at ? 'text-emerald-400' : 'text-amber-400'}>
                              {record.verified_at ? 'Timestamp available' : 'Not recorded'}
                            </span>
                          </p>

                          {record.source_url ? (
                            <a
                              href={record.source_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-block text-blue-400 hover:underline"
                            >
                              View pricing source ↗
                            </a>
                          ) : (
                            <p className="text-amber-400">
                              Source link not provided.
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <p className="mt-4 text-xs text-slate-500">
            A verification timestamp only indicates that a timestamp is stored
            in the database. It does not independently establish that a price
            is current or accurate. Always check the provider's official pricing.
          </p>
        </section>

        {/* BENCHMARK COMPARISON */}
        <section className="mt-10">
          <h2 className="mb-2 text-xl font-bold">Benchmark comparison</h2>

          <p className="mb-4 text-sm text-slate-400">
            Review benchmark scores alongside datasets, methodologies and sources.
          </p>

          <div className="grid gap-4 md:grid-cols-3">
            {models.map(model => (
              <div
                key={model.id}
                className="rounded-xl border border-slate-800 bg-slate-900 p-5"
              >
                <h3 className="font-semibold">{model.name}</h3>

                {model.benchmark_results.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-400">
                    No benchmark results available.
                  </p>
                ) : (
                  <div className="mt-4 space-y-5">
                    {model.benchmark_results.map(result => (
                      <div
                        key={result.id}
                        className="border-t border-slate-800 pt-3"
                      >
                        <p className="text-sm font-semibold text-slate-300">
                          {result.benchmark_name}
                        </p>

                        <p className="mt-2 text-2xl font-bold text-blue-400">
                          {result.score} {result.score_unit}
                        </p>

                        <div className="mt-3 space-y-2 text-xs text-slate-400">
                          <p>
                            Result type: {formatLabel(result.result_type)}
                          </p>

                          <p>
                            Dataset: {result.dataset || 'Not specified'}
                          </p>

                          <p>
                            Methodology: {result.methodology || 'Not specified'}
                          </p>

                          <p>
                            Tested on: {formatDate(result.tested_at)}
                          </p>

                          {result.source_url ? (
                            <a
                              href={result.source_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-block text-blue-400 hover:underline"
                            >
                              View benchmark source ↗
                            </a>
                          ) : (
                            <p className="text-amber-400">
                              Source link not provided.
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Scores from different datasets, evaluation methods or testing
            conditions should not be treated as directly comparable.
          </p>
        </section>

      </section>

      <footer className="border-t border-slate-800 py-6 text-center text-sm text-slate-500">
        AI Model Hub · Discover and evaluate AI models
      </footer>
    </main>
  )
}

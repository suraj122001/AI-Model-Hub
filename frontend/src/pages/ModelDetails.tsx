
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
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

interface ModelDetails {
  id: number
  name: string
  slug: string
  model_identifier: string
  description: string
  provider_name: string
  model_type: string
  context_window: number | null
  input_modalities: string[]
  output_modalities: string[]
  supports_api: boolean
  is_open_weights: boolean
  license_name: string
  release_date: string | null
  official_url: string
  documentation_url: string
  categories: string[]
  pricing_records: PricingRecord[]
  benchmark_results: BenchmarkResult[]
}

function formatLabel(value: string) {
  return value.replaceAll('_', ' ').replace(/\b\w/g, char => char.toUpperCase())
}

export default function ModelDetails() {
  const { id } = useParams<{ id: string }>()
  const [model, setModel] = useState<ModelDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadModel() {
      try {
        setLoading(true)
        setError('')
        const response = await api.get(`models/${id}/`)
        setModel(response.data)
      } catch {
        setError('Unable to load model details. Please check the API and try again.')
      } finally {
        setLoading(false)
      }
    }

    if (id) loadModel()
  }, [id])

  if (loading) {
    return <main className="min-h-screen bg-slate-950 p-10 text-center text-white">Loading model details...</main>
  }

  if (error || !model) {
    return (
      <main className="min-h-screen bg-slate-950 p-10 text-white">
        <p className="text-red-400">{error || 'Model not found.'}</p>
        <Link to="/" className="mt-5 inline-block text-blue-400">← Back to models</Link>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-slate-100">
      <div className="mx-auto max-w-6xl">
        <Link to="/" className="text-sm text-blue-400 hover:text-blue-300">
          ← Back to model discovery
        </Link>

        <section className="mt-7 rounded-2xl border border-slate-800 bg-slate-900 p-7">
          <p className="text-sm font-medium text-blue-400">{model.provider_name}</p>
          <h1 className="mt-2 text-3xl font-bold">{model.name}</h1>
          <p className="mt-3 text-sm text-slate-400">{model.model_identifier}</p>
          <p className="mt-5 max-w-4xl leading-7 text-slate-300">{model.description}</p>

          <div className="mt-6 flex flex-wrap gap-2">
            {model.categories.map(category => (
              <span key={category} className="rounded-full bg-blue-950 px-3 py-1 text-xs text-blue-300">
                {category}
              </span>
            ))}
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Info label="Model type" value={formatLabel(model.model_type)} />
            <Info label="Context window" value={model.context_window ? model.context_window.toLocaleString() + ' tokens' : 'Not specified'} />
            <Info label="API access" value={model.supports_api ? 'Supported' : 'Not specified'} />
            <Info label="Weights" value={model.is_open_weights ? 'Open weights' : 'Not open weights'} />
            <Info label="License" value={model.license_name || 'Not specified'} />
            <Info label="Input" value={model.input_modalities.join(', ') || 'Not specified'} />
            <Info label="Output" value={model.output_modalities.join(', ') || 'Not specified'} />
            <Info label="Release date" value={model.release_date || 'Not specified'} />
          </div>

          <div className="mt-7 flex flex-wrap gap-4">
            {model.official_url && (
              <a href={model.official_url} target="_blank" rel="noreferrer"
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold hover:bg-blue-500">
                Official model page ↗
              </a>
            )}
            {model.documentation_url && (
              <a href={model.documentation_url} target="_blank" rel="noreferrer"
                className="rounded-lg border border-slate-600 px-5 py-2.5 text-sm hover:bg-slate-800">
                Documentation ↗
              </a>
            )}
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-2xl font-bold">Pricing information</h2>
          <p className="mt-2 text-sm text-slate-400">
            Pricing records are displayed as stored in the database. Check the source and effective date before relying on a price.
          </p>

          {model.pricing_records.length === 0 ? (
            <EmptyState text="No pricing records have been added for this model yet." />
          ) : (
            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-900 text-slate-400">
                  <tr>
                    <th className="p-4">Billing unit</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Effective from</th>
                    <th className="p-4">Source</th>
                  </tr>
                </thead>
                <tbody>
                  {model.pricing_records.map(record => (
                    <tr key={record.id} className="border-t border-slate-800">
                      <td className="p-4">{formatLabel(record.billing_unit)}</td>
                      <td className="p-4 font-semibold">{record.currency} {record.price}</td>
                      <td className="p-4">{record.effective_from || 'Not specified'}</td>
                      <td className="p-4">
                        {record.source_url ? (
                          <a href={record.source_url} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">View source ↗</a>
                        ) : 'Not provided'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-bold">Benchmark results</h2>
          <p className="mt-2 text-sm text-slate-400">
            Scores are shown with their recorded evaluation type, methodology and source.
          </p>

          {model.benchmark_results.length === 0 ? (
            <EmptyState text="No benchmark results have been added for this model yet." />
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {model.benchmark_results.map(result => (
                <article key={result.id} className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                  <h3 className="font-semibold">{result.benchmark_name}</h3>
                  <p className="mt-3 text-3xl font-bold text-blue-400">
                    {result.score} <span className="text-base text-slate-400">{result.score_unit}</span>
                  </p>
                  <p className="mt-3 text-sm text-slate-400">Dataset: {result.dataset || 'Not specified'}</p>
                  <p className="mt-1 text-sm text-slate-400">Evaluation: {formatLabel(result.result_type)}</p>
                  <p className="mt-1 text-sm text-slate-400">Tested: {result.tested_at || 'Not specified'}</p>
                  {result.methodology && (
                    <p className="mt-3 text-sm leading-6 text-slate-300">{result.methodology}</p>
                  )}
                  {result.source_url && (
                    <a href={result.source_url} target="_blank" rel="noreferrer"
                      className="mt-4 inline-block text-sm text-blue-400 hover:underline">
                      Benchmark source ↗
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-2 text-sm font-medium text-slate-200">{value}</p>
    </div>
  )
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="mt-4 rounded-xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-400">
      {text}
    </div>
  )
}

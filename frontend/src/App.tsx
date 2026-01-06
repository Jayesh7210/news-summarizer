import { useState } from 'react'

type Article = {
  title: string
  description: string
  url: string
  source: string
}

function App() {
  const [query, setQuery] = useState('latest technology')
  const [articles, setArticles] = useState<Article[]>([])
  const [summary, setSummary] = useState('')
  const [language, setLanguage] = useState('en')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeArticleIndex, setActiveArticleIndex] = useState<number | null>(
    null,
  )

  const fetchAndSummarize = async () => {
    setIsLoading(true)
    setActiveArticleIndex(null)
    setError(null)
    try {

      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const res = await fetch(`${API_URL}/api/news/summarize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, language }),
      })
      if (!res.ok) {
        const message = await res.text()
        throw new Error(message || 'Failed to fetch news')
      }
      const data = await res.json()
      setArticles(data.articles ?? [])
      setSummary(data.summary ?? '')
    } catch (e) {
      console.error(e)
      setError('Unable to load news right now. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const speakSummary = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/news/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: summary, language }),
      })
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const audio = new Audio(url)
      audio.play()
    } catch (e) {
      console.error(e)
    }
  }

  const summarizeArticle = async (article: Article, index: number) => {
    setIsLoading(true)
    setError(null)
    setActiveArticleIndex(index)
    try {
      const res = await fetch(
        'http://localhost:8000/api/news/summarize-article',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: article.title,
            description: article.description,
            language,
          }),
        },
      )
      if (!res.ok) {
        const message = await res.text()
        throw new Error(message || 'Failed to summarize article')
      }
      const data = await res.json()
      setSummary(data.summary ?? '')
    } catch (e) {
      console.error(e)
      setError('Unable to summarize this article. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Background gradient */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,_#f97316_0,_transparent_45%),radial-gradient(circle_at_bottom,_#6366f1_0,_transparent_55%)] opacity-40" />

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-4">
        {/* Top nav */}
        <header className="z-10 flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 shadow-sm backdrop-blur-lg">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-500/90 text-xs font-bold text-white shadow-md shadow-orange-500/40">
              NS
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">
                News Summarizer
              </h1>
              <p className="text-xs text-slate-500">
                Live headlines · AI summaries · Translation · TTS ready
              </p>
            </div>
          </div>
          <div className="hidden text-xs text-slate-500 sm:block">
            Built with <span className="text-orange-500">React</span> ·{' '}
            <span className="text-orange-500">FastAPI</span> ·{' '}
            <span className="text-orange-500">NewsAPI</span>
          </div>
        </header>

        {/* Main content */}
        <main className="z-10 mt-5 flex flex-1 flex-col gap-5 pb-4">
          {/* Search + controls */}
          <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-xl shadow-slate-200/60">
            <div className="flex flex-col gap-4 md:flex-row md:items-end">
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Search topic or keywords
                  </label>
                  {articles.length > 0 && (
                    <span className="text-[11px] text-slate-400">
                      {articles.length} articles loaded
                    </span>
                  )}
                </div>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    🔍
                  </span>
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-9 py-2 text-sm outline-none ring-0 transition focus:border-orange-500 focus:ring-2 focus:ring-orange-400/40"
                    placeholder="e.g. global markets, AI breakthroughs, football transfers..."
                  />
                </div>
              </div>

              <div className="flex gap-3 md:w-72">
                <div className="w-32 space-y-2">
                  <label className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Language
                  </label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-400/40"
                  >
                    <option value="en">English</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                    <option value="de">German</option>
                    <option value="hi">Hindi</option>
                  </select>
                </div>

                <button
                  onClick={fetchAndSummarize}
                  disabled={isLoading}
                  className="flex-1 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-orange-500 via-amber-400 to-rose-400 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-orange-400/40 transition hover:from-orange-400 hover:via-amber-300 hover:to-rose-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Summarizing...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <span>Get News</span>
                      <span className="text-xs">↻</span>
                    </span>
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="mt-3 rounded-xl border border-red-500/30 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </div>
            )}
          </section>

          {/* Content panels */}
          <section className="grid flex-1 gap-4 md:grid-cols-[1.8fr,1.4fr]">
            {/* Articles list */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold tracking-wide text-slate-800">
                  Live Articles
                </h2>
                <span className="text-[11px] text-slate-500">
                  Powered by NewsAPI
                </span>
              </div>
              <div className="relative flex-1 overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90">
                <div className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-white via-white/60 to-transparent pointer-events-none" />
                <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white via-white/60 to-transparent pointer-events-none" />
                <div className="h-full space-y-3 overflow-auto p-4 pr-3">
                  {isLoading && articles.length === 0 ? (
                    <div className="space-y-3">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div
                          key={i}
                          className="animate-pulse rounded-xl border border-slate-200/70 bg-slate-100 p-3"
                        >
                          <div className="h-3 w-3/4 rounded bg-slate-200" />
                          <div className="mt-2 h-3 w-full rounded bg-slate-100" />
                          <div className="mt-1 h-3 w-5/6 rounded bg-slate-100" />
                        </div>
                      ))}
                    </div>
                  ) : articles.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center text-center text-sm text-slate-500">
                      <p className="mb-1">
                        No articles yet. Search a topic to load the latest
                        coverage.
                      </p>
                      <p className="text-xs text-slate-600">
                        Try something like{' '}
                        <span className="text-orange-500">
                          “AI in healthcare”
                        </span>{' '}
                        or{' '}
                        <span className="text-orange-500">
                          “global markets”
                        </span>
                        .
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {articles.map((a, i) => (
                        <li
                          key={i}
                          className={`group rounded-xl border p-3 transition hover:-translate-y-[1px] ${
                            activeArticleIndex === i
                              ? 'border-orange-500 bg-orange-50'
                              : 'border-slate-200/80 bg-white/90 hover:border-orange-400/80 hover:bg-orange-50'
                          }`}
                        >
                          <a
                            href={a.url}
                            target="_blank"
                            rel="noreferrer"
                            className="line-clamp-2 text-sm font-semibold text-slate-900 group-hover:text-orange-600"
                          >
                            {a.title}
                          </a>
                          {a.description && (
                            <p className="mt-1 line-clamp-3 text-xs text-slate-500">
                              {a.description}
                            </p>
                          )}
                          <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                            <span className="uppercase tracking-wide">
                              {a.source}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => summarizeArticle(a, i)}
                                className="rounded-full border border-orange-400/70 bg-orange-50 px-2.5 py-1 text-[10px] font-medium text-orange-700 shadow-sm hover:bg-orange-100"
                              >
                                Summarize
                              </button>
                              <a
                                href={a.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[11px] font-medium text-slate-500 hover:text-orange-600"
                              >
                                Read full ↗
                              </a>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>

            {/* Summary panel */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold tracking-wide text-slate-800">
                    AI Summary
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Condensed, {language.toUpperCase()}-friendly overview
                  </p>
                </div>
                <button
                  onClick={speakSummary}
                  disabled={!summary}
                  className="inline-flex items-center gap-1 rounded-full border border-orange-400/60 bg-orange-50 px-3 py-1 text-[11px] font-medium text-orange-700 shadow-sm shadow-orange-300/40 transition hover:bg-orange-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400"
                >
                  <span>▶</span>
                  <span>Listen</span>
                </button>
              </div>

              <div className="relative flex-1 overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90">
                <div className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-white via-white/60 to-transparent pointer-events-none" />
                <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white via-white/60 to-transparent pointer-events-none" />
                <div className="h-full overflow-auto p-4 text-sm leading-relaxed text-slate-800">
                  {isLoading && !summary ? (
                    <div className="space-y-3">
                      <div className="h-3 w-1/2 animate-pulse rounded bg-slate-200" />
                      <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
                      <div className="h-3 w-5/6 animate-pulse rounded bg-slate-100" />
                      <div className="h-3 w-2/3 animate-pulse rounded bg-slate-100" />
                    </div>
                  ) : summary ? (
                    <p className="whitespace-pre-line">{summary}</p>
                  ) : (
                    <div className="space-y-2 text-sm text-slate-500">
                      <p>
                        When you summarize, a concise overview of the latest
                        coverage will appear here.
                      </p>
                      <p className="text-xs text-slate-600">
                        Perfect for scanning complex stories in seconds before
                        diving into the full articles.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}

export default App

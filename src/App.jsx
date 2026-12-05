import { useEffect, useMemo, useState } from 'react'
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { ArrowDown, ArrowLeft, ArrowUpRight, Bookmark, Clapperboard, Compass, Film, Heart, Search, Sparkles, Star, X } from 'lucide-react'

const API = 'https://api.tvmaze.com'
const TRANSLATION_API = 'https://api.mymemory.translated.net/get'
const TRANSLATION_CACHE_KEY = 'radar-translations-pt-br'
const storedFavorites = () => {
  try { return JSON.parse(localStorage.getItem('radar-favorites') || '[]') } catch { return [] }
}
const plainText = (html = '') => html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim()
const yearOf = (show) => show.premiered?.slice(0, 4) || '—'
const genresOf = (show) => show.genres?.slice(0, 2).join(' · ') || 'Série'

function splitForTranslation(text, maxBytes = 430) {
  const encoder = new TextEncoder()
  const chunks = []
  let current = ''
  for (const word of text.split(/\s+/)) {
    const candidate = current ? `${current} ${word}` : word
    if (encoder.encode(candidate).length > maxBytes && current) {
      chunks.push(current)
      current = word
    } else {
      current = candidate
    }
  }
  if (current) chunks.push(current)
  return chunks
}

async function translateSynopsis(text, sourceLanguage, signal) {
  const languageCodes = { English: 'en', Japanese: 'ja', Spanish: 'es', French: 'fr', German: 'de', Italian: 'it', Portuguese: 'pt', Russian: 'ru', Korean: 'ko', Chinese: 'zh', Dutch: 'nl', Swedish: 'sv', Norwegian: 'no', Danish: 'da', Finnish: 'fi', Polish: 'pl', Greek: 'el', Hebrew: 'he', Hindi: 'hi', Turkish: 'tr', Arabic: 'ar', Thai: 'th', Czech: 'cs', Ukrainian: 'uk', Hungarian: 'hu', Vietnamese: 'vi', Romanian: 'ro' }
  const sourceCode = languageCodes[sourceLanguage]
  if (!sourceCode) throw new Error('Idioma de origem não reconhecido.')
  const translatedChunks = []
  for (const chunk of splitForTranslation(text)) {
    const params = new URLSearchParams({ q: chunk, langpair: `${sourceCode}|pt-BR` })
    const response = await fetch(`${TRANSLATION_API}?${params}`, { signal })
    if (!response.ok) throw new Error('Serviço de tradução indisponível.')
    const data = await response.json()
    if (Number(data.responseStatus) !== 200 || !data.responseData?.translatedText) throw new Error('Serviço de tradução indisponível.')
    translatedChunks.push(plainText(data.responseData.translatedText))
  }
  return translatedChunks.join(' ')
}

function Header({ query, onQuery, favoritesCount }) {
  const navigate = useNavigate()
  return <header className="topbar">
    <Link to="/" className="brand"><span className="brand-mark"><Compass size={19} strokeWidth={2.5} /></span><span>radar<span className="brand-period">.</span></span></Link>
    <form className="top-search" onSubmit={(e) => { e.preventDefault(); navigate(`/?q=${encodeURIComponent(query)}`) }}>
      <Search size={17} /><input value={query} onChange={(e) => onQuery(e.target.value)} placeholder="Buscar séries, gêneros..." aria-label="Buscar séries" />
      {query && <button className="clear-search" type="button" onClick={() => onQuery('')} aria-label="Limpar busca"><X size={15} /></button>}
      <kbd>↵</kbd>
    </form>
    <Link className="favorites-link" to="/favoritos"><Heart size={17} /><span>Minha lista</span><span className="favorite-count">{favoritesCount}</span></Link>
  </header>
}

function Poster({ show, className = '' }) {
  return <div className={`poster ${className}`}>
    {show.image?.medium ? <img src={show.image.original || show.image.medium} alt={`Pôster de ${show.name}`} loading="lazy" /> : <div className="poster-fallback"><Film size={30} /><span>{show.name}</span></div>}
    {show.rating?.average && <span className="rating"><Star size={12} fill="currentColor" /> {show.rating.average.toFixed(1)}</span>}
  </div>
}

function ShowCard({ show, favorite, onToggle }) {
  return <article className="show-card">
    <Link to={`/serie/${show.id}`} className="poster-link"><Poster show={show} /><span className="card-open"><ArrowUpRight size={17} /></span></Link>
    <div className="card-info"><div><h3><Link to={`/serie/${show.id}`}>{show.name}</Link></h3><p>{yearOf(show)} <span>·</span> {genresOf(show)}</p></div><button className={`save-button ${favorite ? 'saved' : ''}`} onClick={() => onToggle(show)} aria-label={favorite ? 'Remover dos favoritos' : 'Salvar nos favoritos'}><Bookmark size={17} fill={favorite ? 'currentColor' : 'none'} /></button></div>
  </article>
}

function Home({ query, favorites, onToggle }) {
  const [shows, setShows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setLoading(true); setError('')
      try {
        const url = query.trim() ? `${API}/search/shows?q=${encodeURIComponent(query.trim())}` : `${API}/shows?page=0`
        const response = await fetch(url, { signal: controller.signal })
        if (!response.ok) throw new Error('Não foi possível carregar as séries agora.')
        const data = await response.json()
        setShows(query.trim() ? data.map((item) => item.show) : data.filter((item) => item.image?.medium).slice(0, 24))
      } catch (err) { if (err.name !== 'AbortError') setError(err.message || 'Algo deu errado. Tente novamente.') }
      finally { if (!controller.signal.aborted) setLoading(false) }
    }, query.trim() ? 350 : 0)
    return () => { clearTimeout(timer); controller.abort() }
  }, [query])
  const title = query.trim() ? `Resultados para “${query}”` : 'Em alta no radar'
  return <main>
    <section className="hero"><div className="hero-grain" /><div className="hero-copy"><div className="eyebrow"><span className="live-dot" /> SEU PRÓXIMO PLAY COMEÇA AQUI</div><h1>Histórias que<br /><em>ficam com você.</em></h1><p>Um radar ligado em séries incríveis.<br className="desktop-break" /> Descubra, explore e salve as suas próximas favoritas.</p><a className="hero-cta" href="#catalogo">Explorar catálogo <ArrowDown size={16} /></a></div><div className="hero-art" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" /><div className="planet planet-back" /><div className="planet planet-front"><span>R</span></div><span className="spark spark-one">✳</span><span className="spark spark-two">✦</span><span className="art-label">ONDE SUA PRÓXIMA<br />HISTÓRIA TE ENCONTRA</span></div><div className="hero-index"><span>01</span><span className="index-line" /><span>DESCOBRIR</span></div></section>
    <section className="catalog section-wrap" id="catalogo"><div className="section-heading"><div><div className="eyebrow section-eyebrow"><Sparkles size={13} /> FEITO PARA SUA PRÓXIMA MARATONA</div><h2>{title}</h2><p>{query.trim() ? `${shows.length} ${shows.length === 1 ? 'série encontrada' : 'séries encontradas'}` : 'Uma seleção para começar a explorar.'}</p></div><span className="section-count">{String(shows.length).padStart(2, '0')} <span>SÉRIES</span></span></div>
      {loading ? <div className="state-message"><span className="loader" /> Buscando histórias para você...</div> : error ? <div className="state-message error-state">{error}<button onClick={() => window.location.reload()}>Tentar novamente</button></div> : shows.length ? <div className="show-grid">{shows.map((show) => <ShowCard key={show.id} show={show} favorite={favorites.some((item) => item.id === show.id)} onToggle={onToggle} />)}</div> : <div className="empty-state"><Search size={28} /><h3>Nenhuma série encontrada</h3><p>Tente buscar por outro título.</p></div>}
    </section><footer className="footer"><span>radar<span className="brand-period">.</span></span><span>Feito para quem ama boas histórias.</span><span>Dados por <a href="https://www.tvmaze.com/" target="_blank" rel="noreferrer">TVmaze</a></span></footer>
  </main>
}

function Favorites({ favorites, onToggle }) {
  return <main className="subpage section-wrap"><Link className="back-link" to="/"><ArrowLeft size={16} /> Voltar para descobrir</Link><div className="section-heading"><div><div className="eyebrow section-eyebrow"><Heart size={13} /> SUA COLEÇÃO PESSOAL</div><h2>Minha lista</h2><p>Séries que você guardou para assistir depois.</p></div><span className="section-count">{String(favorites.length).padStart(2, '0')} <span>SALVAS</span></span></div>{favorites.length ? <div className="show-grid">{favorites.map((show) => <ShowCard key={show.id} show={show} favorite onToggle={onToggle} />)}</div> : <div className="empty-state"><Bookmark size={28} /><h3>Sua lista está esperando</h3><p>Salve séries pelo ícone de marcador para encontrá-las aqui.</p><Link className="hero-cta" to="/">Explorar séries <ArrowUpRight size={16} /></Link></div>}<footer className="footer"><span>radar<span className="brand-period">.</span></span><span>Feito para quem ama boas histórias.</span><span>Dados por <a href="https://www.tvmaze.com/" target="_blank" rel="noreferrer">TVmaze</a></span></footer></main>
}

function Detail({ favorites, onToggle }) {
  const { id } = useParams()
  const [show, setShow] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [translatedSummary, setTranslatedSummary] = useState('')
  const [translationLoading, setTranslationLoading] = useState(false)
  const [translationError, setTranslationError] = useState(false)
  const [translationAttempt, setTranslationAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true); setShow(null)
    fetch(`${API}/shows/${id}`, { signal: controller.signal }).then((r) => { if (!r.ok) throw new Error(); return r.json() }).then(setShow).catch((e) => { if (e.name !== 'AbortError') setError(true) }).finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [id])
  useEffect(() => {
    if (!show?.summary) {
      setTranslatedSummary('')
      setTranslationError(false)
      setTranslationLoading(false)
      return undefined
    }
    const original = plainText(show.summary)
    if (!original) return undefined
    let cached = {}
    try { cached = JSON.parse(localStorage.getItem(TRANSLATION_CACHE_KEY) || '{}') } catch { cached = {} }
    if (cached[show.id]?.original === original) {
      setTranslatedSummary(cached[show.id].translated)
      setTranslationError(false)
      setTranslationLoading(false)
      return undefined
    }
    const controller = new AbortController()
    let timedOut = false
    const timeout = setTimeout(() => { timedOut = true; controller.abort() }, 12000)
    setTranslatedSummary('')
    setTranslationError(false)
    setTranslationLoading(true)
    translateSynopsis(original, show.language, controller.signal)
      .then((translated) => {
        setTranslatedSummary(translated)
        try {
          const nextCache = { ...cached, [show.id]: { original, translated } }
          const limitedCache = Object.fromEntries(Object.entries(nextCache).slice(-40))
          localStorage.setItem(TRANSLATION_CACHE_KEY, JSON.stringify(limitedCache))
        } catch { /* Cache storage is optional; the translation still appears. */ }
      })
      .catch(() => { if (!controller.signal.aborted || timedOut) setTranslationError(true) })
      .finally(() => { if (!controller.signal.aborted || timedOut) setTranslationLoading(false) })
    return () => { clearTimeout(timeout); controller.abort() }
  }, [show?.id, show?.language, show?.summary, translationAttempt])
  if (loading) return <main className="subpage detail-state"><span className="loader" /> Carregando detalhes...</main>
  if (error || !show) return <main className="subpage detail-state"><p>Não encontramos essa série.</p><Link className="back-link" to="/"><ArrowLeft size={16} /> Voltar</Link></main>
  const isFavorite = favorites.some((item) => item.id === show.id)
  const originalSummary = plainText(show.summary)
  const summaryText = translationLoading ? 'Traduzindo sinopse para português brasileiro…' : translationError ? originalSummary || 'Sinopse indisponível.' : translatedSummary || originalSummary || 'Sinopse indisponível.'
  return <main className="detail-page"><div className="detail-backdrop" style={{ backgroundImage: `linear-gradient(90deg, #11110f 15%, rgba(17,17,15,.75) 58%, #11110f 100%), url(${show.image?.original || ''})` }} /><div className="detail-content"><Link className="back-link" to="/"><ArrowLeft size={16} /> Voltar para descobrir</Link><div className="detail-layout"><Poster show={show} className="detail-poster" /><div className="detail-copy"><div className="eyebrow section-eyebrow"><Clapperboard size={13} /> DETALHES DA SÉRIE</div><h1>{show.name}</h1><div className="detail-meta"><span>{yearOf(show)}{show.ended ? ` — ${show.ended.slice(0,4)}` : ' — em exibição'}</span>{show.rating?.average && <span className="detail-rating"><Star size={14} fill="currentColor" /> {show.rating.average} <small>/ 10</small></span>}</div><div className="genre-list">{show.genres?.map((genre) => <span key={genre}>{genre}</span>)}</div><div className="synopsis-block"><p className="detail-summary">{summaryText}</p>{show.summary && <div className="translation-meta" aria-live="polite">{translationLoading && <span>Tradução automática em andamento…</span>}{translationError && <><span>Não foi possível traduzir agora. Exibindo o texto original.</span><button className="translation-retry" onClick={() => setTranslationAttempt((attempt) => attempt + 1)}>Tentar novamente</button></>}{!translationLoading && !translationError && translatedSummary && <span>Tradução automática · {show.language} → Português (Brasil) · MyMemory</span>}</div>}</div><div className="detail-facts">{show.status && <div><span>STATUS</span><strong>{show.status === 'Running' ? 'Em exibição' : show.status === 'Ended' ? 'Finalizada' : show.status}</strong></div>}{show.runtime && <div><span>DURAÇÃO</span><strong>{show.runtime} min / episódio</strong></div>}{show.network?.name && <div><span>EMISSORA</span><strong>{show.network.name}</strong></div>}{show.language && <div><span>IDIOMA</span><strong>{show.language}</strong></div>}</div><button className={`detail-save ${isFavorite ? 'saved' : ''}`} onClick={() => onToggle(show)}>{isFavorite ? <><Heart size={17} fill="currentColor" /> Salva na sua lista</> : <><Bookmark size={17} /> Salvar na minha lista</>}</button>{show.officialSite && <a className="official-link" href={show.officialSite} target="_blank" rel="noreferrer">Site oficial <ArrowUpRight size={15} /></a>}</div></div></div><footer className="footer"><span>radar<span className="brand-period">.</span></span><span>Feito para quem ama boas histórias.</span><span>Dados por <a href="https://www.tvmaze.com/" target="_blank" rel="noreferrer">TVmaze</a></span></footer></main>
}

export default function App() {
  const [query, setQuery] = useState('')
  const [favorites, setFavorites] = useState(storedFavorites)
  useEffect(() => { localStorage.setItem('radar-favorites', JSON.stringify(favorites)) }, [favorites])
  const onToggle = (show) => setFavorites((current) => current.some((item) => item.id === show.id) ? current.filter((item) => item.id !== show.id) : [show, ...current])
  const favoriteCount = useMemo(() => favorites.length, [favorites])
  return <div className="app-shell"><Header query={query} onQuery={setQuery} favoritesCount={favoriteCount} /><Routes><Route path="/" element={<Home query={query} favorites={favorites} onToggle={onToggle} />} /><Route path="/favoritos" element={<Favorites favorites={favorites} onToggle={onToggle} />} /><Route path="/serie/:id" element={<Detail favorites={favorites} onToggle={onToggle} />} /><Route path="*" element={<main className="subpage detail-state"><h2>Página não encontrada</h2><Link className="back-link" to="/"><ArrowLeft size={16} /> Ir para o início</Link></main>} /></Routes></div>
}

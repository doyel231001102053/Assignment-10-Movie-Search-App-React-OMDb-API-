import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const FALLBACK_POSTER = 'https://placehold.co/400x600/17171f/f5f5f5?text=Poster+Unavailable';
const STARTER_MOVIES = ['Inception', 'Interstellar', 'The Dark Knight', 'Dune', 'Parasite', 'The Grand Budapest Hotel'];

async function movieRequest(params) {
  const query = new URLSearchParams(params);
  const response = await fetch(`/api/movie?${query.toString()}`);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
}

function Icon({ name, size = 18 }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  const paths = {
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    heart: <path d="M20.8 8.8c0 5.5-8.8 11-8.8 11S3.2 14.3 3.2 8.8A4.7 4.7 0 0 1 12 6.2a4.7 4.7 0 0 1 8.8 2.6Z"/>,
    close: <><path d="m18 6-12 12M6 6l12 12"/></>,
    arrow: <><path d="M5 12h14M12 5l7 7-7 7"/></>,
    back: <><path d="m15 18-6-6 6-6"/></>,
    star: <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"/>,
    film: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4m-4 6h4m10-6h4m-4 6h4"/></>
  };
  return <svg {...common}>{paths[name]}</svg>;
}

function MovieCard({ movie, onOpen, isFavorite, onFavorite }) {
  return <article className="movie-card">
    <button className="poster-button" onClick={() => onOpen(movie.imdbID)} aria-label={`View ${movie.Title} details`}>
      <img src={movie.Poster && movie.Poster !== 'N/A' ? movie.Poster : FALLBACK_POSTER} alt={`${movie.Title} poster`} loading="lazy" onError={(e) => { e.currentTarget.src = FALLBACK_POSTER; }} />
      <span className="poster-overlay"><span className="view-pill">View details <Icon name="arrow" size={14}/></span></span>
    </button>
    <button className={`favorite-toggle ${isFavorite ? 'active' : ''}`} onClick={() => onFavorite(movie)} aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}><Icon name="heart" size={17}/></button>
    <div className="movie-card-info">
      <button className="movie-title" onClick={() => onOpen(movie.imdbID)}>{movie.Title}</button>
      <div className="movie-meta"><span>{movie.Year}</span><span className="meta-dot"/> <span>{movie.Type || 'Movie'}</span></div>
    </div>
  </article>;
}

function App() {
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [favorites, setFavorites] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cineverse-favorites') || '[]'); } catch { return []; }
  });
  const [showFavorites, setShowFavorites] = useState(false);
  const [typeFilter, setTypeFilter] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => { localStorage.setItem('cineverse-favorites', JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2300);
    return () => clearTimeout(timer);
  }, [toast]);

  const isFavorite = (id) => favorites.some((item) => item.imdbID === id);
  const visibleMovies = useMemo(() => showFavorites ? favorites : movies, [showFavorites, favorites, movies]);

  async function searchMovies(term = query, nextPage = 1, filter = typeFilter) {
    const clean = term.trim();
    if (!clean) { setError('Enter a movie title to start exploring.'); return; }
    setSelectedMovie(null); setShowFavorites(false); setLoading(true); setError('');
    setSubmittedQuery(clean); setPage(nextPage);
    try {
      const data = await movieRequest({ s: clean, page: String(nextPage), ...(filter ? { type: filter } : {}) });
      setMovies(data.Search || []);
      setTotalResults(Number(data.totalResults) || 0);
    } catch (err) {
      setMovies([]); setTotalResults(0); setError(err.message);
    } finally { setLoading(false); }
  }

  async function openDetails(id) {
    if (!id) return;
    setSelectedMovie(null); setDetailLoading(true); setError('');
    try { const data = await movieRequest({ i: id }); setSelectedMovie(data); }
    catch (err) { setError(err.message); }
    finally { setDetailLoading(false); }
  }

  function toggleFavorite(movie) {
    setFavorites((current) => {
      const exists = current.some((item) => item.imdbID === movie.imdbID);
      setToast(exists ? 'Removed from your watchlist' : 'Added to your watchlist');
      return exists ? current.filter((item) => item.imdbID !== movie.imdbID) : [...current, movie];
    });
  }

  function goHome() { setSelectedMovie(null); setShowFavorites(false); setError(''); }
  const totalPages = Math.ceil(totalResults / 10);

  return <div className="app-shell">
    <header className="topbar">
      <button className="brand" onClick={goHome} aria-label="CineVerse home"><span className="brand-mark"><Icon name="film" size={21}/></span><span>CINE<span>VERSE</span></span></button>
      <nav className="nav-links"><button className={!showFavorites ? 'nav-active' : ''} onClick={goHome}>Discover</button><button className={showFavorites ? 'nav-active' : ''} onClick={() => { setShowFavorites(true); setSelectedMovie(null); setError(''); }}>My watchlist <span className="nav-count">{favorites.length}</span></button></nav>
      <button className="watchlist-mobile" onClick={() => { setShowFavorites(true); setSelectedMovie(null); }}><Icon name="heart" size={18}/><span>{favorites.length}</span></button>
    </header>

    <main>
      {!selectedMovie && !showFavorites && <section className="hero">
        <div className="hero-glow"/><div className="hero-content">
          <div className="eyebrow"><span className="eyebrow-line"/> YOUR NEXT STORY STARTS HERE</div>
          <h1>Find the film.<br/><em>Feel the magic.</em></h1>
          <p className="hero-copy">A universe of cinema, one search away. Discover stories worth staying in for.</p>
          <form className="search-form" onSubmit={(e) => { e.preventDefault(); searchMovies(query, 1); }}>
            <Icon name="search" size={21}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search movies, titles, stories..." aria-label="Search movies"/><button type="submit" disabled={loading}>{loading ? 'Searching...' : 'Explore'} <Icon name="arrow" size={16}/></button>
          </form>
          <div className="hero-note"><span className="live-dot"/> Explore movies, series and timeless classics</div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-poster poster-back"><div className="poster-art poster-art-one"/><span>THE ART OF CINEMA</span></div><div className="hero-poster poster-front"><div className="poster-art poster-art-two"/><span>EVERY FRAME<br/>TELLS A STORY</span></div><div className="floating-rating"><Icon name="star" size={15}/> <b>9.2</b><small>MASTERPIECE</small></div></div>
      </section>}

      {selectedMovie ? <section className="detail-section">
        <button className="back-link" onClick={goHome}><Icon name="back" size={17}/> Back to discovery</button>
        {detailLoading ? <div className="detail-loading"><span className="spinner"/> Loading movie details...</div> : <div className="detail-layout">
          <div className="detail-poster"><img src={selectedMovie.Poster && selectedMovie.Poster !== 'N/A' ? selectedMovie.Poster : FALLBACK_POSTER} alt={`${selectedMovie.Title} poster`} onError={(e) => { e.currentTarget.src = FALLBACK_POSTER; }}/></div>
          <div className="detail-copy"><div className="eyebrow"><span className="eyebrow-line"/> MOVIE SPOTLIGHT</div><h1>{selectedMovie.Title}</h1><div className="detail-meta"><span>{selectedMovie.Year}</span><span>{selectedMovie.Rated}</span><span>{selectedMovie.Runtime}</span></div><div className="rating-row"><span className="imdb-badge">IMDb</span><b>{selectedMovie.imdbRating && selectedMovie.imdbRating !== 'N/A' ? selectedMovie.imdbRating : 'N/A'}</b><span className="muted">/ 10</span><span className="rating-divider" /><span className="muted">{selectedMovie.imdbVotes || 'Ratings unavailable'} votes</span></div><p className="detail-plot">{selectedMovie.Plot && selectedMovie.Plot !== 'N/A' ? selectedMovie.Plot : 'A plot summary is not available for this title.'}</p><div className="detail-facts"><div><small>GENRE</small><b>{selectedMovie.Genre || '—'}</b></div><div><small>DIRECTOR</small><b>{selectedMovie.Director || '—'}</b></div><div><small>CAST</small><b>{selectedMovie.Actors || '—'}</b></div><div><small>RELEASED</small><b>{selectedMovie.Released || '—'}</b></div><div><small>LANGUAGE</small><b>{selectedMovie.Language || '—'}</b></div><div><small>AWARDS</small><b>{selectedMovie.Awards || '—'}</b></div></div><button className={`primary-action ${isFavorite(selectedMovie.imdbID) ? 'saved' : ''}`} onClick={() => toggleFavorite(selectedMovie)}><Icon name="heart" size={18}/>{isFavorite(selectedMovie.imdbID) ? 'Saved to watchlist' : 'Add to watchlist'}</button></div>
        </div>}
      </section> : showFavorites ? <section className="results-section"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> YOUR PERSONAL COLLECTION</div><h2>My <em>watchlist.</em></h2><p className="section-subtitle">All the stories you want to come back to.</p></div><span className="result-count">{favorites.length} SAVED</span></div>{favorites.length ? <div className="movie-grid">{favorites.map((movie) => <MovieCard key={movie.imdbID} movie={movie} onOpen={openDetails} isFavorite={isFavorite(movie.imdbID)} onFavorite={toggleFavorite}/>)}</div> : <div className="empty-state"><div className="empty-icon"><Icon name="heart" size={27}/></div><h3>Your watchlist is waiting.</h3><p>Save films you love and they’ll be right here.</p><button className="text-action" onClick={goHome}>Discover movies <Icon name="arrow" size={15}/></button></div>}</section> : <section className="results-section">
        <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> {submittedQuery ? 'YOUR SEARCH RESULTS' : 'A FEW PLACES TO BEGIN'}</div><h2>{submittedQuery ? <>Results for <em>“{submittedQuery}”</em></> : <>Popular <em>starting points.</em></>}</h2><p className="section-subtitle">{submittedQuery ? `${totalResults.toLocaleString()} titles found in the movie universe.` : 'Try a title, find a favourite, and follow the story.'}</p></div>{submittedQuery && <span className="result-count">{totalResults.toLocaleString()} RESULTS</span>}</div>
        <div className="filter-row"><span className="filter-label">EXPLORE BY TYPE</span>{[{label:'All',value:''},{label:'Movies',value:'movie'},{label:'Series',value:'series'},{label:'Episodes',value:'episode'}].map((filter) => <button key={filter.value || 'all'} className={`filter-chip ${typeFilter === filter.value ? 'selected' : ''}`} onClick={() => { setTypeFilter(filter.value); if (submittedQuery) searchMovies(submittedQuery, 1, filter.value); }}>{filter.label}</button>)}</div>
        {error && <div className="error-banner"><span>!</span><div><b>We hit a little plot twist.</b><p>{error}</p></div></div>}
        {loading ? <div className="loading-grid">{Array.from({length:10},(_,i)=><div className="skeleton-card" key={i}><div/><span/><i/></div>)}</div> : visibleMovies.length ? <><div className="movie-grid">{visibleMovies.map((movie) => <MovieCard key={movie.imdbID} movie={movie} onOpen={openDetails} isFavorite={isFavorite(movie.imdbID)} onFavorite={toggleFavorite}/>)}</div>{submittedQuery && totalPages > 1 && <div className="pagination"><button disabled={page <= 1} onClick={() => searchMovies(submittedQuery, page - 1)}> <Icon name="back" size={16}/> Previous</button><span>Page <b>{page}</b> of {totalPages}</span><button disabled={page >= totalPages} onClick={() => searchMovies(submittedQuery, page + 1)}>Next <Icon name="arrow" size={16}/></button></div>}</> : !error && <div className="starter-grid">{STARTER_MOVIES.map((title) => <button key={title} className="starter-chip" onClick={() => { setQuery(title); searchMovies(title,1); }}>{title}<Icon name="arrow" size={14}/></button>)}</div>}
      </section>}
      {detailLoading && !selectedMovie && <div className="detail-loading overlay-loading"><span className="spinner"/> Opening movie details...</div>}
    </main>
    <footer className="footer"><div className="footer-brand"><span className="brand-mark"><Icon name="film" size={17}/></span> CINEVERSE</div><span>Made for the love of movies.</span><span className="footer-credit">Movie information powered by OMDb</span></footer>
    {toast && <div className="toast"><Icon name="heart" size={16}/>{toast}</div>}
  </div>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);

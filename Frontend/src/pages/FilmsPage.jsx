import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchFilms } from '../api/films.js';
import Poster from '../components/Poster.jsx';

const SORTS = {
  newest: { label: 'Newest', fn: (a, b) => b.year - a.year },
  top: { label: 'Highest rated', fn: (a, b) => (b.ratingAverage ?? -1) - (a.ratingAverage ?? -1) || b.ratingCount - a.ratingCount },
  popular: { label: 'Most reviewed', fn: (a, b) => b.ratingCount - a.ratingCount },
  az: { label: 'A–Z', fn: (a, b) => a.title.localeCompare(b.title) },
};

// view="all": the whole archive. view="mine": only films you have rated.
export default function FilmsPage({ view }) {
  const [films, setFilms] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('All');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    let active = true;
    setFilms(null);
    fetchFilms()
      .then((data) => active && setFilms(data))
      .catch((err) => active && setError(err.message));
    return () => { active = false; };
  }, [view]);

  const base = useMemo(() => (films ?? []).filter((f) => view !== 'mine' || f.myRating), [films, view]);
  const genres = useMemo(() => ['All', ...new Set(base.map((f) => f.genre))], [base]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return base
      .filter((f) => genre === 'All' || f.genre === genre)
      .filter((f) => !q || `${f.title} ${f.director} ${f.genre}`.toLowerCase().includes(q))
      .sort(SORTS[sort].fn);
  }, [base, genre, query, sort]);

  const isMine = view === 'mine';

  return (
    <>
      <header className="topbar">
        <div className="breadcrumbs"><span>Explore</span><b>/</b> {isMine ? 'My reviews' : 'Film archive'}</div>
      </header>

      <section className="hero-row">
        <div>
          <p className="eyebrow">{isMine ? 'Your ratings' : 'A personal cinema journal'}</p>
          <h1>{isMine ? <>Films you’ve <em>rated.</em></> : <>Films worth <em>remembering.</em></>}</h1>
          <p className="subhead">
            {isMine ? 'Everything you have scored, in one place.' : 'Pick a film, give it stars and leave a comment.'}
          </p>
        </div>
      </section>

      <section className="toolbar">
        <div className="tabs" role="tablist" aria-label="Genres">
          {genres.map((g) => (
            <button key={g} role="tab" aria-selected={genre === g} className={genre === g ? 'selected' : ''} onClick={() => setGenre(g)}>
              {g}
            </button>
          ))}
        </div>
        <div className="tools">
          <label className="search">
            <span>⌕</span>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, director..." aria-label="Search films" />
          </label>
          <select aria-label="Sort films" value={sort} onChange={(e) => setSort(e.target.value)}>
            {Object.entries(SORTS).map(([key, s]) => <option key={key} value={key}>{s.label}</option>)}
          </select>
        </div>
      </section>

      {error && <p className="error-box" role="alert">{error}</p>}
      {!error && !films && <p className="loading">Loading films...</p>}

      {films && (
        <section className="archive-section" style={{ paddingTop: 28 }}>
          <div className="section-heading">
            <div>
              <h2>{isMine ? 'Your reviews' : 'All films'}</h2>
              <p className="page-note">{visible.length} {visible.length === 1 ? 'film' : 'films'}</p>
            </div>
          </div>

          <div className="film-grid">
            {visible.length ? (
              visible.map((film) => (
                <Link className="film-card" key={film.id} to={`/films/${film.id}`}>
                  <Poster film={film} />
                  <div className="film-meta">
                    <div>
                      <h3>{film.title}</h3>
                      <p>{film.director} <span>•</span> {film.genre}</p>
                    </div>
                  </div>
                  <div className="film-foot">
                    <span>
                      {film.ratingCount ? `★ ${film.ratingAverage.toFixed(1)} (${film.ratingCount})` : 'No ratings yet'}
                      {film.myRating && <b className="mine-badge">You: {film.myRating}★</b>}
                    </span>
                    <span>{film.runtime}m</span>
                  </div>
                </Link>
              ))
            ) : (
              <div className="empty-state">
                {isMine && !base.length ? 'You haven’t rated any films yet.' : 'No films match that search.'}
                {isMine && !base.length ? (
                  <Link className="text-button" to="/">Browse the archive <span>→</span></Link>
                ) : (
                  <button className="text-button" onClick={() => { setQuery(''); setGenre('All'); }}>Clear filters</button>
                )}
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}

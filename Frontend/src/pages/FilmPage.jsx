import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ApiError } from '../api/client.js';
import { deleteMyReview, fetchFilm, saveReview } from '../api/films.js';
import Poster from '../components/Poster.jsx';
import { StarInput, Stars } from '../components/Stars.jsx';

const MAX_COMMENT = 1000;
const formatDate = (iso) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export default function FilmPage() {
  const { id } = useParams();
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  // Fill the form from a server response (the user's existing review, if any).
  const apply = (data) => {
    setDetail(data);
    setRating(data.myReview?.rating ?? 0);
    setComment(data.myReview?.comment ?? '');
  };

  useEffect(() => {
    let active = true;
    setDetail(null);
    setError('');
    fetchFilm(id)
      .then((data) => active && apply(data))
      .catch((err) => active && setError(err.message));
    return () => { active = false; };
  }, [id]);

  const submit = async (event) => {
    event.preventDefault();
    setStatus('');
    if (!rating) return setFormError('Choose a rating from 1 to 5 stars.');
    setFormError('');
    setBusy(true);
    try {
      apply(await saveReview(id, { rating, comment }));
      setStatus('Review saved.');
    } catch (err) {
      setFormError(err instanceof ApiError ? err.fieldErrors.rating ?? err.fieldErrors.comment ?? err.message : 'Could not save your review.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    setStatus('');
    try {
      apply(await deleteMyReview(id));
      setStatus('Review removed.');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (error) {
    return (
      <>
        <Link className="back-link" to="/">← Back to archive</Link>
        <p className="error-box" role="alert">{error}</p>
      </>
    );
  }
  if (!detail) return <p className="loading">Loading film...</p>;

  const { film, reviews, myReview } = detail;

  return (
    <>
      <Link className="back-link" to="/">← Back to archive</Link>

      <section className="film-page">
        <Poster film={film} />
        <div>
          <span className="eyebrow">Film detail</span>
          <h1>{film.title}</h1>
          <p className="facts">{film.director} <span>•</span> {film.year} <span>•</span> {film.genre} <span>•</span> {film.runtime}m</p>
          <p className="synopsis">{film.description}</p>

          <div className="score">
            {film.ratingCount ? (
              <>
                <strong>{film.ratingAverage.toFixed(1)}</strong>
                <div>
                  <Stars value={film.ratingAverage} label={`Average ${film.ratingAverage.toFixed(1)} out of 5`} />
                  <small>{film.ratingCount} {film.ratingCount === 1 ? 'rating' : 'ratings'}</small>
                </div>
              </>
            ) : (
              <small style={{ margin: 0 }}>No ratings yet. Be the first to rate this film.</small>
            )}
          </div>
        </div>
      </section>

      <section className="review-section">
        <form className="review-form" onSubmit={submit} noValidate>
          <h2>{myReview ? 'Your review' : 'Rate this film'}</h2>
          <p className="sub">{myReview ? 'You can change it any time.' : 'Pick your stars, then add a comment if you like.'}</p>

          <StarInput value={rating} onChange={(n) => { setRating(n); setFormError(''); }} />

          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={MAX_COMMENT}
            placeholder="What did you think? (optional)"
            aria-label="Your comment"
          />

          {formError && <p className="field-error" role="alert">{formError}</p>}
          {status && <p className="page-note" role="status" style={{ marginTop: 10, color: '#285548' }}>{status}</p>}

          <div className="row">
            <button className="primary-button" type="submit" disabled={busy}>
              {myReview ? 'Update review' : 'Post review'}
            </button>
            {myReview && (
              <button type="button" className="link-danger" onClick={remove} disabled={busy}>Delete</button>
            )}
            <span className="count">{comment.length}/{MAX_COMMENT}</span>
          </div>
        </form>

        <div className="review-list">
          <h2>Reviews</h2>
          <p className="page-note" style={{ marginBottom: 16 }}>{reviews.length} from the community</p>
          {reviews.length ? (
            reviews.map((review) => (
              <article className="review" key={review.id}>
                <header>
                  <span className="avatar">{review.username.slice(0, 2).toUpperCase()}</span>
                  <strong>{review.username}{review.mine && <span className="you">(you)</span>}</strong>
                  <time dateTime={review.createdAt}>{formatDate(review.createdAt)}</time>
                </header>
                <Stars value={review.rating} />
                {review.comment && <p>{review.comment}</p>}
              </article>
            ))
          ) : (
            <p className="no-reviews">No reviews yet.</p>
          )}
        </div>
      </section>
    </>
  );
}

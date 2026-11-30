import mongoose from 'mongoose';
import Film from '../models/Film.js';
import Review from '../models/Review.js';

const toFilm = (film, stats) => ({
  id: film._id.toString(),
  title: film.title,
  year: film.year,
  director: film.director,
  genre: film.genre,
  runtime: film.runtime,
  description: film.description,
  poster: film.poster,
  accent: film.accent,
  ratingAverage: stats ? Math.round(stats.avg * 10) / 10 : null,
  ratingCount: stats ? stats.count : 0,
});

async function loadStats(match = {}) {
  const rows = await Review.aggregate([
    { $match: match },
    { $group: { _id: '$film', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  return new Map(rows.map((row) => [row._id.toString(), row]));
}

// Everything the film page needs, in one response.
async function buildDetail(film, userId) {
  const [stats, reviews] = await Promise.all([
    loadStats({ film: film._id }),
    Review.find({ film: film._id }).sort({ createdAt: -1 }).populate('user', 'username').lean(),
  ]);

  const mapped = reviews.map((review) => ({
    id: review._id.toString(),
    username: review.user?.username ?? 'deleted user',
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt,
    mine: review.user?._id.toString() === userId.toString(),
  }));

  return {
    film: toFilm(film, stats.get(film._id.toString())),
    reviews: mapped,
    myReview: mapped.find((review) => review.mine) ?? null,
  };
}

async function findFilmOr404(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).json({ message: 'That film does not exist.' });
    return null;
  }
  const film = await Film.findById(req.params.id).lean();
  if (!film) res.status(404).json({ message: 'That film does not exist.' });
  return film;
}

// GET /api/films
export async function listFilms(req, res) {
  const [films, stats, mine] = await Promise.all([
    Film.find().sort({ year: -1, title: 1 }).lean(),
    loadStats(),
    Review.find({ user: req.user._id }).select('film rating').lean(),
  ]);
  const myRatings = new Map(mine.map((review) => [review.film.toString(), review.rating]));

  res.json(
    films.map((film) => ({
      ...toFilm(film, stats.get(film._id.toString())),
      myRating: myRatings.get(film._id.toString()) ?? null,
    }))
  );
}

// GET /api/films/:id
export async function getFilm(req, res) {
  const film = await findFilmOr404(req, res);
  if (!film) return;
  res.json(await buildDetail(film, req.user._id));
}

// POST /api/films/:id/reviews  (creates your review, or updates it if you already rated)
export async function saveReview(req, res) {
  const film = await findFilmOr404(req, res);
  if (!film) return;

  const { rating, comment = '' } = req.body ?? {};
  const errors = {};
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = 'Choose a rating from 1 to 5 stars.';
  }
  if (typeof comment !== 'string' || comment.trim().length > 1000) {
    errors.comment = 'Keep your comment under 1000 characters.';
  }
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: 'Fix the highlighted fields and try again.', errors });
  }

  await Review.findOneAndUpdate(
    { film: film._id, user: req.user._id },
    { rating, comment: comment.trim() },
    { upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  res.json(await buildDetail(film, req.user._id));
}

// DELETE /api/films/:id/reviews/me
export async function deleteMyReview(req, res) {
  const film = await findFilmOr404(req, res);
  if (!film) return;
  await Review.deleteOne({ film: film._id, user: req.user._id });
  res.json(await buildDetail(film, req.user._id));
}

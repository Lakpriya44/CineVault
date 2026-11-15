import { Router } from 'express';
import { listFilms, getFilm, saveReview, deleteMyReview } from '../controllers/filmController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Everything about films needs a signed-in user.
router.use(requireAuth);

router.get('/', listFilms);
router.get('/:id', getFilm);
router.post('/:id/reviews', saveReview);
router.delete('/:id/reviews/me', deleteMyReview);

export default router;

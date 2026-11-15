import { request } from './client.js';

export const fetchFilms = () => request('/films');
export const fetchFilm = (id) => request(`/films/${id}`);
export const saveReview = (id, review) => request(`/films/${id}/reviews`, { method: 'POST', body: review });
export const deleteMyReview = (id) => request(`/films/${id}/reviews/me`, { method: 'DELETE' });

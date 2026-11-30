import Film from '../models/Film.js';
import { films } from '../data/films.js';

// Adds any preset film that is not in the database yet. Safe to run on every start.
export async function seedFilms() {
  const result = await Film.bulkWrite(
    films.map((film) => ({
      updateOne: { filter: { title: film.title }, update: { $setOnInsert: film }, upsert: true },
    }))
  );
  if (result.upsertedCount > 0) console.log(`Seeded ${result.upsertedCount} film(s).`);
}

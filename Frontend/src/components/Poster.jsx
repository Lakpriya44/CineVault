// Colour tile that stands in for a film poster.
export default function Poster({ film }) {
  return (
    <div className="poster" style={{ '--accent': film.accent }}>
      <span>{film.poster || film.title.slice(0, 10).toUpperCase()}</span>
      <strong>{film.year}</strong>
      <i>✦</i>
    </div>
  );
}

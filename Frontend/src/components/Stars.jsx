import { useState } from 'react';

// Read-only row of five stars. `value` can be fractional (e.g. an average); it is rounded for display.
export function Stars({ value = 0, label }) {
  const filled = Math.round(value);
  return (
    <span className="stars" role="img" aria-label={label ?? `${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= filled ? 'on' : ''}>★</span>
      ))}
    </span>
  );
}

const WORDS = ['', 'Poor', 'Fair', 'Good', 'Great', 'Masterpiece'];

// Clickable stars for choosing a rating.
export function StarInput({ value, onChange }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div role="radiogroup" aria-label="Your rating">
      <span className="star-input" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
            className={n <= shown ? 'on' : ''}
            onMouseEnter={() => setHover(n)}
            onClick={() => onChange(n)}
          >
            ★
          </button>
        ))}
      </span>
      <span className="star-hint">{WORDS[shown] || 'Tap a star'}</span>
    </div>
  );
}

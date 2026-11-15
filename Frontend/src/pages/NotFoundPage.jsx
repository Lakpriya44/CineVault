import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main className="auth-loading" style={{ flexDirection: 'column', gap: 14 }}>
      <h1 style={{ margin: 0 }}>Page not found</h1>
      <p style={{ margin: 0 }}>That address doesn’t exist. <Link to="/" style={{ color: '#a14f38' }}>Back to the archive</Link></p>
    </main>
  );
}

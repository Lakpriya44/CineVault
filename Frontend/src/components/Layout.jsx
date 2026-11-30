import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Sidebar + top bar around every signed-in page.
export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const signOut = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const navClass = ({ isActive }) => `nav-item${isActive ? ' active' : ''}`;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">CV</span>
          <span>CineVault<small>FILM ARCHIVE</small></span>
        </div>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/" end className={navClass}><span>▦</span> Archive</NavLink>
          <NavLink to="/my-reviews" className={navClass}><span>★</span> My reviews</NavLink>
        </nav>
        <div className="sidebar-bottom">
          <button className="profile" onClick={signOut} aria-label="Sign out">
            <span className="avatar">{user.username.slice(0, 2).toUpperCase()}</span>
            <span><strong>{user.username}</strong><small>Sign out</small></span>
            <span className="chevron">⌄</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <nav className="mobile-nav" aria-label="Mobile navigation">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>Archive</NavLink>
          <NavLink to="/my-reviews" className={({ isActive }) => (isActive ? 'active' : '')}>My reviews</NavLink>
          <button className="link-button" onClick={signOut}>Sign out</button>
        </nav>
        <Outlet />
        <footer>
          <span>© 2026 CineVault</span>
          <span>Made for people who love movies</span>
        </footer>
      </main>
    </div>
  );
}

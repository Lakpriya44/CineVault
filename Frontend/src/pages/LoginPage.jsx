import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { registerUser } from '../api/auth.js';

const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Sign in and create-account share one screen, as in the original design.
export default function LoginPage() {
  const { login } = useAuth();
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const isCreate = mode === 'create';
  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const validate = () => {
    if (!isCreate) {
      return form.username.trim() && form.password ? '' : 'Enter your username or email and your password.';
    }
    if (!USERNAME_PATTERN.test(form.username.trim())) return 'Username: use 3–20 letters, numbers or underscores.';
    if (!EMAIL_PATTERN.test(form.email.trim())) return 'Enter a valid email address.';
    if (form.password.length < 8) return 'Use at least 8 characters for the password.';
    if (form.password !== form.confirmPassword) return 'Passwords do not match.';
    return '';
  };

  const submit = async (event) => {
    event.preventDefault();
    const problem = validate();
    if (problem) return setError(problem);

    setError('');
    setBusy(true);
    try {
      if (isCreate) {
        await registerUser({
          username: form.username.trim(),
          email: form.email.trim(),
          password: form.password,
        });
      }
      await login({ username: form.username.trim(), password: form.password });
      // PublicOnlyRoute sends signed-in users to the archive.
    } catch (err) {
      setError(err.message || 'Unable to continue. Try again.');
      setBusy(false);
    }
  };

  const switchMode = () => {
    setMode(isCreate ? 'login' : 'create');
    setError('');
  };

  return (
    <div className="login-page">
      <div className="login-art">
        <div className="login-art-copy">
          <span className="eyebrow">A home for cinema</span>
          <h1>Every film<br /><em>has a story.</em></h1>
          <p>Rate the ones you watch and tell people what you thought.</p>
        </div>
        <div className="film-strip"><span>NOIR</span><span>ROMANCE</span><span>DRAMA</span></div>
      </div>

      <main className="login-panel">
        <div className="login-brand">
          <span className="brand-mark">CV</span>
          <span>CineVault<small>FILM ARCHIVE</small></span>
        </div>

        <div className="login-form-wrap">
          <span className="eyebrow">{isCreate ? 'Start your archive' : 'Welcome back'}</span>
          <h2>{isCreate ? 'Create your account.' : 'Sign in to your archive.'}</h2>
          <p className="login-intro">
            {isCreate ? 'Rate films and share your thoughts in one place.' : 'Continue rating and reviewing great films.'}
          </p>

          <form onSubmit={submit} noValidate>
            <label>
              {isCreate ? 'Username' : 'Username or email'}
              <input
                type="text"
                value={form.username}
                onChange={(e) => update('username', e.target.value)}
                placeholder={isCreate ? 'alex_jordan' : 'alex_jordan or you@example.com'}
                autoComplete="username"
              />
            </label>

            {isCreate && (
              <label>
                Email address
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </label>
            )}

            <label>
              Password
              <div className="password-field">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => update('password', e.target.value)}
                  placeholder="Enter your password"
                  autoComplete={isCreate ? 'new-password' : 'current-password'}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </label>

            {isCreate && (
              <label>
                Confirm password
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.confirmPassword}
                  onChange={(e) => update('confirmPassword', e.target.value)}
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                />
              </label>
            )}

            {error && <p className="login-error" role="alert">{error}</p>}

            <button className="primary-button login-submit" type="submit" disabled={busy}>
              {busy ? 'Please wait...' : isCreate ? 'Create account' : 'Sign in'} <span>→</span>
            </button>
          </form>

          <p className="signup-prompt">
            {isCreate ? 'Already have an account?' : 'New to CineVault?'}{' '}
            <button type="button" className="link-button" onClick={switchMode}>
              {isCreate ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}

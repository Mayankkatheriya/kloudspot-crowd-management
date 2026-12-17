import { useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import { EyeIcon, EyeOffIcon } from '../components/Icons';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Enter your login ID and password.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await login(email.trim(), password);
    } catch (err) {
      const rejected = err instanceof ApiError && err.status < 500;
      setError(rejected ? err.message : 'Could not reach the server. Please try again.');
      setBusy(false);
    }
  };

  return (
    <div className="login">
      <h1>Welcome to the<br />Crowd Management System</h1>
      <form className="login-card" onSubmit={submit} noValidate>
        <img className="login-brand" src="/login-header.svg" alt="kloudspot" width="360" height="110" />
        <div className="login-body">
          <label className="field">
            <span>Log In *</span>
            <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!error} autoFocus />
          </label>
          <label className="field">
            <span>Password *</span>
            <input type={visible ? 'text' : 'password'} autoComplete="current-password" value={password}
              onChange={(e) => setPassword(e.target.value)} aria-invalid={!!error} />
            <button type="button" className="icon-btn" onClick={() => setVisible((v) => !v)}
              aria-label={visible ? 'Hide password' : 'Show password'}>
              {visible ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn primary" disabled={busy}>{busy ? 'Logging in…' : 'Login'}</button>
        </div>
      </form>
    </div>
  );
}

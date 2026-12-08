import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { PublicNavbar } from '../components/PublicNavbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { isValidEmail } from '../utils/formatters.js';

export default function LoginPage() {
  const { login, sessionNotice, clearSessionNotice } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const initialEmail = location.state?.registeredEmail || '';
  const initialSuccess = location.state?.successMessage || '';
  const redirectPath = location.state?.from || '/dashboard';

  const [form, setForm] = useState({
    email: initialEmail,
    password: '',
  });
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState(initialSuccess);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (sessionNotice) {
      setError(sessionNotice);
      clearSessionNotice();
    }
  }, [sessionNotice, clearSessionNotice]);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    if (error) setError('');
    if (successMsg) setSuccessMsg('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccessMsg('');

    const email = form.email.trim();
    const { password } = form;

    if (!email || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await login({ email, password });
      toast.success(`Welcome back, ${data?.user?.name || 'member'}!`);
      navigate(redirectPath, { replace: true });
    } catch (err) {
      const message = err.message || 'Invalid email or password.';
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <PublicNavbar />

      <main className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <span className="section-index">WELCOME BACK</span>
            <h1>Sign in to Back2You</h1>
            <p>Access your dashboard, manage reports, and review potential matches.</p>
          </div>

          {successMsg && (
            <div className="inline-alert inline-alert-success" role="status">
              {successMsg}
            </div>
          )}

          {error && (
            <div className="inline-alert inline-alert-error" role="alert">
              {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="alex@example.com"
                value={form.email}
                onChange={handleChange('email')}
                disabled={submitting}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange('password')}
                disabled={submitting}
                required
              />
            </div>

            <button type="submit" className="btn-primary btn-block" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign In'} {!submitting && <span>↗</span>}
            </button>
          </form>

          <p className="auth-footer-text">
            Don't have an account yet? <Link to="/register">Create one</Link>
          </p>
        </div>
      </main>
    </div>
  );
}

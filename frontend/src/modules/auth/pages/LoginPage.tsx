import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, IdCard, Lock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import apiClient from '@/common/api/apiClient';
import { ENDPOINTS } from '@/common/api/endpoints';
import { isRequired } from '@/common/utils/validation.utils';

const REMEMBER_KEY = 'spet_remember_identifier';

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [identifier, setIdentifier] = useState(() => localStorage.getItem(REMEMBER_KEY) || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => Boolean(localStorage.getItem(REMEMBER_KEY)));
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    if (!isRequired(identifier)) {
      setError('Please enter your OTR ID or email address.');
      return;
    }
    if (!isRequired(password)) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const loggedUser = await login({
        identifier: identifier.trim(),
        password,
        rememberMe,
      });

      if (rememberMe) {
        localStorage.setItem(REMEMBER_KEY, identifier.trim());
      } else {
        localStorage.removeItem(REMEMBER_KEY);
      }

      showToast(`Welcome back, ${loggedUser.name}`, 'success');
      navigate(loggedUser.role === 'student' ? '/student/contests' : '/admin/dashboard');
    } catch (err: any) {
      setError(err?.message || 'Invalid OTR ID/email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    if (!isRequired(identifier)) {
      setError('Please enter your registered OTR ID or email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.post(ENDPOINTS.AUTH.FORGOT_PASSWORD, {
        identifier: identifier.trim(),
      });
      setInfoMessage(
        res.data?.message ||
          'Please contact IT support to reset your password.'
      );
    } catch (err: any) {
      setError(err?.message || 'Unable to process your request right now.');
    } finally {
      setLoading(false);
    }
  };

  if (mode === 'forgot') {
    return (
      <div>
        <h1 className="auth-heading">
          Reset <em>password</em>
        </h1>
        <p className="auth-subtitle">Enter your OTR ID or email to get reset assistance.</p>

        <button
          type="button"
          className="auth-back-link"
          onClick={() => {
            setMode('login');
            setError('');
            setInfoMessage('');
          }}
        >
          <ArrowLeft size={14} strokeWidth={2.2} />
          Back to sign in
        </button>

        <form className="auth-form auth-form--compact" onSubmit={handleForgotSubmit} noValidate>
          <div className="auth-field">
            <label htmlFor="forgot-identifier" className="auth-label">
              OTR ID or email
            </label>
            <div className={`auth-input-wrap${error ? ' is-invalid' : ''}`}>
              <span className="auth-input-icon" aria-hidden="true">
                <IdCard size={17} strokeWidth={1.7} />
              </span>
              <input
                id="forgot-identifier"
                type="text"
                className="auth-input"
                placeholder="Enter your OTR ID or email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                autoComplete="username"
              />
            </div>
          </div>

          {error && <div className="auth-alert auth-alert--error">{error}</div>}
          {infoMessage && <div className="auth-alert auth-alert--success">{infoMessage}</div>}

          <button type="submit" className="auth-btn-primary" disabled={loading}>
            {loading ? (
              <span className="auth-spinner" aria-hidden="true" />
            ) : (
              <>
                Request reset
                <ArrowRight size={16} strokeWidth={2} />
              </>
            )}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div>
      <h1 className="auth-heading">
        Welcome <em>back</em>
      </h1>
      <p className="auth-subtitle">Sign in to your SPET account.</p>

      <form className="auth-form" onSubmit={handleSignIn} noValidate>
        <div className="auth-field">
          <label htmlFor="login-identifier" className="auth-label">
            OTR ID or email
          </label>
          <div className="auth-input-wrap">
            <span className="auth-input-icon" aria-hidden="true">
              <IdCard size={17} strokeWidth={1.7} />
            </span>
            <input
              id="login-identifier"
              type="text"
              className="auth-input"
              placeholder="Enter your OTR ID or email"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              autoComplete="username"
            />
          </div>
        </div>

        <div className="auth-field">
          <label htmlFor="login-password" className="auth-label">
            Password
          </label>
          <div className="auth-input-wrap">
            <span className="auth-input-icon" aria-hidden="true">
              <Lock size={17} strokeWidth={1.7} />
            </span>
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              className="auth-input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
            <button
              type="button"
              className="auth-input-action"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={17} strokeWidth={1.7} /> : <Eye size={17} strokeWidth={1.7} />}
            </button>
          </div>
        </div>

        <div className="auth-options-row">
          <label className="auth-checkbox-label">
            <input
              type="checkbox"
              className="auth-checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Remember me</span>
          </label>

          <button
            type="button"
            className="auth-text-link"
            onClick={() => {
              setMode('forgot');
              setError('');
              setInfoMessage('');
            }}
          >
            Forgot password?
          </button>
        </div>

        {error && <div className="auth-alert auth-alert--error">{error}</div>}

        <button type="submit" className="auth-btn-primary" disabled={loading}>
          {loading ? (
            <span className="auth-spinner" aria-hidden="true" />
          ) : (
            <>
              Sign in
              <ArrowRight size={16} strokeWidth={2} />
            </>
          )}
        </button>
      </form>

      <div className="auth-divider">New student?</div>

      <Link to="/signup" className="auth-btn-secondary">
        Sign up
      </Link>
    </div>
  );
}

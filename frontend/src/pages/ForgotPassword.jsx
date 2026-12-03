import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Sparkles } from 'lucide-react';
import { API } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';

export default function ForgotPassword() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');
    if (token && password !== confirmPassword) {
      setLoading(false);
      setError('The passwords do not match.');
      return;
    }
    if (token && !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,128}$/.test(password)) {
      setLoading(false);
      setError('Use 8-128 characters with uppercase, lowercase, a number, and a symbol.');
      return;
    }
    try {
      const { data } = token
        ? await API.post('/auth/reset-password', { token, password })
        : await API.post('/auth/forgot-password', { email: email.trim().toLowerCase() });
      setMessage(data.message);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not complete the password reset. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <Link to="/login" className="auth-back">
        <ArrowLeft size={16} /> Back to login
      </Link>
      <div className="auth-card">
        <div className="auth-brand">
          <BrandLogo />
        </div>
        <div className="auth-kicker">
          <Sparkles size={14} /> ACCOUNT RECOVERY
        </div>
        <h1>{token ? 'Choose a new password.' : 'Reset your password.'}</h1>
        <p>
          {token
            ? 'Use 8-128 characters with uppercase, lowercase, a number, and a symbol.'
            : 'Enter the email address for your account. We’ll send a secure reset link if it matches.'}
        </p>

        <form className="auth-form" onSubmit={submit}>
          {token ? (
            <>
              <label>
                New password
                <div className="auth-password-wrap">
                  <input
                    required
                    autoComplete="new-password"
                    type={showPass ? 'text' : 'password'}
                    minLength={8}
                    maxLength={128}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Uppercase, lowercase, number, symbol"
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                  >
                    {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </label>
              <label>
                Confirm new password
                <div className="auth-password-wrap">
                  <input
                    required
                    autoComplete="new-password"
                    type={showConfirm ? 'text' : 'password'}
                    minLength={8}
                    maxLength={128}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Type it again"
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={showConfirm ? 'Hide password' : 'Show password'}
                  >
                    {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </label>
            </>
          ) : (
            <label>
              Email address
              <input
                required
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@gmail.com"
              />
            </label>
          )}

          {error && <div className="form-error" role="alert">{error}</div>}
          {message && <div className="resume-clear-state" role="status">{message}</div>}
          {!message && (
            <button className="primary-button auth-submit" disabled={loading}>
              {loading ? 'Please wait…' : token ? 'Update password' : 'Send reset link'}
              <ArrowRight size={17} />
            </button>
          )}
          {message && (
            <Link className="primary-button auth-submit recovery-login" to="/login">
              Continue to login
              <ArrowRight size={17} />
            </Link>
          )}
        </form>
        <div className="auth-switch">
          <Link to="/login">Return to login</Link>
        </div>
      </div>
    </main>
  );
}

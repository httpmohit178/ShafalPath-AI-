import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, Eye, EyeOff, Lock, Sparkles } from 'lucide-react';
import { API, useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';
import { ThemeToggle } from '../components/Topbar';
import { WeatherToggle } from '../components/GlobalWeatherOverlay';
import { DEGREES, TARGET_ROLES, getRoleProfile } from '../lib/roleProfile';

const PASSWORD_CHECKS = [
  { label: '8+ chars', test: (v) => v.length >= 8 },
  { label: 'Upper (A-Z)', test: (v) => /[A-Z]/.test(v) },
  { label: 'Lower (a-z)', test: (v) => /[a-z]/.test(v) },
  { label: 'Number (0-9)', test: (v) => /\d/.test(v) },
  { label: 'Symbol (!@#)', test: (v) => /[^A-Za-z0-9]/.test(v) },
];

export default function AuthPage({ mode }) {
  const register = mode === 'register';
  const { user, syncUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    targetRole: 'Software Engineer',
    degree: 'B.Tech / B.E.',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const finishAuth = (data) => {
    localStorage.setItem('safalpath_token', data.token);
    localStorage.setItem('safalpath_demo_user', JSON.stringify(data.user));
    syncUser(data.user, data.levelInfo);
    navigate('/dashboard', { replace: true });
  };

  if (user) return <Navigate to="/dashboard" replace />;

  const rolePreview = getRoleProfile(form.targetRole, form.degree);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const usernameClean = form.username.trim().toLowerCase();
    const emailClean = form.email.trim().toLowerCase();

    if (register && !/^[a-zA-Z0-9][a-zA-Z0-9_.]{1,18}[a-zA-Z0-9]$/.test(usernameClean)) {
      setError('Username must be 3-20 characters, begin and end with a letter or number, and use only letters, numbers, dots, or underscores.');
      return;
    }
    if (register && !PASSWORD_CHECKS.every((rule) => rule.test(form.password))) {
      setError('Password must meet all 5 requirements: 8+ chars, uppercase, lowercase, number, and symbol.');
      return;
    }
    if (!emailClean || !form.password) {
      setError('Please fill in your credentials before continuing.');
      return;
    }

    setLoading(true);
    try {
      const payload = register
        ? {
            name: form.fullName.trim() || usernameClean,
            username: usernameClean,
            email: emailClean,
            password: form.password,
            targetRole: form.targetRole,
            degree: form.degree,
          }
        : {
            email: emailClean,
            password: form.password,
          };
      const { data } = await API.post(`/auth/${register ? 'register' : 'login'}`, payload);
      finishAuth(data);
    } catch (err) {
      const serverMsg = err.response?.data?.error;
      setError(
        serverMsg
          || (!err.response
            ? 'Cannot reach the authentication server. Check that the backend API is running.'
            : 'Could not verify those details. Please check your input and try again.')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <Link to="/" className="auth-back">
        <ArrowLeft size={16} /> Back to SafalPath
      </Link>
      <div className="auth-theme-controls">
        <WeatherToggle compact />
        <ThemeToggle />
      </div>

      <div className="auth-card">
        <div className="auth-brand">
          <BrandLogo />
        </div>

        <div className="auth-mode-tabs" role="tablist" aria-label="Account mode">
          <Link
            to="/login"
            role="tab"
            aria-selected={!register}
            className={!register ? 'active' : ''}
            onClick={() => setError('')}
          >
            Log in
          </Link>
          <Link
            to="/register"
            role="tab"
            aria-selected={register}
            className={register ? 'active' : ''}
            onClick={() => setError('')}
          >
            Create account
          </Link>
        </div>

        <div className="auth-kicker">
          <Sparkles size={14} /> {register ? 'PERSONALIZED CAREER & EXAM TRACK' : 'WELCOME BACK TO SAFALPATH'}
        </div>
        <h1>{register ? 'Build your way forward.' : 'Welcome back.'}</h1>
        <p>{register ? 'Every tool updates to match your role, degree, and career goals.' : 'Sign in to continue your prep, quests, and progress.'}</p>

        <form onSubmit={submit} className="auth-form" noValidate>
          {register && (
            <div className="auth-field-grid">
              <label>
                Full name
                <input
                  autoComplete="name"
                  maxLength={60}
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="e.g. Aarav Sharma"
                />
              </label>
              <label>
                Username
                <input
                  required
                  autoComplete="username"
                  minLength={3}
                  maxLength={20}
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value.replace(/\s+/g, '') })}
                  placeholder="e.g. aarav_dev"
                />
              </label>
            </div>
          )}

          <label>
            {register ? 'Email address' : 'Email or username'}
            <input
              required
              type={register ? 'email' : 'text'}
              autoComplete={register ? 'email' : 'username'}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder={register ? 'you@gmail.com' : 'you@gmail.com or username'}
            />
          </label>

          <label>
            <span className="auth-label-row">
              <span>Password</span>
              {!register && (
                <Link to="/forgot-password" className="auth-forgot-inline">
                  Forgot password?
                </Link>
              )}
            </span>
            <div className="auth-password-wrap">
              <input
                required
                type={showPassword ? 'text' : 'password'}
                autoComplete={register ? 'new-password' : 'current-password'}
                minLength={register ? 8 : undefined}
                maxLength={128}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={register ? '8+ chars with upper, lower, number, symbol' : 'Enter your password'}
              />
              <button
                type="button"
                className="auth-eye-btn"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>

          {register && (
            <div className="auth-password-rules" aria-label="Password strength checklist">
              {PASSWORD_CHECKS.map((rule) => {
                const ok = rule.test(form.password);
                return (
                  <span key={rule.label} className={ok ? 'met' : ''}>
                    {ok ? <CheckCircle2 size={12} /> : <Circle size={12} />} {rule.label}
                  </span>
                );
              })}
            </div>
          )}

          {register && (
            <>
              <div className="auth-field-grid">
                <label>
                  Target role
                  <select value={form.targetRole} onChange={(e) => setForm({ ...form, targetRole: e.target.value })}>
                    {TARGET_ROLES.map((role) => (
                      <option key={role}>{role}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Degree / education
                  <select value={form.degree} onChange={(e) => setForm({ ...form, degree: e.target.value })}>
                    {DEGREES.map((degree) => (
                      <option key={degree}>{degree}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="auth-track-preview">
                <Sparkles size={14} />
                <div>
                  <b>{rolePreview.trackLabel}</b>
                  <small>
                    {rolePreview.isTechnical
                      ? 'Includes Live Coding, DSA Recommender, Skill Arena & full AI prep.'
                      : 'Focused workspace: Role Assessments, Project Studio, Interviews & Skill Arena.'}
                  </small>
                </div>
              </div>
            </>
          )}

          {error && (
            <div className="form-error" role="alert">
              <Lock size={14} /> <span>{error}</span>
            </div>
          )}

          <button className="primary-button auth-submit" disabled={loading}>
            {loading ? 'Please wait…' : register ? 'Create my workspace' : 'Log in'}
            <ArrowRight size={17} />
          </button>
        </form>

        <div className="auth-switch">
          {register ? 'Already have an account?' : 'New to SafalPath?'}
          <Link to={register ? '/login' : '/register'}>
            {register ? 'Log in' : 'Create a free account'}
          </Link>
        </div>
        <div className="auth-note">Encrypted JWT session · Change your target role anytime from your workspace.</div>
      </div>
    </main>
  );
}

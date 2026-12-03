import { Component, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { getRoleProfile } from './lib/roleProfile';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import SaarthiChat from './components/SaarthiChat';
import GlobalWeatherOverlay from './components/GlobalWeatherOverlay';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import ResumeAnalyzer from './pages/ResumeAnalyzer';
import JdMatcher from './pages/JdMatcher';
import Roadmap from './pages/Roadmap';
import MockInterview from './pages/MockInterview';
import DsaRecommender from './pages/DsaRecommender';
import LiveCoding from './pages/LiveCoding';
import Rewards from './pages/Rewards';
import AuthPage from './pages/AuthPage';
import ResumeBuilder from './pages/ResumeBuilder';
import JobBoards from './pages/JobBoards';
import ForgotPassword from './pages/ForgotPassword';
import Assessment from './pages/Assessment';
import Notes from './pages/Notes';
import SemesterTracker from './pages/SemesterTracker';
import ProjectStudio from './pages/ProjectStudio';
import Arena from './pages/Arena';
import ReadinessCenter from './pages/ReadinessCenter';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('SafalPath render error:', error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    const message = this.state.error?.message || 'Unexpected screen rendering error.';
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="card max-w-lg w-full border border-red-200 bg-white space-y-4">
          <p className="text-xs font-mono uppercase tracking-widest text-red-600">Screen Recovery</p>
          <h2 className="text-xl font-bold text-ink">Something interrupted this page</h2>
          <p className="text-sm text-ink-soft break-words">{message}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button type="button" onClick={() => window.location.reload()} className="btn-primary text-sm">
              Reload Page
            </button>
            <button
              type="button"
              onClick={() => {
                this.setState({ error: null });
                window.location.assign('/dashboard');
              }}
              className="btn-ghost text-sm"
            >
              Go to Dashboard
            </button>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem('safalpath_token');
                localStorage.removeItem('safalpath_demo_user');
                window.location.assign('/login');
              }}
              className="btn-ghost text-sm text-red-600"
            >
              Reset Session & Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }
}

function ProtectedLayout() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [navHidden, setNavHidden] = useState(() => localStorage.getItem('safalpath-nav-hidden') === 'true');
  const toggleNavigation = () => setNavHidden((hidden) => { const next = !hidden; localStorage.setItem('safalpath-nav-hidden', String(next)); return next; });
  if (loading) return <div className="p-10 text-center">Loading SafalPath...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (location.pathname === '/assessment') {
    return (
      <ErrorBoundary key={location.pathname}>
        <Outlet />
      </ErrorBoundary>
    );
  }

  return (
    <div className={`workspace-shell flex min-h-screen bg-[#FAF8F5] ${navHidden ? 'navigation-hidden' : ''}`}>
      <Sidebar hidden={navHidden} />
      <div className="workspace-content flex-1 flex flex-col">
        <Topbar navigationHidden={navHidden} onToggleNavigation={toggleNavigation} />
        <main className="workspace-main p-8 max-w-5xl w-full mx-auto">
          {user?.demoMode && <div className="demo-mode-banner"><span>OFFLINE PRACTICE</span><p>You are signed in. Some tools are using local practice data while the backend is unavailable; reconnect to sync changes.</p></div>}
          <ErrorBoundary key={location.pathname}>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
      <SaarthiChat />
    </div>
  );
}

function TechTrackOnly({ children }) {
  const { user } = useAuth();
  const profile = getRoleProfile(user);
  if (!profile.isTechnical) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <GlobalWeatherOverlay />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route element={<ProtectedLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/resume" element={<ResumeAnalyzer />} />
              <Route path="/resume-builder" element={<ResumeBuilder />} />
              <Route path="/jobs" element={<JobBoards />} />
              <Route path="/jd-matcher" element={<JdMatcher />} />
              <Route path="/roadmap" element={<Roadmap />} />
              <Route path="/interview" element={<MockInterview />} />
              <Route path="/dsa" element={<TechTrackOnly><DsaRecommender /></TechTrackOnly>} />
              <Route path="/coding" element={<TechTrackOnly><LiveCoding /></TechTrackOnly>} />
              <Route path="/arena" element={<Arena />} />
              <Route path="/readiness" element={<ReadinessCenter />} />
              <Route path="/assessment" element={<Assessment />} />
              <Route path="/notes" element={<Notes />} />
              <Route path="/semester" element={<SemesterTracker />} />
              <Route path="/project-studio" element={<ProjectStudio />} />
              <Route path="/rewards" element={<Rewards />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}

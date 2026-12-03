import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Sun, Moon, Flame, LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRoleProfile } from '../lib/roleProfile';
import { WeatherToggle } from './GlobalWeatherOverlay';

export function ThemeToggle() {
  const [dark, setDark] = useState(() => localStorage.getItem('safalpath-theme') === 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('safalpath-theme', dark ? 'dark' : 'light');
    window.dispatchEvent(new CustomEvent('safalpath-theme-change', { detail: dark }));
  }, [dark]);

  useEffect(() => {
    const onTheme = (e) => {
      if (typeof e?.detail === 'boolean') setDark(e.detail);
    };
    window.addEventListener('safalpath-theme-change', onTheme);
    return () => window.removeEventListener('safalpath-theme-change', onTheme);
  }, []);

  return (
    <button
      onClick={() => setDark(!dark)}
      aria-label="Toggle theme"
      className="flex items-center gap-2 px-3 py-2 rounded-xl border theme-card hover:scale-105 transition-all cursor-pointer shadow-sm"
    >
      {dark ? (
        <>
          <Sun className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-semibold">Light</span>
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 text-zinc-700" />
          <span className="text-xs font-semibold">Dark</span>
        </>
      )}
    </button>
  );
}

const PAGE_TITLES = {
  '/dashboard': 'Dashboard Overview',
  '/readiness': 'Career Launch Center',
  '/semester': 'Semester Exam Prep',
  '/project-studio': 'Project Studio',
  '/resume': 'ATS Resume Analyzer',
  '/resume-builder': 'Job Ready Resume Builder',
  '/jobs': 'Job Boards & Applications',
  '/jd-matcher': 'Job Description Matcher',
  '/dsa': 'DSA Problem Recommender',
  '/coding': 'Live DSA Arena',
  '/arena': 'Skill Up Arena',
  '/assessment': 'Protected Assessment',
  '/interview': 'AI Mock Interviewer',
  '/roadmap': 'Placement Roadmap',
  '/notes': 'Notes & Quick References',
  '/rewards': 'XP & Badges',
};

export default function Topbar({ navigationHidden = false, onToggleNavigation = () => {} }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const title = PAGE_TITLES[location.pathname] || 'SafalPath Workspace';
  const roleProfile = getRoleProfile(user);

  return (
    <header className="workspace-topbar w-full px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2 theme-card">
      <div className="flex items-center gap-2.5 min-w-0">
        <button type="button" className="nav-toggle-button shrink-0" onClick={onToggleNavigation} aria-label={navigationHidden ? 'Show navigation' : 'Hide navigation'} aria-expanded={!navigationHidden} aria-controls="primary-navigation" title={navigationHidden ? 'Show navigation' : 'Hide navigation'}>{navigationHidden ? <PanelLeftOpen size={17}/> : <PanelLeftClose size={17}/>}<span>{navigationHidden ? 'Show menu' : 'Hide menu'}</span></button>
        <Link to="/dashboard" className="hidden sm:inline font-extrabold text-lg tracking-tight text-orange-500 shrink-0">
          SafalPath
        </Link>
        <span className="hidden sm:inline opacity-30">/</span>
        <h2 className="text-sm font-bold truncate">{title}</h2>
        {user && (
          <Link to="/dashboard" className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-900 bg-emerald-50/80 dark:bg-emerald-950/50 text-[11px] font-bold text-emerald-800 dark:text-emerald-200 truncate max-w-[185px]" title={`Active track: ${roleProfile.trackLabel}`}>
            {roleProfile.role}
          </Link>
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {user && (
          <><div className="topbar-xp-chip flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-orange-500/10 text-orange-500 text-xs font-bold"><Flame className="w-3.5 h-3.5 shrink-0" /><span>{user.xp || 0} XP</span></div><Link to="/rewards" className="user-avatar-chip" title="Profile, avatar, and rewards"><span>{user.avatar || '🌱'}</span><small>{user.name?.split(' ')[0] || 'Profile'}</small></Link><button type="button" onClick={() => { logout(); navigate('/login', { replace: true }); }} className="logout-button" aria-label="Log out"><LogOut size={15}/><span>Log out</span></button></>
        )}
        <WeatherToggle />
        <ThemeToggle />
      </div>
    </header>
  );
}

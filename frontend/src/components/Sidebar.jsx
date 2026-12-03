import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Target,
  Map,
  Mic,
  ListChecks,
  Code2,
  Trophy,
  Flame,
  Briefcase,
  ClipboardCheck,
  NotebookPen,
  GraduationCap,
  BriefcaseBusiness,
  Swords,
  TrendingUp,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRoleProfile } from '../lib/roleProfile';
import BrandLogo from './BrandLogo';

const linkGroups = [
  {
    label: 'Workspace',
    items: [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Readiness Center', path: '/readiness', icon: TrendingUp },
      { name: 'Semester Prep', path: '/semester', icon: GraduationCap },
      { name: 'Notes & Flashcards', path: '/notes', icon: NotebookPen },
    ],
  },
  {
    label: 'Career Studio',
    items: [
      { name: 'Resume Analyzer', path: '/resume', icon: FileText },
      { name: 'Resume Builder', path: '/resume-builder', icon: FileText },
      { name: 'Job Boards', path: '/jobs', icon: Briefcase },
      { name: 'JD Matcher', path: '/jd-matcher', icon: Target },
      { name: 'Project Studio', path: '/project-studio', icon: BriefcaseBusiness },
      { name: 'Roadmap', path: '/roadmap', icon: Map },
    ],
  },
  {
    label: 'Practice & Arena',
    items: [
      { name: 'Skill Arena', path: '/arena', icon: Swords },
      { name: 'Mock Interview', path: '/interview', icon: Mic },
      { name: 'Assessment', path: '/assessment', icon: ClipboardCheck },
      { name: 'DSA Recommender', path: '/dsa', icon: ListChecks, techOnly: true },
      { name: 'Live Coding', path: '/coding', icon: Code2, techOnly: true },
      { name: 'Rewards', path: '/rewards', icon: Trophy },
    ],
  },
];

export default function Sidebar({ hidden = false }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const profile = getRoleProfile(user);
  const streak = user?.streak?.current || 1;
  const best = user?.streak?.best || 1;

  return (
    <aside
      id="primary-navigation"
      className={`workspace-sidebar w-64 min-h-screen bg-white border-r border-orange-100 flex flex-col justify-between p-4 shrink-0 ${hidden ? 'is-hidden' : ''}`}
      aria-hidden={hidden}
    >
      <div>
        <div className="px-2 mb-4">
          <BrandLogo tagline />
        </div>

        <nav className="space-y-3" aria-label="Primary navigation">
          {linkGroups.map((group) => {
            const items = group.items.filter((item) => profile.isTechnical || !item.techOnly);
            if (!items.length) return null;
            return (
              <div key={group.label} className="sidebar-nav-group space-y-1">
                <p className="sidebar-nav-group-label px-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">{group.label}</p>
                {items.map(({ name, path, icon: Icon }) => (
                  <NavLink
                    key={path}
                    to={path}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-2 rounded-xl text-sm font-medium transition ${
                        isActive
                          ? 'active-workspace-link bg-[#315d45] text-white shadow-sm'
                          : 'workspace-nav-link text-gray-600 hover:bg-orange-50 hover:text-[#FF6B00]'
                      }`
                    }
                  >
                    <Icon size={17} />
                    {name}
                  </NavLink>
                ))}
              </div>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-reminder-card bg-[#121622] text-white p-4 rounded-2xl mt-6 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
          <Sparkles size={14} />
          <span className="truncate">{profile.role}</span>
        </div>
        <div className="flex items-center justify-between text-xs text-gray-300">
          <span className="flex items-center gap-1.5 font-semibold text-white">
            <Flame className="text-[#FF6B00] fill-[#FF6B00]" size={15} />
            {streak}-day streak
          </span>
          <span className="text-gray-400">Best {best}d</span>
        </div>
        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/login', { replace: true });
          }}
          className="sidebar-reminder-button w-full py-2 px-3 bg-white text-[#121622] rounded-xl text-xs font-semibold flex items-center justify-center gap-2 hover:bg-gray-100"
        >
          <LogOut size={14} /> Sign out
        </button>
      </div>
    </aside>
  );
}

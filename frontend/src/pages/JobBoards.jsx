import { useEffect, useState } from 'react';
import { ArrowUpRight, BriefcaseBusiness, CheckCircle2, ClipboardList, MapPin, Plus, Search, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRoleProfile } from '../lib/roleProfile';

const STAGES = ['Saved', 'Applied', 'Interview', 'Offer'];
const readApps = (key) => {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export default function JobBoards() {
  const { user } = useAuth();
  const profile = getRoleProfile(user);
  const storageKey = `safalpath-job-tracker-${user?._id || user?.email || 'guest'}`;
  const [role, setRole] = useState(user?.targetRole || '');
  const [location, setLocation] = useState('India');
  const [apps, setApps] = useState(() => readApps(storageKey));
  const [stageFilter, setStageFilter] = useState('All');
  const [newApp, setNewApp] = useState({ company: '', role: profile.role, stage: 'Applied', link: '' });

  useEffect(() => {
    setApps(readApps(storageKey));
  }, [storageKey]);

  const persistApps = (next) => {
    setApps(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* Storage full */
    }
  };

  const addApplication = (e) => {
    e.preventDefault();
    if (!newApp.company.trim() || !newApp.role.trim()) return;
    const item = {
      id: `app-${Date.now()}`,
      company: newApp.company.trim(),
      role: newApp.role.trim(),
      stage: newApp.stage,
      link: newApp.link.trim(),
      date: new Date().toISOString().slice(0, 10),
    };
    persistApps([item, ...apps]);
    setNewApp({ company: '', role: profile.role, stage: 'Applied', link: '' });
  };

  const updateStage = (id, stage) => {
    persistApps(apps.map((item) => (item.id === id ? { ...item, stage } : item)));
  };

  const removeApp = (id) => {
    persistApps(apps.filter((item) => item.id !== id));
  };

  const visibleApps = stageFilter === 'All' ? apps : apps.filter((item) => item.stage === stageFilter);
  const query = role.trim() || profile.role || 'Entry level jobs';

  return (
    <div className="job-boards-page space-y-6">
      <div>
        <span className="eyebrow">
          <BriefcaseBusiness size={14} /> {profile.trackLabel.toUpperCase()}
        </span>
        <h1 className="page-title">Find {profile.role} opportunities &amp; track applications.</h1>
        <p className="page-subtitle">
          Curated job platforms tailored for {profile.role} ({profile.degree}), plus a built-in pipeline tracker so no follow-up slips through.
        </p>
      </div>

      <section className="theme-card job-search-form">
        <label>
          <Search size={16} /> Job title or keywords
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder={`e.g. ${profile.role}`}
          />
        </label>
        <label>
          <MapPin size={16} /> Location
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="City, country, or Remote"
          />
        </label>
        <Link className="primary-button" to="/resume-builder">
          <CheckCircle2 size={16} /> Prepare my resume
        </Link>
      </section>

      <div className="job-sites-grid">
        {profile.jobBoards.map((site) => (
          <article className="theme-card job-site-card" key={site.name}>
            <span>{site.type}</span>
            <h2>{site.name}</h2>
            <p>{site.description}</p>
            <a href={site.url(query, location)} target="_blank" rel="noreferrer">
              Search {site.name} <ArrowUpRight size={15} />
            </a>
          </article>
        ))}
      </div>

      <section className="theme-card job-tracker-card" aria-label="Application pipeline tracker">
        <header className="job-tracker-head">
          <div>
            <span className="eyebrow"><ClipboardList size={13} /> APPLICATION PIPELINE</span>
            <h2>Track your {profile.role} applications</h2>
          </div>
          <div className="job-tracker-pills">
            {['All', ...STAGES].map((stage) => {
              const count = stage === 'All' ? apps.length : apps.filter((a) => a.stage === stage).length;
              return (
                <button
                  key={stage}
                  type="button"
                  className={stageFilter === stage ? 'active' : ''}
                  onClick={() => setStageFilter(stage)}
                >
                  {stage} <span>{count}</span>
                </button>
              );
            })}
          </div>
        </header>

        <form className="job-tracker-form" onSubmit={addApplication}>
          <input
            required
            value={newApp.company}
            onChange={(e) => setNewApp({ ...newApp, company: e.target.value })}
            placeholder="Company name"
            aria-label="Company name"
          />
          <input
            required
            value={newApp.role}
            onChange={(e) => setNewApp({ ...newApp, role: e.target.value })}
            placeholder="Role applied for"
            aria-label="Role applied for"
          />
          <select
            value={newApp.stage}
            onChange={(e) => setNewApp({ ...newApp, stage: e.target.value })}
            aria-label="Application stage"
          >
            {STAGES.map((stage) => (
              <option key={stage}>{stage}</option>
            ))}
          </select>
          <input
            type="url"
            value={newApp.link}
            onChange={(e) => setNewApp({ ...newApp, link: e.target.value })}
            placeholder="Job link (optional)"
            aria-label="Job link"
          />
          <button type="submit" className="primary-button">
            <Plus size={15} /> Track
          </button>
        </form>

        {visibleApps.length === 0 ? (
          <p className="job-tracker-empty">
            {apps.length === 0
              ? 'No applications tracked yet. Add companies as you apply above to keep dates and stages organized.'
              : `No applications in "${stageFilter}" stage.`}
          </p>
        ) : (
          <div className="job-tracker-list">
            {visibleApps.map((item) => (
              <article key={item.id} className="job-tracker-row">
                <div className="job-tracker-meta">
                  <b>{item.company}</b>
                  <small>{item.role} · Added {item.date}</small>
                </div>
                <div className="job-tracker-actions">
                  <select
                    aria-label={`Stage for ${item.company}`}
                    value={item.stage}
                    onChange={(e) => updateStage(item.id, e.target.value)}
                  >
                    {STAGES.map((stage) => (
                      <option key={stage}>{stage}</option>
                    ))}
                  </select>
                  {item.link && (
                    <a href={item.link} target="_blank" rel="noreferrer" className="secondary-button">
                      Open <ArrowUpRight size={13} />
                    </a>
                  )}
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => removeApp(item.id)}
                    aria-label={`Remove ${item.company}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="theme-card application-checklist">
        <div>
          <h2>Before you apply</h2>
          <p>A short checklist helps you send a focused application for {profile.role}.</p>
        </div>
        <ol>
          <li>Check that your resume highlights skills and metrics matching {profile.role}.</li>
          <li>Replace placeholders and verify every date, skill, and outcome.</li>
          <li>Run JD Matcher to catch role-specific keywords missing from your draft.</li>
          <li>Log each submission above so you remember to follow up after 7 days.</li>
        </ol>
        <div className="checklist-links">
          <Link to="/resume">Analyze resume</Link>
          <Link to="/resume-builder">Build resume</Link>
          <Link to="/jd-matcher">Match a job description</Link>
        </div>
      </section>
    </div>
  );
}

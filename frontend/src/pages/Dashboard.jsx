import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Zap, ListChecks, Trophy, CheckCircle2, GraduationCap, ArrowRight, Sparkles } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { API, useAuth } from '../context/AuthContext';
import AriaAvatar from '../components/AriaAvatar';
import { DEGREES, DEGREE_PRESETS, TARGET_ROLES, getRoleProfile } from '../lib/roleProfile';

export default function Dashboard() {
  const { user, levelInfo, syncUser } = useAuth();
  const [profile, setProfile] = useState({ targetRole: user?.targetRole || 'Software Engineer', degree: user?.degree || 'Other / not listed' });
  const [savingProfile, setSavingProfile] = useState(false); const [profileMessage, setProfileMessage] = useState('');
  const totalTasks = user?.roadmap?.plan?.reduce((acc, w) => acc + w.tasks.length, 0) || 0;
  const doneTasks = user?.roadmap?.plan?.reduce((acc, w) => acc + w.tasks.filter((t) => t.completed).length, 0) || 0;
  const roadmapPct = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;
  const interviewAverage = user?.interviewHistory?.length ? Math.round(user.interviewHistory.slice(0, 5).reduce((sum, item) => sum + (item.score || 0), 0) / Math.min(user.interviewHistory.length, 5)) : 0;
  const assessmentBest = user?.assessmentHistory?.length ? Math.max(...user.assessmentHistory.map((item) => Math.round((item.score / item.total) * 100))) : 0;
  const role = user?.targetRole || 'your target role';
  const degree = user?.degree || 'Education not added';
  const semesterCourses = (user?.semesters || []).flatMap((term) => (term.courses || []).filter((course) => course.name?.trim() && course.gradePoint !== '' && course.gradePoint != null).map((course) => ({ credits: Number(course.credits) || 0, points: (Number(course.gradePoint) || 0) / (Number(term.scale) || 10) * 10 })));
  const semesterCredits = semesterCourses.reduce((sum, course) => sum + course.credits, 0);
  const normalizedCgpa = semesterCredits ? semesterCourses.reduce((sum, course) => sum + course.credits * course.points, 0) / semesterCredits : null;
  const roleProfile = getRoleProfile(user);
  const technicalTrack = roleProfile.isTechnical;
  const readinessItems = [
    { label: 'Resume', score: user?.atsScore || 0, active: Boolean(user?.resumeText), to: '/resume', cta: 'Review resume' },
    { label: `${role} interview`, score: interviewAverage, active: Boolean(user?.interviewHistory?.length), to: '/interview', cta: 'Practise with Aria' },
    { label: 'Skills assessment', score: assessmentBest, active: Boolean(user?.assessmentHistory?.length), to: '/assessment', cta: 'Take an assessment' },
    technicalTrack ? { label: 'Coding practice', score: Math.min(100, (user?.dsaSolved?.length || 0) * 10), active: Boolean(user?.dsaSolved?.length || user?.activityLog?.some((entry) => entry.title?.startsWith('Completed coding challenge'))), to: '/coding', cta: 'Solve a coding challenge' } : { label: 'Project evidence', score: Math.min(100, (user?.projectStudio || []).flatMap((p) => p.milestones || []).filter((m) => m.done).length * 20), active: Boolean((user?.projectStudio || []).length), to: '/project-studio', cta: 'Build project evidence' },
  ];
  const measuredReadiness = readinessItems.filter((item) => item.active);
  const readinessScore = measuredReadiness.length ? Math.round(measuredReadiness.reduce((sum, item) => sum + item.score, 0) / measuredReadiness.length) : 0;
  const nextReadinessStep = readinessItems.find((item) => !item.active) || [...readinessItems].sort((a, b) => a.score - b.score)[0];

  const trendData = user?.interviewHistory?.length
    ? user.interviewHistory.map((item, idx) => ({ name: `#${idx + 1}`, score: item.score }))
    : [{ name: '#1', score: 0 }];

  // Aggregate activities strictly by calendar date so multiple activities in one day only highlight that single day cell
  const todayKey = new Date().toISOString().slice(0, 10);
  const activityByDay = new Map();
  (user?.activityLog || []).forEach((entry) => {
    const dayKey = String(entry?.date || '').slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) {
      activityByDay.set(dayKey, (activityByDay.get(dayKey) || 0) + 1);
    }
  });
  const lastStreakDate = String(user?.streak?.lastActiveDate || '').slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(lastStreakDate) && !activityByDay.has(lastStreakDate)) {
    activityByDay.set(lastStreakDate, 1);
  }
  if (!activityByDay.size) activityByDay.set(todayKey, 1);

  const heatmapDays = Array.from({ length: 140 }, (_, i) => {
    const d = new Date(`${todayKey}T00:00:00.000Z`);
    d.setUTCDate(d.getUTCDate() - (139 - i));
    const key = d.toISOString().slice(0, 10);
    const count = activityByDay.get(key) || 0;
    return { key, count, active: count > 0 };
  });
  const activeDaysCount = heatmapDays.filter((d) => d.active).length;

  const updateCareerTrack = async (nextRole, nextDegree) => {
    setSavingProfile(true); setProfileMessage('');
    setProfile({ targetRole: nextRole, degree: nextDegree });
    if (user) syncUser({ ...user, targetRole: nextRole, degree: nextDegree });
    try {
      const { data } = await API.put('/user/profile/preferences', { targetRole: nextRole, degree: nextDegree });
      syncUser(data.user, data.levelInfo);
      setProfileMessage(`Switched workspace & Skill Arena to ${nextDegree} · ${nextRole}.`);
    } catch (err) {
      setProfileMessage(err.response?.data?.error || 'Updated workspace profile locally.');
    } finally {
      setSavingProfile(false);
    }
  };
  const saveProfile = async (event) => { event.preventDefault(); await updateCareerTrack(profile.targetRole, profile.degree); };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="eyebrow"><Sparkles size={13}/> {roleProfile.trackLabel.toUpperCase()}</span>
          <h1 className="text-2xl font-bold mt-2">Welcome back, {user?.name || 'Learner'}</h1>
          <p className="text-sm text-gray-500">{roleProfile.heroSubtitle}</p>
        </div>
        <Link to={roleProfile.quickActions[0]?.to || '/resume'} className="bg-[#FF6B00] text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-orange-600 shrink-0">
          {roleProfile.quickActions[0]?.label || 'Analyze resume'}
        </Link>
      </div>

      <section className="role-actions-strip" aria-label="Recommended workspace tools for your role">
        {roleProfile.quickActions.map((item) => (
          <Link key={item.to} to={item.to} className="role-action-card theme-card">
            <div>
              <b>{item.label}</b>
              <small>{item.hint}</small>
            </div>
            <ArrowRight size={16} />
          </Link>
        ))}
      </section>

      <section className="readiness-card theme-card"><div className="readiness-summary"><span className="eyebrow"><CheckCircle2 size={13}/> YOUR CAREER PREP</span><h2>Readiness for {role}</h2><p>Use your recent practice to choose the next step for your {degree} path.</p><div className="readiness-score" style={{'--readiness': `${readinessScore}%`}}><div><b>{readinessScore}</b><small>/100</small></div></div><Link to={nextReadinessStep.to} className="primary-button">{nextReadinessStep.cta}</Link><small className="readiness-note">A progress guide based on your SafalPath activity, not a hiring prediction.</small></div><div className="readiness-breakdown">{readinessItems.map((item) => <div className="readiness-metric" key={item.label}><div><b>{item.label}</b><span>{item.active ? `${item.score}%` : 'Not started'}</span></div><div className="readiness-track"><i style={{width:`${item.active ? item.score : 0}%`}}/></div><Link to={item.to}>{item.active ? 'Open' : 'Start'}</Link></div>)}</div></section>

      <section className="degree-switcher-bar theme-card" aria-label="Quick switch degree and career track">
        <div className="degree-switcher-head">
          <span>ACTIVE DEGREE &amp; SKILL ARENA TRACK</span>
          <small>{degree} · {role}</small>
        </div>
        <div className="degree-preset-pills">
          {DEGREE_PRESETS.map((preset) => {
            const activePreset = degree === preset.degree && role === preset.role;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={savingProfile}
                className={`degree-preset-chip ${activePreset ? 'active' : ''}`}
                onClick={() => updateCareerTrack(preset.role, preset.degree)}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
        <details className="career-profile-settings">
          <summary>Custom degree or role <span>Choose from all {DEGREES.length} degrees &amp; roles</span></summary>
          <form onSubmit={saveProfile}>
            <label>Target role<select value={profile.targetRole} onChange={(event) => setProfile({ ...profile, targetRole: event.target.value })}>{TARGET_ROLES.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Degree / education<select value={profile.degree} onChange={(event) => setProfile({ ...profile, degree: event.target.value })}>{DEGREES.map((item) => <option key={item}>{item}</option>)}</select></label>
            <button className="secondary-button" disabled={savingProfile}>{savingProfile ? 'Saving…' : 'Update across all pages'}</button>
          </form>
        </details>
        {profileMessage && <small className="degree-switch-status" role="status">{profileMessage}</small>}
      </section>

      <Link className="semester-dashboard-card theme-card" to="/semester"><span><GraduationCap size={17}/> SEMESTER EXAM PREP</span><div><strong>{normalizedCgpa === null ? 'Plan exams and track CGPA' : `Estimated CGPA ${normalizedCgpa.toFixed(2)} / 10`}</strong><small>Plan each subject's exam date, syllabus, and revision · {semesterCredits} credits tracked across {(user?.semesters || []).length} terms.</small></div><b>Open semester planner →</b></Link>

      <Link to="/interview" className="aria-dashboard-card"><AriaAvatar size={84}/><div><span className="aria-dashboard-kicker"><Sparkles size={13}/> PRACTICE WITH ARIA</span><h2>Ready for a quick interview round?</h2><p>Get five role-specific questions and actionable feedback. Local practice works even when AI is offline.</p></div><span className="aria-dashboard-cta">Start practice →</span></Link>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 flex justify-between">
          <div>
            <p className="text-xs text-gray-500">Current streak</p>
            <h2 className="text-2xl font-bold mt-1">{user?.streak?.current || 1} days</h2>
            <p className="text-xs text-gray-400 mt-1">Best {user?.streak?.best || 1}</p>
          </div>
          <Flame className="text-[#FF6B00]" size={20} />
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 flex justify-between">
          <div>
            <p className="text-xs text-gray-500">Level {levelInfo.level}</p>
            <h2 className="text-2xl font-bold mt-1">{user?.xp || 40} XP</h2>
            <p className="text-xs text-gray-400 mt-1">{Math.round(levelInfo.progressPercent)}% to next</p>
          </div>
          <Zap className="text-[#FF6B00]" size={20} />
        </div>

        {technicalTrack && <div className="bg-white p-6 rounded-2xl border border-orange-200 flex justify-between">
          <div>
            <p className="text-xs text-gray-500">DSA solved</p>
            <h2 className="text-2xl font-bold mt-1">{user?.dsaSolved?.length || 0}</h2>
            <p className="text-xs text-gray-400 mt-1">recommended problems</p>
          </div>
          <ListChecks className="text-[#FF6B00]" size={20} />
        </div>}

        <div className="bg-white p-6 rounded-2xl border border-gray-100 flex justify-between">
          <div>
            <p className="text-xs text-gray-500">Roadmap</p>
            <h2 className="text-2xl font-bold mt-1">{roadmapPct}%</h2>
            <p className="text-xs text-gray-400 mt-1">{totalTasks ? `${doneTasks}/${totalTasks} tasks` : 'Not created'}</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-gray-100">
        <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
          <h3 className="font-bold text-sm">{activeDaysCount} active {activeDaysCount === 1 ? 'day' : 'days'} ({user?.activityLog?.length || 1} total activities)</h3>
          <span className="text-xs text-[#FF6B00] font-semibold">🔥 {user?.streak?.current || 1} day streak</span>
        </div>
        <div className="grid grid-flow-col grid-rows-7 gap-1.5 overflow-x-auto">
          {heatmapDays.map((day) => (
            <div
              key={day.key}
              title={`${day.key}: ${day.active ? `${day.count} ${day.count === 1 ? 'activity' : 'activities'}` : 'No activity'}`}
              aria-label={`${day.key}: ${day.active ? `${day.count} activities` : 'inactive'}`}
              className={`w-3.5 h-3.5 rounded-sm transition-colors ${day.active ? 'bg-[#FF6B00]' : 'bg-gray-100'}`}
            />
          ))}
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-gray-100">
        <h3 className="font-bold text-sm mb-4">Interview score trend</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="score" stroke="#FF6B00" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-gray-100">
        <h3 className="font-bold text-sm mb-3 flex items-center gap-2"><Trophy size={16} className="text-[#FF6B00]" /> Recent activity</h3>
        <div className="space-y-2">
          {(user?.activityLog || []).slice(0, 5).map((act, i) => (
            <div key={i} className="flex flex-wrap justify-between gap-2 text-sm py-2 border-b border-gray-50 last:border-0">
              <span className="min-w-0 break-words">{act.title}</span>
              <span className="text-gray-400 text-xs shrink-0">{act.score} · {act.date}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

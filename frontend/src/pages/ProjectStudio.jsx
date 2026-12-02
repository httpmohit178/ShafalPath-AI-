import { useEffect, useMemo, useState } from 'react';
import { Award, BriefcaseBusiness, CheckCircle2, Circle, Download, FileText, Plus, Save, Sparkles, Trash2 } from 'lucide-react';
import { API, useAuth } from '../context/AuthContext';
import './ProjectStudio.css';

const STARTER_MILESTONES = ['Define the problem and target user', 'Plan the solution and core features', 'Build a working first version', 'Test it and record the outcome'];

export default function ProjectStudio() {
  const { user, syncUser } = useAuth();
  const [projects, setProjects] = useState([]); const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false); const [message, setMessage] = useState('');
  const [form, setForm] = useState({ title: '', description: '', stack: '', targetRole: user?.targetRole || '', milestones: [...STARTER_MILESTONES] });
  useEffect(() => { let active = true; API.get('/user/project-studio').then(({ data }) => { if (active) setProjects(data.projects || []); }).catch((error) => { if (active) setMessage(error.response?.data?.error || 'Could not load your project studio.'); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, []);
  const stats = useMemo(() => ({ total: projects.length, milestones: projects.reduce((sum, project) => sum + (project.milestones || []).length, 0), done: projects.reduce((sum, project) => sum + (project.milestones || []).filter((item) => item.done).length, 0) }), [projects]);
  const createProject = async (event) => {
    event.preventDefault(); setSaving(true); setMessage('');
    try { const { data } = await API.post('/user/project-studio', { ...form, stack: form.stack.split(',').map((item) => item.trim()).filter(Boolean), milestones: form.milestones.map((title) => ({ title })) }); setProjects(data.projects || []); if (data.user) syncUser(data.user, data.levelInfo); setForm({ title: '', description: '', stack: '', targetRole: user?.targetRole || '', milestones: [...STARTER_MILESTONES] }); setMessage('Project added. Your first milestone is ready.'); }
    catch (error) { setMessage(error.response?.data?.error || 'Could not save this project.'); } finally { setSaving(false); }
  };
  const toggleMilestone = async (project, index) => {
    setMessage('');
    try { const { data } = await API.post(`/user/project-studio/${project._id}/milestones/${index}/toggle`); setProjects(data.projects || []); if (data.user) syncUser(data.user, data.levelInfo); setMessage(data.rewardXp ? `Milestone complete · +${data.rewardXp} XP${data.awardedBadges?.length ? ` · Badge unlocked: ${data.awardedBadges.join(', ')}` : ''}` : 'Milestone updated.'); }
    catch (error) { setMessage(error.response?.data?.error || 'Could not update this milestone.'); }
  };
  const updateProject = async (project, updates) => {
    try { const { data } = await API.put(`/user/project-studio/${project._id}`, updates); setProjects(data.projects || []); if (data.user) syncUser(data.user, data.levelInfo); setMessage('Project evidence saved.'); }
    catch (error) { setMessage(error.response?.data?.error || 'Could not save project details.'); }
  };
  const removeProject = async (project) => {
    try { const { data } = await API.delete(`/user/project-studio/${project._id}`); setProjects(data.projects || []); setMessage('Project removed.'); }
    catch (error) { setMessage(error.response?.data?.error || 'Could not remove this project.'); }
  };
  const resumeSummary = (project) => `${project.title} — ${project.description}${project.stack?.length ? ` Built with ${project.stack.join(', ')}.` : ''}${project.outcome ? ` Outcome: ${project.outcome}` : ''}`;
  const addToResume = async (project) => {
    const existing = user?.resumeDraft?.projects || ''; const nextProjects = [existing.trim(), resumeSummary(project)].filter(Boolean).join('\n');
    try { const { data } = await API.put('/user/resume-draft', { ...(user?.resumeDraft || {}), projects: nextProjects }); if (data.user) syncUser(data.user, data.levelInfo); setMessage('Project summary added to your resume builder.'); }
    catch (error) { setMessage(error.response?.data?.error || 'Could not add the summary to your resume.'); }
  };
  const downloadSummary = (project) => { const content = `${project.title}\n${resumeSummary(project)}\n\nRole: ${project.targetRole || user?.targetRole || 'Learning project'}\nCompleted milestones: ${(project.milestones || []).filter((item) => item.done).map((item) => `• ${item.title}`).join('\n') || 'In progress'}`; const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' })); link.download = `${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-project-summary.txt`; link.click(); URL.revokeObjectURL(link.href); };

  return <div className="project-studio-page space-y-6">
    <header className="project-studio-hero"><div><span className="eyebrow"><BriefcaseBusiness size={14}/> BUILD · PROVE · PRESENT</span><h1 className="page-title">Project Studio</h1><p className="page-subtitle">Turn ideas from {user?.degree || 'your studies'} into finished work and clear evidence for {user?.targetRole || 'your next role'}.</p></div><div className="project-studio-count"><b>{stats.done}/{stats.milestones}</b><small>milestones complete</small><i><em style={{ width: `${stats.milestones ? stats.done / stats.milestones * 100 : 0}%` }}/></i></div></header>
    {message && <div className="semester-status" role="status">{message}</div>}
    <div className="project-studio-layout">
      <section className="theme-card project-create-card"><span className="eyebrow"><Sparkles size={13}/> START A PROJECT</span><h2>Make your learning visible.</h2><p>Choose a subject or role problem, then work through small milestones. You earn XP once for each completed milestone.</p><form onSubmit={createProject}><label>Project title<input required maxLength={120} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="e.g. Personal finance tracker"/></label><label>Problem you want to solve<textarea required maxLength={1200} rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Who is this for, and what should it help them do?"/></label><label>Tools or skills<input value={form.stack} onChange={(event) => setForm({ ...form, stack: event.target.value })} placeholder="Python, Excel, Figma (comma separated)"/></label><label>Target role or learning goal<input value={form.targetRole} onChange={(event) => setForm({ ...form, targetRole: event.target.value })}/></label><div className="project-milestone-edit"><b>Starter milestones</b>{form.milestones.map((item, index) => <input key={index} value={item} maxLength={120} aria-label={`Milestone ${index + 1}`} onChange={(event) => setForm({ ...form, milestones: form.milestones.map((value, i) => i === index ? event.target.value : value) })}/>)}</div><button className="primary-button" disabled={saving}>{saving ? 'Creating project…' : <><Plus size={15}/> Create project</>}</button></form></section>
      <section className="project-list-column"><div className="project-list-heading"><div><span className="eyebrow">YOUR PROJECTS</span><h2>{stats.total} project{stats.total === 1 ? '' : 's'} in progress</h2></div><span><Award size={16}/> {user?.badges?.includes('Project Builder') ? 'Project Builder badge earned' : 'Complete 5 milestones to earn a badge'}</span></div>
        {loading ? <div className="theme-card project-empty">Loading your project studio…</div> : projects.length === 0 ? <div className="theme-card project-empty"><span>🧭</span><b>Your first project starts here</b><p>Start with an assignment, portfolio idea, research question, case study, or practical from your course.</p></div> : projects.map((project) => { const milestones = project.milestones || []; const complete = milestones.filter((item) => item.done).length; return <article className="theme-card studio-project-card" key={project._id}><header><div><span className="eyebrow">{project.targetRole || user?.targetRole || 'LEARNING PROJECT'}</span><h3>{project.title}</h3></div><button className="icon-button" aria-label={`Delete ${project.title}`} onClick={() => removeProject(project)}><Trash2 size={15}/></button></header><p>{project.description}</p>{project.stack?.length > 0 && <div className="studio-tech-stack">{project.stack.map((item) => <span key={item}>{item}</span>)}</div>}<div className="studio-project-progress"><span>{complete}/{milestones.length} milestones</span><i><em style={{ width: `${milestones.length ? complete / milestones.length * 100 : 0}%` }}/></i></div><ol className="studio-milestones">{milestones.map((item, index) => <li key={`${item.title}-${index}`}><button type="button" onClick={() => toggleMilestone(project, index)} aria-pressed={Boolean(item.done)}>{item.done ? <CheckCircle2 size={17}/> : <Circle size={17}/>}<span className={item.done ? 'done' : ''}>{item.title}</span>{item.done && <small>+10 XP</small>}</button></li>)}</ol><label className="project-outcome-field">Outcome / evidence <textarea rows={2} maxLength={1000} defaultValue={project.outcome || ''} placeholder="Add a measurable result, what you learned, or a link to the finished work…" onBlur={(event) => event.target.value !== (project.outcome || '') && updateProject(project, { outcome: event.target.value })}/></label><div className="studio-project-actions"><button className="secondary-button" onClick={() => addToResume(project)}><FileText size={14}/> Add to resume</button><button className="secondary-button" onClick={() => downloadSummary(project)}><Download size={14}/> Download summary</button><button className="secondary-button" onClick={() => updateProject(project, { outcome: project.outcome || `Completed ${complete} of ${milestones.length} milestones.` })}><Save size={14}/> Save evidence</button></div></article>; })}
      </section>
    </div>
  </div>;
}

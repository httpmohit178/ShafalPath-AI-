import { useEffect, useMemo, useState } from 'react';
import { BookOpenCheck, BookOpen, Calculator, CalendarDays, Check, Circle, Clock3, Download, FilePlus2, GraduationCap, NotebookPen, Pause, Play, Plus, RotateCcw, Save, Trash2, Video, ExternalLink } from 'lucide-react';
import { API, useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const newTerm = (index, scale = 10) => ({ term: `Semester ${index + 1}`, scale, courses: [] });
const IDEAS = {
  'B.Tech / B.E.': ['Core subject', 'Laboratory', 'Mathematics', 'Elective', 'Project'],
  'B.Sc.': ['Core science', 'Laboratory', 'Statistics', 'Elective', 'Project'],
  'B.Com.': ['Financial accounting', 'Business law', 'Economics', 'Taxation', 'Elective'],
  'B.A.': ['Major paper', 'Research methods', 'Writing seminar', 'Elective', 'Language'],
  'BBA': ['Management', 'Marketing', 'Accounting', 'Business communication', 'Elective'],
  'BCA': ['Programming', 'Database systems', 'Mathematics', 'Laboratory', 'Project'],
  'M.Tech / M.E.': ['Advanced core', 'Research seminar', 'Laboratory', 'Elective', 'Thesis'],
  'M.Sc.': ['Advanced science', 'Research methods', 'Laboratory', 'Elective', 'Thesis'],
  'M.Com.': ['Advanced accounting', 'Finance', 'Research methods', 'Elective', 'Project'],
  'M.A.': ['Advanced major', 'Research seminar', 'Methods', 'Elective', 'Thesis'],
  'MBA': ['Strategy', 'Finance', 'Marketing', 'Operations', 'Capstone'],
  'MCA': ['Software engineering', 'Data systems', 'Algorithms', 'Elective', 'Project'],
  'Diploma': ['Core module', 'Practical / lab', 'Workshop', 'Elective', 'Project'],
  'Ph.D. / Doctorate': ['Research seminar', 'Methods', 'Teaching / practicum', 'Publication', 'Thesis milestone'],
  'Bootcamp / Certificate': ['Module 1', 'Module 2', 'Practical assignment', 'Capstone'],
};
const PREP_STEPS = [
  { id: 'syllabus-mapped', label: 'Break the syllabus into units' },
  { id: 'notes-reviewed', label: 'Review or make subject notes' },
  { id: 'past-paper-practice', label: 'Practise past-paper questions' },
  { id: 'mock-revision', label: 'Complete a timed revision round' },
];
const gradeSummary = (courses) => {
  const gradedCourses = courses.filter((course) => course.name?.trim() && course.gradePoint !== '' && course.gradePoint != null && Number(course.credits) > 0);
  const credits = gradedCourses.reduce((sum, course) => sum + (Number(course.credits) || 0), 0);
  const points = gradedCourses.reduce((sum, course) => sum + (Number(course.credits) || 0) * (Number(course.gradePoint) || 0), 0);
  return { credits, gpa: credits ? points / credits : 0 };
};
const makeRevisionPlan = (course) => {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const exam = course.examDate ? new Date(`${course.examDate}T00:00:00`) : new Date(today.getTime() + 6 * 86400000);
  const lastDay = Number.isNaN(exam.valueOf()) || exam < today ? today : exam;
  const topics = String(course.examTopics || '').split(/[\n,;]+/).map((topic) => topic.replace(/^[-*•\s]+/, '').trim()).filter(Boolean).slice(0, 12);
  const units = topics.length ? topics : ['Core concepts and definitions', 'Worked examples and applications', 'Important questions and weak areas'];
  const tasks = units.flatMap((topic) => [
    { topic, task: `Review the key ideas in ${topic}; write a short summary.` },
    { topic, task: `Recall ${topic} from memory, then answer 3 exam-style questions.` },
  ]);
  tasks.push({ topic: 'Final revision', task: 'Complete a timed practice paper and review every mistake.' });
  const daySpan = Math.max(0, Math.round((lastDay - today) / 86400000));
  return tasks.map((task, index) => {
    const offset = tasks.length === 1 ? 0 : Math.round(daySpan * index / (tasks.length - 1));
    const scheduled = new Date(today.getTime() + offset * 86400000);
    const date = `${scheduled.getFullYear()}-${String(scheduled.getMonth() + 1).padStart(2, '0')}-${String(scheduled.getDate()).padStart(2, '0')}`;
    return { ...task, date, done: false };
  });
};

export default function SemesterTracker() {
  const { user, syncUser } = useAuth();
  const navigate = useNavigate();
  const [semesters, setSemesters] = useState([]); const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false); const [message, setMessage] = useState('');
  const [focusPreset, setFocusPreset] = useState(25); const [focusSeconds, setFocusSeconds] = useState(25 * 60); const [focusRunning, setFocusRunning] = useState(false); const [focusSessions, setFocusSessions] = useState(0); const [focusSubject, setFocusSubject] = useState('');
  const ideas = IDEAS[user?.degree] || ['Core course', 'Elective', 'Practical / project', 'Seminar', 'Other subject'];
  useEffect(() => { API.get('/user/semesters').then(({ data }) => setSemesters((data.semesters || []).map((term) => ({ ...term, courses: term.courses || [] })))).catch(() => setMessage('Could not load saved semesters. You can still add data and try Save.')).finally(() => setLoading(false)); }, []);
  useEffect(() => {
    if (!focusRunning) return undefined;
    const id = window.setInterval(() => {
      setFocusSeconds((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          setFocusSessions((s) => s + 1);
          return focusPreset * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [focusRunning, focusPreset]);
  const allSubjects = useMemo(() => [...new Set(semesters.flatMap((t) => (t.courses || []).map((c) => c.name?.trim()).filter(Boolean)))], [semesters]);
  const cumulative = useMemo(() => {
    const records = semesters.flatMap((term) => (term.courses || []).filter((course) => course.name?.trim() && course.gradePoint !== '' && course.gradePoint != null).map((course) => ({ scale: Number(term.scale) || 10, credits: Number(course.credits) || 0, gradePoint: Number(course.gradePoint) || 0 })));
    const valid = records.filter((record) => record.credits > 0);
    const credits = valid.reduce((sum, record) => sum + record.credits, 0);
    const scales = new Set(valid.map((record) => record.scale));
    const displayScale = scales.size === 1 ? (valid[0]?.scale || 10) : 10;
    const weighted = valid.reduce((sum, record) => sum + record.credits * (displayScale === 10 && record.scale !== 10 ? record.gradePoint / record.scale * 10 : record.gradePoint), 0);
    return { credits, displayScale, gpa: credits ? weighted / credits : 0 };
  }, [semesters]);
  const revisionAgenda = useMemo(() => {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    return semesters.flatMap((term, termIndex) => (term.courses || []).flatMap((course, courseIndex) => (course.revisionPlan || []).map((task, taskIndex) => ({ ...task, termIndex, courseIndex, taskIndex, subject: course.name || 'Untitled subject', term: term.term || `Semester ${termIndex + 1}`, examDate: course.examDate }))))
      .filter((task) => task.date && !task.done)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 16);
  }, [semesters]);
  const setTerm = (termIndex, update) => setSemesters((items) => items.map((term, index) => index === termIndex ? { ...term, ...update } : term));
  const addCourse = (termIndex, name = '') => setSemesters((items) => items.map((term, index) => index === termIndex ? { ...term, courses: [...term.courses, { name, credits: '', gradePoint: '', examDate: '', examTopics: '', prepCompleted: [], revisionPlan: [] }] } : term));
  const setCourse = (termIndex, courseIndex, key, value) => setSemesters((items) => items.map((term, index) => index === termIndex ? { ...term, courses: term.courses.map((course, itemIndex) => itemIndex === courseIndex ? { ...course, [key]: value } : course) } : term));
  const removeCourse = (termIndex, courseIndex) => setSemesters((items) => items.map((term, index) => index === termIndex ? { ...term, courses: term.courses.filter((_, itemIndex) => itemIndex !== courseIndex) } : term));
  const save = async () => { setSaving(true); setMessage(''); try { const payload = semesters.map((term) => ({ ...term, scale: Number(term.scale), courses: term.courses.map((course) => ({ ...course, credits: course.credits === '' || course.credits == null ? null : Number(course.credits), gradePoint: course.gradePoint === '' || course.gradePoint == null ? null : Number(course.gradePoint) })) })); const { data } = await API.put('/user/semesters', { semesters: payload }); setSemesters(data.semesters || payload); if (data.user) syncUser(data.user, data.levelInfo); setMessage('Exam plans saved. GPA updates when you enter grades and credits.'); } catch (err) { setMessage(err.response?.data?.error || 'Could not save your semester plan. Check subject names, credits, and grade points.'); } finally { setSaving(false); } };
  const addSemester = () => { setSemesters((items) => items.length >= 20 ? items : [...items, newTerm(items.length, items.at(-1)?.scale || 10)]); setMessage(''); };
  const downloadCsv = () => { const safeCell = (cell) => { const value = String(cell ?? ''); return /^[=+@\-]/.test(value) ? `'${value}` : value; }; const rows = [['Semester','Grading scale','Subject','Exam date','Syllabus topics','Revision steps complete','Study plan tasks','Plan tasks complete','Credits','Grade points'], ...semesters.flatMap((term) => term.courses.map((course) => [term.term, `/${term.scale}`, course.name, course.examDate, course.examTopics, (course.prepCompleted || []).length, (course.revisionPlan || []).length, (course.revisionPlan || []).filter((task) => task.done).length, course.credits, course.gradePoint]))]; const csv = rows.map((row) => row.map((cell) => `"${safeCell(cell).replaceAll('"', '""')}"`).join(',')).join('\r\n'); const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); link.download = 'semester-exam-prep-and-gpa.csv'; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000); };
  return <div className="semester-page space-y-6">
    <header className="semester-heading"><div><span className="eyebrow"><GraduationCap size={14}/> LEARN + LAUNCH · {String(user?.degree || 'SEMESTER PREP').toUpperCase()}</span><h1 className="page-title">Your semester, your next step.</h1><p className="page-subtitle">Prepare for {user?.degree || 'subject'} exams, organize revision, and connect coursework to your {user?.targetRole || 'career'} goal.</p></div><div className="semester-heading-actions"><button className="secondary-button" onClick={downloadCsv} disabled={!semesters.some((term) => term.courses.length)}><Download size={15}/> Export CSV</button><button className="primary-button" onClick={save} disabled={saving || loading}><Save size={15}/>{saving ? 'Saving…' : 'Save semester plan'}</button></div></header>
    <section className="semester-summary-grid"><article className="semester-summary-card theme-card"><span><Calculator size={16}/> CUMULATIVE GPA</span><strong>{cumulative.gpa.toFixed(2)}<small> / {cumulative.displayScale}</small></strong><p>Credit-weighted across {semesters.length} semester{semesters.length === 1 ? '' : 's'} · {cumulative.credits} graded credits</p></article><article className="semester-summary-card semester-summary-placement"><span><BookOpenCheck size={16}/> ONE PLAN FOR BOTH GOALS</span><strong>Study + placement</strong><p>{user?.degree || 'Your degree'} · {user?.targetRole || 'Your target role'}</p></article></section>
    {message && <div className="semester-status" role="status">{message}</div>}
    <section className="semester-exam-overview theme-card"><div><span className="eyebrow"><BookOpenCheck size={14}/> SEMESTER EXAM PREP</span><h2>Make a plan for every subject.</h2><p>Add your subjects even before grades or credits are known. Set exam dates, list syllabus topics, check off revision steps, and open matching study notes.</p></div><div className="semester-exam-metrics"><span><CalendarDays size={15}/> {semesters.flatMap((term) => term.courses || []).filter((course) => course.examDate).length} exams scheduled</span><span><Check size={15}/> {semesters.flatMap((term) => term.courses || []).reduce((total, course) => total + (course.prepCompleted?.length || 0), 0)} revision steps done</span></div></section>
    <section className="revision-agenda theme-card"><header><div><span className="eyebrow"><CalendarDays size={13}/> SMART REVISION CALENDAR</span><h2>Your next study sessions</h2><p>Upcoming and overdue tasks from every saved subject plan.</p></div><span className="revision-agenda-count">{revisionAgenda.length} open</span></header>{revisionAgenda.length ? <ol>{revisionAgenda.map((task) => { const day = new Date(`${task.date}T00:00:00`); const today = new Date(); today.setHours(0, 0, 0, 0); const diff = Math.round((day - today) / 86400000); const dateLabel = diff < 0 ? `${Math.abs(diff)} day${diff === -1 ? '' : 's'} overdue` : diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : day.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); return <li key={`${task.termIndex}-${task.courseIndex}-${task.taskIndex}`} className={diff < 0 ? 'overdue' : ''}><button type="button" aria-label={`Mark ${task.task} complete`} onClick={() => { const course = semesters[task.termIndex].courses[task.courseIndex]; const plan = course.revisionPlan.map((item, index) => index === task.taskIndex ? { ...item, done: true } : item); setCourse(task.termIndex, task.courseIndex, 'revisionPlan', plan); }}><Circle size={16}/></button><time>{dateLabel}<small>{task.date}</small></time><div><b>{task.subject}</b><span>{task.topic} · {task.task}</span></div><small className="revision-agenda-term">{task.term}</small></li>; })}</ol> : <div className="revision-agenda-empty"><span>🗓️</span><div><b>Your calendar is clear.</b><p>Add a subject, set its exam date and topics, then generate its revision plan to see sessions here.</p></div></div>}</section>
    <section className="focus-timer-card theme-card" aria-label="Pomodoro study timer">
      <div className="focus-timer-copy">
        <span className="eyebrow"><Clock3 size={13}/> FOCUS STUDY TIMER · {focusSessions} SESSIONS TODAY</span>
        <h2>Stay locked in without burnout.</h2>
        <p>Run timed focus sprints anchored to your semester subjects or {user?.targetRole || 'career'} prep.</p>
        <div className="focus-timer-modes">
          {[[25, '25m Focus'], [15, '15m Sprint'], [5, '5m Break']].map(([mins, label]) => (
            <button key={mins} type="button" className={focusPreset === mins ? 'active' : ''} onClick={() => { setFocusRunning(false); setFocusPreset(mins); setFocusSeconds(mins * 60); }}>
              {label}
            </button>
          ))}
        </div>
        {allSubjects.length > 0 && (
          <select className="focus-timer-subject" aria-label="Subject focus" value={focusSubject} onChange={(e) => setFocusSubject(e.target.value)}>
            <option value="">General study sprint</option>
            {allSubjects.map((sub) => <option key={sub}>{sub}</option>)}
          </select>
        )}
      </div>
      <div className="focus-timer-panel">
        <div className="focus-timer-clock">
          {String(Math.floor(focusSeconds / 60)).padStart(2, '0')}:{String(focusSeconds % 60).padStart(2, '0')}
        </div>
        <div className="focus-timer-controls">
          <button type="button" className="primary-button" onClick={() => setFocusRunning((r) => !r)}>
            {focusRunning ? <><Pause size={15}/> Pause</> : <><Play size={15}/> Start</>}
          </button>
          <button type="button" className="secondary-button" onClick={() => { setFocusRunning(false); setFocusSeconds(focusPreset * 60); }}>
            <RotateCcw size={14}/> Reset
          </button>
        </div>
      </div>
    </section>
    {!loading && semesters.length === 0 && <section className="semester-empty theme-card"><div><GraduationCap size={28}/></div><h2>Start with your current semester</h2><p>Add your semester, then add each subject. Build an exam plan now; credits and grades can be filled in later for GPA tracking.</p><button className="primary-button" onClick={addSemester}><FilePlus2 size={15}/> Add a semester</button><div className="semester-ideas"><b>Ideas for {user?.degree || 'your degree'}:</b>{ideas.join(' · ')}</div></section>}
    <div className="semester-list">{semesters.map((term, termIndex) => { const summary = gradeSummary(term.courses); return <section className="semester-card theme-card" key={`${term.term}-${termIndex}`}><header><label>Term / semester<input value={term.term} maxLength={80} onChange={(event) => setTerm(termIndex, { term: event.target.value })}/></label><label>Grading scale<select value={term.scale} onChange={(event) => { const scale = Number(event.target.value); setTerm(termIndex, { scale, courses: term.courses.map((course) => ({ ...course, gradePoint: course.gradePoint === '' || course.gradePoint == null ? '' : Number((Number(course.gradePoint) / term.scale * scale).toFixed(2)) })) }); }}><option value={10}>10 point</option><option value={4}>4 point</option></select></label><div className="term-gpa"><small>SEMESTER GPA</small><b>{summary.gpa.toFixed(2)} <i>/ {term.scale}</i></b><span>{summary.credits} graded credits</span></div><button className="term-remove" aria-label={`Remove ${term.term}`} onClick={() => setSemesters((items) => items.filter((_, index) => index !== termIndex))}><Trash2 size={16}/></button></header><div className="course-table"><div className="course-table-head"><span>Course / subject</span><span>Credits <small>optional until grades</small></span><span>Grade points <small>out of {term.scale}</small></span><span/></div>{term.courses.map((course, courseIndex) => <div className="course-row" key={`${termIndex}-${courseIndex}`}><input aria-label="Course name" value={course.name || ''} onChange={(event) => setCourse(termIndex, courseIndex, 'name', event.target.value)} placeholder="e.g. Accounting, Biology, Design studio"/><input aria-label="Course credits" type="number" min="0.5" max="60" step="0.5" value={course.credits ?? ''} onChange={(event) => setCourse(termIndex, courseIndex, 'credits', event.target.value)}/><input aria-label="Course grade points" type="number" min="0" max={term.scale} step="0.01" value={course.gradePoint ?? ''} onChange={(event) => setCourse(termIndex, courseIndex, 'gradePoint', event.target.value)}/><button aria-label="Remove course" onClick={() => removeCourse(termIndex, courseIndex)}><Trash2 size={14}/></button></div>)}{term.courses.length === 0 && <p className="course-empty">Add the subjects you need to revise for this semester.</p>}</div><div className="term-footer"><select aria-label="Quick add a course idea" value="" onChange={(event) => event.target.value && addCourse(termIndex, event.target.value)}><option value="">Quick add a course idea…</option>{ideas.map((idea) => <option key={idea}>{idea}</option>)}</select><button className="secondary-button" onClick={() => addCourse(termIndex)}><Plus size={14}/> Add subject</button></div><div className="subject-prep-list">{term.courses.map((course, courseIndex) => course.name?.trim() && <details className="subject-prep-card" key={`prep-${termIndex}-${courseIndex}`}><summary><span><BookOpen size={15}/><b>{course.name}</b><small>{course.prepCompleted?.length || 0}/4 revision steps</small></span><progress max="4" value={course.prepCompleted?.length || 0}/></summary><div className="subject-prep-body"><div className="subject-prep-fields"><label>Exam date<input type="date" value={course.examDate || ''} onChange={(event) => setCourse(termIndex, courseIndex, 'examDate', event.target.value)}/></label><label>Syllabus topics / units<textarea rows="2" maxLength="2000" value={course.examTopics || ''} onChange={(event) => setCourse(termIndex, courseIndex, 'examTopics', event.target.value)} placeholder="List units or topics to revise, one per line"/></label></div><div className="subject-prep-checks">{PREP_STEPS.map((step) => <label key={step.id}><input type="checkbox" checked={(course.prepCompleted || []).includes(step.id)} onChange={(event) => { const completed = new Set(course.prepCompleted || []); event.target.checked ? completed.add(step.id) : completed.delete(step.id); setCourse(termIndex, courseIndex, 'prepCompleted', [...completed]); }}/><span>{step.label}</span></label>)}</div><div className="subject-resource-links"><button className="secondary-button subject-notes-link" onClick={() => navigate(`/notes?subject=${encodeURIComponent(course.name)}`)}><NotebookPen size={14}/> Find notes for {course.name}</button><a className="secondary-button" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${course.name} lecture exam revision`)}`} target="_blank" rel="noreferrer"><Video size={14}/> Video lessons <ExternalLink size={12}/></a></div><div className="revision-plan-builder"><div><b>Exam revision plan</b><small>{course.revisionPlan?.filter((task) => task.done).length || 0}/{course.revisionPlan?.length || 0} tasks complete</small></div><button className="primary-button" onClick={() => setCourse(termIndex, courseIndex, 'revisionPlan', makeRevisionPlan(course))}>{course.revisionPlan?.length ? 'Refresh study plan' : 'Generate study plan'}</button>{!course.examDate && <small>Set an exam date for a tailored schedule. Without one, the plan uses the next 7 days.</small>}{course.revisionPlan?.length > 0 && <ol>{course.revisionPlan.map((task, taskIndex) => <li key={`${task.date}-${taskIndex}`}><label><input type="checkbox" checked={task.done} onChange={(event) => { const plan = course.revisionPlan.map((item, index) => index === taskIndex ? { ...item, done: event.target.checked } : item); setCourse(termIndex, courseIndex, 'revisionPlan', plan); }}/><span><time>{task.date}</time><b>{task.topic}</b><small>{task.task}</small></span></label></li>)}</ol>}</div></div></details>)}</div></section>; })}</div>
    {!loading && semesters.length > 0 && <button className="add-semester-button" disabled={semesters.length >= 20} onClick={addSemester}><Plus size={16}/> {semesters.length >= 20 ? 'Semester limit reached' : 'Add another semester'}</button>}
    <p className="semester-footnote">Enter grade points from your institution’s official scale. This tracker calculates a credit-weighted estimate; confirm final CGPA rules with your academic office, especially if your university uses nonstandard conversions.</p>
  </div>;
}

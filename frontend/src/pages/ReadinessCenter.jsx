import { ArrowRight, BookOpenCheck, BriefcaseBusiness, CheckCircle2, Code2, FileText, GraduationCap, Map, Mic, Sparkles, Target, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './ReadinessCenter.css';

const clamp = (value) => Math.max(0, Math.min(100, Math.round(Number(value) || 0)));

export default function ReadinessCenter() {
  const { user } = useAuth();
  const role = user?.targetRole || 'your target role';
  const degree = user?.degree || 'your study path';
  const technical = /software|developer|computer|data scientist|data analyst|machine learning|\bqa\b|devops|cyber|programmer|\bbca\b|\bmca\b/i.test(`${role} ${degree}`);
  const terms = user?.semesters || [];
  const courses = terms.flatMap((term) => (term.courses || []).filter((course) => course.name?.trim() && course.gradePoint !== '' && course.gradePoint != null).map((course) => ({ credits: Number(course.credits) || 0, score: (Number(course.gradePoint) || 0) / (Number(term.scale) || 10) * 100 })));
  const credits = courses.reduce((sum, course) => sum + course.credits, 0);
  const cgpaPercent = courses.length ? clamp((credits ? courses.reduce((sum, course) => sum + course.score * course.credits, 0) / credits : courses.reduce((sum, course) => sum + course.score, 0) / courses.length)) : 0;
  const allTasks = (user?.roadmap?.plan || []).flatMap((week) => week.tasks || []);
  const doneTasks = allTasks.filter((task) => task.completed).length;
  const roadmapScore = allTasks.length ? clamp(doneTasks / allTasks.length * 100) : 0;
  const assessments = user?.assessmentHistory || [];
  const cleanAssessments = assessments.filter((attempt) => attempt.integrityStatus !== 'flagged' && attempt.total > 0);
  const skillScore = cleanAssessments.length ? clamp(Math.max(...cleanAssessments.map((attempt) => attempt.score / attempt.total * 100))) : 0;
  const interviews = user?.interviewHistory || [];
  const interviewScore = interviews.length ? clamp(interviews.slice(0, 5).reduce((sum, item) => sum + (item.score || 0), 0) / Math.min(interviews.length, 5)) : 0;
  const projects = user?.projectStudio || [];
  const projectMilestones = projects.flatMap((project) => project.milestones || []);
  const projectDone = projectMilestones.filter((milestone) => milestone.done).length;
  const codingCount = (user?.dsaSolved?.length || 0) + (user?.activityLog || []).filter((entry) => /coding challenge/i.test(entry.title || '')).length;
  const handsOnScore = technical ? clamp(codingCount * 10 + projectDone * 5) : clamp(projectDone * 15 + projects.filter((project) => project.outcome?.trim()).length * 20);
  const resumeHasContent = Boolean(user?.resumeText?.trim() || user?.resumeDraft?.fullName || user?.resumeDraft?.summary);
  const resumeScore = resumeHasContent ? clamp(user?.atsScore) : 0;
  const pillars = [
    { id: 'academics', title: 'Semester foundation', detail: courses.length ? `${courses.length} graded courses · ${credits} credits` : 'Add subjects and grades to include your CGPA.', score: cgpaPercent, route: '/semester', action: 'Plan exams and grades', icon: GraduationCap },
    { id: 'resume', title: 'Resume strength', detail: resumeHasContent ? 'Most recent ATS analysis score.' : 'Create or analyze a role-focused resume.', score: resumeScore, route: '/resume', action: 'Improve resume', icon: FileText },
    { id: 'skills', title: 'Role skills check', detail: cleanAssessments.length ? `${cleanAssessments.length} clear assessment attempt${cleanAssessments.length === 1 ? '' : 's'} saved.` : 'Take an assessment for your degree and target role.', score: skillScore, route: '/assessment', action: 'Take skills assessment', icon: Target },
    { id: 'interview', title: 'Interview practice', detail: interviews.length ? `${interviews.length} mock interview${interviews.length === 1 ? '' : 's'} · recent average.` : 'Practise answers with Aria and review feedback.', score: interviewScore, route: '/interview', action: 'Practise with Aria', icon: Mic },
    { id: 'hands-on', title: technical ? 'Hands-on problem solving' : 'Project evidence', detail: technical ? `${codingCount} coding/DSA completions · ${projectDone} project milestones.` : `${projectDone} project milestones · ${projects.length} projects.` , score: handsOnScore, route: technical ? '/coding' : '/project-studio', action: technical ? 'Solve a challenge' : 'Build project evidence', icon: technical ? Code2 : BriefcaseBusiness },
    { id: 'roadmap', title: 'Learning roadmap', detail: allTasks.length ? `${doneTasks} of ${allTasks.length} learning steps complete.` : 'Create a weekly plan for semester and career goals.', score: roadmapScore, route: '/roadmap', action: 'Build my roadmap', icon: Map },
  ];
  const readiness = clamp(pillars.reduce((sum, pillar) => sum + pillar.score, 0) / pillars.length);
  const priority = [...pillars].sort((a, b) => a.score - b.score)[0];
  const status = readiness >= 80 ? 'Strong launch foundation' : readiness >= 55 ? 'Good momentum' : readiness >= 30 ? 'Building your foundation' : 'Your launch plan starts here';
  const checklist = [
    { title: 'Resume reviewed', done: resumeScore >= 70, route: '/resume', hint: resumeScore ? `${resumeScore}/100 ATS score` : 'Add and analyze a resume' },
    { title: 'Assessment completed', done: skillScore >= 60, route: '/assessment', hint: skillScore ? `${skillScore}% best clear score` : 'Complete a role-aligned skills check' },
    { title: 'Work evidence added', done: projectDone > 0 || codingCount > 0, route: technical ? '/coding' : '/project-studio', hint: projectDone || codingCount ? 'Practice evidence recorded' : 'Build a project or solve a challenge' },
    { title: 'Interview round practised', done: interviews.length > 0, route: '/interview', hint: interviews.length ? `${interviews.length} round${interviews.length === 1 ? '' : 's'} completed` : 'Practise one answer with Aria' },
  ];
  const Icon = priority.icon;

  return <div className="readiness-center space-y-6">
    <header className="launch-heading"><div><span className="eyebrow"><BriefcaseBusiness size={14}/> CAREER LAUNCH CENTER</span><h1>One clear view of your next move.</h1><p>Semester progress and placement preparation for your {degree} path toward {role}.</p></div><span className="launch-role-tag"><Sparkles size={14}/>{role}</span></header>
    <section className="launch-score-card theme-card"><div className="launch-score-copy"><span className="eyebrow"><TrendingUp size={14}/> LIVE READINESS SNAPSHOT</span><h2>{status}</h2><p>This score summarizes your saved progress across six areas. It is a learning guide, not a hiring prediction.</p><Link to={priority.route} className="primary-button"><Icon size={16}/>{priority.action}<ArrowRight size={15}/></Link><small>Your highest-impact next step is <b>{priority.title.toLowerCase()}</b>.</small></div><div className="launch-gauge" style={{ '--launch-score': `${readiness}%` }} role="img" aria-label={`Career readiness score ${readiness} out of 100`}><div><b>{readiness}</b><small>/100</small><span>READINESS</span></div></div></section>
    <section className="launch-pillars"><div className="launch-section-title"><div><span className="eyebrow">THE SIX PILLARS</span><h2>Progress you can act on.</h2></div><span>Equal-weight score · incomplete areas count as not started</span></div><div className="launch-pillar-grid">{pillars.map((pillar) => { const PillarIcon = pillar.icon; return <article key={pillar.id} className="launch-pillar theme-card"><div className="launch-pillar-top"><span><PillarIcon size={17}/></span><b>{pillar.score}<small>%</small></b></div><h3>{pillar.title}</h3><p>{pillar.detail}</p><div className="launch-progress"><i style={{ width: `${pillar.score}%` }}/></div><Link to={pillar.route}>{pillar.score >= 70 ? 'Review progress' : pillar.action}<ArrowRight size={13}/></Link></article>; })}</div></section>
    <div className="launch-lower-grid"><section className="launch-checklist theme-card"><header><span className="eyebrow"><CheckCircle2 size={14}/> APPLICATION PREFLIGHT</span><h2>Build your evidence before you apply.</h2><p>A practical checklist based on activity in your account.</p></header><div>{checklist.map((item) => <Link to={item.route} className={item.done ? 'complete' : ''} key={item.title}><span>{item.done ? <CheckCircle2 size={17}/> : <span className="preflight-empty"/>}</span><b>{item.title}<small>{item.hint}</small></b><ArrowRight size={15}/></Link>)}</div></section><section className="launch-next theme-card"><span className="eyebrow"><BookOpenCheck size={14}/> YOUR NEXT 7 DAYS</span><h2>Keep the path small and steady.</h2><ol><li><b>Day 1–2</b><span>Work on {priority.title.toLowerCase()}.</span></li><li><b>Day 3–4</b><span>Complete one {technical ? 'coding challenge' : 'project milestone'}.</span></li><li><b>Day 5</b><span>Review one course topic for {degree}.</span></li><li><b>Day 6–7</b><span>Practise an interview answer and update your plan.</span></li></ol><Link to={priority.route} className="secondary-button">Start with {priority.action}<ArrowRight size={14}/></Link></section></div>
  </div>;
}

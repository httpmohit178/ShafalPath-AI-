import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { localInterviewReply } from '../lib/localInterview';
import { localMentorReply } from '../lib/localMentor';
import { localDsaRecommendations } from '../lib/localDsa';
import { makeLocalChallenge } from '../lib/localChallenges';
import { createLocalIslandSideQuest } from '../lib/islandSideQuest';

const AuthContext = createContext();
const resolveApiBase = () => {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;
  if (typeof window !== 'undefined' && ['5173', '4173'].includes(window.location.port)) return '/api';
  return 'http://localhost:5000/api';
};
export const API = axios.create({
  baseURL: resolveApiBase(),
});

const getDemoUser = () => {
  try {
    return JSON.parse(localStorage.getItem('safalpath_demo_user') || 'null');
  } catch {
    return null;
  }
};
const touchDemoStreak = (user) => {
  const today = new Date().toISOString().slice(0, 10);
  const yesterdayDate = new Date(`${today}T00:00:00.000Z`); yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);
  const yesterday = yesterdayDate.toISOString().slice(0, 10);
  const streak = { current: 0, best: 0, ...(user.streak || {}) };
  if (streak.lastActiveDate !== today) {
    streak.current = streak.lastActiveDate === yesterday ? streak.current + 1 : 1;
    streak.best = Math.max(streak.best, streak.current);
    streak.lastActiveDate = today;
  }
  return { ...user, streak };
};
const saveDemoUser = (updates = {}) => {
  const next = touchDemoStreak({ ...(getDemoUser() || {}), ...updates, demoMode: true });
  localStorage.setItem('safalpath_demo_user', JSON.stringify(next));
  return next;
};
const getDemoLevel = (xp = getDemoUser()?.xp || 0) => {
  const level = Math.floor(xp / 50) + 1;
  const titles = ['Fresher', 'Learner', 'Builder', 'Contender', 'Placement Ready'];
  return { level, title: titles[Math.min(level - 1, titles.length - 1)], progressPercent: (xp % 50) * 2, xpToNext: 50 - (xp % 50) };
};
const demoWeekKey = () => { const date = new Date(); date.setUTCHours(0, 0, 0, 0); date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7)); return date.toISOString().slice(0, 10); };
const completeDemoWeekly = (id) => {
  const user = getDemoUser() || {}; const weekKey = demoWeekKey(); const completed = user.weeklyChallenges?.weekKey === weekKey ? (user.weeklyChallenges.completed || []) : [];
  if (completed.includes(id)) return user;
  return saveDemoUser({ xp: (user.xp || 40) + 60, weeklyChallenges: { weekKey, completed: [...completed, id] }, activityLog: [{ date: new Date().toISOString().slice(0, 10), title: `Weekly challenge completed: ${id}`, score: 60 }, ...(user.activityLog || [])] });
};
const getFormValue = (form, key) => form instanceof FormData ? form.get(key) : form?.[key];
const runJavascriptLocally = (code, expectedOutput) => new Promise((resolve) => {
  if (typeof Worker === 'undefined') return resolve({ stdout: '', stderr: 'Browser code runner is unavailable. Start the backend for code execution.', exitCode: 1, aiReview: 'AI code coaching is available when GROQ_API_KEY is configured.' });
  const workerSource = `self.onmessage = ({ data }) => { const lines = []; console.log = (...values) => lines.push(values.map(v => typeof v === 'string' ? v : JSON.stringify(v)).join(' ')); try { (new Function(data.code))(); const stdout = lines.join('\\n'); const last = stdout.trim().split(/\\r?\\n/).filter(Boolean).at(-1) || ''; self.postMessage({ stdout, stderr: '', exitCode: 0, passedTest: data.expectedOutput == null ? null : last === String(data.expectedOutput).trim() }); } catch (error) { self.postMessage({ stdout: lines.join('\\n'), stderr: error?.stack || String(error), exitCode: 1, passedTest: false }); } };`;
  const blobUrl = URL.createObjectURL(new Blob([workerSource], { type: 'text/javascript' }));
  const worker = new Worker(blobUrl); let finished = false;
  const finish = (result) => { if (finished) return; finished = true; clearTimeout(timer); worker.terminate(); URL.revokeObjectURL(blobUrl); resolve({ ...result, aiReview: 'Connect the backend and add GROQ_API_KEY for AI complexity coaching.' }); };
  const timer = setTimeout(() => finish({ stdout: '', stderr: 'Execution timed out after 2 seconds.', exitCode: 1 }), 2000);
  worker.onmessage = ({ data }) => finish(data); worker.onerror = (error) => finish({ stdout: '', stderr: error.message || 'Code execution failed.', exitCode: 1, passedTest: false }); worker.postMessage({ code, expectedOutput });
});

// Store-backed starter mode keeps the product usable before a MongoDB/API is configured.
API.interceptors.response.use((r) => r, (error) => {
  const url = error.config?.url || '';
  const localFallback = !error.response || error.response.status === 404 || error.response.status >= 500;
  let body = {};
  try { if (typeof error.config?.data === 'string') body = JSON.parse(error.config.data); } catch { body = {}; }
  const local = getDemoUser();
  const ok = (data) => Promise.resolve({ data, status: 200, config: error.config });
  if (localFallback && url.includes('/user/notes')) {
    const method = String(error.config?.method || 'get').toLowerCase();
    let notes = [...(local?.notes || [])];
    if (method === 'post') notes.unshift({ ...body, _id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, updatedAt: new Date().toISOString() });
    if (method === 'put') { const id = url.split('/').pop(); notes = notes.map((note) => note._id === id ? { ...note, ...body, updatedAt: new Date().toISOString() } : note); }
    if (method === 'delete') { const id = url.split('/').pop(); notes = notes.filter((note) => note._id !== id); }
    if (method === 'get') return ok({ notes });
    const next = saveDemoUser({ notes }); return ok({ notes: next.notes });
  }
  if (localFallback && url.includes('/user/project-studio')) {
    const method = String(error.config?.method || 'get').toLowerCase(); let projects = [...(local?.projectStudio || [])];
    const projectId = url.match(/\/project-studio\/([^/]+)/)?.[1];
    if (method === 'get') return ok({ projects });
    if (method === 'post' && /\/milestones\/\d+\/toggle/.test(url)) {
      const milestoneIndex = Number(url.match(/\/milestones\/(\d+)\/toggle/)?.[1]); const project = projects.find((item) => item._id === projectId); const milestone = project?.milestones?.[milestoneIndex];
      if (!milestone) return Promise.reject({ response: { data: { error: 'Project milestone not found.' } } });
      milestone.done = !milestone.done; let rewardXp = 0; const awardedBadges = [];
      if (milestone.done && !milestone.xpAwarded) { milestone.xpAwarded = true; rewardXp = 10; }
      const milestoneCount = projects.reduce((sum, item) => sum + (item.milestones || []).filter((entry) => entry.done).length, 0); const badges = [...(local?.badges || [])];
      if (milestoneCount >= 5 && !badges.includes('Project Builder')) { badges.push('Project Builder'); awardedBadges.push('Project Builder'); }
      const next = saveDemoUser({ projectStudio: projects, xp: (local?.xp || 40) + rewardXp, badges, activityLog: rewardXp ? [{ date: new Date().toISOString().slice(0, 10), title: `Project milestone: ${project.title} · ${milestone.title}`, score: rewardXp }, ...(local?.activityLog || [])] : local?.activityLog });
      return ok({ user: next, levelInfo: getDemoLevel(next.xp), projects: next.projectStudio, rewardXp, awardedBadges });
    }
    if (method === 'post') { const project = { ...body, _id: `project-${Date.now()}`, stack: Array.isArray(body.stack) ? body.stack : [], outcome: '', milestones: (body.milestones || []).map((item) => ({ ...item, done: false, xpAwarded: false })) }; projects.unshift(project); }
    if (method === 'put') projects = projects.map((item) => item._id === projectId ? { ...item, ...body } : item);
    if (method === 'delete') projects = projects.filter((item) => item._id !== projectId);
    const next = saveDemoUser({ projectStudio: projects }); return ok({ user: next, levelInfo: getDemoLevel(next.xp), projects: next.projectStudio });
  }
  if (localFallback && url.includes('/user/profile/preferences')) {
    const next = saveDemoUser({ targetRole: body.targetRole, degree: body.degree });
    return ok({ user: next, levelInfo: getDemoLevel(next.xp) });
  }
  if (localFallback && url.includes('/user/semesters')) {
    const semesters = Array.isArray(body.semesters) ? body.semesters : local?.semesters || [];
    if (String(error.config?.method || '').toLowerCase() === 'get') return ok({ semesters });
    const next = saveDemoUser({ semesters }); return ok({ user: next, levelInfo: getDemoLevel(next.xp), semesters: next.semesters });
  }
  if (localFallback && url.includes('/ai/interview')) {
    if (body.timedOut && !String(body.userAnswer || '').trim()) return ok({ score: 1, feedback: 'The five-minute response window ended before an answer was submitted. Use the next question to practise a concise response.', nextQuestion: localInterviewReply({ ...body, userAnswer: null, resumeText: local?.resumeText || '' }).nextQuestion, mode: 'local' });
    return ok(localInterviewReply({ ...body, resumeText: local?.resumeText || '' }));
  }
  if (localFallback && url.includes('/ai/chat')) return ok({ reply: localMentorReply(body.message || '', { role: local?.targetRole, degree: local?.degree }) });
  if (localFallback && url.includes('/ai/roadmap')) {
    const count = Math.min(12, Math.max(2, Number(body.weeks) || 6));
    const degree = body.degree || local?.degree || 'your degree'; const focus = body.focus || 'balanced';
    const studyTasks = ['Review one current course topic and write a one-page summary', 'Complete a short spaced-revision session for a difficult subject', `Set this week's assignment and CGPA priorities for ${degree}`];
    const careerTasks = ['Add evidence for one skill used in your target role', 'Practise a role-specific interview answer and review it', 'Improve one resume bullet or project explanation'];
    const tasksForFocus = focus === 'semester' ? studyTasks : focus === 'placement' ? careerTasks : [studyTasks[Math.floor(Math.random() * studyTasks.length)], careerTasks[Math.floor(Math.random() * careerTasks.length)], 'Review your workload and protect one rest block'];
    const plan = Array.from({ length: count }, (_, i) => ({ week: i + 1, title: focus === 'semester' ? ['Strengthen course foundations', 'Build a steady revision rhythm', 'Prepare assignments and assessments'][i % 3] : focus === 'placement' ? ['Clarify role foundations', 'Build evidence and practise', 'Prepare applications and interviews'][i % 3] : ['Balance coursework and career foundations', 'Practise, revise, and build evidence', 'Review progress and adjust the balance'][i % 3], subtitle: `${body.hoursPerDay || 3} focused hours a day · ${degree}`, tasks: tasksForFocus.map((title, index) => ({ title, type: index === 0 ? 'Study' : 'Practice', hours: index === 0 ? '45 min' : '30 min', resource: focus === 'placement' ? body.targetRole || local?.targetRole || 'Career practice' : degree, completed: false })) }));
    const user = { ...(local || {}), roadmap: { ...(local?.roadmap || {}), weeks: count, hoursPerDay: body.hoursPerDay || 3, plan, questCompletions: local?.roadmap?.questCompletions || 0, legendRewarded: Boolean(local?.roadmap?.legendRewarded || local?.badges?.includes('Roadmap Legend')), bossDefeated: false }, demoMode: true }; localStorage.setItem('safalpath_demo_user', JSON.stringify(user)); return ok({ user, levelInfo: getDemoLevel(user.xp) });
  }
  if (localFallback && url.includes('/ai/roadmap-lesson')) {
    const title = String(body.title || 'your next learning step').slice(0, 240); const resource = String(body.resource || local?.degree || 'your learning path').slice(0, 240);
    return ok({ objective: `Build confidence in ${title}.`, explanation: `Start with the goal of “${title}”. Review the relevant material for ${resource}, write down the key idea, then explain it without looking at your notes. Keep the session focused and note any question to revisit.`, steps: ['Review one reliable course or role resource.', 'Write a short summary from memory.', 'Practise the idea with a small example and note one question to revisit.'], example: `Choose one example connected to “${title}” and explain the steps you would use.`, practice: `Spend 10 minutes practising “${title}”, then record what you can now do independently.`, check: `What is the main idea behind “${title}”, and how would you apply it?`, mode: 'local' });
  }
  if (localFallback && url.includes('/ai/match-jd')) {
    const jd = String(body.jobDescription || '').toLowerCase(); const resume = String(local?.resumeText || '').toLowerCase(); const keywords = [...new Set((jd.match(/[a-z+#.]{3,}/g) || []).filter((word) => !['the', 'and', 'with', 'for', 'you', 'are', 'our', 'will', 'have', 'that', 'this', 'from', 'work', 'role'].includes(word)))].slice(0, 16); const matchedSkills = keywords.filter((word) => resume.includes(word)); const missingKeywords = keywords.filter((word) => !resume.includes(word)).slice(0, 8);
    const matchPercent = keywords.length ? Math.round((matchedSkills.length / keywords.length) * 100) : 0;
    const jobMatches = [...(local?.jobMatches || []), { company: body.company || 'Job description', score: matchPercent, date: new Date().toISOString().slice(0, 10) }];
    const badges = [...new Set([...(local?.badges || []), ...(jobMatches.length >= 3 ? ['Job Hunter'] : [])])]; const next = saveDemoUser({ jobMatches, badges });
    return ok({ matchPercent, matchedSkills, missingKeywords, strengths: matchedSkills.length ? [`Your resume mentions ${matchedSkills.slice(0, 4).join(', ')}.`] : ['Add a resume to compare your experience with this role.'], recommendations: ['Add only skills you can support with a project or experience example.'], user: next, levelInfo: getDemoLevel(next.xp) });
  }
  if (localFallback && url.includes('/ai/dsa-recommend')) return ok(localDsaRecommendations(body.topics || ['Arrays', 'Graphs'], body.company || 'Daily mix'));
  if (localFallback && url.includes('/user/skill-arena/')) {
    const key = 'safalpath-skill-arena-leaderboard';
    let board = [];
    try { const stored = JSON.parse(localStorage.getItem(key) || '[]'); board = Array.isArray(stored) ? stored : []; } catch { board = []; }
    const method = String(error.config?.method || 'get').toLowerCase();
    const id = String(local?._id || local?.id || 'demo-user');
    const roleLabel = local?.targetRole || 'Software Engineer';
    const degreeLabel = local?.degree || 'B.Tech CS';
    const trackKey = `${String(roleLabel).trim().toLowerCase()}|${String(degreeLabel).trim().toLowerCase()}`;
    const seedChampions = [
      { id: 'champ-aarav', name: 'Aarav Verma', targetRole: roleLabel, degree: degreeLabel, avatar: '⚔️', xp: 640, bestScore: 980, totalScore: 2450, wins: 6, attempts: 7, winStreak: 3, bestWinStreak: 4, trackKey },
      { id: 'champ-ananya', name: 'Ananya Nair', targetRole: 'Product Manager', degree: 'MBA', avatar: '👑', xp: 520, bestScore: 860, totalScore: 1920, wins: 5, attempts: 6, winStreak: 2, bestWinStreak: 3, trackKey: 'product manager|mba' },
      { id: 'champ-kabir', name: 'Kabir Malhotra', targetRole: roleLabel, degree: degreeLabel, avatar: '🦅', xp: 410, bestScore: 710, totalScore: 1380, wins: 4, attempts: 5, winStreak: 2, bestWinStreak: 2, trackKey },
      { id: 'champ-meera', name: 'Meera Joshi', targetRole: 'Data Scientist', degree: 'M.Sc Data Science', avatar: '🌊', xp: 340, bestScore: 540, totalScore: 890, wins: 3, attempts: 4, winStreak: 1, bestWinStreak: 2, trackKey: 'data scientist|m.sc data science' },
    ];
    seedChampions.forEach((champ) => {
      if (!board.some((entry) => entry.id === champ.id)) board.push(champ);
    });
    const prevSelf = board.find((entry) => entry.id === id);
    if (!prevSelf && local) {
      const selfStats = local.skillArena || {};
      board.push({
        id,
        name: local.name || 'You',
        targetRole: roleLabel,
        degree: degreeLabel,
        avatar: local.avatar || '🌱',
        xp: local.xp || 40,
        bestScore: Number(selfStats.bestScore) || 0,
        totalScore: Math.max(Number(selfStats.totalScore) || 0, Number(selfStats.bestScore) || 0),
        wins: Number(selfStats.wins) || 0,
        attempts: Number(selfStats.attempts) || 0,
        winStreak: Number(selfStats.winStreak) || 0,
        bestWinStreak: Number(selfStats.bestWinStreak) || 0,
        trackKey,
      });
    }
    localStorage.setItem(key, JSON.stringify(board));
    const sortBy = url.includes('sortBy=best') || body.sortBy === 'best' ? 'best' : 'total';
    let nextUser = local;
    let xpAwarded = 0;
    if (method === 'post' && url.includes('/skill-arena/bonus')) {
      const points = Math.max(1, Math.min(500, Number(body.points) || 50));
      const previous = board.find((entry) => entry.id === id) || {};
      const prevBest = Number(previous.bestScore || local?.skillArena?.bestScore) || 0;
      const prevTotal = Math.max(Number(previous.totalScore || local?.skillArena?.totalScore) || 0, prevBest);
      const stats = {
        ...(local?.skillArena || {}),
        bestScore: prevBest,
        totalScore: prevTotal + points,
        wins: Number(previous.wins ?? local?.skillArena?.wins) || 0,
        attempts: Number(previous.attempts ?? local?.skillArena?.attempts) || 0,
        winStreak: Number(previous.winStreak ?? local?.skillArena?.winStreak) || 0
      };
      xpAwarded = 15;
      nextUser = saveDemoUser({
        skillArena: stats,
        xp: (Number(local?.xp) || 40) + xpAwarded,
        activityLog: [{ date: new Date().toISOString().slice(0, 10), title: `${body.label || 'Arena Bounty'} · +${points} Arena pts`, score: xpAwarded }, ...(local?.activityLog || [])].slice(0, 100)
      });
      const entry = { id, name: nextUser?.name || 'You', targetRole: nextUser?.targetRole || 'Open learning', degree: nextUser?.degree || 'Other', avatar: nextUser?.avatar || '🌱', xp: nextUser?.xp || 40, ...stats, trackKey };
      board = [entry, ...board.filter((item) => item.id !== id)];
      localStorage.setItem(key, JSON.stringify(board));
    } else if (method === 'post') {
      const score = Number(body.score) || 0;
      const previous = board.find((entry) => entry.id === id) || {};
      const prevBest = Number(previous.bestScore || local?.skillArena?.bestScore) || 0;
      const prevTotal = Math.max(Number(previous.totalScore || local?.skillArena?.totalScore) || 0, prevBest);
      const winStreak = body.won ? (Number(previous.winStreak ?? local?.skillArena?.winStreak) || 0) + 1 : 0;
      const stats = {
        bestScore: Math.max(prevBest, score),
        totalScore: prevTotal + score,
        lastScore: score,
        wins: (Number(previous.wins ?? local?.skillArena?.wins) || 0) + (body.won ? 1 : 0),
        attempts: (Number(previous.attempts ?? local?.skillArena?.attempts) || 0) + 1,
        winStreak,
        bestWinStreak: Math.max(Number(previous.bestWinStreak ?? local?.skillArena?.bestWinStreak) || 0, winStreak)
      };
      xpAwarded = body.won ? 25 : (score > 0 ? 10 : 5);
      nextUser = saveDemoUser({
        skillArena: stats,
        xp: (Number(local?.xp) || 40) + xpAwarded,
        activityLog: [{ date: new Date().toISOString().slice(0, 10), title: `Skill Arena (${body.mode || 'classic'}): ${body.won ? 'Victory' : 'Battle'} · ${score} pts`, score: xpAwarded }, ...(local?.activityLog || [])].slice(0, 100)
      });
      const entry = { id, name: nextUser?.name || 'You', targetRole: nextUser?.targetRole || 'Open learning', degree: nextUser?.degree || 'Other', avatar: nextUser?.avatar || '🌱', xp: nextUser?.xp || 40, ...stats, trackKey };
      board = [entry, ...board.filter((item) => item.id !== id)];
      localStorage.setItem(key, JSON.stringify(board));
    }
    const normalizedBoard = board.map((entry) => ({
      ...entry,
      bestScore: Number(entry.bestScore) || 0,
      totalScore: Math.max(Number(entry.totalScore) || 0, Number(entry.bestScore) || 0),
      winStreak: Number(entry.winStreak) || 0
    }));
    normalizedBoard.sort((a, b) => (sortBy === 'best'
      ? b.bestScore - a.bestScore || b.totalScore - a.totalScore || b.wins - a.wins
      : b.totalScore - a.totalScore || b.bestScore - a.bestScore || b.wins - a.wins) || a.name.localeCompare(b.name));
    const scope = url.includes('scope=track') || body.scope === 'track' ? 'track' : 'all';
    const leaderboard = (scope === 'track' ? normalizedBoard.filter((entry) => entry.trackKey === trackKey) : normalizedBoard).slice(0, 15);
    return ok({ leaderboard, scope, sortBy, user: nextUser, levelInfo: getDemoLevel(nextUser?.xp || 40), xpAwarded });
  }
  if (localFallback && url.includes('/user/leaderboard')) return ok([{ ...(local || { _id: 'demo-user', name: 'You', xp: 120, streak: { current: 4 } }) }]);
  if (localFallback && url.includes('/ai/coding-challenge')) return ok(makeLocalChallenge(body.previousTitles || [], body.difficulty || 'Easy', body.topic || 'Random topic'));
  if (localFallback && url.includes('/ai/run-code')) {
    if (body.language !== 'javascript') {
      if (error.response) return Promise.reject(error);
      return ok({ stdout: '', stderr: 'The backend code runner is unreachable. Set VITE_API_URL to your deployed backend and confirm that backend has CODE_RUNNER_API_KEY configured.', exitCode: 1, aiReview: '' });
    }
    return runJavascriptLocally(body.code || '', body.expectedOutput).then((data) => ({ data, status: 200, config: error.config }));
  }
  if (localFallback && url.includes('/ai/analyze-resume')) {
    const form = error.config?.data; const resumeText = getFormValue(form, 'resumeText') || '';
    if (!resumeText.trim()) return Promise.reject({ response: { data: { error: 'Paste your resume text for local preview analysis. PDF text extraction needs the backend.' } } });
    const knownSkills = ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Express', 'MongoDB', 'SQL', 'Python', 'Java', 'C++', 'AWS', 'Docker', 'Git', 'REST API', 'Communication'];
    const skills = knownSkills.filter((skill) => resumeText.toLowerCase().includes(skill.toLowerCase()));
    const missingSkills = ['Testing', 'Cloud deployment', 'Impact metrics'].filter((skill) => !resumeText.toLowerCase().includes(skill.toLowerCase()));
    const issues = [];
    if (!/\S+@\S+\.\S+/.test(resumeText)) issues.push({ issue: 'Contact email not found', whyItHurts: 'Recruiters need a clear way to contact you.', fix: 'Add a professional email address in your header.' });
    if (!/\b(19|20)\d{2}\b/.test(resumeText)) issues.push({ issue: 'No dates detected', whyItHurts: 'A recruiter cannot quickly understand your experience timeline.', fix: 'Add month and year for education, projects, and roles where applicable.' });
    if (!/\d+\s?%|\$\s?\d|\d+\s?(users|customers|projects|hours|days)/i.test(resumeText)) issues.push({ issue: 'Impact is hard to measure', whyItHurts: 'Bullets without outcomes make it difficult to see the result of your work.', fix: 'Add real numbers only where you can verify them.' });
    if (resumeText.length < 250) issues.push({ issue: 'Resume detail is very brief', whyItHurts: 'There may not be enough evidence to assess your experience.', fix: 'Add role, dates, responsibilities, projects, and outcomes.' });
    const target = getFormValue(form, 'targetRole') || local?.targetRole || 'Software Engineer';
    const degree = getFormValue(form, 'degree') || local?.degree || 'Other / not listed';
    const correctedResume = resumeText.trim();
    const analysis = { atsScore: Math.max(0, Math.min(100, 70 - issues.length * 5 + Math.min(skills.length, 5) * 2)), summary: `Role & qualification checks for ${target} (${degree}): practical readiness indicator. Original resume text is preserved below.`, skills, missingSkills, issues, correctedResume, strengths: skills.length ? [`Detected these skills in the supplied text: ${skills.join(', ')}.`] : ['Resume text was received; add role-specific skills from your experience.'], skillGaps: missingSkills.map((skill) => ({ skill, whyItMatters: `Relevant to ${target} (${degree}); verify against job descriptions.`, nextStep: `Add evidence only if you have used ${skill}.` })), experienceInsights: [], improvements: [], suggestedProjects: [] };
    const badges = [...new Set([...(local?.badges || []), 'Resume Ready', ...(analysis.atsScore >= 80 ? ['ATS Ace'] : [])])];
    let next = saveDemoUser({ resumeText, resumeRewrite: correctedResume, targetRole: target, degree, atsScore: analysis.atsScore, skills, missingSkills, badges });
    next = completeDemoWeekly('resume-refresh');
    return ok({ analysis, user: next, levelInfo: getDemoLevel(next.xp) });
  }
  if (localFallback && url.includes('/user/roadmap/toggle')) {
    const plan = [...(local?.roadmap?.plan || [])]; const week = { ...plan[body.weekIdx], tasks: [...(plan[body.weekIdx]?.tasks || [])] }; const task = { ...week.tasks[body.taskIdx] };
    if (!task || task.completed) return ok({ user: local, levelInfo: getDemoLevel(local?.xp || 40), rewardXp: 0, awardedBadges: [] });
    task.completed = true; const badges = [...(local?.badges || [])]; const firstAward = !task.xpAwarded; let rewardXp = firstAward ? 10 : 0; task.xpAwarded = true; week.tasks[body.taskIdx] = task; plan[body.weekIdx] = week;
    const completedCount = plan.reduce((sum, item) => sum + (item.tasks || []).filter((entry) => entry.completed).length, 0); const questCompletions = (Number(local?.roadmap?.questCompletions) || 0) + (firstAward ? 1 : 0); const awardedBadges = [];
    const addBadge = (badge) => { if (!badges.includes(badge)) { badges.push(badge); awardedBadges.push(badge); } };
    if (questCompletions >= 3) addBadge('Quest Scout'); if (completedCount >= 10) addBadge('Planner');
    if (week.tasks.length && week.tasks.every((entry) => entry.completed) && !week.questRewardAwarded) { week.questRewardAwarded = true; rewardXp += 30; addBadge('Monster Slayer'); addBadge('Week Warrior'); }
    const next = saveDemoUser({ roadmap: { ...(local?.roadmap || {}), plan, questCompletions }, badges, xp: (local?.xp || 40) + rewardXp, activityLog: [{ date: new Date().toISOString().slice(0, 10), title: `Aria quest complete: ${task.title}`, score: rewardXp }, ...(local?.activityLog || [])] }); return ok({ user: next, levelInfo: getDemoLevel(next.xp), rewardXp, awardedBadges });
  }
  if (localFallback && url.includes('/user/roadmap/side-quest')) {
    const date = new Date().toISOString().slice(0, 10); const quest = createLocalIslandSideQuest({ role: local?.targetRole, degree: local?.degree, userId: String(local?._id || 'demo-user'), date }); const completed = local?.islandSideQuest?.date === date && local?.islandSideQuest?.completed === true;
    if (String(error.config?.method || 'get').toLowerCase() === 'get') return ok({ sideQuest: { ...quest, isCompleted: completed }, completedCount: local?.islandSideQuest?.completedCount || 0 });
    const reflection = String(body.reflection || '').trim();
    if (body.challengeId !== quest.id || reflection.length < 20 || reflection.length > 1000) return Promise.reject({ response: { data: { error: body.challengeId !== quest.id ? 'This daily quest has changed. Refresh the island and try today’s quest.' : 'Write a short reflection of 20 to 1,000 characters to finish this quest.' } } });
    if (completed) return ok({ user: local, levelInfo: getDemoLevel(local?.xp || 40), rewardXp: 0, awardedBadges: [], sideQuest: { ...quest, isCompleted: true }, completedCount: local?.islandSideQuest?.completedCount || 0 });
    const completedCount = (local?.islandSideQuest?.completedCount || 0) + 1; const awardedBadges = []; const badges = [...(local?.badges || [])];
    if (completedCount >= 5 && !badges.includes('Side Quest Hero')) { badges.push('Side Quest Hero'); awardedBadges.push('Side Quest Hero'); }
    const next = saveDemoUser({ islandSideQuest: { date, completed: true, completedCount, lastTitle: quest.title }, xp: (local?.xp || 40) + 20, badges, activityLog: [{ date, title: `Island side quest: ${quest.title}`, score: 20 }, ...(local?.activityLog || [])] });
    return ok({ user: next, levelInfo: getDemoLevel(next.xp), rewardXp: 20, awardedBadges, sideQuest: { ...quest, isCompleted: true }, completedCount });
  }
  if (localFallback && url.includes('/user/roadmap/final-boss')) {
    const plan = local?.roadmap?.plan || []; const allComplete = plan.length > 0 && plan.every((week) => week.tasks?.length && week.tasks.every((task) => task.completed));
    if (String(body.reflection || '').trim().length < 80 || !allComplete) return Promise.reject({ response: { data: { error: !allComplete ? 'Complete every island lesson before entering the final boss arena.' : 'Write at least 80 characters about what you learned and how you will use it.' } } });
    if (local?.roadmap?.bossDefeated) return ok({ user: local, levelInfo: getDemoLevel(local.xp), rewardXp: 0, awardedBadges: [] });
    const badges = [...(local?.badges || [])]; const awardedBadges = []; let rewardXp = 50;
    if (!badges.includes('Roadmap Legend')) { badges.push('Roadmap Legend'); awardedBadges.push('Roadmap Legend'); rewardXp += 100; }
    const next = saveDemoUser({ roadmap: { ...(local?.roadmap || {}), bossDefeated: true, legendRewarded: true }, badges, xp: (local?.xp || 40) + rewardXp, activityLog: [{ date: new Date().toISOString().slice(0, 10), title: 'Aria Island Quest · Final boss defeated', score: rewardXp }, ...(local?.activityLog || [])] });
    return ok({ user: next, levelInfo: getDemoLevel(next.xp), rewardXp, awardedBadges });
  }
  if (localFallback && url.includes('/user/dsa/solve')) {
    const already = (local?.dsaSolved || []).some((item) => item.title === body.title); const next = saveDemoUser({ dsaSolved: already ? local.dsaSolved : [...(local?.dsaSolved || []), body], xp: (local?.xp || 40) + (already ? 0 : 15), dailyQuests: { ...(local?.dailyQuests || {}), date: new Date().toISOString().slice(0, 10), dsaDone: true } }); return ok({ user: next, levelInfo: getDemoLevel(next.xp) });
  }
  if (localFallback && (url.includes('/user/interview/complete') || url.includes('/user/coding/complete'))) {
    const isInterview = url.includes('interview'); const field = isInterview ? 'interviewDone' : 'codingDone'; const today = new Date().toISOString().slice(0, 10); const quests = local?.dailyQuests?.date === today ? local.dailyQuests : { date: today, dsaDone: false, interviewDone: false, codingDone: false, assessmentDone: false }; const award = quests[field] ? 0 : (isInterview ? 40 : 40);
    if (!isInterview && body.passedTest !== true) return Promise.reject(error);
    const sessionBadges = isInterview ? ['First Interview', ...((body.score || 0) >= 80 ? ['Smooth Talker'] : [])] : ['All Green'];
    let next = saveDemoUser({ xp: (local?.xp || 40) + award, dailyQuests: { ...quests, [field]: true }, interviewHistory: isInterview ? [{ score: body.score, date: today, type: body.round }, ...(local?.interviewHistory || [])] : local?.interviewHistory, activityLog: [{ title: isInterview ? `Aria interview · ${body.role || 'Career practice'}` : `Completed coding challenge: ${body.title || ''}`, score: award, date: today }, ...(local?.activityLog || [])], badges: [...new Set([...(local?.badges || []), ...sessionBadges])] });
    next = completeDemoWeekly(isInterview ? 'aria-round' : 'arena-problem');
    return ok({ user: next, levelInfo: getDemoLevel(next.xp) });
  }
  if (localFallback && url.includes('/user/resume-draft')) { const next = saveDemoUser({ resumeDraft: body }); return ok({ user: next, levelInfo: getDemoLevel(next.xp) }); }
  if (localFallback && url.includes('/user/assessment/complete')) {
    const allowedCategories = [
      'JavaScript', 'React', 'Web fundamentals', 'Coding challenge',
      'Node.js & APIs', 'Databases & SQL', 'System Design',
      'Python & Data', 'SQL & Analytics', 'Statistics & ML',
      'Design & product', 'UX Research & Metrics', 'Accessibility & Systems',
      'Business & finance', 'Marketing & Growth', 'Strategy & KPIs',
      'Engineering & quantitative', 'Materials & Design', 'Thermodynamics & Systems',
      'Teaching & learning', 'Science & research', 'Writing & society',
      'Workplace problem solving', 'Study skills & communication',
    ];
    if (!allowedCategories.includes(body.category) || Number(body.total) !== 5 || !Number.isInteger(Number(body.score)) || Number(body.score) < 0 || Number(body.score) > 5) return Promise.reject(error);
    const today = new Date().toISOString().slice(0, 10); const current = local?.dailyQuests?.date === today ? local.dailyQuests : { date: today, dsaDone: false, interviewDone: false, codingDone: false, assessmentDone: false };
    const warnings = Math.max(0, Number(body.warnings) || 0); const integrityStatus = warnings > 5 ? 'flagged' : 'clear'; const xpAwarded = integrityStatus === 'clear' && !current.assessmentDone ? 25 : 0;
    const next = saveDemoUser({ dailyQuests: { ...current, assessmentDone: current.assessmentDone || xpAwarded > 0 }, xp: (local?.xp || 40) + xpAwarded, assessmentHistory: [{ category: body.category, score: body.score, total: body.total, warnings, integrityStatus, date: today }, ...(local?.assessmentHistory || [])].slice(0, 30), badges: [...new Set([...(local?.badges || []), ...(integrityStatus === 'clear' && body.score >= 4 ? ['Assessment Ace'] : []), ...(integrityStatus === 'clear' && warnings === 0 ? ['Focused Mind'] : [])])], activityLog: xpAwarded ? [{ title: `Completed ${body.category} assessment · ${body.score}/${body.total}`, score: xpAwarded, date: today }, ...(local?.activityLog || [])] : local?.activityLog });
    const beforeWeekly = next.xp; const afterWeekly = integrityStatus === 'clear' ? completeDemoWeekly('assessment-week') : next; return ok({ user: afterWeekly, levelInfo: getDemoLevel(afterWeekly.xp), xpAwarded, weeklyXpAwarded: afterWeekly.xp - beforeWeekly, integrityStatus });
  }
  if (localFallback && url.includes('/user/profile/avatar')) {
    const arena = local?.skillArena || {};
    const rules = {
      '⚔️': (arena.wins || 0) >= 1,
      '🐺': (arena.wins || 0) >= 3,
      '🦅': (arena.totalScore || arena.bestScore || 0) >= 500,
      '🌊': (arena.totalScore || arena.bestScore || 0) >= 1000,
      '🔥': Math.max(arena.winStreak || 0, arena.bestWinStreak || 0) >= 3,
      '👑': (arena.totalScore || arena.bestScore || 0) >= 2000,
      '🐉': (arena.wins || 0) >= 7,
      '☀️': (arena.totalScore || arena.bestScore || 0) >= 3500,
    };
    if (Object.prototype.hasOwnProperty.call(rules, body.avatar) && !rules[body.avatar]) {
      return Promise.reject({ response: { status: 403, data: { error: 'Unlock this premium avatar exclusively in Skill Up Arena!' } } });
    }
    const next = saveDemoUser({ avatar: body.avatar });
    return ok({ user: next, levelInfo: getDemoLevel(next.xp) });
  }
  if (localFallback && url.includes('/user/rewards/spin')) {
    const today = new Date().toISOString().slice(0, 10); const alreadySpun = local?.lastSpinDate === today; const reward = alreadySpun ? local.lastSpinReward : [10, 15, 20, 25, 30, 40, 50, 75][Math.floor(Math.random() * 8)]; const next = alreadySpun ? local : saveDemoUser({ xp: (local?.xp || 40) + reward, lastSpinDate: today, lastSpinReward: reward, activityLog: [{ date: today, title: 'Daily XP spin', score: reward }, ...(local?.activityLog || [])], badges: [...new Set([...(local?.badges || []), 'Lucky Spinner'])] }); return ok({ user: next, levelInfo: getDemoLevel(next.xp), reward, alreadySpun });
  }
  if (error.response?.status === 401 && !url.includes('/auth/login') && !url.includes('/auth/register')) {
    window.dispatchEvent(new Event('safalpath:unauthorized'));
  }
  return Promise.reject(error);
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('safalpath_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const DEFAULT_LEVEL_INFO = { level: 1, title: 'Fresher', progressPercent: 80, xpToNext: 10 };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [levelInfo, setLevelInfo] = useState(DEFAULT_LEVEL_INFO);
  const [loading, setLoading] = useState(true);

  const logout = () => {
    localStorage.removeItem('safalpath_token');
    localStorage.removeItem('safalpath_demo_user');
    setUser(null);
    setLevelInfo(DEFAULT_LEVEL_INFO);
  };

  useEffect(() => {
    const onUnauthorized = () => logout();
    window.addEventListener('safalpath:unauthorized', onUnauthorized);
    return () => window.removeEventListener('safalpath:unauthorized', onUnauthorized);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('safalpath_token');
    if (!token) {
      setLoading(false);
      return;
    }
    const cachedUser = getDemoUser();
    if (token === 'demo-token' && cachedUser) {
      const demoUser = { ...cachedUser, demoMode: true };
      setUser(demoUser);
      setLevelInfo(getDemoLevel(demoUser.xp || 40));
      setLoading(false);
      return;
    }
    API.get('/auth/me', { timeout: 10000 })
      .then((res) => {
        setUser(res.data.user);
        setLevelInfo(res.data.levelInfo || getDemoLevel(res.data.user?.xp || 40));
        try {
          localStorage.setItem('safalpath_demo_user', JSON.stringify(res.data.user));
        } catch {
          /* Ignore storage quota errors */
        }
      })
      .catch((err) => {
        if (err?.response?.status === 401) {
          logout();
          return;
        }
        const cached = getDemoUser();
        if (cached) {
          const fallbackUser = { ...cached, demoMode: !err?.response };
          setUser(fallbackUser);
          setLevelInfo(getDemoLevel(fallbackUser.xp || 40));
        } else {
          logout();
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const syncUser = (updatedUser, updatedLevel) => {
    if (updatedUser) {
      setUser(updatedUser);
      try {
        localStorage.setItem('safalpath_demo_user', JSON.stringify(updatedUser));
      } catch {
        /* Ignore storage quota errors */
      }
    }
    if (updatedLevel) setLevelInfo(updatedLevel);
  };

  return (
    <AuthContext.Provider value={{ user, levelInfo, loading, syncUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

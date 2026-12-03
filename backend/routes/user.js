const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');
const { randomInt } = require('crypto');
const { completeWeeklyChallenge } = require('../utils/weeklyChallenge');
const { recordDailyActivity } = require('../utils/streak');
const { createIslandSideQuest } = require('../utils/islandSideQuest');

const router = express.Router();
const todayKey = () => new Date().toISOString().slice(0, 10);
const resetDailyIfNeeded = (user) => {
  const today = todayKey();
  if (user.dailyQuests.date !== today) user.dailyQuests = { date: today, dsaDone: false, interviewDone: false, codingDone: false, assessmentDone: false };
  return today;
};

router.get('/roadmap/side-quest', auth, async (req, res) => {
  const date = todayKey();
  const sideQuest = createIslandSideQuest({ role: req.user.targetRole, degree: req.user.degree, userId: String(req.user._id), date });
  res.json({ sideQuest: { ...sideQuest, isCompleted: req.user.islandSideQuest?.date === date && req.user.islandSideQuest?.completed === true }, completedCount: req.user.islandSideQuest?.completedCount || 0 });
});

router.post('/roadmap/side-quest/complete', auth, async (req, res) => {
  try {
    const user = req.user;
    const date = todayKey();
    const sideQuest = createIslandSideQuest({ role: user.targetRole, degree: user.degree, userId: String(user._id), date });
    const reflection = String(req.body.reflection || '').trim();
    if (req.body.challengeId !== sideQuest.id) return res.status(400).json({ error: 'This daily quest has changed. Refresh the island and try today’s quest.' });
    if (reflection.length < 20 || reflection.length > 1000) return res.status(400).json({ error: 'Write a short reflection of 20 to 1,000 characters to finish this quest.' });
    if (user.islandSideQuest?.date === date && user.islandSideQuest?.completed) return res.json({ user, levelInfo: user.getLevelInfo(), rewardXp: 0, awardedBadges: [], sideQuest: { ...sideQuest, isCompleted: true }, completedCount: user.islandSideQuest.completedCount || 0 });
    recordDailyActivity(user);
    const completedCount = (user.islandSideQuest?.completedCount || 0) + 1;
    const awardedBadges = [];
    if (completedCount >= 5 && !user.badges.includes('Side Quest Hero')) { user.badges.push('Side Quest Hero'); awardedBadges.push('Side Quest Hero'); }
    user.islandSideQuest = { date, completed: true, completedCount, lastTitle: sideQuest.title };
    user.xp += 20;
    user.activityLog.unshift({ date, title: `Island side quest: ${sideQuest.title}`, score: 20 });
    user.activityLog = user.activityLog.slice(0, 100);
    await user.save();
    res.json({ user, levelInfo: user.getLevelInfo(), rewardXp: 20, awardedBadges, sideQuest: { ...sideQuest, isCompleted: true }, completedCount });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/project-studio', auth, async (req, res) => {
  res.json({ projects: req.user.projectStudio || [] });
});

router.post('/project-studio', auth, async (req, res) => {
  try {
    const title = String(req.body.title || '').trim().slice(0, 120);
    const description = String(req.body.description || '').trim().slice(0, 1200);
    if (!title || !description) return res.status(400).json({ error: 'Add a project title and a short problem statement.' });
    const milestones = Array.isArray(req.body.milestones) ? req.body.milestones.slice(0, 20).map((item) => ({ title: String(item.title || '').trim().slice(0, 120), done: false, xpAwarded: false })).filter((item) => item.title) : [];
    const project = { title, description, targetRole: String(req.body.targetRole || req.user.targetRole || '').trim().slice(0, 100), stack: Array.isArray(req.body.stack) ? [...new Set(req.body.stack.map((item) => String(item).trim().slice(0, 40)).filter(Boolean))].slice(0, 20) : [], outcome: '', milestones: milestones.length ? milestones : [{ title: 'Define the problem and user', done: false }, { title: 'Build a working first version', done: false }, { title: 'Test it and record the outcome', done: false }] };
    req.user.projectStudio.unshift(project); req.user.projectStudio = req.user.projectStudio.slice(0, 30); await req.user.save();
    res.status(201).json({ user: req.user, levelInfo: req.user.getLevelInfo(), projects: req.user.projectStudio });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/project-studio/:projectId', auth, async (req, res) => {
  try {
    const project = req.user.projectStudio.id(req.params.projectId);
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    if (req.body.title !== undefined) project.title = String(req.body.title).trim().slice(0, 120);
    if (req.body.description !== undefined) project.description = String(req.body.description).trim().slice(0, 1200);
    if (req.body.targetRole !== undefined) project.targetRole = String(req.body.targetRole).trim().slice(0, 100);
    if (req.body.outcome !== undefined) project.outcome = String(req.body.outcome).trim().slice(0, 1000);
    if (req.body.stack !== undefined) project.stack = Array.isArray(req.body.stack) ? [...new Set(req.body.stack.map((item) => String(item).trim().slice(0, 40)).filter(Boolean))].slice(0, 20) : [];
    if (!project.title || !project.description) return res.status(400).json({ error: 'Project title and problem statement are required.' });
    await req.user.save(); res.json({ user: req.user, levelInfo: req.user.getLevelInfo(), projects: req.user.projectStudio });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/project-studio/:projectId/milestones/:milestoneIdx/toggle', auth, async (req, res) => {
  try {
    const project = req.user.projectStudio.id(req.params.projectId); const milestone = project?.milestones?.[Number(req.params.milestoneIdx)];
    if (!milestone) return res.status(404).json({ error: 'Project milestone not found.' });
    const awardedBadges = []; let rewardXp = 0; milestone.done = !milestone.done;
    if (milestone.done && !milestone.xpAwarded) { milestone.xpAwarded = true; rewardXp = 10; req.user.xp += rewardXp; recordDailyActivity(req.user); req.user.activityLog.unshift({ date: todayKey(), title: `Project milestone: ${project.title} · ${milestone.title}`, score: rewardXp }); }
    const milestoneCount = req.user.projectStudio.reduce((sum, item) => sum + (item.milestones || []).filter((entry) => entry.done).length, 0);
    if (milestoneCount >= 5 && !req.user.badges.includes('Project Builder')) { req.user.badges.push('Project Builder'); awardedBadges.push('Project Builder'); }
    req.user.activityLog = req.user.activityLog.slice(0, 100); await req.user.save();
    res.json({ user: req.user, levelInfo: req.user.getLevelInfo(), projects: req.user.projectStudio, rewardXp, awardedBadges });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/project-studio/:projectId', auth, async (req, res) => {
  const project = req.user.projectStudio.id(req.params.projectId);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  project.deleteOne(); await req.user.save(); res.json({ projects: req.user.projectStudio });
});

router.post('/roadmap/toggle', auth, async (req, res) => {
  try {
    const { weekIdx, taskIdx } = req.body;
    const user = req.user;
    if (!user.roadmap?.plan?.[weekIdx]?.tasks?.[taskIdx]) return res.status(404).json({ error: 'Roadmap task not found.' });
    const week = user.roadmap.plan[weekIdx];
    const task = week.tasks[taskIdx];
    if (task.completed) return res.json({ user, levelInfo: user.getLevelInfo(), rewardXp: 0, awardedBadges: [] });
    recordDailyActivity(user);
    task.completed = true;
    let rewardXp = 0;
    const awardedBadges = [];
    if (!task.xpAwarded) { task.xpAwarded = true; rewardXp += 10; user.roadmap.questCompletions = (Number(user.roadmap.questCompletions) || 0) + 1; }
    const completedCount = user.roadmap.plan.reduce((sum, item) => sum + (item.tasks || []).filter((entry) => entry.completed).length, 0);
    const questCompletions = Number(user.roadmap.questCompletions) || completedCount;
    const addBadge = (badge) => { if (!user.badges.includes(badge)) { user.badges.push(badge); awardedBadges.push(badge); } };
    if (questCompletions >= 3) addBadge('Quest Scout');
    if (completedCount >= 10) addBadge('Planner');
    const weekComplete = week.tasks.every((entry) => entry.completed);
    if (weekComplete && !week.questRewardAwarded) {
      week.questRewardAwarded = true; rewardXp += 30; addBadge('Monster Slayer'); addBadge('Week Warrior');
    }
    user.xp += rewardXp;
    user.activityLog.unshift({ date: new Date().toISOString().slice(0, 10), title: `Aria quest complete: ${String(task.title || 'Roadmap lesson').slice(0, 100)}`, score: rewardXp });
    user.activityLog = user.activityLog.slice(0, 100);
    user.markModified('roadmap');
    await user.save();
    res.json({ user, levelInfo: user.getLevelInfo(), rewardXp, awardedBadges });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/roadmap/final-boss', auth, async (req, res) => {
  try {
    const answer = String(req.body.reflection || '').trim();
    if (answer.length < 80) return res.status(400).json({ error: 'Write at least 80 characters about a lesson you learned and how you will use it to defeat the boss.' });
    const user = req.user;
    const plan = Array.isArray(user.roadmap?.plan) ? user.roadmap.plan : [];
    const allComplete = plan.length > 0 && plan.every((week) => Array.isArray(week.tasks) && week.tasks.length > 0 && week.tasks.every((task) => task.completed));
    if (!allComplete) return res.status(400).json({ error: 'Complete every island lesson before entering the final boss arena.' });
    if (user.roadmap.bossDefeated) return res.json({ user, levelInfo: user.getLevelInfo(), rewardXp: 0, awardedBadges: [] });
    recordDailyActivity(user);
    user.roadmap.bossDefeated = true;
    let rewardXp = 50;
    const awardedBadges = [];
    if (!user.roadmap.legendRewarded && !user.badges.includes('Roadmap Legend')) {
      user.roadmap.legendRewarded = true; rewardXp += 100; user.badges.push('Roadmap Legend'); awardedBadges.push('Roadmap Legend');
    }
    user.xp += rewardXp;
    user.activityLog.unshift({ date: todayKey(), title: 'Aria Island Quest · Final boss defeated', score: rewardXp });
    user.activityLog = user.activityLog.slice(0, 100);
    user.markModified('roadmap');
    await user.save();
    res.json({ user, levelInfo: user.getLevelInfo(), rewardXp, awardedBadges });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/dsa/solve', auth, async (req, res) => {
  try {
    const { title, topic, difficulty } = req.body;
    if (!title) return res.status(400).json({ error: 'Problem title is required.' });
    const user = req.user;
    recordDailyActivity(user);
    resetDailyIfNeeded(user);
    const alreadySolved = user.dsaSolved.some((p) => p.title === title);
    if (!alreadySolved) {
      user.dsaSolved.push({ title, topic, difficulty });
      user.xp += 15;
      if (user.dsaSolved.length >= 10 && !user.badges.includes('DSA Grinder')) {
        user.badges.push('DSA Grinder');
      }
      const hardCount = user.dsaSolved.filter((p) => p.difficulty === 'Hard').length;
      if (hardCount >= 3 && !user.badges.includes('Hard Hitter')) {
        user.badges.push('Hard Hitter');
      }
      user.activityLog.unshift({
        date: new Date().toISOString().split('T')[0],
        title: `Solved DSA: ${title}`,
        score: 15
      });
    }
    user.dailyQuests.dsaDone = true;
    await user.save();
    res.json({ user, levelInfo: user.getLevelInfo() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/interview/complete', auth, async (req, res) => {
  try {
    const user = req.user;
    recordDailyActivity(user);
    const today = resetDailyIfNeeded(user);
    user.interviewHistory.unshift({ type: req.body.round || 'Mock interview', score: req.body.score || 0, date: today });
    user.activityLog.unshift({ date: today, title: `Aria interview · ${req.body.role || 'Career practice'}`, score: req.body.score || 0 });
    if (!user.dailyQuests.interviewDone) {
      user.dailyQuests.interviewDone = true; user.xp += 40;
      if (!user.badges.includes('First Interview')) user.badges.push('First Interview');
    }
    if ((req.body.score || 0) >= 80 && !user.badges.includes('Smooth Talker')) user.badges.push('Smooth Talker');
    completeWeeklyChallenge(user, 'aria-round');
    await user.save(); res.json({ user, levelInfo: user.getLevelInfo() });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/coding/complete', auth, async (req, res) => {
  try {
    const user = req.user; recordDailyActivity(user); const today = resetDailyIfNeeded(user);
    if (req.body.passedTest !== true) return res.status(400).json({ error: 'Pass the challenge sample test before submitting.' });
    if (!user.dailyQuests.codingDone) {
      user.dailyQuests.codingDone = true; user.xp += 40;
      user.activityLog.unshift({ date: today, title: `Completed coding challenge: ${req.body.title || 'Daily challenge'}`, score: 40 });
      if (!user.badges.includes('All Green')) user.badges.push('All Green');
    }
    completeWeeklyChallenge(user, 'arena-problem');
    await user.save(); res.json({ user, levelInfo: user.getLevelInfo() });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/assessment/complete', auth, async (req, res) => {
  try {
    const categories = [
      'JavaScript', 'React', 'Web fundamentals', 'Coding challenge',
      'Node.js & APIs', 'Databases & SQL', 'System Design',
      'Python & Data', 'SQL & Analytics', 'Statistics & ML',
      'Design & product', 'UX Research & Metrics', 'Accessibility & Systems',
      'Business & finance', 'Marketing & Growth', 'Strategy & KPIs',
      'Engineering & quantitative', 'Materials & Design', 'Thermodynamics & Systems',
      'Teaching & learning', 'Science & research', 'Writing & society',
      'Workplace problem solving', 'Study skills & communication',
    ];
    const category = categories.includes(req.body.category) ? req.body.category : null;
    const score = Number(req.body.score); const total = Number(req.body.total); const warnings = Number(req.body.warnings) || 0;
    if (!category || total !== 5 || !Number.isInteger(score) || score < 0 || score > total || !Number.isInteger(warnings) || warnings < 0 || warnings > 20) return res.status(400).json({ error: 'Assessment result is invalid.' });
    const user = req.user; recordDailyActivity(user); const today = resetDailyIfNeeded(user);
    const integrityStatus = warnings > 5 ? 'flagged' : 'clear';
    user.assessmentHistory.unshift({ category, score, total, warnings, integrityStatus, date: today });
    user.assessmentHistory = user.assessmentHistory.slice(0, 30);
    let xpAwarded = 0;
    if (integrityStatus === 'clear' && !user.dailyQuests.assessmentDone) { user.dailyQuests.assessmentDone = true; user.xp += 25; xpAwarded = 25; user.activityLog.unshift({ date: today, title: `Completed ${category} assessment · ${score}/${total}`, score: 25 }); }
    if (integrityStatus === 'clear' && score >= 4 && !user.badges.includes('Assessment Ace')) user.badges.push('Assessment Ace');
    if (warnings === 0 && !user.badges.includes('Focused Mind')) user.badges.push('Focused Mind');
    const weeklyXpAwarded = integrityStatus === 'clear' && completeWeeklyChallenge(user, 'assessment-week') ? 60 : 0;
    await user.save(); res.json({ user, levelInfo: user.getLevelInfo(), xpAwarded, weeklyXpAwarded, integrityStatus });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/notes', auth, async (req, res) => {
  res.json({ notes: req.user.notes || [] });
});

router.get('/semesters', auth, async (req, res) => {
  res.json({ semesters: req.user.semesters || [] });
});

router.put('/semesters', auth, async (req, res) => {
  try {
    if (!Array.isArray(req.body.semesters) || req.body.semesters.length > 20) return res.status(400).json({ error: 'Save up to 20 semester records at a time.' });
    const semesters = req.body.semesters.map((semester) => {
      const scale = Number(semester.scale);
      if (![4, 10].includes(scale)) throw new Error('Choose a 4-point or 10-point grading scale.');
      const term = String(semester.term || '').trim().slice(0, 80);
      if (!term) throw new Error('Each semester needs a name.');
      const courses = (Array.isArray(semester.courses) ? semester.courses : []).slice(0, 40).map((course) => {
        const name = String(course.name || '').trim().slice(0, 100);
        const credits = course.credits === '' || course.credits == null ? null : Number(course.credits);
        const gradePoint = course.gradePoint === '' || course.gradePoint == null ? null : Number(course.gradePoint);
        const examDate = typeof course.examDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(course.examDate) ? course.examDate : '';
        const examTopics = String(course.examTopics || '').trim().slice(0, 2000);
        const allowedPrep = ['syllabus-mapped', 'notes-reviewed', 'past-paper-practice', 'mock-revision'];
        const prepCompleted = Array.isArray(course.prepCompleted) ? [...new Set(course.prepCompleted.filter((step) => allowedPrep.includes(step)))] : [];
        const revisionPlan = Array.isArray(course.revisionPlan) ? course.revisionPlan.slice(0, 60).map((item) => ({ date: /^\d{4}-\d{2}-\d{2}$/.test(String(item.date || '')) ? String(item.date) : '', topic: String(item.topic || '').trim().slice(0, 100), task: String(item.task || '').trim().slice(0, 240), done: item.done === true })).filter((item) => item.date && item.topic && item.task) : [];
        if (!name || (credits !== null && (!Number.isFinite(credits) || credits <= 0 || credits > 60)) || (gradePoint !== null && (!Number.isFinite(gradePoint) || gradePoint < 0 || gradePoint > scale))) throw new Error(`Check the course name, credits, and grade points in ${term}.`);
        return { name, credits, gradePoint, examDate, examTopics, prepCompleted, revisionPlan };
      });
      return { term, scale, courses };
    });
    req.user.semesters = semesters; recordDailyActivity(req.user); await req.user.save();
    res.json({ user: req.user, levelInfo: req.user.getLevelInfo(), semesters: req.user.semesters });
  } catch (err) { res.status(400).json({ error: err.message || 'Could not save semesters.' }); }
});

router.put('/profile/preferences', auth, async (req, res) => {
  try {
    const targetRole = String(req.body.targetRole || '').trim().slice(0, 100);
    const degree = String(req.body.degree || '').trim().slice(0, 100);
    if (!targetRole || !degree) return res.status(400).json({ error: 'Choose a target role and education path.' });
    req.user.targetRole = targetRole; req.user.degree = degree; recordDailyActivity(req.user); await req.user.save();
    res.json({ user: req.user, levelInfo: req.user.getLevelInfo() });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/notes', auth, async (req, res) => {
  try {
    const title = String(req.body.title || '').trim().slice(0, 120);
    const type = ['note', 'snippet', 'code', 'formula'].includes(req.body.type) ? req.body.type : 'note';
    const content = String(req.body.content || '').trim().slice(0, type === 'note' ? 12000 : 1600);
    if (!title || !content) return res.status(400).json({ error: 'Add a title and some note content.' });
    const tags = Array.isArray(req.body.tags) ? req.body.tags.map((tag) => String(tag).trim().slice(0, 24)).filter(Boolean).slice(0, 8) : [];
    req.user.notes.push({ title, content, type, tags, updatedAt: new Date() });
    recordDailyActivity(req.user); await req.user.save();
    res.status(201).json({ notes: req.user.notes });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/notes/:noteId', auth, async (req, res) => {
  try {
    const note = req.user.notes.id(req.params.noteId);
    if (!note) return res.status(404).json({ error: 'Note not found.' });
    const title = String(req.body.title || '').trim().slice(0, 120);
    const type = ['note', 'snippet', 'code', 'formula'].includes(req.body.type) ? req.body.type : 'note';
    const content = String(req.body.content || '').trim().slice(0, type === 'note' ? 12000 : 1600);
    if (!title || !content) return res.status(400).json({ error: 'Add a title and some note content.' });
    note.title = title; note.content = content; note.type = type;
    note.tags = Array.isArray(req.body.tags) ? req.body.tags.map((tag) => String(tag).trim().slice(0, 24)).filter(Boolean).slice(0, 8) : [];
    note.updatedAt = new Date();
    recordDailyActivity(req.user); await req.user.save();
    res.json({ notes: req.user.notes });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/notes/:noteId', auth, async (req, res) => {
  try {
    const note = req.user.notes.id(req.params.noteId);
    if (!note) return res.status(404).json({ error: 'Note not found.' });
    note.deleteOne(); await req.user.save(); res.json({ notes: req.user.notes });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

const PREMIUM_ARENA_AVATARS = {
  '⚔️': (arena) => (arena?.wins || 0) >= 1,
  '🐺': (arena) => (arena?.wins || 0) >= 3,
  '🦅': (arena) => (arena?.totalScore || arena?.bestScore || 0) >= 500,
  '🌊': (arena) => (arena?.totalScore || arena?.bestScore || 0) >= 1000,
  '🔥': (arena) => Math.max(arena?.winStreak || 0, arena?.bestWinStreak || 0) >= 3,
  '👑': (arena) => (arena?.totalScore || arena?.bestScore || 0) >= 2000,
  '🐉': (arena) => (arena?.wins || 0) >= 7,
  '☀️': (arena) => (arena?.totalScore || arena?.bestScore || 0) >= 3500,
};

router.put('/profile/avatar', auth, async (req, res) => {
  try {
    const allowed = ['🌱', '🚀', '🦊', '🐼', '🦉', '🐯', '🐸', '🦋', '🐙', '🦄'];
    const avatar = req.body.avatar;
    const premiumCheck = PREMIUM_ARENA_AVATARS[avatar];
    if (!allowed.includes(avatar) && !premiumCheck) {
      return res.status(400).json({ error: 'Choose an avatar from the SafalPath collection.' });
    }
    if (premiumCheck && !premiumCheck(req.user.skillArena)) {
      return res.status(403).json({ error: 'Unlock this premium avatar exclusively in Skill Up Arena!' });
    }
    recordDailyActivity(req.user); req.user.avatar = avatar; await req.user.save();
    res.json({ user: req.user, levelInfo: req.user.getLevelInfo() });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/resume-draft', auth, async (req, res) => {
  try {
    const fields = ['fullName', 'email', 'location', 'title', 'summary', 'skills', 'experience', 'projects', 'education'];
    const draft = {};
    fields.forEach((field) => { draft[field] = String(req.body[field] || '').slice(0, field === 'experience' || field === 'projects' ? 8000 : 1500); });
    recordDailyActivity(req.user); req.user.resumeDraft = draft; await req.user.save();
    res.json({ user: req.user, levelInfo: req.user.getLevelInfo() });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/rewards/spin', auth, async (req, res) => {
  try {
    const user = req.user; const today = todayKey();
    if (user.lastSpinDate === today) return res.json({ user, levelInfo: user.getLevelInfo(), reward: user.lastSpinReward, alreadySpun: true });
    const prizes = [10, 15, 20, 25, 30, 40, 50, 75];
    const reward = prizes[randomInt(prizes.length)];
    recordDailyActivity(user); user.xp += reward; user.lastSpinDate = today; user.lastSpinReward = reward;
    if (!user.badges.includes('Lucky Spinner')) user.badges.push('Lucky Spinner');
    user.activityLog.unshift({ date: today, title: 'Daily XP spin', score: reward });
    await user.save();
    res.json({ user, levelInfo: user.getLevelInfo(), reward, alreadySpun: false });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

const arenaTrackKey = (user) => `${String(user.targetRole || 'Open learning').trim().toLowerCase()}|${String(user.degree || 'Other').trim().toLowerCase()}`;
const getArenaLeaderboard = async (scope, user, sortBy = 'total') => {
  const filter = { $or: [{ 'skillArena.totalScore': { $gt: 0 } }, { 'skillArena.bestScore': { $gt: 0 } }] };
  if (scope === 'track') filter['skillArena.trackKey'] = arenaTrackKey(user);
  const sortOrder = sortBy === 'best'
    ? { 'skillArena.bestScore': -1, 'skillArena.wins': -1, name: 1 }
    : { 'skillArena.totalScore': -1, 'skillArena.bestScore': -1, 'skillArena.wins': -1, name: 1 };
  const users = await User.find(filter).sort(sortOrder).limit(15).select('name targetRole degree avatar xp skillArena').lean();
  const mapped = users.map((entry) => {
    const bestScore = Number(entry.skillArena?.bestScore) || 0;
    const totalScore = Math.max(Number(entry.skillArena?.totalScore) || 0, bestScore);
    return {
      id: String(entry._id),
      name: entry.name,
      targetRole: entry.targetRole,
      degree: entry.degree,
      avatar: entry.avatar,
      xp: entry.xp || 0,
      bestScore,
      totalScore,
      wins: entry.skillArena?.wins || 0,
      attempts: entry.skillArena?.attempts || 0,
      winStreak: entry.skillArena?.winStreak || 0,
      bestWinStreak: entry.skillArena?.bestWinStreak || 0,
      lastMode: entry.skillArena?.lastMode || ''
    };
  });
  mapped.sort((a, b) => (sortBy === 'best'
    ? b.bestScore - a.bestScore || b.totalScore - a.totalScore || b.wins - a.wins
    : b.totalScore - a.totalScore || b.bestScore - a.bestScore || b.wins - a.wins) || a.name.localeCompare(b.name));
  return mapped;
};

router.post('/skill-arena/record', auth, async (req, res) => {
  try {
    const score = Number(req.body.score);
    const modes = ['classic', 'blitz', 'boss', 'daily', 'treasure', 'survival', 'arcade', 'scenarios', 'speed', 'gauntlet', 'rivalry', 'endless'];
    const categories = ['technology', 'business', 'science', 'humanities', 'design', 'engineering'];
    if (!Number.isInteger(score) || score < 0 || score > 100000 || typeof req.body.won !== 'boolean' || !modes.includes(req.body.mode) || !categories.includes(req.body.category)) return res.status(400).json({ error: 'Skill Up Arena result is invalid.' });
    const user = req.user;
    const stats = user.skillArena?.toObject ? user.skillArena.toObject() : { ...(user.skillArena || {}) };
    const previousBest = Number(stats.bestScore) || 0;
    const previousTotal = Math.max(Number(stats.totalScore) || 0, previousBest);
    stats.totalScore = previousTotal + score;
    stats.bestScore = Math.max(previousBest, score);
    stats.lastScore = score;
    stats.wins = (Number(stats.wins) || 0) + (req.body.won ? 1 : 0);
    stats.attempts = (Number(stats.attempts) || 0) + 1;
    stats.winStreak = req.body.won ? (Number(stats.winStreak) || 0) + 1 : 0;
    stats.bestWinStreak = Math.max(Number(stats.bestWinStreak) || 0, stats.winStreak);
    stats.trackKey = arenaTrackKey(user);
    stats.lastMode = req.body.mode;
    stats.lastCategory = req.body.category;
    stats.updatedAt = new Date();
    user.skillArena = stats;
    const xpAwarded = req.body.won ? 25 : (score > 0 ? 10 : 5);
    user.xp = (Number(user.xp) || 0) + xpAwarded;
    user.activityLog.unshift({
      date: todayKey(),
      title: `Skill Arena (${req.body.mode}): ${req.body.won ? 'Victory' : 'Battle'} · ${score} pts`,
      score: xpAwarded
    });
    user.activityLog = user.activityLog.slice(0, 100);
    recordDailyActivity(user);
    await user.save();
    const scope = req.body.scope === 'track' ? 'track' : 'all';
    const sortBy = req.body.sortBy === 'best' ? 'best' : 'total';
    res.json({ leaderboard: await getArenaLeaderboard(scope, user, sortBy), scope, sortBy, user, levelInfo: user.getLevelInfo(), xpAwarded, stats });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/skill-arena/bonus', auth, async (req, res) => {
  try {
    const points = Number(req.body.points);
    const label = String(req.body.label || 'Arena Bounty').trim().slice(0, 80);
    if (!Number.isInteger(points) || points < 1 || points > 500) return res.status(400).json({ error: 'Arena bonus points are invalid.' });
    const user = req.user;
    const stats = user.skillArena?.toObject ? user.skillArena.toObject() : { ...(user.skillArena || {}) };
    const previousTotal = Math.max(Number(stats.totalScore) || 0, Number(stats.bestScore) || 0);
    stats.totalScore = previousTotal + points;
    stats.trackKey = arenaTrackKey(user);
    stats.updatedAt = new Date();
    user.skillArena = stats;
    const xpAwarded = 15;
    user.xp = (Number(user.xp) || 0) + xpAwarded;
    user.activityLog.unshift({ date: todayKey(), title: `${label} · +${points} Arena pts`, score: xpAwarded });
    user.activityLog = user.activityLog.slice(0, 100);
    recordDailyActivity(user);
    await user.save();
    const scope = req.body.scope === 'track' ? 'track' : 'all';
    const sortBy = req.body.sortBy === 'best' ? 'best' : 'total';
    res.json({ leaderboard: await getArenaLeaderboard(scope, user, sortBy), scope, sortBy, user, levelInfo: user.getLevelInfo(), xpAwarded, stats });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/skill-arena/leaderboard', auth, async (req, res) => {
  try {
    const scope = req.query.scope === 'track' ? 'track' : 'all';
    const sortBy = req.query.sortBy === 'best' ? 'best' : 'total';
    res.json({ leaderboard: await getArenaLeaderboard(scope, req.user, sortBy), scope, sortBy });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/leaderboard', auth, async (req, res) => {
  try {
    const topUsers = await User.find().sort({ xp: -1 }).limit(10).select('name xp streak avatar targetRole skillArena');
    res.json(topUsers);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;

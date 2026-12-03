const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  username: { type: String, unique: true, sparse: true, trim: true, lowercase: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, default: '' },
  passwordResetTokenHash: { type: String, default: '' },
  passwordResetExpires: { type: Date, default: null },
  targetRole: { type: String, default: 'SDE' },
  degree: { type: String, default: 'Other / not listed' },
  semesters: [{ term: String, scale: Number, courses: [{ name: String, credits: Number, gradePoint: Number, examDate: String, examTopics: { type: String, default: '' }, prepCompleted: [{ type: String }], revisionPlan: [{ date: String, topic: String, task: String, done: { type: Boolean, default: false } }] }] }],
  notes: [{ title: String, content: String, type: { type: String, default: 'note' }, tags: [String], updatedAt: { type: Date, default: Date.now } }],
  avatar: { type: String, default: '🌱' },
  resumeText: { type: String, default: '' },
  resumeRewrite: { type: String, default: '' },
  resumeDraft: {
    fullName: { type: String, default: '' },
    email: { type: String, default: '' },
    location: { type: String, default: '' },
    title: { type: String, default: '' },
    summary: { type: String, default: '' },
    skills: { type: String, default: '' },
    experience: { type: String, default: '' },
    projects: { type: String, default: '' },
    education: { type: String, default: '' }
  },
  atsScore: { type: Number, default: 0 },
  skills: [{ type: String }],
  missingSkills: [{ type: String }],
  jobMatches: [{ company: String, score: Number, date: String }],
  xp: { type: Number, default: 40 },
  streak: {
    current: { type: Number, default: 1 },
    best: { type: Number, default: 1 },
    lastActiveDate: { type: String, default: () => new Date().toISOString().split('T')[0] }
  },
  roadmap: {
    weeks: { type: Number, default: 6 },
    hoursPerDay: { type: Number, default: 3 },
    plan: { type: Array, default: [] },
    legendRewarded: { type: Boolean, default: false },
    questCompletions: { type: Number, default: 0 },
    bossDefeated: { type: Boolean, default: false }
  },
  islandSideQuest: {
    date: { type: String, default: '' },
    completed: { type: Boolean, default: false },
    completedCount: { type: Number, default: 0 },
    lastTitle: { type: String, default: '' }
  },
  projectStudio: [{
    title: { type: String, required: true },
    targetRole: { type: String, default: '' },
    description: { type: String, default: '' },
    stack: [{ type: String }],
    outcome: { type: String, default: '' },
    milestones: [{ title: String, done: { type: Boolean, default: false }, xpAwarded: { type: Boolean, default: false } }],
    createdAt: { type: Date, default: Date.now }
  }],
  dsaSolved: [{
    title: String,
    topic: String,
    difficulty: String
  }],
  skillArena: {
    bestScore: { type: Number, default: 0 },
    totalScore: { type: Number, default: 0 },
    wins: { type: Number, default: 0 },
    attempts: { type: Number, default: 0 },
    winStreak: { type: Number, default: 0 },
    bestWinStreak: { type: Number, default: 0 },
    lastScore: { type: Number, default: 0 },
    trackKey: { type: String, default: '' },
    lastMode: { type: String, default: '' },
    lastCategory: { type: String, default: '' },
    updatedAt: { type: Date, default: null }
  },
  interviewHistory: [{
    type: { type: String },
    score: Number,
    correctness: Number,
    communication: Number,
    confidence: Number,
    date: { type: String, default: () => new Date().toISOString().split('T')[0] }
  }],
  assessmentHistory: [{ category: String, score: Number, total: Number, warnings: Number, integrityStatus: { type: String, default: 'clear' }, date: String }],
  badges: [{ type: String }],
  dailyQuests: {
    date: { type: String, default: () => new Date().toISOString().split('T')[0] },
    dsaDone: { type: Boolean, default: false },
    interviewDone: { type: Boolean, default: false },
    codingDone: { type: Boolean, default: false },
    assessmentDone: { type: Boolean, default: false }
  },
  weeklyChallenges: {
    weekKey: { type: String, default: '' },
    completed: [{ type: String }]
  },
  lastSpinDate: { type: String, default: '' },
  lastSpinReward: { type: Number, default: 0 },
  activityLog: [{
    date: String,
    title: String,
    score: Number
  }]
}, { timestamps: true });

userSchema.methods.getLevelInfo = function () {
  const level = Math.floor(this.xp / 50) + 1;
  const titles = ['Fresher', 'Learner', 'Builder', 'Contender', 'Placement Ready'];
  const title = titles[Math.min(level - 1, titles.length - 1)];
  const xpInCurrentLevel = this.xp % 50;
  return {
    level,
    title,
    progressPercent: (xpInCurrentLevel / 50) * 100,
    xpToNext: 50 - xpInCurrentLevel
  };
};

module.exports = mongoose.model('User', userSchema);

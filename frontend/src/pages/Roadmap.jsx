import { useEffect, useState } from 'react';
import { Sparkles, CheckCircle2, Circle, BookOpen, Award, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { API, useAuth } from '../context/AuthContext';

export default function Roadmap() {
  const { user, syncUser } = useAuth();
  const [targetRole, setTargetRole] = useState(user?.targetRole || 'SDE');
  const [focus, setFocus] = useState('balanced');
  const [weeks, setWeeks] = useState(user?.roadmap?.weeks || 6);
  const [hoursPerDay, setHoursPerDay] = useState(user?.roadmap?.hoursPerDay || 3);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeLesson, setActiveLesson] = useState(null);
  const [lessonLoading, setLessonLoading] = useState('');
  const [questMessage, setQuestMessage] = useState('');
  const [dailyLineIndex, setDailyLineIndex] = useState(0);
  const [bossReflection, setBossReflection] = useState('');
  const [bossLoading, setBossLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await API.post('/ai/roadmap', { targetRole, degree: user?.degree, focus, semesters: user?.semesters, weeks, hoursPerDay });
      syncUser(data.user, data.levelInfo);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not generate your roadmap. Check the API and AI configuration.');
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = async (weekIdx, taskIdx) => {
    const task = plan[weekIdx]?.tasks?.[taskIdx]; if (!task || task.completed) return;
    setError(''); setQuestMessage('');
    try {
      const { data } = await API.post('/user/roadmap/toggle', { weekIdx, taskIdx });
      syncUser(data.user, data.levelInfo);
      const rewards = [`+${data.rewardXp || 0} XP`, ...(data.awardedBadges || []).map((badge) => `Badge unlocked: ${badge}`)];
      setQuestMessage(`${task.title} completed · ${rewards.join(' · ')}`);
    } catch (err) { setError(err.response?.data?.error || 'Could not save this quest. Please try again.'); }
  };
  const openLesson = async (weekIdx, taskIdx, task) => {
    const key = `${weekIdx}-${taskIdx}`;
    if (activeLesson?.key === key) { setActiveLesson(null); return; }
    setLessonLoading(key); setError(''); setActiveLesson(null);
    try {
      const { data } = await API.post('/ai/roadmap-lesson', { title: task.title, type: task.type, resource: task.resource, week: plan[weekIdx]?.week, degree: user?.degree, targetRole });
      if (!data?.objective || !data?.explanation) throw new Error('Aria returned an incomplete lesson. Try again.');
      setActiveLesson({ key, ...data });
    } catch (err) { setError(err.response?.data?.error || err.message || 'Aria could not prepare this lesson. Please try again.'); }
    finally { setLessonLoading(''); }
  };

  const degreeLabel = user?.degree || 'your learning path';
  const roleLabel = targetRole || user?.targetRole || 'your career goal';
  const dailyLines = [
    `One focused step can move your ${degreeLabel} journey forward today.`,
    `Rest is part of the route. A short break helps you return with focus.`,
    `A missed day is a pause, not a reset. Pick up the next quest when you are ready.`,
    `Every practice round builds evidence for your ${roleLabel} goal.`,
    `You do not need perfect notes. Try explaining one idea from memory.`
  ];
  useEffect(() => { const timer = window.setInterval(() => setDailyLineIndex((index) => (index + 1) % dailyLines.length), 6500); return () => window.clearInterval(timer); }, [degreeLabel, roleLabel]);
  const defeatBoss = async (event) => {
    event.preventDefault(); setBossLoading(true); setError(''); setQuestMessage('');
    try {
      const { data } = await API.post('/user/roadmap/final-boss', { reflection: bossReflection });
      syncUser(data.user, data.levelInfo);
      const badges = (data.awardedBadges || []).map((badge) => `Badge unlocked: ${badge}`);
      setQuestMessage(`Final boss defeated · +${data.rewardXp || 0} XP${badges.length ? ` · ${badges.join(' · ')}` : ''}`);
      setBossReflection('');
    } catch (err) { setError(err.response?.data?.error || 'Could not save your final boss result. Please try again.'); }
    finally { setBossLoading(false); }
  };

  const plan = Array.isArray(user?.roadmap?.plan) ? user.roadmap.plan.filter((week) => week && Array.isArray(week.tasks)).map((week) => ({ ...week, tasks: week.tasks.filter((task) => task && typeof task.title === 'string') })) : [];
  const totalTasks = plan.reduce((sum, week) => sum + week.tasks.length, 0);
  const doneTasks = plan.reduce((sum, week) => sum + week.tasks.filter((task) => task.completed).length, 0);
  const questCompletions = Number(user?.roadmap?.questCompletions) || doneTasks;
  const questLevel = Math.floor(questCompletions / 3) + 1;
  const questProgress = totalTasks ? Math.min(100, doneTasks / totalTasks * 100) : 0;
  const pathComplete = totalTasks > 0 && doneTasks === totalTasks;
  const bossName = focus === 'semester' ? 'The Exam Titan' : focus === 'placement' ? `The ${roleLabel} Kraken` : 'The Graduation Guardian';
  const monsterNames = focus === 'semester' ? ['Syllabus Slime', 'Deadline Drake', 'Exam Ogre', 'Revision Wraith'] : focus === 'placement' ? ['Skill Goblin', 'Portfolio Phantom', 'Interview Hydra', 'Hiring Cyclops'] : ['Distraction Sprite', 'Context-Switching Troll', 'Confidence Hydra', 'Graduation Guardian'];
  const islandNames = focus === 'semester' ? ['Foundation Shore', 'Revision Reef', 'Practice Peninsula', 'Exam Summit'] : focus === 'placement' ? ['Skill Shore', 'Project Peninsula', 'Interview Isle', 'Career Summit'] : ['Focus Cove', 'Learning Lagoon', 'Practice Plateau', 'Launch Summit'];
  const monsterEmojis = ['🟣', '🐉', '🧌', '👾'];
  const bossDefeated = Boolean(user?.roadmap?.bossDefeated);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Learning Roadmap</h1>
        <p className="roadmap-page-intro">One week-wise quest for semester learning, exam prep, and career readiness.</p>
      </div>

      {error && <div className="inline-error">{error}</div>}
      {questMessage && <div className="aria-quest-status" role="status"><Award size={16}/>{questMessage}</div>}

      <div className="roadmap-controls theme-card">
        <div>
          <label>Target role</label>
          <input value={targetRole} onChange={(e) => setTargetRole(e.target.value)} className="roadmap-role-input" />
        </div>
        <div><label>Plan focus</label><select value={focus} onChange={(event) => setFocus(event.target.value)}><option value="balanced">Semester + placements</option><option value="semester">Semester / exam prep</option><option value="placement">Placement preparation</option></select></div>
        <div>
          <label>Quest length: {weeks} weeks</label>
          <input type="range" min={2} max={12} value={weeks} onChange={(e) => setWeeks(Number(e.target.value))} className="accent-[#FF6B00]" />
        </div>
        <div>
          <label>Study time: {hoursPerDay} hours/day</label>
          <input type="range" min={1} max={8} value={hoursPerDay} onChange={(e) => setHoursPerDay(Number(e.target.value))} className="accent-[#FF6B00]" />
        </div>
        <button onClick={generate} disabled={loading} className="primary-button quest-generate-button">
          <Sparkles size={16} /> {loading ? 'Aria is building your path…' : plan.length ? 'Regenerate quest path' : 'Generate my quest path'}
        </button>
      </div>

      {plan.length > 0 && <section className="aria-quest-progress theme-card"><div className="aria-quest-level"><span className="quest-level-emblem"><Sparkles size={21}/></span><div><small>ARIA QUEST LEVEL</small><b>Level {questLevel} · {questCompletions} lessons earned</b><span>{3 - questCompletions % 3} lessons until your next quest level</span></div></div><div className="aria-quest-track"><div><b>{doneTasks}/{totalTasks} lessons</b><span>{weeks}-week {focus === 'balanced' ? 'semester + placement' : focus === 'semester' ? 'semester exam' : 'career'} path</span></div><i><em style={{ width: `${questProgress}%` }}/></i><small>Earn 10 XP per lesson · finish a week for a special badge and bonus XP</small></div></section>}

      {plan.length > 0 && <section className="island-world theme-card"><div className="island-world-heading"><div><span className="eyebrow"><Sparkles size={13}/> ARIA ISLAND QUEST</span><h2>Your learning world</h2><p>Islands shaped around {degreeLabel} and your {roleLabel} goal. Clear each island’s lessons to beat its monster. Reach the final island to save the queen.</p></div><span className="island-player-level">LEVEL {questLevel}</span></div><div className="daily-life-line" key={dailyLineIndex}><span>ARIA’S DAILY SIGNAL</span><b>“{dailyLines[dailyLineIndex]}”</b></div><div className="island-route" aria-label="Roadmap island progression">{plan.map((week, index) => { const unlocked = index === 0 || plan.slice(0, index).every((prior) => prior.tasks.length > 0 && prior.tasks.every((task) => task.completed)); const cleared = week.tasks.length > 0 && week.tasks.every((task) => task.completed); const final = index === plan.length - 1; const islandName = islandNames[Math.min(index, islandNames.length - 1)]; const monsterName = final ? bossName : monsterNames[index % (monsterNames.length - 1)]; return <div className={`island-route-stop ${unlocked ? 'unlocked' : 'locked'} ${cleared ? 'cleared' : ''} ${final ? 'final-island' : ''}`} key={`${week.week}-${index}`}><span className="island-route-connector"/><button className="island-node" disabled={!unlocked} onClick={() => document.getElementById(`quest-week-${index}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })} aria-label={`${unlocked ? 'Open' : 'Locked'} ${final ? 'final boss island' : `island ${index + 1}`}: ${week.title}`}><span className="island-node-label">{final ? 'FINAL BOSS LEVEL' : `ISLAND ${String(index + 1).padStart(2, '0')}`}</span><span className="island-art" aria-hidden="true">{final ? (bossDefeated ? '🏆' : '🐲') : cleared ? '🏝️' : unlocked ? monsterEmojis[index % (monsterEmojis.length - 1)] : '🔒'}</span><b>{islandName}</b><small>{final ? (bossDefeated ? 'The queen is safe' : `Queen captured by ${monsterName}`) : `Monster: ${monsterName}`}</small><strong>{final ? (bossDefeated ? 'Boss defeated' : cleared ? 'Rescue the queen' : unlocked ? 'Final level unlocked' : 'Clear the prior island') : cleared ? 'Monster defeated' : unlocked ? 'Quest available' : 'Clear the prior island'}</strong></button></div>; })}</div><div className="island-world-footer"><span>🌿 Keep exploring at your pace. Breaks are part of the adventure.</span><span>{bossDefeated ? 'The queen is safe' : pathComplete ? 'Final rescue mission unlocked' : `${doneTasks} / ${totalTasks} quests complete`}</span></div></section>}

      {pathComplete && !bossDefeated && <section className="final-boss-card theme-card"><div className="final-boss-scene" aria-hidden="true"><span className="rescue-queen">👸</span><span className="rescue-monster">🐲</span><span className="rescue-spark">✦</span></div><div className="final-boss-copy"><span className="eyebrow"><Award size={13}/> FINAL RESCUE MISSION</span><h2>Save the queen from {bossName}</h2><p>Every island is clear. The queen is waiting at the final level. Show Aria what you learned and how you will use it in {degreeLabel} or your {roleLabel} journey to complete the rescue.</p><form onSubmit={defeatBoss}><label htmlFor="boss-reflection">Your rescue strategy <small>{bossReflection.trim().length}/80 minimum characters</small></label><textarea id="boss-reflection" minLength={80} maxLength={1200} required rows={3} value={bossReflection} onChange={(event) => setBossReflection(event.target.value)} placeholder="Explain one idea you learned, how you practised it, and how it will help you reach the queen…"/><button className="primary-button" disabled={bossLoading || bossReflection.trim().length < 80}>{bossLoading ? <Loader2 className="animate-spin" size={15}/> : <Sparkles size={15}/>} {bossLoading ? 'Entering rescue mission…' : user?.badges?.includes('Roadmap Legend') ? 'Rescue the queen · +50 XP' : 'Rescue the queen · +150 XP + Legend badge'}</button></form></div></section>}
      {bossDefeated && <section className="boss-victory-banner" role="status"><span>👸</span><div><b>Rescue complete — the queen is safe from {bossName}!</b><small>Queen rescue rewards saved to your profile. Your next quest run is yours to shape.</small></div></section>}

      {!loading && !plan.length && <section className="roadmap-empty-state theme-card"><span><Sparkles size={24}/></span><div><b>Your Aria quest is ready to begin</b><p>Generate a week-by-week learning path for your degree, semester subjects, and career goal. Open each lesson with Aria, practise it, and claim XP as you complete the quest.</p></div></section>}

      <div className="space-y-4">
        {plan.map((week, wIdx) => (
          <div id={`quest-week-${wIdx}`} key={wIdx} className="roadmap-week-card theme-card">
            <div className="roadmap-week-heading">
              <div>
                <span>WEEK {week.week}</span>
                <h3>{week.title}</h3>
                <p>{week.subtitle}</p>
              </div>
              <span>{week.tasks.filter((t) => t.completed).length}/{week.tasks.length} complete</span>
            </div>
            <div className="roadmap-quest-list">
              {week.tasks.map((task, tIdx) => { const lessonKey = `${wIdx}-${tIdx}`; const lessonOpen = activeLesson?.key === lessonKey; const weekUnlocked = wIdx === 0 || plan.slice(0, wIdx).every((prior) => prior.tasks.length > 0 && prior.tasks.every((priorTask) => priorTask.completed)); return <article key={lessonKey} className={`roadmap-quest-card ${task.completed ? 'completed' : ''}`}>
                <div className="roadmap-quest-main"><span className="roadmap-quest-state">{task.completed ? <CheckCircle2 size={19}/> : weekUnlocked ? <Circle size={19}/> : <span aria-label="Locked">🔒</span>}</span><div className="roadmap-quest-copy"><b>{task.title}</b><small>{task.type} · {task.hours} · {task.resource}</small></div><button className="secondary-button roadmap-lesson-button" onClick={() => openLesson(wIdx, tIdx, task)} disabled={!weekUnlocked || lessonLoading === lessonKey}>{lessonLoading === lessonKey ? <Loader2 className="animate-spin" size={14}/> : <BookOpen size={14}/>} {lessonOpen ? 'Close lesson' : weekUnlocked ? 'Learn with Aria' : 'Island locked'} {lessonOpen ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}</button></div>
                {lessonOpen && <div className="aria-lesson-panel"><span className="eyebrow"><Sparkles size={13}/> ARIA MINI LESSON · {activeLesson.mode === 'local' ? 'PRACTICE MODE' : 'PERSONALIZED'}</span><h4>{activeLesson.objective}</h4><p>{activeLesson.explanation}</p>{activeLesson.steps?.length > 0 && <ol>{activeLesson.steps.map((step, index) => <li key={`${index}-${step}`}>{step}</li>)}</ol>}<div><b>Example</b><p>{activeLesson.example}</p></div><div><b>Try it</b><p>{activeLesson.practice}</p></div><details><summary>Check your understanding</summary><p>{activeLesson.check}</p></details>{!task.completed ? <button className="primary-button" onClick={() => toggleTask(wIdx, tIdx)}><CheckCircle2 size={15}/> Complete lesson · +10 XP</button> : <span className="quest-completed-label"><CheckCircle2 size={15}/> Lesson complete</span>}</div>}
              </article>; })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

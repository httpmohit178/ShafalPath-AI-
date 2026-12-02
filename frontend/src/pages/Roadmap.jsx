import { useEffect, useRef, useState } from 'react';
import { Sparkles, CheckCircle2, Circle, BookOpen, Award, Loader2, ChevronDown, ChevronUp, Compass, Ship } from 'lucide-react';
import { API, useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Roadmap() {
  const { user, syncUser } = useAuth();
  const navigate = useNavigate();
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
  const [dailyQuest, setDailyQuest] = useState(null);
  const [dailyQuestAnswer, setDailyQuestAnswer] = useState('');
  const [dailyQuestLoading, setDailyQuestLoading] = useState(false);
  const oceanMapRef = useRef(null);
  const questBoatRef = useRef(null);

  useEffect(() => {
    let active = true;
    API.get('/user/roadmap/side-quest').then(({ data }) => { if (active) setDailyQuest({ ...data.sideQuest, completedCount: data.completedCount || 0 }); }).catch(() => {});
    return () => { active = false; };
  }, []);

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

  const completeDailyQuest = async (event) => {
    event.preventDefault(); if (!dailyQuest || dailyQuestLoading) return;
    setDailyQuestLoading(true); setError('');
    try {
      const { data } = await API.post('/user/roadmap/side-quest/complete', { challengeId: dailyQuest.id, reflection: dailyQuestAnswer });
      syncUser(data.user, data.levelInfo); setDailyQuest({ ...data.sideQuest, completedCount: data.completedCount || 0 }); setDailyQuestAnswer('');
      setQuestMessage(`Daily island quest complete · +${data.rewardXp || 0} XP${data.awardedBadges?.length ? ` · Badge unlocked: ${data.awardedBadges.join(', ')}` : ''}`);
    } catch (err) { setError(err.response?.data?.error || 'Could not complete this daily quest. Please try again.'); }
    finally { setDailyQuestLoading(false); }
  };

  const resumeQuest = () => {
    for (let w = 0; w < plan.length; w += 1) {
      const t = plan[w].tasks.findIndex((task) => !task.completed);
      if (t >= 0) {
        document.getElementById(`quest-week-${w}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        openLesson(w, t, plan[w].tasks[t]);
        setQuestMessage('Welcome back. Your progress is safe; here is your next small step.');
        return;
      }
    }
    document.querySelector('.final-boss-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const plan = Array.isArray(user?.roadmap?.plan) ? user.roadmap.plan.filter((week) => week && Array.isArray(week.tasks)).map((week) => ({ ...week, tasks: week.tasks.filter((task) => task && typeof task.title === 'string') })) : [];
  const totalTasks = plan.reduce((sum, week) => sum + week.tasks.length, 0);
  const doneTasks = plan.reduce((sum, week) => sum + week.tasks.filter((task) => task.completed).length, 0);
  const questCompletions = Number(user?.roadmap?.questCompletions) || doneTasks;
  const questLevel = Math.floor(questCompletions / 3) + 1;
  const questProgress = totalTasks ? Math.min(100, doneTasks / totalTasks * 100) : 0;
  useEffect(() => {
    const map = oceanMapRef.current; const boat = questBoatRef.current;
    if (!map || !boat) return;
    const target = boat.offsetLeft + boat.offsetWidth / 2 - map.clientWidth / 2;
    map.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
  }, [questProgress]);
  const pathComplete = totalTasks > 0 && doneTasks === totalTasks;
  const bossName = focus === 'semester' ? 'The Exam Dragon' : focus === 'placement' ? `The ${roleLabel} Dragon` : 'The Graduation Dragon';
  const monsterNames = focus === 'semester' ? ['Syllabus Slime', 'Deadline Drake', 'Formula Phantom', 'Exam Ogre', 'Revision Wraith', 'Memory Minotaur', 'Focus Goblin', 'Past-Paper Kraken', 'Assignment Imp', 'Question Cyclops', 'Stress Sprite', 'Grade Golem'] : focus === 'placement' ? ['Skill Goblin', 'Portfolio Phantom', 'Interview Hydra', 'Hiring Cyclops', 'Resume Wraith', 'Project Ogre', 'Confidence Drake', 'Networking Imp', 'Algorithm Troll', 'Recruiter Raven', 'Deadline Kraken', 'Offer Golem'] : ['Distraction Sprite', 'Context-Switching Troll', 'Confidence Hydra', 'Procrastination Ogre', 'Focus Goblin', 'Deadline Drake', 'Memory Wraith', 'Portfolio Phantom', 'Exam Kraken', 'Interview Cyclops', 'Burnout Golem', 'Graduation Guardian'];
  const islandNames = focus === 'semester' ? ['Foundation Shore', 'Revision Reef', 'Practice Peninsula', 'Memory Bay', 'Focus Forest', 'Formula Falls', 'Past-Paper Point', 'Quiet Cove', 'Assignment Isle', 'Exam Summit', 'Victory Beach', 'Queen’s Keep'] : focus === 'placement' ? ['Skill Shore', 'Project Peninsula', 'Portfolio Point', 'Interview Isle', 'Resume Reef', 'Networking Bay', 'Practice Port', 'Confidence Cove', 'Career Coast', 'Offer Oasis', 'Launch Lagoon', 'Queen’s Keep'] : ['Focus Cove', 'Learning Lagoon', 'Practice Plateau', 'Memory Bay', 'Project Peninsula', 'Revision Reef', 'Confidence Coast', 'Portfolio Point', 'Interview Isle', 'Career Cape', 'Launch Lagoon', 'Queen’s Keep'];
  const monsterEmojis = ['🟣', '🐉', '🧌', '👾'];
  const bossDefeated = Boolean(user?.roadmap?.bossDefeated);
  const storyChapter = questProgress >= 100 ? { title: 'The Queen’s Return', text: 'The dragon is defeated. Celebrate your rescue, then choose what shore to explore next.' } : questProgress >= 66 ? { title: 'Dragon’s Strait', text: 'The dragon’s island is close. Your lessons have turned into a plan strong enough to reach the keep.' } : questProgress >= 33 ? { title: 'Monster Current', text: 'The monsters are testing your new skills. Each completed lesson steadies the boat.' } : { title: 'Harbor Departure', text: 'Aria has charted a route for your learning path. Complete a lesson to begin the voyage.' };
  const vessel = questLevel >= 7 ? { name: 'Royal Galleon', icon: '🚢' } : questLevel >= 4 ? { name: 'Sea Runner', icon: '🛥️' } : questLevel >= 2 ? { name: 'Swift Skiff', icon: '🚤' } : { name: 'Sailing Dinghy', icon: '⛵' };
  const skillNodes = [
    { title: 'Build your foundations', label: 'LEARN', detail: `Prepare subjects in ${degreeLabel}.`, path: '/semester', done: (user?.semesters || []).some((term) => (term.courses || []).some((course) => course.name?.trim())) },
    { title: user?.targetRole ? `Practise for ${roleLabel}` : 'Practise your core skills', label: 'PRACTISE', detail: /developer|engineer|software|data|technical|programmer/i.test(roleLabel) ? 'Solve a coding challenge or take a skills assessment.' : 'Take a role-aware assessment and review your answers.', path: /developer|engineer|software|data|technical|programmer/i.test(roleLabel) ? '/coding' : '/assessment', done: (user?.assessmentHistory || []).length > 0 || (user?.dsaSolved || []).length > 0 },
    { title: 'Build proof of skill', label: 'CREATE', detail: 'Turn an idea, assignment, or case study into project evidence.', path: '/project-studio', done: (user?.projectStudio || []).some((project) => (project.milestones || []).some((item) => item.done)) },
    { title: 'Present your progress', label: 'LAUNCH', detail: 'Polish your resume and practise explaining your work.', path: '/resume-builder', done: Boolean(user?.resumeDraft?.fullName && (user?.resumeDraft?.projects || user?.resumeDraft?.experience) && (user?.interviewHistory || []).length > 0) }
  ];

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

      <section className="skill-tree-card theme-card"><header><div><span className="eyebrow"><Sparkles size={13}/> YOUR LEARN + LAUNCH SKILL TREE</span><h2>Grow skills that count in class and at work.</h2><p>Suggested for {degreeLabel} and {roleLabel}. Every branch opens a working SafalPath tool.</p></div><span className="skill-tree-progress">{skillNodes.filter((node) => node.done).length}/{skillNodes.length} branches started</span></header><div className="skill-tree-branches">{skillNodes.map((node, index) => <article className={`skill-tree-node ${node.done ? 'complete' : ''}`} key={node.label}><span className="skill-node-index">{node.done ? <CheckCircle2 size={17}/> : String(index + 1).padStart(2, '0')}</span><small>{node.label}</small><b>{node.title}</b><p>{node.detail}</p><button type="button" onClick={() => navigate(node.path)}>{node.done ? 'Keep building' : 'Open this path'} <span aria-hidden="true">↗</span></button>{index < skillNodes.length - 1 && <i className="skill-branch-connector" aria-hidden="true"/>}</article>)}</div></section>

      {!loading && !plan.length && <section className="roadmap-empty-state theme-card"><span><Sparkles size={24}/></span><div><b>Your Aria quest is ready to begin</b><p>Generate a week-by-week learning path for your degree, semester subjects, and career goal. Open each lesson with Aria, practise it, and claim XP as you complete the quest.</p></div></section>}

      {plan.length > 0 && <section className="island-sidequest-card theme-card"><div className="sidequest-heading"><span className="sidequest-icon"><Compass size={19}/></span><div><span className="eyebrow">TODAY’S SIDE QUEST · {dailyQuest?.minutes || 10} MIN</span><h2>{dailyQuest?.title || 'Charting today’s quest…'}</h2><p>{dailyQuest?.detail || 'Aria is preparing a small challenge for your learning path.'}</p></div><span className="sidequest-count">{dailyQuest?.completedCount || user?.islandSideQuest?.completedCount || 0}/5<br/><small>to badge</small></span></div>{dailyQuest && (dailyQuest.isCompleted ? <div className="sidequest-done"><CheckCircle2 size={17}/> Today’s quest complete. Your next daily quest arrives tomorrow.</div> : <form onSubmit={completeDailyQuest}><label htmlFor="sidequest-reflection">Your quick reflection <small>{dailyQuestAnswer.trim().length}/20 characters minimum</small></label><textarea id="sidequest-reflection" minLength={20} maxLength={1000} rows={2} required value={dailyQuestAnswer} onChange={(event) => setDailyQuestAnswer(event.target.value)} placeholder="Write what you noticed, learned, or will try next…"/><button className="primary-button" disabled={dailyQuestLoading || dailyQuestAnswer.trim().length < 20}>{dailyQuestLoading ? <Loader2 className="animate-spin" size={15}/> : <Sparkles size={15}/>} Finish side quest · +20 XP</button></form>)}</section>}

      {plan.length > 0 && <section className="roadmap-step-heading theme-card"><div><span className="eyebrow"><BookOpen size={13}/> YOUR LEARNING ROADMAP</span><h2>What to do each week</h2><p>Open a week, learn with Aria, practise the lesson, then mark it complete. Clearing a week moves your boat to the next island.</p></div><span className="roadmap-step-count">{doneTasks}/{totalTasks} steps</span></section>}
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
            {plan.length > 0 && <section className="ocean-adventure-card theme-card">
        <header className="ocean-adventure-header"><div><span className="eyebrow"><Sparkles size={13}/> ARIA’S OCEAN RESCUE</span><h2>Captain’s Island Adventure</h2><p>Your roadmap tells you what to learn. This map shows the journey: sail between islands, defeat their monsters, and reach the dragon guarding the queen. The route adapts to {degreeLabel} and {roleLabel}.</p></div><span className="island-player-level">LEVEL {questLevel}</span></header>
        <div className="island-story-card"><span className="story-flare">✦</span><div><span>CHAPTER {Math.min(4, Math.floor(questProgress / 26) + 1)} · {storyChapter.title.toUpperCase()}</span><b>{storyChapter.title}</b><p>{storyChapter.text}</p></div><div className="vessel-upgrade"><Ship size={17}/><span><small>YOUR VESSEL</small><b>{vessel.icon} {vessel.name}</b></span></div></div>
        <div className="daily-life-line" key={dailyLineIndex}><span>ARIA’S DAILY SIGNAL</span><b>“{dailyLines[dailyLineIndex]}”</b></div>
        <div ref={oceanMapRef} className="ocean-map" role="group" aria-label="Animated boat journey through the learning islands"><div className="ocean-scene" style={{ width: `${Math.max(100, plan.length * 180)}px`, minWidth: '100%' }}>
          <span className="ocean-sun" aria-hidden="true">☀️</span><span className="ocean-cloud cloud-one" aria-hidden="true">☁️</span><span className="ocean-cloud cloud-two" aria-hidden="true">☁️</span><span className="ocean-route-line" aria-hidden="true"/>
          <div className="ocean-island-route">{plan.map((week, index) => { const unlocked = index === 0 || plan.slice(0, index).every((prior) => prior.tasks.length > 0 && prior.tasks.every((task) => task.completed)); const cleared = week.tasks.length > 0 && week.tasks.every((task) => task.completed); const final = index === plan.length - 1; const islandName = islandNames[index % islandNames.length]; const firstMonster = monsterNames[(index * 2) % monsterNames.length]; const secondMonster = monsterNames[(index * 2 + 1) % monsterNames.length]; const islandMonster = final ? bossName : `${firstMonster} + ${secondMonster}`; return <div className={`ocean-island-stop ${unlocked ? 'unlocked' : 'locked'} ${cleared ? 'cleared' : ''} ${final ? 'rescue-island' : ''}`} key={`${week.week}-${index}`}><button className="ocean-island-node" disabled={!unlocked} onClick={() => document.getElementById(`quest-week-${index}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })} aria-label={`${unlocked ? 'Sail to' : 'Locked'} ${final ? 'final rescue island' : `island ${index + 1}`}: ${week.title}`}><span className="ocean-island-label">{final ? 'DRAGON ISLAND · FINAL LEVEL' : `ISLAND ${String(index + 1).padStart(2, '0')}`}</span><span className="ocean-island-art" aria-hidden="true"><i className="palm-emoji">🌴</i>{final ? <><i className="queen-emoji">👸</i><i className="dragon-emoji">🐉</i></> : <><i className="island-monster monster-a">{monsterEmojis[(index * 2) % monsterEmojis.length]}</i><i className="island-monster monster-b">{monsterEmojis[(index * 2 + 1) % monsterEmojis.length]}</i></>}</span><b>{final ? 'Dragon Keep' : islandName}</b><small>{final ? (bossDefeated ? 'Queen rescued!' : `Save the queen from ${bossName}`) : `Monsters: ${firstMonster} & ${secondMonster}`}</small><strong>{final ? (bossDefeated ? 'QUEEN RESCUED' : cleared ? 'RESCUE THE QUEEN' : 'FINAL ISLAND') : cleared ? 'ISLAND CLEARED' : unlocked ? 'SAIL HERE' : 'LOCKED'}</strong></button></div>; })}</div>
          <div ref={questBoatRef} className="quest-boat" role="img" style={{ left: `${Math.min(94, Math.max(5, 6 + questProgress * 0.88))}%` }} aria-label={`${vessel.name}; your boat has sailed ${Math.round(questProgress)} percent of the route`}><span>{vessel.icon}</span><small>{vessel.name.toUpperCase()}</small></div><span className="ocean-wave wave-one" aria-hidden="true">〰️</span><span className="ocean-wave wave-two" aria-hidden="true">〰️</span>
        </div></div>
        <footer className="ocean-adventure-footer"><span>{bossDefeated ? 'The queen is safe. You completed the rescue!' : pathComplete ? 'Every roadmap island is clear. The final rescue is ready!' : `${doneTasks}/${totalTasks} roadmap steps complete · ${Math.round(questProgress)}% sailed`}</span><span>Clear a week to sail onward · earn XP and monster badges</span><button type="button" className="catch-up-button" onClick={resumeQuest}><Compass size={14}/> Continue your journey</button></footer>
      </section>}
      {pathComplete && !bossDefeated && <section className="final-boss-card theme-card"><div className="final-boss-scene" aria-hidden="true"><span className="rescue-queen">👸</span><span className="rescue-monster">🐉</span><span className="rescue-spark">✦</span></div><div className="final-boss-copy"><span className="eyebrow"><Award size={13}/> FINAL RESCUE MISSION</span><h2>Save the queen from {bossName}</h2><p>Every island is clear. Show Aria what you learned and how you will use it in {degreeLabel} or your {roleLabel} journey to complete the rescue.</p><form onSubmit={defeatBoss}><label htmlFor="boss-reflection">Your rescue strategy <small>{bossReflection.trim().length}/80 minimum characters</small></label><textarea id="boss-reflection" minLength={80} maxLength={1200} required rows={3} value={bossReflection} onChange={(event) => setBossReflection(event.target.value)} placeholder="Explain one idea you learned, how you practised it, and how it will help you reach the queen…"/><button className="primary-button" disabled={bossLoading || bossReflection.trim().length < 80}>{bossLoading ? <Loader2 className="animate-spin" size={15}/> : <Sparkles size={15}/>} {bossLoading ? 'Entering rescue mission…' : user?.badges?.includes('Roadmap Legend') ? 'Rescue the queen · +50 XP' : 'Rescue the queen · +150 XP + Legend badge'}</button></form></div></section>}
      {bossDefeated && <section className="boss-victory-banner" role="status"><span>👸</span><div><b>Rescue complete — the queen is safe from {bossName}!</b><small>Queen rescue rewards saved to your profile. Your next quest run is yours to shape.</small></div></section>}

    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { BadgeCheck, Flame, Heart, Lightbulb, LockKeyhole, Medal, Shield, Sparkles, Swords, Timer, Trophy, Zap } from 'lucide-react';
import './Arena.css';
import './ArenaPowerups.css';
import './ArenaModes.css';
import './ArenaDaily.css';
import './ArenaReview.css';
import './ArenaAchievements.css';
import './ArenaVictory.css';

const BANKS = {
  technology: [
    ['What is the time complexity of binary search?', ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], 1],
    ['Which structure follows first-in, first-out order?', ['Stack', 'Tree', 'Queue', 'Heap'], 2],
    ['What does an HTTP 404 response mean?', ['Request succeeded', 'Resource was not found', 'Server is offline', 'Access is denied'], 1],
    ['Which Git command creates a new branch?', ['git branch feature', 'git push feature', 'git merge feature', 'git pull feature'], 0],
    ['Which React hook stores changing UI state?', ['useMemo', 'useState', 'useEffect', 'useId'], 1],
    ['What does SQL JOIN do?', ['Combines related rows from tables', 'Deletes duplicate rows', 'Encrypts a table', 'Sorts a database'], 0],
    ['Which structure is useful for checking balanced brackets?', ['Queue', 'Stack', 'Graph', 'Trie'], 1],
    ['What does an API primarily define?', ['A contract for software to communicate', 'A database backup', 'A CSS theme', 'A compiler'], 0],
  ],
  business: [
    ['Revenue minus cost of goods sold is called…', ['Net worth', 'Gross profit', 'Cash flow', 'Fixed cost'], 1],
    ['Which is a measurable goal?', ['Grow quickly', 'Improve service', 'Reduce response time by 20% this quarter', 'Be the best'], 2],
    ['What does a cash-flow statement track?', ['Cash entering and leaving', 'Brand colors', 'Employee titles', 'Market share only'], 0],
    ['A customer persona is mainly used to…', ['Represent a target user group', 'Set tax rates', 'Replace product testing', 'Forecast exact sales'], 0],
    ['What is a fixed cost?', ['A cost that changes per unit', 'A cost that stays stable over a range of output', 'A customer payment', 'A variable discount'], 1],
  ],
  science: [
    ['Why use a control group?', ['To provide a comparison', 'To guarantee a hypothesis', 'To remove all uncertainty', 'To increase sample bias'], 0],
    ['What makes a result reproducible?', ['Others can follow the method and get compatible results', 'It confirms a preferred belief', 'It uses a large font', 'It needs no recorded method'], 0],
    ['Why report measurement uncertainty?', ['It describes precision limits', 'It replaces the result', 'It hides the sample', 'It proves causation'], 0],
    ['What is a hypothesis?', ['A testable proposed explanation', 'A final proven fact', 'A measurement unit', 'A literature list'], 0],
    ['What should you do first with missing data?', ['Inspect amount and pattern of missingness', 'Replace everything with zero', 'Delete all records', 'Guess the intended values'], 0],
  ],
  humanities: [
    ['A strong claim should be supported by…', ['Relevant, verifiable evidence', 'Confidence alone', 'Repeated wording', 'A long introduction'], 0],
    ['Why compare sources that disagree?', ['To understand evidence and context', 'To hide uncertainty', 'To choose the shortest one', 'To avoid analysis'], 0],
    ['A useful research question is…', ['Focused and answerable with available evidence', 'As broad as possible', 'Already answered in its wording', 'Impossible to investigate'], 0],
    ['A good paraphrase should…', ['Use your own wording and cite the source', 'Change a few words only', 'Keep the same sentence structure', 'Remove attribution'], 0],
    ['Active listening includes…', ['Summarizing and checking understanding', 'Planning your reply only', 'Interrupting with advice', 'Changing the topic'], 0],
  ],
  design: [
    ['A prototype helps a team…', ['Test an idea early', 'Avoid feedback', 'Prove a product is finished', 'Prevent iteration'], 0],
    ['A usability test should ask people to…', ['Complete a realistic task', 'Follow exact click instructions', 'Rate colors only', 'Read the design rationale'], 0],
    ['Accessibility aims to…', ['Remove barriers for people with varied abilities', 'Use more colors', 'Require one device', 'Reduce keyboard support'], 0],
    ['A useful product metric is chosen based on…', ['The user outcome being evaluated', 'Which number is largest', 'Ease of inflation', 'Competitor dashboards'], 0],
    ['When user feedback conflicts, first…', ['Investigate patterns and underlying needs', 'Follow the loudest request', 'Ignore it all', 'Ship every suggestion'], 0],
  ],
  engineering: [
    ['Why include units in a calculation?', ['Check dimensional consistency', 'Lengthen the result', 'Replace assumptions', 'Avoid measurement'], 0],
    ['A manufacturing tolerance defines…', ['Allowed variation around a dimension', 'A paint finish', 'A purchase order', 'A maintenance date'], 0],
    ['A free-body diagram shows…', ['Forces acting on an object', 'Project costs', 'Lab attendance', 'Material colors'], 0],
    ['A prototype fails a load test. What next?', ['Record conditions, inspect causes, revise safely', 'Hide the result', 'Increase load immediately', 'Declare success by appearance'], 0],
    ['Why document design assumptions?', ['Others can review limits and update the design', 'It avoids testing', 'It guarantees no failure', 'It replaces calculations'], 0],
  ],
};
const EXPLANATIONS = {
  'What is the time complexity of binary search?': 'Binary search halves the remaining sorted search range each step, so its work grows logarithmically.',
  'Which structure follows first-in, first-out order?': 'A queue serves its earliest-added item first, like people waiting in a line.',
  'What does an HTTP 404 response mean?': 'A 404 response means the server could not find the requested resource.',
  'Which Git command creates a new branch?': 'git branch creates a branch pointer; switching to it is a separate operation.',
  'Which React hook stores changing UI state?': 'useState returns a state value and setter that schedules a render when updated.',
  'What does SQL JOIN do?': 'JOIN combines rows from related tables according to a matching condition.',
  'Which structure is useful for checking balanced brackets?': 'A stack tracks the latest unmatched opening bracket so closing brackets can be checked in reverse order.',
  'What does an API primarily define?': 'An API describes the operations and data formats that let software components communicate.',
  'Revenue minus cost of goods sold is called…': 'Gross profit measures revenue after direct production or service delivery costs.',
  'Which is a measurable goal?': 'A percentage and time period make the response measurable and time-bound.',
  'What does a cash-flow statement track?': 'It summarizes cash moving into and out of an organization over a period.',
  'A customer persona is mainly used to…': 'A persona summarizes a target user group to guide product and communication decisions.',
  'What is a fixed cost?': 'A fixed cost stays stable over a relevant output range, even as unit volume changes.',
  'Why use a control group?': 'A control provides a comparison condition that helps interpret an experiment’s results.',
  'What makes a result reproducible?': 'A clear method lets others repeat the work and check whether compatible results appear.',
  'Why report measurement uncertainty?': 'Uncertainty communicates the precision limits of a measurement or estimate.',
  'What is a hypothesis?': 'A hypothesis is a proposed explanation that can be checked against evidence.',
  'What should you do first with missing data?': 'Inspecting how much data is missing and why helps choose a defensible treatment.',
  'A strong claim should be supported by…': 'Relevant and verifiable evidence lets readers assess whether the claim is justified.',
  'Why compare sources that disagree?': 'Comparing evidence and context helps explain why interpretations differ.',
  'A useful research question is…': 'A focused question defines a manageable scope and evidence needs.',
  'A good paraphrase should…': 'A paraphrase uses original wording while still crediting the source of the idea.',
  'Active listening includes…': 'Summarizing and checking understanding confirms what the other person meant.',
  'A prototype helps a team…': 'A prototype makes an idea concrete so a team can test assumptions early.',
  'A usability test should ask people to…': 'A realistic task reveals whether people can use a design without being coached through it.',
  'Accessibility aims to…': 'Accessible design removes barriers for people with different abilities and interaction needs.',
  'A useful product metric is chosen based on…': 'A metric is useful when it measures an outcome tied to the question being evaluated.',
  'When user feedback conflicts, first…': 'Looking for patterns and underlying needs helps distinguish a one-off request from a broader problem.',
  'Why include units in a calculation?': 'Units expose incompatible quantities and help check that the calculation is dimensionally valid.',
  'A manufacturing tolerance defines…': 'Tolerance describes the permitted variation from a specified nominal dimension.',
  'A free-body diagram shows…': 'A free-body diagram isolates an object and marks the forces acting on it.',
  'A prototype fails a load test. What next?': 'Recording test conditions and inspecting the failure safely turns it into evidence for a revision.',
  'Why document design assumptions?': 'Documented assumptions let reviewers see the design’s limits and revisit them when conditions change.',
};
const categoryFor = (user) => {
  const text = `${user?.degree || ''} ${user?.targetRole || ''}`.toLowerCase();
  if (/design|ux|product/.test(text)) return 'design';
  if (/commerce|business|finance|marketing|mba|bba|account/.test(text)) return 'business';
  if (/science|research|medical|health|b\.sc|m\.sc|ph\.d/.test(text)) return 'science';
  if (/engineer|engineering|b\.tech|b\.e\./.test(text) && !/software|computer/.test(text)) return 'engineering';
  if (/arts|humanit|history|literature|law|teacher|social/.test(text)) return 'humanities';
  return 'technology';
};
const MONSTERS = ['The Bugbear', 'The Deadline Drake', 'The Logic Wraith', 'The Final Guardian'];
const freshRun = () => ({ round: 0, lives: 3, hp: 100, combo: 0, score: 0, seconds: 20, questions: [] });
const MODES = {
  classic: { title: 'Classic Quest', detail: '5 waves · 20 seconds · balanced boss fight', rounds: 5, seconds: 20, lives: 3, hp: 100, damage: 25, multiplier: 1 },
  blitz: { title: 'Blitz Trial', detail: '5 waves · 12 seconds · double points', rounds: 5, seconds: 12, lives: 3, hp: 100, damage: 25, multiplier: 2 },
  boss: { title: 'Dragon Gauntlet', detail: 'Longer route · tough dragon · prove your mastery', rounds: 8, seconds: 18, lives: 3, hp: 150, damage: 25, multiplier: 1.5 },
  daily: { title: 'Daily Trial', detail: 'New arena rules every day · beat your daily record', rounds: 5, seconds: 15, lives: 3, hp: 100, damage: 25, multiplier: 1.5 },
};
const ARENA_BADGES = [
  { id: 'arena-rookie', title: 'Arena Rookie', detail: 'Defeat your first arena boss.' },
  { id: 'dragon-slayer', title: 'Dragon Slayer', detail: 'Win the Dragon Gauntlet.' },
  { id: 'combo-champion', title: 'Combo Champion', detail: 'Answer three questions correctly in a row.' },
  { id: 'speed-demon', title: 'Speed Demon', detail: 'Score 500 points in Blitz Trial.' },
  { id: 'untouchable', title: 'Untouchable', detail: 'Win a battle without losing a heart.' },
  { id: 'daily-champion', title: 'Daily Champion', detail: 'Win the rotating Daily Trial.' },
];
const readArenaBadges = () => { try { const badges = JSON.parse(localStorage.getItem('safalpath-arena-badges') || '[]'); return Array.isArray(badges) ? badges : []; } catch { return []; } };
const shuffle = (items) => [...items].sort(() => Math.random() - 0.5);

export default function Arena() {
  const { user } = useAuth();
  const category = categoryFor(user);
  const questionBank = useMemo(() => BANKS[category] || BANKS.technology, [category]);
  const [run, setRun] = useState(freshRun);
  const [active, setActive] = useState(false);
  const [answerState, setAnswerState] = useState('');
  const [best, setBest] = useState(() => Number(localStorage.getItem('safalpath-arena-best')) || 0);
  const [wins, setWins] = useState(() => Number(localStorage.getItem('safalpath-arena-wins')) || 0);
  const [reward, setReward] = useState('');
  const [showVictory, setShowVictory] = useState(false);
  const [mode, setMode] = useState('classic');
  const [arenaBadges, setArenaBadges] = useState(readArenaBadges);
  const [newBadges, setNewBadges] = useState([]);
  const [mistakes, setMistakes] = useState([]);
  const todayKey = new Date().toISOString().slice(0, 10);
  const dailyBestKey = `safalpath-arena-daily-best-${todayKey}`;
  const [dailyBest, setDailyBest] = useState(() => Number(localStorage.getItem(dailyBestKey)) || 0);
  const dailyModifiers = [
    { name: 'Swift Current', detail: 'Faster rounds · 15 seconds · 1.5× score', seconds: 15, lives: 3, multiplier: 1.5 },
    { name: 'Glass Heart', detail: 'Only two hearts · 18 seconds · 2× score', seconds: 18, lives: 2, multiplier: 2 },
    { name: 'Second Wind', detail: 'Four hearts · 12 seconds · 1× score', seconds: 12, lives: 4, multiplier: 1 },
  ];
  const dayNumber = Math.floor(Date.now() / 86400000);
  const dailyModifier = dailyModifiers[dayNumber % dailyModifiers.length];
  const [powerups, setPowerups] = useState({ hint: 1, time: 1, shield: 1 });
  const [removedOptions, setRemovedOptions] = useState([]);
  const [shieldActive, setShieldActive] = useState(false);
  const questions = run.questions;
  const current = questions[run.round];

  const finish = (won, score, maxCombo, remainingLives) => {
    setActive(false);
    if (run.reviewMode) { setReward(won ? 'Rematch complete · missed concepts cleared' : 'Rematch finished · review the answers and try again'); return; }
    if (score > best) { setBest(score); localStorage.setItem('safalpath-arena-best', String(score)); }
    if (mode === 'daily' && score > dailyBest) { setDailyBest(score); localStorage.setItem(dailyBestKey, String(score)); }
    if (won) { const next = wins + 1; setWins(next); localStorage.setItem('safalpath-arena-wins', String(next)); setReward(next === 1 ? 'Arena Rookie' : next % 5 === 0 ? 'Guardian Slayer' : 'Victory Shard'); setShowVictory(true); }
    else setReward('Battle complete · your best run is saved');
    const earned = new Set(arenaBadges);
    if (won) earned.add('arena-rookie');
    if (won && mode === 'boss') earned.add('dragon-slayer');
    if (won && mode === 'daily') earned.add('daily-champion');
    if (maxCombo >= 3) earned.add('combo-champion');
    if (mode === 'blitz' && score >= 500) earned.add('speed-demon');
    if (won && remainingLives === run.maxLives) earned.add('untouchable');
    const updated = [...earned]; setNewBadges(updated.filter((id) => !arenaBadges.includes(id))); setArenaBadges(updated); localStorage.setItem('safalpath-arena-badges', JSON.stringify(updated));
  };
  const randomizeQuestion = ({ q, options, answer }) => { const ordered = shuffle(options.map((text, index) => ({ text, correct: index === answer }))); return { q, options: ordered.map((item) => item.text), answer: ordered.findIndex((item) => item.correct) }; };
  const start = () => { const rules = mode === 'daily' ? { ...MODES.daily, ...dailyModifier } : MODES[mode]; const rawQuestions = shuffle(questionBank); const chosen = Array.from({ length: Math.min(rules.rounds, rawQuestions.length) }, (_, index) => rawQuestions[index % rawQuestions.length]); const questions = chosen.map(([q, options, answer]) => randomizeQuestion({ q, options, answer })); const maxRounds = questions.length; const hp = mode === 'boss' ? maxRounds * rules.damage : rules.hp; setRun({ ...freshRun(), lives: rules.lives, hp, maxHp: hp, seconds: rules.seconds, roundSeconds: rules.seconds, maxRounds, maxLives: rules.lives, damage: rules.damage, multiplier: rules.multiplier, questions }); setAnswerState(''); setRemovedOptions([]); setPowerups({ hint: 1, time: 1, shield: 1 }); setShieldActive(false); setMistakes([]); setReward(''); setActive(true); };
  const startReview = () => { if (!mistakes.length) return; const questions = mistakes.map((item) => randomizeQuestion(item)); const maxRounds = questions.length; const hp = maxRounds * 25; setMode('classic'); setRun({ ...freshRun(), lives: 3, hp, maxHp: hp, seconds: 30, roundSeconds: 30, maxRounds, maxLives: 3, damage: 25, multiplier: 1, reviewMode: true, questions }); setAnswerState(''); setRemovedOptions([]); setPowerups({ hint: 1, time: 1, shield: 1 }); setShieldActive(false); setMistakes([]); setReward(''); setActive(true); };
  const usePowerup = (type) => {
    if (!active || answerState || !powerups[type]) return;
    setPowerups((items) => ({ ...items, [type]: items[type] - 1 }));
    if (type === 'hint') setRemovedOptions(shuffle(current.options.map((_, index) => index).filter((index) => index !== current.answer)).slice(0, 2));
    if (type === 'time') setRun((prev) => ({ ...prev, seconds: prev.seconds + 10 }));
    if (type === 'shield') setShieldActive(true);
  };
  const choose = (index) => {
    if (!active || answerState) return;
    const correct = index === current.answer;
    if (!correct) setMistakes((items) => [...items, { q: current.q, options: current.options, answer: current.answer, chosen: index < 0 ? 'Time expired' : current.options[index] }]);
    setAnswerState(correct ? 'correct' : shieldActive ? 'blocked' : 'wrong');
    const combo = correct ? run.combo + 1 : 0;
    const score = run.score + (correct ? Math.round((100 + Math.min(run.combo, 4) * 25) * run.multiplier) : 0);
    const maxCombo = Math.max(run.maxCombo || 0, combo);
    const hp = Math.max(0, run.hp - (correct ? run.damage : 0));
    const shieldBlocked = !correct && shieldActive;
    const lives = run.lives - (correct || shieldBlocked ? 0 : 1);
    window.setTimeout(() => {
      const round = run.round + 1;
      setShieldActive((activeShield) => activeShield && !shieldBlocked);
      setRemovedOptions([]);
      if (hp <= 0 || round >= run.maxRounds || lives <= 0) { setRun((prev) => ({ ...prev, round, hp, lives, combo, maxCombo, score })); finish(hp <= 0, score, maxCombo, lives); }
      else { setRun((prev) => ({ ...prev, round, hp, lives, combo, maxCombo, score, seconds: run.roundSeconds })); setAnswerState(''); }
    }, 650);
  };
  useEffect(() => {
    if (!active || answerState) return undefined;
    if (run.seconds === 0) { choose(-1); return undefined; }
    const timer = window.setInterval(() => setRun((prev) => ({ ...prev, seconds: Math.max(0, prev.seconds - 1) })), 1000);
    return () => window.clearInterval(timer);
  }, [active, answerState, run.round, run.seconds]);

  return <div className="arena-page space-y-6">
    {showVictory && <div className="dragon-victory-overlay" role="dialog" aria-modal="true" aria-labelledby="dragon-victory-title"><div className="dragon-victory-confetti" aria-hidden="true">{Array.from({ length: 34 }, (_, index) => <i key={index} style={{ left: `${(index * 37 + 7) % 100}%`, animationDelay: `${(index % 12) * 0.09}s`, backgroundColor: `hsl(${index * 37}, 82%, 65%)` }}/>)}</div><section className="dragon-victory-card"><button type="button" className="dragon-victory-close" onClick={() => setShowVictory(false)} aria-label="Close victory celebration">×</button><div className="dragon-victory-scene" aria-hidden="true"><span className="victory-queen">👸</span><span className="victory-dragon">🐉</span><span className="victory-crown">👑</span><span className="victory-firework">✦</span></div><span className="eyebrow"><Trophy size={14}/> FINAL BOSS DEFEATED</span><h2 id="dragon-victory-title">The dragon is down. The queen is free!</h2><p>You conquered the Guardian with {run.score.toLocaleString()} points. Your arena victory is saved on this device.</p><div className="dragon-victory-reward"><Sparkles size={16}/>{reward}</div>{newBadges.length > 0 && <div className="dragon-new-badges"><BadgeCheck size={15}/> New title: {newBadges.map((id) => ARENA_BADGES.find((badge) => badge.id === id)?.title).filter(Boolean).join(' · ')}</div>}<div className="dragon-victory-actions"><button className="primary-button" onClick={() => { setShowVictory(false); start(); }}><Swords size={15}/> Begin another quest</button><button className="secondary-button" onClick={() => setShowVictory(false)}>See my battle report</button></div></section></div>}
    <header className="arena-hero"><div><span className="eyebrow"><Swords size={14}/> SAFALPATH ARENA</span><h1>Enter the Skill Arena.</h1><p>Your degree-aware knowledge becomes your weapon. Pick a mode, protect your hearts, and build a battle streak through timed knowledge battles.</p><span className="arena-track"><Sparkles size={14}/> {user?.degree || 'Open learning'} · {user?.targetRole || 'Your career path'}</span></div><div className="arena-hero-figure" aria-hidden="true"><span>⚔️</span><i>✦</i></div></header>
    <section className="arena-stats"><article><Trophy/><b>{best}</b><small>Personal best</small></article><article><Shield/><b>{wins}</b><small>Victories</small></article><article><Flame/><b>{Math.min(wins, 7)}</b><small>Battle rank</small></article><article><Sparkles/><b>{dailyBest}</b><small>Today’s best</small></article></section>
    <section className="arena-achievement-board theme-card"><header><div><span className="eyebrow"><Medal size={13}/> ARENA QUEST BOARD</span><h2>Earn your battle titles.</h2><p>Achievements save on this device and unlock as your play style improves.</p></div><span className="arena-achievement-count">{arenaBadges.length}/{ARENA_BADGES.length} unlocked</span></header><div className="arena-achievement-grid">{ARENA_BADGES.map((badge) => { const unlocked = arenaBadges.includes(badge.id); return <article key={badge.id} className={unlocked ? 'unlocked' : ''}>{unlocked ? <BadgeCheck size={19}/> : <LockKeyhole size={18}/>}<span><b>{badge.title}</b><small>{badge.detail}</small></span>{newBadges.includes(badge.id) && <i>NEW</i>}</article>; })}</div></section>
    {!active ? <section className="arena-lobby theme-card"><div className="arena-monster-card"><span className="arena-monster" aria-hidden="true">{reward && reward.includes('complete') ? '🛡️' : '🐲'}</span><div><span className="eyebrow">{reward ? 'BATTLE REPORT' : 'NEXT OPPONENT'}</span><h2>{reward ? 'The arena remembers your courage.' : wins % 4 === 3 ? MONSTERS[3] : MONSTERS[wins % 3]}</h2><p>{reward ? `Run score: ${run.score} points. ${reward} unlocked.` : 'Choose a mode. Correct answers strike the monster; missed answers cost a heart. Dragon Gauntlet has a longer path and tougher final boss.'}</p>{reward && <b className="arena-reward"><Sparkles size={15}/> {reward}</b>}</div></div>{reward && mistakes.length > 0 && <details className="arena-review-panel"><summary>Review {mistakes.length} missed question{mistakes.length === 1 ? "" : "s"}</summary><ol>{mistakes.map((item, index) => <li key={`${index}-${item.q}`}><b>{item.q}</b><p><span>Your answer:</span> {item.chosen}</p><p><span>Best answer:</span> {item.options[item.answer]}</p><small>{EXPLANATIONS[item.q] || 'Review the underlying idea, then try a new example before your rematch.'}</small></li>)}</ol><button type="button" className="primary-button" onClick={startReview}><RefreshCw size={15}/> Practice missed questions</button></details>}<div className="arena-mode-picker"><span>CHOOSE YOUR MODE</span>{Object.entries(MODES).map(([id, option]) => <button type="button" className={mode === id ? 'selected' : ''} key={id} onClick={() => setMode(id)}><b>{option.title}</b><small>{id === 'daily' ? dailyModifier.detail : option.detail}</small></button>)}</div><div className="arena-lobby-footer"><span>🔥 Combo bonus · ⏱️ Timed rounds · 🏆 Personal best</span><button className="primary-button" onClick={start}><Swords size={16}/>{reward ? 'Fight again' : `Enter ${MODES[mode].title}`}</button></div></section> : <section className="arena-battle theme-card"><div className="arena-battle-top"><span>WAVE {run.round + 1} / {run.maxRounds}</span><span className={run.seconds <= 5 ? 'arena-time urgent' : 'arena-time'}><Zap size={15}/>{run.seconds}s</span><span className="arena-hearts">{Array.from({ length: run.maxLives }, (_, i) => <Heart key={i} size={18} fill={i < run.lives ? 'currentColor' : 'none'} className={i < run.lives ? 'alive' : ''}/>)}</span></div><div className="arena-enemy"><span className="arena-enemy-avatar">{run.round === run.maxRounds - 1 ? '🐉' : ['👾','🧌','🦇'][run.round % 3]}</span><div><b>{run.round === run.maxRounds - 1 ? MONSTERS[3] : run.hp <= 50 ? 'Monster is weakening!' : MONSTERS[run.round % 3]}</b><div className="arena-health"><i style={{ width: `${run.hp / run.maxHp * 100}%` }}/></div><small>{run.hp} / {run.maxHp} vitality</small></div><span className="arena-combo">{shieldActive ? '🛡️ SHIELD READY' : run.combo >= 2 ? `⚡ ${run.combo} COMBO` : `${run.score} pts`}</span></div><div className="arena-powerups"><span>POWER-UPS</span><button onClick={() => usePowerup('hint')} disabled={!powerups.hint || Boolean(answerState)}><Lightbulb size={15}/> Hint <small>{powerups.hint}</small></button><button onClick={() => usePowerup('time')} disabled={!powerups.time || Boolean(answerState)}><Timer size={15}/> +10 sec <small>{powerups.time}</small></button><button onClick={() => usePowerup('shield')} disabled={!powerups.shield || Boolean(answerState) || shieldActive}><Shield size={15}/> Shield <small>{powerups.shield}</small></button></div><article className="arena-question"><span>ROUND {run.round + 1} · {category.toUpperCase()} TRIAL</span><h2>{current?.q}</h2><div className="arena-options">{current?.options.map((option, index) => <button key={option} className={`${answerState && index === current.answer ? 'correct' : answerState === 'wrong' && index !== current.answer ? 'dimmed' : ''} ${removedOptions.includes(index) ? 'removed' : ''}`} onClick={() => choose(index)} disabled={Boolean(answerState) || removedOptions.includes(index)}><i>{String.fromCharCode(65 + index)}</i>{removedOptions.includes(index) ? 'Removed by hint' : option}</button>)}</div>{answerState && <p className={`arena-feedback ${answerState}`}>{answerState === 'correct' ? `Direct hit! The monster loses ${run.damage} vitality.` : answerState === 'blocked' ? 'Shield blocked the hit. Your heart is safe.' : 'The monster strikes back. Keep your guard up!'}</p>}</article></section>}
  </div>;
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Clock3, LockKeyhole, ShieldCheck, Sparkles, Trophy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { API, useAuth } from '../context/AuthContext';
import Celebration from '../components/Celebration';
import './IntegritySessions.css';

const BANK = {
  'JavaScript': [
    { q: 'What does Array.prototype.map() return?', options: ['A new array', 'The original array only', 'A number', 'A promise'], answer: 0, why: 'map creates a new array from each callback result.' },
    { q: 'Which declaration cannot be reassigned?', options: ['var', 'let', 'const', 'function'], answer: 2, why: 'A const binding cannot be reassigned.' },
    { q: 'What is typeof null in JavaScript?', options: ['null', 'undefined', 'object', 'number'], answer: 2, why: 'This is a long-standing JavaScript behavior.' },
    { q: 'Which method turns JSON text into a value?', options: ['JSON.stringify', 'JSON.parse', 'Object.fromEntries', 'Array.from'], answer: 1, why: 'JSON.parse reads JSON text into a JavaScript value.' },
    { q: 'What does Promise.all do when one promise rejects?', options: ['Waits forever', 'Rejects with that failure', 'Returns null', 'Retries automatically'], answer: 1, why: 'Promise.all rejects as soon as an input promise rejects.' },
  ],
  'React': [
    { q: 'Which hook stores component state?', options: ['useMemo', 'useState', 'useEffect', 'useRef'], answer: 1, why: 'useState stores state and provides a setter.' },
    { q: 'Why should list items have stable keys?', options: ['To style them', 'To help React match items between renders', 'To sort them', 'To avoid hooks'], answer: 1, why: 'Keys help React identify items when a list changes.' },
    { q: 'When does an effect with [] dependencies normally run?', options: ['After every render', 'After the initial mount', 'Before render', 'Never'], answer: 1, why: 'An empty dependency list runs the effect after mount.' },
    { q: 'What should a controlled input use?', options: ['value and onChange', 'Only defaultValue', 'Only a ref', 'innerHTML'], answer: 0, why: 'React state supplies value and onChange updates that state.' },
    { q: 'What does a React state setter do?', options: ['Mutates state immediately', 'Schedules a render with the new state', 'Reloads the page', 'Changes props'], answer: 1, why: 'State updates cause React to render with the updated value.' },
  ],
  'Web fundamentals': [
    { q: 'Which HTTP method is generally used to retrieve a resource?', options: ['POST', 'GET', 'PATCH', 'DELETE'], answer: 1, why: 'GET requests representation of a resource.' },
    { q: 'What does CSS flex-wrap: wrap allow?', options: ['Items to move onto another line', 'Text to become bold', 'A grid to become fixed', 'Elements to overlap'], answer: 0, why: 'Flex items can wrap onto additional lines when needed.' },
    { q: 'Which status code means a request succeeded?', options: ['301', '403', '200', '500'], answer: 2, why: '200 is the standard OK success status.' },
    { q: 'What does HTTPS add to HTTP?', options: ['Encryption in transit', 'Faster JavaScript', 'A database', 'Image compression'], answer: 0, why: 'HTTPS protects transport using TLS encryption.' },
    { q: 'Which HTML element is best for the main page content?', options: ['<main>', '<span>', '<b>', '<small>'], answer: 0, why: '<main> identifies the dominant content of a document.' },
  ],
  'Coding challenge': [
    { q: 'What is the average time complexity of looking up a value in a JavaScript Set?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 0, why: 'Set membership checks are expected constant time on average.' },
    { q: 'Which approach detects a repeated value in one pass with O(n) extra space?', options: ['Sort then scan', 'Track values in a Set', 'Compare every pair', 'Reverse the array'], answer: 1, why: 'A Set lets each value be checked and recorded in constant average time.' },
    { q: 'What does === compare in JavaScript?', options: ['Values after coercion', 'Value and type', 'Only object identity', 'Only strings'], answer: 1, why: 'Strict equality compares without converting operand types.' },
    { q: 'What is the time complexity of binary search on a sorted array?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: 1, why: 'Binary search halves the remaining search range each step.' },
  ],
  'Business & finance': [
    { q: 'What does a cash-flow statement mainly show?', options: ['Cash entering and leaving over a period', 'Only the company’s brand value', 'Future stock prices', 'Employee satisfaction'], answer: 0, why: 'A cash-flow statement summarizes operating, investing, and financing cash movements.' },
    { q: 'If fixed costs are unchanged, what happens to average fixed cost as output rises?', options: ['It falls', 'It rises', 'It stays equal to total fixed cost', 'It becomes revenue'], answer: 0, why: 'The same fixed cost is spread across more units.' },
    { q: 'What is a customer interview best used for?', options: ['Testing assumptions about a real need', 'Proving every idea is correct', 'Replacing all market research', 'Setting a final price without evidence'], answer: 0, why: 'Customer interviews help investigate needs and assumptions; they do not prove every claim.' },
    { q: 'What does gross profit generally equal?', options: ['Revenue minus cost of goods sold', 'Assets minus liabilities', 'Cash received minus all taxes', 'Revenue plus operating costs'], answer: 0, why: 'Gross profit is revenue less the direct cost of goods or services sold.' },
    { q: 'Which is the clearest measurable business objective?', options: ['Improve everything soon', 'Increase repeat purchases by 8% this quarter', 'Become the best company', 'Make customers happier somehow'], answer: 1, why: 'A useful objective names an outcome, a measurable target, and a time period.' },
  ],
  'Science & research': [
    { q: 'What is a control group used for in an experiment?', options: ['To provide a comparison condition', 'To guarantee a hypothesis is true', 'To remove the need for measurement', 'To choose the desired result'], answer: 0, why: 'A control condition helps compare outcomes against the tested intervention.' },
    { q: 'A result is reproducible when…', options: ['Other researchers can follow the method and obtain compatible results', 'It confirms the researcher’s expectations', 'It appears in one large sample only', 'It needs no recorded method'], answer: 0, why: 'Clear methods let others check whether findings hold under repeated work.' },
    { q: 'Why report uncertainty with a measurement?', options: ['It shows the limits of precision', 'It makes the result less scientific', 'It hides the sample size', 'It replaces the result'], answer: 0, why: 'Uncertainty describes how precise a measurement or estimate is.' },
    { q: 'Which is the best first step when a dataset has missing values?', options: ['Inspect how much is missing and why', 'Replace every value with zero', 'Delete the entire dataset', 'Choose values that support the claim'], answer: 0, why: 'Inspecting missingness helps choose a defensible analysis approach.' },
    { q: 'What is a primary research source?', options: ['An original study or dataset', 'A summary blog about a study', 'An encyclopedia entry', 'A product advertisement'], answer: 0, why: 'Primary sources present original research, evidence, or data.' },
  ],
  'Writing & society': [
    { q: 'Which claim is most clearly supported by evidence?', options: ['A claim linked to a relevant, verifiable source', 'A claim repeated many times', 'A claim that sounds confident', 'A claim with no explanation'], answer: 0, why: 'Evidence should be relevant and traceable to a credible source.' },
    { q: 'What should a strong paragraph usually do?', options: ['Develop one central idea with evidence', 'Introduce unrelated claims', 'Avoid transitions', 'Repeat the title'], answer: 0, why: 'A focused paragraph connects a central point to supporting evidence.' },
    { q: 'Why compare sources that disagree?', options: ['To understand evidence, context, and differing interpretations', 'To hide inconvenient evidence', 'To select the shortest source', 'To avoid explaining uncertainty'], answer: 0, why: 'Comparison helps reveal context and where interpretations differ.' },
    { q: 'A good paraphrase should…', options: ['Restate the idea in your own words and cite the source', 'Change only a few words without citation', 'Keep the same sentence structure', 'Remove the original meaning'], answer: 0, why: 'Paraphrasing requires your own wording and attribution.' },
    { q: 'What is a useful research question?', options: ['Focused enough to investigate with available evidence', 'So broad it includes every topic', 'A question with its answer assumed', 'A question that cannot be examined'], answer: 0, why: 'A focused question makes the scope and evidence needs manageable.' },
  ],
  'Design & product': [
    { q: 'What is a prototype primarily for?', options: ['Exploring and testing an idea early', 'Proving the final product is complete', 'Replacing user feedback', 'Preventing iteration'], answer: 0, why: 'Prototypes make assumptions tangible so they can be tested and improved.' },
    { q: 'Which is a useful usability test prompt?', options: ['Ask the participant to complete a realistic task', 'Tell them which button to click', 'Ask if the design is beautiful only', 'Explain the correct answer first'], answer: 0, why: 'Task-based testing shows whether a person can use the design naturally.' },
    { q: 'What does accessibility design aim to do?', options: ['Make experiences usable by people with varied abilities', 'Use more colors everywhere', 'Reduce keyboard support', 'Require one specific device'], answer: 0, why: 'Accessibility removes barriers across different abilities and ways of interacting.' },
    { q: 'A product metric should be selected based on…', options: ['The user outcome or business question being evaluated', 'Which number is largest', 'How easy it is to inflate', 'What competitors display only'], answer: 0, why: 'Metrics should connect to a meaningful goal and be interpreted in context.' },
    { q: 'When user feedback conflicts, what is a useful next step?', options: ['Look for patterns and investigate the underlying needs', 'Follow the loudest comment automatically', 'Ignore all feedback', 'Ship every requested feature'], answer: 0, why: 'Underlying needs and repeated patterns help prioritize appropriately.' },
  ],
  'Teaching & learning': [
    { q: 'Which check best shows whether learners can apply a concept?', options: ['A new example that requires using the concept', 'Repeating the definition only', 'Attendance alone', 'A decorative poster'], answer: 0, why: 'Transfer to a new example shows application beyond memorization.' },
    { q: 'What is formative feedback?', options: ['Feedback during learning that helps improve next attempts', 'Only a final grade', 'A public ranking', 'A fixed lesson plan'], answer: 0, why: 'Formative feedback guides learning while there is time to act on it.' },
    { q: 'Why use more than one way to explain a difficult idea?', options: ['Learners can connect through different examples or representations', 'It removes the need for practice', 'It makes every learner identical', 'It replaces clear learning goals'], answer: 0, why: 'Multiple representations can make the same concept easier to access.' },
    { q: 'Which is a constructive response to a learner’s mistake?', options: ['Identify the step that went off track and offer a next try', 'Label the learner as incapable', 'Ignore the mistake', 'Give the answer without explanation'], answer: 0, why: 'Specific feedback focuses on the work and supports improvement.' },
    { q: 'What does spaced practice involve?', options: ['Revisiting material across separate sessions', 'Cramming only once', 'Studying several subjects at the same second', 'Skipping retrieval practice'], answer: 0, why: 'Spacing practice over time supports durable recall.' },
  ],
  'Engineering & quantitative': [
    { q: 'Why include units in an engineering calculation?', options: ['To check that quantities are dimensionally consistent', 'To make the result look longer', 'To avoid checking assumptions', 'To replace measurements'], answer: 0, why: 'Units help catch incompatible quantities and calculation mistakes.' },
    { q: 'What is a tolerance in a manufactured part?', options: ['The permitted variation from a specified dimension', 'The part’s color', 'A maintenance schedule', 'A purchase order'], answer: 0, why: 'Tolerance defines acceptable variation around a nominal measurement.' },
    { q: 'A prototype fails a load test. What should happen next?', options: ['Record the conditions, inspect likely causes, and revise safely', 'Hide the result', 'Increase the load immediately without review', 'Declare success from appearance'], answer: 0, why: 'Evidence-based, safe iteration uses the failure conditions to guide a revised test.' },
    { q: 'What does a free-body diagram help you do?', options: ['Show the forces acting on an object', 'Estimate the project budget', 'Choose a paint color', 'Record lab attendance'], answer: 0, why: 'Free-body diagrams isolate an object and represent forces for analysis.' },
    { q: 'Why document assumptions in a design?', options: ['So others can review limits and update the design when conditions change', 'To avoid testing', 'To guarantee no failure', 'To replace calculations'], answer: 0, why: 'Visible assumptions make a design easier to evaluate and maintain.' },
  ],
  'Study skills & communication': [
    { q: 'Which approach usually helps long-term recall?', options: ['Retrieval practice with spaced review', 'Rereading once only', 'Highlighting every sentence', 'Studying without breaks indefinitely'], answer: 0, why: 'Trying to recall information and revisiting it over time strengthens learning.' },
    { q: 'What makes a weekly study plan realistic?', options: ['It includes priorities, available time, and breaks', 'It schedules every minute with no rest', 'It assumes every task takes no time', 'It ignores deadlines'], answer: 0, why: 'A usable plan reflects actual time and includes recovery.' },
    { q: 'Which is an example of active listening?', options: ['Summarize what you heard and check your understanding', 'Interrupt to give advice', 'Plan your reply while ignoring details', 'Change the subject immediately'], answer: 0, why: 'Summarizing and checking understanding helps ensure you heard the other person.' },
    { q: 'When a task feels too large, what is a helpful first move?', options: ['Break it into a concrete 10–20 minute step', 'Wait until it feels easy', 'Add more tasks to the list', 'Skip planning'], answer: 0, why: 'A small next action reduces friction and makes progress visible.' },
    { q: 'What makes feedback easier to act on?', options: ['A specific observation and one clear next step', 'A personal label', 'An unclear score only', 'A comparison with unrelated people'], answer: 0, why: 'Specific, actionable feedback points to something the learner can change.' },
  ],
};
const categoriesFor = (user) => {
  const degree = String(user?.degree || '').toLowerCase(); const role = String(user?.targetRole || '').toLowerCase();
  const available = ['Study skills & communication'];
  if (/software|developer|data scientist|data analyst|machine learning|qa|devops|cyber|computer|bca|mca/.test(`${degree} ${role}`)) available.push('JavaScript', 'React', 'Web fundamentals', 'Coding challenge');
  if (/commerce|b\.com|bba|mba|finance|account|business|marketing|product manager/.test(`${degree} ${role}`)) available.push('Business & finance');
  if (/b\.sc|m\.sc|science|ph\.d|doctorate|research|healthcare|medical/.test(`${degree} ${role}`)) available.push('Science & research');
  if (/b\.a|m\.a|humanities|history|literature|social|law|policy|teacher|educator/.test(`${degree} ${role}`)) available.push('Writing & society', 'Teaching & learning');
  if (/design|ux|product/.test(`${degree} ${role}`)) available.push('Design & product');
  if (/engineer|engineering|b\.tech|b\.e\.|m\.tech|m\.e\./.test(`${degree} ${role}`) && !/software|computer|developer/.test(role)) available.push('Engineering & quantitative');
  if (available.length === 1) available.push('Writing & society', 'Business & finance', 'Science & research');
  return [...new Set(available)];
};
const DURATION = 10 * 60;
const prettyTime = (seconds) => `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
const shuffled = (items) => { const result = [...items]; for (let i = result.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [result[i], result[j]] = [result[j], result[i]]; } return result; };
const shuffleAssessment = (items) => {
  const coding = items.filter((item) => item.kind === 'coding');
  const quiz = items.filter((item) => item.kind !== 'coding').map((item) => { const options = shuffled(item.options); return { ...item, options, answer: options.indexOf(item.options[item.answer]) }; });
  return [...shuffled(quiz), ...coding];
};
const CODING_TASK = { kind: 'coding', q: 'Coding problem: Valid Palindrome', why: 'A two-pointer scan compares matching characters from both ends.' };
const CODING_STARTERS = {
  javascript: `function isPalindrome(text) {\n  // Ignore punctuation and letter case.\n}\n\nconsole.log(isPalindrome("A man, a plan, a canal: Panama"));`,
  python: `def is_palindrome(text):\n    # Ignore punctuation and letter case.\n    pass\n\nprint(str(is_palindrome("A man, a plan, a canal: Panama")).lower())`,
  cpp: `#include <bits/stdc++.h>\nusing namespace std;\nbool isPalindrome(const string& text) {\n    // Ignore punctuation and letter case.\n    return false;\n}\nint main() { cout << boolalpha << isPalindrome("A man, a plan, a canal: Panama"); }`,
  java: `class Main {\n  static boolean isPalindrome(String text) {\n    // Ignore punctuation and letter case.\n    return false;\n  }\n  public static void main(String[] args) { System.out.print(isPalindrome("A man, a plan, a canal: Panama")); }\n}`
};
const CODING_STARTER = CODING_STARTERS.javascript;
const CODING_LANGUAGES = [{ id: 'javascript', label: 'JavaScript · Node 18' }, { id: 'python', label: 'Python 3' }, { id: 'cpp', label: 'C++ · GNU 10.2' }, { id: 'java', label: 'Java 15' }];

export default function Assessment() {
  const navigate = useNavigate(); const { syncUser, user } = useAuth();
  const availableCategories = useMemo(() => categoriesFor(user), [user?.degree, user?.targetRole]);
  const [category, setCategory] = useState(() => categoriesFor(user)[0]); const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState({}); const [current, setCurrent] = useState(0);
  const [codingCode, setCodingCode] = useState(CODING_STARTER); const [codingPassed, setCodingPassed] = useState(false); const [codingRunning, setCodingRunning] = useState(false); const [codingOutput, setCodingOutput] = useState('');
  const [codingLanguage, setCodingLanguage] = useState('javascript');
  const [seconds, setSeconds] = useState(DURATION); const [warnings, setWarnings] = useState(0); const [finished, setFinished] = useState(false); const [fullscreenActive, setFullscreenActive] = useState(false);
  const [rewardXp, setRewardXp] = useState(0); const [saveError, setSaveError] = useState(''); const [showReview, setShowReview] = useState(false); const [returnSeconds, setReturnSeconds] = useState(8); const finishStarted = useRef(false);
  const [celebrating, setCelebrating] = useState(false);
  const [sessionQuestions, setSessionQuestions] = useState(null); const [rulesAccepted, setRulesAccepted] = useState(false); const [integrityStatus, setIntegrityStatus] = useState('clear');
  const warningCountRef = useRef(0); const lastWarningAtRef = useRef(0);
  const questionBank = useMemo(() => category === 'Coding challenge' ? [...BANK[category], CODING_TASK] : BANK[category], [category]);
  const questions = (started || finished) && sessionQuestions ? sessionQuestions : questionBank;
  useEffect(() => { if (!availableCategories.includes(category)) setCategory(availableCategories[0]); }, [availableCategories, category]);
  const finish = useCallback(async (forceFlagged = false) => {
    if (finishStarted.current) return;
    const warningsAtFinish = Math.max(warnings, warningCountRef.current, forceFlagged ? 3 : 0);
    const attemptStatus = warningsAtFinish >= 3 ? 'flagged' : 'clear';
    finishStarted.current = true; setStarted(false); setFinished(true); setCelebrating(true);
    setIntegrityStatus(attemptStatus);
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    const score = questions.reduce((sum, item, index) => sum + (item.kind === 'coding' ? (codingPassed ? 1 : 0) : answers[index] === item.answer ? 1 : 0), 0);
    try { const { data } = await API.post('/user/assessment/complete', { category, score, total: questions.length, warnings: warningsAtFinish }); syncUser(data.user, data.levelInfo); setIntegrityStatus(data.integrityStatus || attemptStatus); setRewardXp((data.xpAwarded || 0) + (data.weeklyXpAwarded || 0)); }
    catch (err) { setSaveError(err.response?.data?.error || 'Your score is ready, but progress could not sync.'); }
  }, [answers, category, codingPassed, questions, syncUser, warnings]);
  useEffect(() => { if (!started || finished) return undefined; const id = setInterval(() => setSeconds((n) => { if (n <= 1) { clearInterval(id); setTimeout(finish, 0); return 0; } return n - 1; }), 1000); return () => clearInterval(id); }, [started, finished, finish]);
  useEffect(() => {
    if (!started || finished) return undefined;
    const warn = (reason) => {
      const now = Date.now(); if (now - lastWarningAtRef.current < 1400) return;
      lastWarningAtRef.current = now; warningCountRef.current += 1;
      const next = warningCountRef.current; setWarnings(next);
      if (next >= 3) setTimeout(() => finish(true), 0);
      return reason;
    };
    const visibility = () => { if (document.hidden) warn('tab switch'); };
    const fullscreen = () => { const active = Boolean(document.fullscreenElement); setFullscreenActive(active); if (!active && started) warn('fullscreen exit'); };
    const guard = (event) => { event.preventDefault(); warn(`blocked ${event.type}`); };
    const keys = (event) => { if ((event.ctrlKey || event.metaKey) && ['c', 'v', 'x', 'p'].includes(event.key.toLowerCase())) guard(event); };
    document.addEventListener('visibilitychange', visibility); document.addEventListener('fullscreenchange', fullscreen);
    document.addEventListener('copy', guard); document.addEventListener('cut', guard); document.addEventListener('paste', guard);
    document.addEventListener('contextmenu', guard); document.addEventListener('keydown', keys);
    return () => { document.removeEventListener('visibilitychange', visibility); document.removeEventListener('fullscreenchange', fullscreen); document.removeEventListener('copy', guard); document.removeEventListener('cut', guard); document.removeEventListener('paste', guard); document.removeEventListener('contextmenu', guard); document.removeEventListener('keydown', keys); };
  }, [started, finished, finish]);
  const begin = async () => { if (!rulesAccepted) return; const session = shuffleAssessment(questionBank); setSessionQuestions(session); setAnswers({}); setCurrent(0); setSeconds(DURATION); setWarnings(0); warningCountRef.current = 0; lastWarningAtRef.current = 0; setIntegrityStatus('clear'); setFinished(false); setShowReview(false); setSaveError(''); setRewardXp(0); setCodingLanguage('javascript'); setCodingCode(CODING_STARTER); setCodingPassed(false); setCodingOutput(''); finishStarted.current = false; setStarted(true); try { await document.documentElement.requestFullscreen?.(); setFullscreenActive(Boolean(document.fullscreenElement)); } catch { setFullscreenActive(false); /* Some browser environments disallow fullscreen. */ } };
  const runCodingTask = async () => {
    setCodingRunning(true); setCodingOutput('Running sample test…'); setCodingPassed(false);
    try {
      const { data } = await API.post('/ai/run-code', { language: codingLanguage, code: codingCode, stdin: '', problemTitle: 'Assessment: Valid Palindrome', expectedOutput: 'true' }, { timeout: 12000 });
      const passed = data.exitCode === 0 && !data.stderr && data.passedTest === true;
      setCodingPassed(passed); setCodingOutput(passed ? `Accepted · output: ${String(data.stdout || '').trim()}` : (data.stderr || `Output: ${data.stdout || '(no output)'} · expected: true`));
    } catch (err) { setCodingOutput(err.response?.data?.error || 'Could not run the sample. Check your code and try again.'); }
    finally { setCodingRunning(false); }
  };
  const leave = async () => { if (started && !finished) { if (!window.confirm('End this assessment now? The attempt will be recorded as flagged and will not earn XP.')) return; await finish(true); } if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); navigate('/dashboard'); };
  useEffect(() => {
    if (!finished || showReview) return undefined;
    setReturnSeconds(8); let remaining = 8;
    const timer = setInterval(() => { remaining -= 1; setReturnSeconds(remaining); if (remaining <= 0) { clearInterval(timer); navigate('/dashboard'); } }, 1000);
    return () => clearInterval(timer);
  }, [finished, showReview, navigate]);
  const score = questions.reduce((sum, item, index) => sum + (item.kind === 'coding' ? (codingPassed ? 1 : 0) : answers[index] === item.answer ? 1 : 0), 0);
  const percent = Math.round(score / questions.length * 100);

  return <div className={`assessment-page space-y-6 ${started ? 'is-taking-assessment' : ''}`}>
    {celebrating && <Celebration title={percent >= 80 ? 'Brilliant assessment!' : 'Assessment complete!'} message={`${score}/${questions.length} correct${rewardXp ? ` · +${rewardXp} XP` : ''}`} onClose={() => setCelebrating(false)} />}
    {!started && !finished && <div className="assessment-intro-heading"><div><span className="eyebrow"><ShieldCheck size={14}/> SAFALPATH ASSESSMENTS</span><h1 className="page-title">A focused skills check.</h1><p className="page-subtitle">Timed questions, clear explanations, and a protected session to help you practise under assessment conditions.</p></div><button className="assessment-back-button" onClick={leave}><ArrowLeft size={15}/> Back to dashboard</button></div>}
    {!started && !finished && <section className="assessment-intro theme-card"><div className="assessment-lock-icon"><LockKeyhole size={23}/></div><div className="assessment-intro-copy"><h2>A 10-minute skills check for your path</h2><p>Topics adapt to your degree and target role. Answer five questions, one at a time, then review explanations.</p></div><label>Assessment topic<select value={category} onChange={(e) => setCategory(e.target.value)}>{availableCategories.map((item) => <option key={item}>{item}</option>)}</select></label><ul className="assessment-rules"><li><Clock3 size={15}/> 10-minute countdown</li><li><ShieldCheck size={15}/> Fullscreen with warning cooldown</li><li><Sparkles size={15}/> Question and answer order changes each attempt</li><li><AlertTriangle size={15}/> Three warnings end the attempt without XP</li></ul><label className="assessment-integrity-accept"><input type="checkbox" checked={rulesAccepted} onChange={(event) => setRulesAccepted(event.target.checked)}/><span>I understand focus events are recorded and that this browser practice mode cannot prevent help from another device.</span></label><button className="primary-button" disabled={!rulesAccepted} onClick={begin}><Sparkles size={16}/> Begin protected practice</button><small className="assessment-disclaimer">Fullscreen, focus and clipboard controls discourage switching; they are not secure remote proctoring. Questions and choices are shuffled for each attempt.</small></section>}
    {started && <main className="assessment-focus-screen"><header className="assessment-focus-header"><button onClick={leave}><ArrowLeft size={16}/> Dashboard</button><span><LockKeyhole size={15}/> {fullscreenActive ? 'Protected session' : 'Focus session'} · {category}</span><b className={seconds < 60 ? 'urgent' : ''}><Clock3 size={16}/> {prettyTime(seconds)}</b></header><section className="assessment-room theme-card" onCopy={(e) => e.preventDefault()} onCut={(e) => e.preventDefault()} onPaste={(e) => e.preventDefault()} onContextMenu={(e) => e.preventDefault()}><div className="assessment-progress"><span>QUESTION {String(current + 1).padStart(2, '0')} <i>OF {questions.length}</i></span><div><i style={{width:`${(current + 1) / questions.length * 100}%`}}/></div></div>{warnings > 0 && <p className="assessment-warning"><AlertTriangle size={15}/> Focus warning {warnings} of 3. Returning to the assessment is recorded.</p>}<article className="assessment-question"><span>{category.toUpperCase()} · QUESTION {current + 1}</span><h1>{questions[current].q}</h1>{questions[current].kind === 'coding' ? <div className="assessment-code-task"><p>Implement a function that checks whether a string is a palindrome. Ignore letter case and non-alphanumeric characters. Sample: <code>"A man, a plan, a canal: Panama"</code> should print <code>true</code>.</p><label className="assessment-code-language">Code language<select value={codingLanguage} onChange={(event) => { const language = event.target.value; setCodingLanguage(language); setCodingCode(CODING_STARTERS[language]); setCodingPassed(false); setCodingOutput(''); }}>{CODING_LANGUAGES.map((language) => <option key={language.id} value={language.id}>{language.label}</option>)}</select></label><textarea aria-label="Coding assessment editor" value={codingCode} onChange={(event) => { setCodingCode(event.target.value); setCodingPassed(false); setCodingOutput(''); }} spellCheck={false}/><div className="assessment-code-actions"><button className="secondary-button" onClick={() => { setCodingCode(CODING_STARTERS[codingLanguage]); setCodingPassed(false); setCodingOutput(''); }}>Reset starter</button><button className="primary-button" disabled={codingRunning} onClick={runCodingTask}><CheckCircle2 size={15}/>{codingRunning ? 'Running sample…' : 'Run sample test'}</button>{codingPassed && <b>Sample passed</b>}</div>{codingOutput && <pre className={codingPassed ? 'assessment-code-output passed' : 'assessment-code-output'} role="status">{codingOutput}</pre>}</div> : <div className="assessment-options">{questions[current].options.map((option, index) => <button key={option} onClick={() => setAnswers((a) => ({...a, [current]: index}))} className={answers[current] === index ? 'selected' : ''}><i>{String.fromCharCode(65 + index)}</i>{option}</button>)}</div>}</article><footer className="assessment-controls"><button className="secondary-button" disabled={!current} onClick={() => setCurrent((n) => n - 1)}><ArrowLeft size={15}/> Previous</button><span>{Object.keys(answers).length} answered · {codingPassed ? 'Coding test passed' : category === 'Coding challenge' ? 'Coding test required' : ''} · {warnings} warnings</span>{current < questions.length - 1 ? <button className="primary-button" onClick={() => setCurrent((n) => n + 1)}>Next question <ArrowRight size={15}/></button> : <button className="primary-button" disabled={questions[current].kind === 'coding' && !codingPassed} onClick={finish}>Submit assessment <CheckCircle2 size={15}/></button>}</footer></section></main>}
    {finished && <section className="assessment-results theme-card"><div className="assessment-result-icon"><Trophy size={28}/></div><span className="eyebrow">ASSESSMENT {integrityStatus === 'flagged' ? 'FLAGGED' : 'COMPLETE'}</span><h2>{integrityStatus === 'flagged' ? 'Practice attempt ended.' : percent >= 80 ? 'Strong work.' : 'Good practice.'}</h2><p>You scored <b>{score} of {questions.length}</b> in {category}. {warnings ? `${warnings} focus warning${warnings === 1 ? '' : 's'} recorded.` : 'No focus changes recorded.'}</p>{integrityStatus === 'flagged' ? <div className="assessment-flagged-result"><AlertTriangle size={16}/> Attempt saved for your history. Focus rules reached their warning limit, so no XP or completion badge was awarded. You can review answers and try again.</div> : rewardXp > 0 && <div className="assessment-reward-earned"><Sparkles size={16}/> +{rewardXp} XP earned · progress saved to your profile</div>}{saveError && <p className="inline-error">{saveError}</p>}<div className="assessment-result-actions"><button className="primary-button" onClick={leave}>Return to dashboard ({returnSeconds})</button><button className="secondary-button" onClick={() => setShowReview((value) => !value)}>{showReview ? 'Hide answer review' : 'Review answers'}</button></div>{showReview && <div className="assessment-review">{questions.map((item, index) => <article key={item.q} className={item.kind === 'coding' ? (codingPassed ? 'correct' : 'incorrect') : answers[index] === item.answer ? 'correct' : 'incorrect'}><b>{index + 1}. {item.q}</b>{item.kind === 'coding' ? <><p>{codingPassed ? 'Sample test passed' : 'Sample test not passed'}</p><small>{item.why}</small></> : <><p><CheckCircle2 size={14}/> Correct answer: {item.options[item.answer]}</p><small>{item.why}</small></>}</article>)}</div>}</section>}
  </div>;
}

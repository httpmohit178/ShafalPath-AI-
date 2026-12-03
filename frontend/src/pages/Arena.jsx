import { useEffect, useMemo, useRef, useState } from 'react';
import { API, useAuth } from '../context/AuthContext';
import { BadgeCheck, BookOpen, ChevronLeft, ChevronRight, Compass, Film, Flame, Heart, Loader2, LockKeyhole, MapPin, Medal, RefreshCw, RotateCcw, Shield, Shuffle, Skull, Sparkles, Swords, Trophy, Volume2, VolumeX, Zap } from 'lucide-react';
import { playArenaSound, startArenaMusic, stopArenaMusic, unlockArenaAudio } from '../lib/arenaAudio';
import { DEGREE_PRESETS } from '../lib/roleProfile';
import { ArenaIconSvg, BossMonsterSvg, CompanionSvg, KingHeroSvg, PlayableHeroSvg, QueenSvg, RealmRelicSvg } from '../components/ArenaArt';
import ArenaVideoCutscene, { ArenaDuelCanvas, ArenaMapCanvas, RealmMiniMap } from '../components/ArenaCutscenes';
import './Arena.css';
import './ArenaJungle.css';
import './ArenaStory.css';
import './ArenaModes.css';
import './ArenaDaily.css';
import './ArenaReview.css';
import './ArenaAchievements.css';
import './ArenaVictory.css';
import './ArenaMobile.css';
import './ArenaEnhanced.css';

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
  medical: [
    ['ST elevation in ECG leads II, III, and aVF primarily points to which infarction territory?', ['Inferior wall (Right Coronary Artery)', 'Anterior wall (LAD artery)', 'Isolated lateral wall (LCx)', 'Posterior cerebellum'], 0],
    ['Which receptor mediates airway bronchodilation in beta-2 agonist therapy like salbutamol?', ['Beta-2 adrenergic receptors', 'Alpha-1 adrenergic receptors', 'Muscarinic M3 receptors', 'Histamine H1 receptors'], 0],
    ['What is the immediate first-line antidote for acute opioid-induced respiratory depression?', ['Naloxone', 'Flumazenil', 'N-acetylcysteine', 'Protamine sulfate'], 0],
    ['Why are non-selective beta-blockers contraindicated in severe bronchial asthma?', ['Unopposed beta-2 blockade can precipitate bronchospasm', 'They trigger acute hypokalemia', 'They accelerate gastric emptying', 'They block hemoglobin oxygenation directly'], 0],
    ['Which shock pattern presents with raised JVP/PCWP and severely reduced cardiac output?', ['Cardiogenic shock', 'Hypovolemic shock', 'Anaphylactic shock', 'Neurogenic shock'], 0],
    ['Damage to which cranial nerve deviates the uvula AWAY from the lesion side?', ['Vagus nerve (CN X)', 'Optic nerve (CN II)', 'Trochlear nerve (CN IV)', 'Abducens nerve (CN VI)'], 0],
    ['Which lab test is standard for titrating unfractionated heparin anticoagulation?', ['aPTT (Activated Partial Thromboplastin Time)', 'Serum bilirubin', 'HbA1c', 'Alkaline phosphatase'], 0],
    ['Early N-acetylcysteine in paracetamol overdose works primarily by replenishing…', ['Hepatic glutathione stores', 'Pancreatic lipase', 'Renal bicarbonate', 'Alveolar surfactant'], 0],
  ],
  law: [
    ['In legal IRAC methodology, what does the "R" represent?', ['Stating the governing statutory rule or binding precedent', 'Requesting an adjournment', 'Rejecting witness affidavits', 'Recording court fees'], 0],
    ['What distinguishes ratio decidendi from obiter dicta in a judgment?', ['Ratio is the binding legal principle essential to deciding the case', 'Obiter binds every higher court permanently', 'Ratio refers only to courtroom etiquette', 'Neither influences common law'], 0],
    ['Why is an agreement procured by coercion legally "voidable" rather than valid?', ['The aggrieved party may elect to rescind or affirm the contract', 'It automatically converts into a tax penalty', 'It removes court jurisdiction', 'Only oral contracts are enforceable'], 0],
    ['What is the primary role of an indemnity clause in commercial drafting?', ['Allocate compensation obligation for specified third-party claims or losses', 'Cancel all statutory compliance', 'Prevent signatures', 'Waive notice periods automatically'], 0],
    ['Civil liability disputes normally apply which standard of proof?', ['Preponderance of probabilities', 'Proof beyond a reasonable doubt', 'Purely discretionary conjecture', 'Unanimous jury verdict only'], 0],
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
  'ST elevation in ECG leads II, III, and aVF primarily points to which infarction territory?': 'Leads II, III, and aVF inspect the inferior diaphragmatic wall of the heart, supplied predominantly by the Right Coronary Artery.',
  'Which receptor mediates airway bronchodilation in beta-2 agonist therapy like salbutamol?': 'Beta-2 receptors on bronchial smooth muscle elevate cAMP and relax constricted airways.',
  'What is the immediate first-line antidote for acute opioid-induced respiratory depression?': 'Naloxone rapidly displaces opioids at mu-opioid receptors, restoring spontaneous ventilation.',
  'Why are non-selective beta-blockers contraindicated in severe bronchial asthma?': 'Blocking bronchial beta-2 receptors removes sympathetic bronchodilation and worsens bronchospasm.',
  'Which shock pattern presents with raised JVP/PCWP and severely reduced cardiac output?': 'In cardiogenic shock, pump failure causes venous blood to back up (high JVP/PCWP) while cardiac output falls.',
  'Damage to which cranial nerve deviates the uvula AWAY from the lesion side?': 'The healthy contralateral vagus pulls the soft palate and uvula toward the intact side.',
  'Which lab test is standard for titrating unfractionated heparin anticoagulation?': 'Unfractionated heparin primarily prolongs the intrinsic clotting cascade measured via aPTT.',
  'Early N-acetylcysteine in paracetamol overdose works primarily by replenishing…': 'Glutathione conjugates toxic NAPQI metabolites before centrilobular hepatocyte injury progresses.',
  'In legal IRAC methodology, what does the "R" represent?': 'IRAC stands for Issue, Rule, Application, and Conclusion.',
  'What distinguishes ratio decidendi from obiter dicta in a judgment?': 'Only the legal principle necessary for the court’s holding (ratio decidendi) sets binding precedent.',
  'Why is an agreement procured by coercion legally "voidable" rather than valid?': 'Defective free consent gives the coerced party legal election to rescind the contract.',
  'What is the primary role of an indemnity clause in commercial drafting?': 'Indemnity clauses define risk allocation by compensating specific covered losses or claims.',
  'Civil liability disputes normally apply which standard of proof?': 'Civil claims turn on balance/preponderance of probabilities rather than the criminal reasonable-doubt threshold.',
};
const ROLE_QUESTIONS = [
  { match: /frontend|front-end|web developer|ui developer/i, items: [['What does semantic HTML primarily improve?', ['Page appearance only', 'Meaning and assistive technology interpretation', 'Database speed', 'Image compression'], 1], ['When should a React component use local state?', ['For values that change and affect its rendered UI', 'For every constant', 'For imported CSS', 'For URL origins only'], 0]] },
  { match: /backend|back-end|full stack|software engineer|software developer|api developer/i, items: [['Why should a REST API validate request data on the server?', ['Client input can be changed or bypassed', 'It reduces all network latency', 'It removes the need for authentication', 'It guarantees the database never fails'], 0], ['What does a database transaction help preserve?', ['Atomicity of related updates', 'Screen resolution', 'CSS cascade order', 'Browser history'], 0]] },
  { match: /data analyst|data scientist|machine learning|business intelligence/i, items: [['Why keep a holdout set when evaluating a predictive model?', ['Estimate performance on unseen examples', 'Increase training size', 'Remove the need for labels', 'Guarantee causation'], 0], ['Which summary is less sensitive to one extreme outlier?', ['Mean', 'Median', 'Range', 'Maximum'], 1]] },
  { match: /designer|ux|ui\/ux|product design/i, items: [['A useful usability test asks a participant to…', ['Complete a realistic task while you observe', 'Follow your exact click instructions', 'Choose a favorite color only', 'Read the design notes aloud'], 0], ['What does an accessible interaction need?', ['Keyboard and assistive technology support', 'Color as the only signal', 'A mouse for every action', 'Tiny labels to save space'], 0]] },
  { match: /product manager|business analyst|marketing|entrepreneur|account|finance|mba|bba/i, items: [['A product metric is most useful when it…', ['Measures an outcome tied to a user or business goal', 'Is the largest available number', 'Never changes', 'Replaces customer research'], 0], ['What is a cash-flow forecast for?', ['Estimating future cash inflows and outflows', 'Setting interface colors', 'Measuring code coverage', 'Counting website pages'], 0]] },
  { match: /teacher|educator|tutor|teaching/i, items: [['Formative assessment is mainly used to…', ['Adjust teaching while learning is in progress', 'Assign a final credential only', 'Rank schools by size', 'Replace feedback'], 0], ['An effective lesson objective should describe…', ['An observable learner outcome', 'The teacher’s speaking time', 'A list of decorations', 'A textbook page count'], 0]] },
  { match: /research|scientist|laboratory/i, items: [['Why preregister a research hypothesis?', ['Make planned analyses transparent before seeing results', 'Guarantee the hypothesis is true', 'Skip peer review', 'Hide the method'], 0], ['A control group helps researchers…', ['Compare outcomes against a reference condition', 'Remove every source of uncertainty', 'Prove causation in all studies', 'Avoid collecting data'], 0]] },
  { match: /civil engineer|mechanical engineer|electrical engineer/i, items: [['Why include a safety factor in an engineering design?', ['Account for uncertainty and variation in loads/materials', 'Make units unnecessary', 'Avoid inspection', 'Guarantee zero maintenance'], 0], ['A free-body diagram is used to identify…', ['Forces and moments acting on an object', 'Project milestones', 'Material purchase prices', 'Electrical billing dates'], 0]] },
  { match: /mbbs|doctor|physician|surgeon|clinical|medical|nurse|nursing|pharmacist|bds|bpt/i, items: [['A patient arrives stridorous with absent unilateral breath sounds and tracheal deviation after chest trauma. First step?', ['Immediate needle decompression before chest imaging', 'Schedule elective outpatient X-ray', 'Prescribe oral antitussive', 'Wait for overnight observation'], 0], ['What should a safe SBAR clinical handover always include?', ['Situation, Background, Assessment, and clear Recommendation', 'Personal opinions without vitals', 'Abbreviated unverified medication doses', 'Verbal guessing without chart check'], 0]] },
  { match: /lawyer|legal|advocate/i, items: [['A strong legal argument should connect a claim to…', ['Relevant authority and supporting facts', 'Confidence alone', 'An unrelated precedent', 'An unsupported assumption'], 0], ['Why distinguish a primary source from a commentary?', ['They provide different kinds of evidence and interpretation', 'One is always correct', 'Commentary has no use', 'It removes the need for citations'], 0]] },
];
const DEGREE_QUESTIONS = [
  { match: /mbbs|md \/ ms|bds|bams|bhms|bums|b\.pharm|m\.pharm|nursing|gnm|bpt|medical|health/i, items: [['During triage of suspected sepsis, rising serial serum lactate most strongly indicates…', ['Ongoing tissue hypoperfusion requiring urgent resuscitation review', 'Complete remission of infection', 'Routine laboratory error only', 'Normal hydration status'], 0], ['In pharmacology, drugs with a narrow therapeutic index (e.g. digoxin, warfarin, lithium) require…', ['Closer dose monitoring and plasma/clinical level checks', 'Triple loading doses without monitoring', 'Stopping all lab follow-ups', 'Identical fixed dosing regardless of renal function'], 0]] },
  { match: /llb|llm|law/i, items: [['In statutory interpretation, when plain statutory text is clear and unambiguous, courts first apply…', ['The literal/plain-meaning rule unless absurdity results', 'Ignoring enacted statutory wording', 'Informal social polls', 'Arbitrary fee multipliers'], 0]] },
  { match: /b\.tech|b\.e\.|m\.tech|m\.e\.|engineering/i, items: [['Dimensional analysis checks whether…', ['Units are consistent across an equation', 'A diagram is attractive', 'A result is popular', 'A component has a warranty'], 0], ['A design tolerance describes…', ['The acceptable range of variation around a specified value', 'The project deadline', 'The material supplier', 'The average temperature'], 0]] },
  { match: /bca|mca|computer science|information technology/i, items: [['What is the main purpose of a data structure?', ['Organize data for useful operations', 'Choose a screen theme', 'Replace tests', 'Encrypt every file automatically'], 0], ['Why use version control branches?', ['Develop changes separately before integrating them', 'Back up the production database', 'Compress images', 'Manage browser cookies'], 0]] },
  { match: /b\.com|m\.com|commerce|accountancy/i, items: [['A balance sheet reports…', ['Assets, liabilities, and equity at a point in time', 'Cash flows for every future year', 'Only monthly sales', 'Marketing goals'], 0], ['If current assets exceed current liabilities, working capital is…', ['Positive', 'Negative', 'Always zero', 'Impossible to calculate'], 0]] },
  { match: /bba|mba|management/i, items: [['Contribution margin is revenue minus…', ['Variable costs', 'All assets', 'Taxes only', 'Fixed costs only'], 0], ['A stakeholder map helps identify…', ['People affected by or able to influence a project', 'The project’s source code', 'A database index', 'A company’s depreciation schedule'], 0]] },
  { match: /b\.sc|m\.sc|science|biology|chemistry|physics/i, items: [['Why repeat a measurement?', ['Check consistency and estimate random variation', 'Guarantee a preferred result', 'Remove the need for calibration', 'Hide outliers'], 0], ['A scientific unit should be…', ['Defined and used consistently with the measured quantity', 'Changed to fit the answer', 'Omitted from reports', 'Chosen for appearance'], 0]] },
  { match: /b\.a\.|m\.a\.|arts|humanities|literature|history|social science/i, items: [['A primary historical source is usually…', ['Evidence produced close to the event or period studied', 'A modern summary only', 'Always unbiased', 'A source without an author'], 0], ['A well-scoped research question is…', ['Focused and answerable with available evidence', 'As broad as possible', 'Already a conclusion', 'Impossible to investigate'], 0]] },
  { match: /ph\.d|doctorate|doctoral/i, items: [['A reproducible research method enables others to…', ['Repeat the procedure and evaluate the result', 'Guarantee identical results in every context', 'Avoid reporting limitations', 'Skip data provenance'], 0], ['A confidence interval communicates…', ['Uncertainty around an estimate under stated assumptions', 'The probability a theory is true', 'A data entry error', 'The size of the full population'], 0]] },
  { match: /diploma|certificate|bootcamp/i, items: [['A practical skills portfolio should show…', ['The problem, your contribution, and evidence of the result', 'Only a list of tools', 'Private account credentials', 'Unverified claims'], 0], ['Why write a short project README?', ['Help another person understand and run the work', 'Replace source code', 'Store passwords', 'Guarantee product adoption'], 0]] },
];
const categoryFrom = (text = '') => {
  const normalized = text.toLowerCase();
  if (/mbbs|md \/ ms|bds|bams|bhms|bums|b\.pharm|m\.pharm|nursing|gnm|bpt|physiotherap|doctor|physician|surgeon|clinical|medical|pharmacist|health|epidemiolog/.test(normalized)) return 'medical';
  if (/\bllb\b|\bllm\b|lawyer|advocate|legal|judicial/.test(normalized)) return 'law';
  if (/software|developer|computer|data scientist|data analyst|machine learning|qa|test engineer|devops|cyber|information technology|bca|mca/.test(normalized)) return 'technology';
  if (/commerce|business|finance|marketing|mba|bba|account|product manager|business analyst|chartered/.test(normalized)) return 'business';
  if (/design|ux|product|b\.des|m\.des|b\.arch|architect/.test(normalized)) return 'design';
  if (/science|research|b\.sc|m\.sc|ph\.d/.test(normalized)) return 'science';
  if (/engineer|engineering|b\.tech|b\.e\.|m\.tech/.test(normalized)) return 'engineering';
  if (/arts|humanit|history|literature|teacher|social|educat/.test(normalized)) return 'humanities';
  return null;
};
const categoryFor = (user) => {
  const roleCategory = categoryFrom(user?.targetRole || '');
  return roleCategory || categoryFrom(user?.degree || '') || 'technology';
};
const questionsForLearner = (user, category) => {
  const role = String(user?.targetRole || '');
  const degree = String(user?.degree || '');
  const roleQuestions = ROLE_QUESTIONS.find((entry) => entry.match.test(role))?.items || [];
  const degreeQuestions = DEGREE_QUESTIONS.find((entry) => entry.match.test(degree))?.items || [];
  const unique = new Map([...roleQuestions, ...degreeQuestions, ...(BANKS[category] || BANKS.technology)].map((item) => [item[0], item]));
  return [...unique.values()];
};
const JUNGLE_ROUTE = [
  { name: 'Banraksh', title: 'Vindhya Aranya · Forest of Whispers', place: 'ARANYA GATE', biome: 'forest', emoji: '🐅', reward: 'Van Veer', attack: 'Prowling Slash', element: 'Forest Fang', lore: 'Swift guardian of the whispering sal trees who tests quick recall under pressure.' },
  { name: 'Shilak Raksh', title: 'Garjan Gufa · Echoing Caves', place: 'ANCIENT CAVE', biome: 'cave', emoji: '🦇', reward: 'Gufa Veer', attack: 'Sonic Screech', element: 'Shadow Echo', lore: 'Night-winged sentinel lurking in subterranean chambers where hesitation echoes.' },
  { name: 'Megh-Kapi', title: 'Jal-Dhara · Elephant Falls', place: 'WATERFALL PASS', biome: 'falls', emoji: '🐘', reward: 'Jal Yatri', attack: 'Tidal Stomp', element: 'Cascade Might', lore: 'Colossal protector of the roaring falls who rewards steady, calm problem solving.' },
  { name: 'Makara', title: 'Neel Sagar Setu · Sapphire Ocean', place: 'OCEAN CROSSING', biome: 'ocean', emoji: '🐊', reward: 'Sagar Saarthi', attack: 'Whirlpool Snap', element: 'Deep Surge', lore: 'Armored river-sea leviathan guarding the sapphire bridge to the outer islands.' },
  { name: 'Jal-Sarp', title: 'Shankha Gufa · Sunken Cavern', place: 'UNDERWATER CAVE', biome: 'cave-water', emoji: '🐢', reward: 'Shankha Shodhak', attack: 'Abyssal Shell', element: 'Conch Barrier', lore: 'Ancient shelled sage whose defensive shell cracks only under accurate streaks.' },
  { name: 'Agninaag', title: 'Surya Dweep · Island of Dawn', place: 'SUN ISLAND', biome: 'island', emoji: '🦚', reward: 'Dweep Rakshak', attack: 'Solar Flare', element: 'Dawn Flame', lore: 'Radiant crest-beast of Surya Dweep blazing with sunrise energy.' },
  { name: 'Mahashesh', title: 'Rajkumari Durg · Queen’s Citadel', place: 'FINAL BOSS', biome: 'citadel', emoji: '🐉', reward: 'Safal Veer', attack: 'Inferno Breath', element: 'Citadel Fire', lore: 'The seven-crowned sky dragon holding the queen atop Rajkumari Durg.' },
];
const DESERT_ROUTE = [
  { name: 'Rakta-Shrigal', title: 'Caravan Road · Gold-Dust Dunes', stageName: 'Saffron Dune Ridge', place: 'STAGE 1 · DUNES', biome: 'desert', emoji: '🦂', reward: 'Oasis Waterskin', attack: 'Mirage Ambush', element: 'Solar Sand', lore: 'Summer heatwaves blind travelers while sand-raider Rakta-Shrigal intercepts royal spice caravans.' },
  { name: 'Chhaya-Sarp', title: 'Red-Rock Vaults · Ancient Caves', stageName: 'Red-Sandstone Vault', place: 'STAGE 2 · VAULTS', biome: 'cave', emoji: '🦇', reward: 'Amber Torch', attack: 'Dune Echo', element: 'Hot Stone', lore: 'Subterranean sandstone vaults shelter stolen water reserves beneath scorching noon skies.' },
  { name: 'Surya-Kapi', title: 'Dried Oasis Basin · Sun Gate', stageName: 'Broken Aqueduct Pass', place: 'STAGE 3 · OASIS', biome: 'island', emoji: '🐘', reward: 'Sun-Dial Relic', attack: 'Solar Crush', element: 'Summer Blaze', lore: 'Only sharp focus unlocks the sealed Oasis Aqueducts and restores cool spring water.' },
  { name: 'Nadi-Makara', title: 'Salt Sea Crossing · Mirage Strait', stageName: 'Mirage Salt Bridge', place: 'STAGE 4 · STRAIT', biome: 'ocean', emoji: '🐊', reward: 'Brine Compass', attack: 'Heatwave Snap', element: 'Boiling Tide', lore: 'Salt crystals shimmer across the dry sea where armored Makara guards the southern ford.' },
  { name: 'Tamra-Kachhap', title: 'Sunken Copper Well · Sub-Oasis', stageName: 'Copper Aquifer Cave', place: 'STAGE 5 · AQUIFER', biome: 'cave-water', emoji: '🐢', reward: 'Cool Well Key', attack: 'Shell Slam', element: 'Buried Water', lore: 'Ancient shelled guardian seals the cool underground aquifer needed to survive the march.' },
  { name: 'Jwala-Mayur', title: 'Solar Spire · Burning Horizon', stageName: 'High Sun Spire', place: 'STAGE 6 · SPIRE', biome: 'island', emoji: '🦚', reward: 'Oasis Crest', attack: 'Noon Flare', element: 'Blazing Noon', lore: 'Radiant fire-peacock Jwala-Mayur radiates summer sunbeams atop the sandstone monolith.' },
  { name: 'Vritra-Samrat', title: 'Grand Pyramid of Dawn · Summer Throne', stageName: 'Golden Pyramid Sanctum', place: 'FINAL BOSS · STAGE 7', biome: 'desert', emoji: '🐉', reward: 'Sultan of the Oasis', attack: 'Sandstorm Inferno', element: 'Summer Sun', lore: 'Dune Emperor Vritra hoards the Golden Oasis Crown — defeat him to rain cool blessings across the desert!' },
];

const FROST_ROUTE = [
  { name: 'Hima-Vyaghra', title: 'Frostpine Gate · Snowdrift Trail', stageName: 'Snowpine Watch', place: 'STAGE 1 · PINES', biome: 'frost', emoji: '🐺', reward: 'Fur Cloak Clasp', attack: 'Glacier Pounce', element: 'Winter Gale', lore: 'Howling blizzards sweep the northern treeline as frost predator Hima-Vyaghra stalks the gate.' },
  { name: 'Nisha-Pishach', title: 'Icicle Cavern · Frozen Gorge', stageName: 'Crystal Ice Cavern', place: 'STAGE 2 · GORGE', biome: 'cave', emoji: '🦇', reward: 'Boreal Flint', attack: 'Frost Echo', element: 'Ice Shadow', lore: 'Stalactites of blue ice chime in the dark as winter bats guard the northern timber pass.' },
  { name: 'Shwet-Gaj', title: 'Frozen Waterfall · Glacier Wall', stageName: 'Frozen Cascade Bridge', place: 'STAGE 3 · GLACIER', biome: 'falls', emoji: '🐘', reward: 'Beacon Ember', attack: 'Avalanche Stomp', element: 'Solid Ice', lore: 'A towering frozen waterfall blocks the path — shatter Shwet-Gaj’s icy armor to cross.' },
  { name: 'Neel-Makara', title: 'Drift-Ice Fjord · Northern Sea', stageName: 'Iceberg Crossing', place: 'STAGE 4 · FJORD', biome: 'ocean', emoji: '🐊', reward: 'Frost Helm', attack: 'Arctic Surge', element: 'Subzero Tide', lore: 'Floating glaciers drift past northern longboats guarded by the cold-blooded fjord leviathan.' },
  { name: 'Hima-Kurma', title: 'Subglacial Vault · Boreal Cave', stageName: 'Subzero Sanctuary', place: 'STAGE 5 · VAULT', biome: 'cave-water', emoji: '🐢', reward: 'Aurora Lens', attack: 'Permafrost Barrier', element: 'Glacial Core', lore: 'Deep beneath the snowfields rests the ancient Beacon Flame encased in ice.' },
  { name: 'Sheetal-Garud', title: 'Whiteout Summit · Northern Light', stageName: 'Aurora Ridge Peak', place: 'STAGE 6 · SUMMIT', biome: 'frost', emoji: '🦅', reward: 'Watchman Seal', attack: 'Snowstorm Dive', element: 'North Wind', lore: 'Green northern lights illuminate the summit where Sheetal-Garud guards the Watchtower.' },
  { name: 'Him-Yaksh', title: 'Ice Throne Citadel · Eternal Winter', stageName: 'Frostwatch Citadel', place: 'FINAL BOSS · STAGE 7', biome: 'frost', emoji: '❄️', reward: 'Warden of Dawn', attack: 'Absolute Zero', element: 'Winter Crown', lore: 'Frost Sovereign Him-Yaksh cast eternal winter over the North! Break his spell to bring back spring sunlight!' },
];

const DWARF_ROUTE = [
  { name: 'Shila-Simha', title: 'Mountain Switchback · Stone Gate', stageName: 'High Cliff Switchback', place: 'STAGE 1 · PASS', biome: 'forest', emoji: '🦁', reward: 'Climb Pick', attack: 'Crag Leap', element: 'Highland Wind', lore: 'Misty cliff trails rise above the clouds where stone-maned guardian Shila-Simha tests footing.' },
  { name: 'Gufa-Raksh', title: 'Copper Mine Tunnel · Old Pillars', stageName: 'Ancient Mine Hall', place: 'STAGE 2 · MINES', biome: 'cave', emoji: '🦇', reward: 'Dwarf Lantern', attack: 'Tunnel Shriek', element: 'Deep Stone', lore: 'Abandoned dwarvish mine shafts echo beneath granite peaks blocked by subterranean sentinels.' },
  { name: 'Giri-Gaj', title: 'Cloudline Waterfall · Alpine Pass', stageName: 'Cloudpeak Falls', place: 'STAGE 3 · PEAK', biome: 'falls', emoji: '🐘', reward: 'Mithril Buckle', attack: 'Boulder Crash', element: 'Alpine Torrent', lore: 'Above the snowline, roaring mountain cascades pour from glacier peaks into forge cisterns.' },
  { name: 'Parvat-Setu', title: 'Chasm Bridge · Suspended Road', stageName: 'Sky-Chasm Bridge', place: 'STAGE 4 · CHASM', biome: 'dwarf', emoji: '⚒️', reward: 'Bridge Key', attack: 'Iron Chain', element: 'Mountain Gale', lore: 'Twin suspension bridges span bottomless gorges guarded by heavy iron automatons.' },
  { name: 'Ratna-Sarp', title: 'Crystal Vein Cavern · Hidden Forge', stageName: 'Gemstone Forge', place: 'STAGE 5 · CRYSTALS', biome: 'cave-water', emoji: '🐢', reward: 'Ruby Furnace', attack: 'Quartz Armor', element: 'Living Earth', lore: 'Underground spring waters cool molten steel beside ancient gem-encrusted guardian beasts.' },
  { name: 'Pavan-Garud', title: 'Eagle Nest Crag · Highest Ridge', stageName: 'Sky-Summit Ridge', place: 'STAGE 6 · RIDGE', biome: 'island', emoji: '🦅', reward: 'Crown Hammer', attack: 'Gale Strike', element: 'Summit Gale', lore: 'Strong mountain winds roar across the exposed granite ridge before the Great Forge Gate.' },
  { name: 'Loha-Asura', title: 'Grand Mountain Forge · Crown Anvil', stageName: 'Heart of the Mountain', place: 'FINAL BOSS · STAGE 7', biome: 'dwarf', emoji: '⚒️', reward: 'Highland Sovereign', attack: 'Earthshaker Smash', element: 'Molten Mountain', lore: 'Forgelord Loha-Asura sealed the Sacred Mountain Anvil — defeat him to light all alpine beacons!' },
];

const CITY_ROUTE = [
  { name: 'Prahar-Simha', title: 'West Harbor Gate · Rainy Walls', stageName: 'West Gate Bastion', place: 'STAGE 1 · WEST GATE', biome: 'city', emoji: '⚔️', reward: 'Gatehouse Key', attack: 'Shield Charge', element: 'Rain & Steel', lore: 'Heavy monsoon rain pours over Kimble’s stone gates while traitor guards lock the outer walls.' },
  { name: 'Nala-Pishach', title: 'Storm Sewer Vaults · Under-City', stageName: 'Old Aqueduct Vaults', place: 'STAGE 2 · AQUEDUCT', biome: 'cave', emoji: '🦇', reward: 'Sewer Map', attack: 'Thunder Screech', element: 'Dark Stone', lore: 'Flooded underground cisterns offer a secret path beneath Kimble City’s fortified ramparts.' },
  { name: 'Megh-Kapi', title: 'Clocktower Cascade · Canal District', stageName: 'Grand Canal Plaza', place: 'STAGE 3 · PLAZA', biome: 'falls', emoji: '🐘', reward: 'Bell Signal', attack: 'Canal Surge', element: 'Stormwater', lore: 'Overgrown canal sluices flood the merchant quarter until the massive canal guardian falls.' },
  { name: 'Setu-Makara', title: 'Royal Dockyard · Sea Wall', stageName: 'Kimble Harbor Docks', place: 'STAGE 4 · DOCKS', biome: 'ocean', emoji: '🐊', reward: 'Admiralty Seal', attack: 'Pier Breaker', element: 'Harbor Wave', lore: 'Smuggler ships wait near the rain-lashed sea wall where armored Makara guards the chains.' },
  { name: 'Kosh-Sarp', title: 'Treasury Cistern · Vault Ward', stageName: 'Imperial Treasury', place: 'STAGE 5 · TREASURY', biome: 'cave-water', emoji: '🐢', reward: 'Vault Signet', attack: 'Iron Shell', element: 'Sealed Ward', lore: 'Break the guarded treasury ward to equip the trapped palace defenders inside Kimble Keep.' },
  { name: 'Vajra-Garud', title: 'Lightning Belfry · High Ramparts', stageName: 'Bell Tower Battlement', place: 'STAGE 6 · BELFRY', biome: 'citadel', emoji: '🦅', reward: 'Palace Banner', attack: 'Storm Talon', element: 'Thunderstorm', lore: 'Lightning flashes over Kimble’s spires as sky patrols circle the inner courtyard.' },
  { name: 'Senapati Kaelen', title: 'Kimble Throne Hall · Coup Duel', stageName: 'Imperial Throne Room', place: 'FINAL BOSS · STAGE 7', biome: 'city', emoji: '⚔️', reward: 'Liberator of Kimble', attack: 'Usurper Twin-Blade', element: 'Storm Sovereign', lore: 'Former royal commander Kaelen betrayed Kimble City — defeat him under stormlight to reclaim the Crown!' },
];

const ECLIPSE_ROUTE = [
  { name: 'Scorch-Wurm Vritra', title: 'Desert Crossing · Heatwave Wastes', stageName: 'Sun-Scorched Dunes', place: 'STAGE 1 · DESERT', biome: 'desert', emoji: '🦂', reward: 'Oasis Ember Seal', attack: 'Sandstorm Fang', element: 'Blazing Dust', lore: 'Eclipse twilight heats Desert Crossing while Sand-Wurm Vritra guards the first stolen Crown Seal.' },
  { name: 'Loha-Asura', title: 'Dwarvish Iron Roads · Forge Chasm', stageName: 'Obsidian Anvil Bridge', place: 'STAGE 2 · FORGES', biome: 'dwarf', emoji: '⚒️', reward: 'Iron Forge Seal', attack: 'Molten Hammer', element: 'Volcanic Steel', lore: 'Dwarvish Iron Roads tremble beneath molten forge-fire as Forgelord Loha-Asura seals the mountain pass.' },
  { name: 'Him-Yaksh', title: 'Rangers of the North · Frostwatch Peak', stageName: 'Glacier Bastion', place: 'STAGE 3 · FROSTWATCH', biome: 'frost', emoji: '❄️', reward: 'Northern Frost Seal', attack: 'Glacial Lance', element: 'Boreal Ice', lore: 'Subzero eclipse gales howl across the northern spires under Frost Sovereign Him-Yaksh.' },
  { name: 'Nadi-Makara', title: 'Big River Delta · Stormy Sluices', stageName: 'Shattered Delta Crossing', place: 'STAGE 4 · RIVER DELTA', biome: 'ocean', emoji: '🐊', reward: 'Tidal Crest Seal', attack: 'Whirlpool Crush', element: 'Eclipse Surge', lore: 'Dark tides flood Big River Delta where armored Makara guards the central shipping gate.' },
  { name: 'Senapati Kaelen', title: 'Kimble Siege Gate · Coup Citadel', stageName: 'Kimble Siege Gate', place: 'STAGE 5 · KIMBLE CITY', biome: 'city', emoji: '⚔️', reward: 'Imperial City Seal', attack: 'Shadow Bladerush', element: 'Rebel Steel', lore: 'Betrayed royal commander Kaelen swore fealty to Emperor Vaitar inside rain-swept Kimble City.' },
  { name: 'Agni-Garud', title: 'Obsidian Skybridge · Void Tempest', stageName: 'Obsidian Skybridge', place: 'STAGE 6 · SKYBRIDGE', biome: 'citadel', emoji: '🔥', reward: 'Skybridge Star Seal', attack: 'Solarflare Wing', element: 'Cosmic Ember', lore: 'Soaring guardians patrol the burning Obsidian Skybridge directly below Vaitar’s floating Citadel.' },
  { name: 'Emperor Vaitar', title: 'Eclipse Sanctum · Sovereign Throne', stageName: 'Eclipse Sanctum Throne', place: 'FINAL BOSS · STAGE 7', biome: 'eclipse', emoji: '🌑', reward: 'Sovereign of Dawn', attack: 'Total Eclipse Nova', element: 'Void Corona', lore: 'Overlord of the Total Solar Eclipse — break his Void Halo to reunite all 6 Fantasy Realms in daylight!' },
];

const FANTASY_ATLAS_MAPS = [
  {
    id: 'river',
    title: 'Big River Kingdom',
    subtitle: 'Spring · Aquatic & Forest',
    terrain: 'river',
    weather: 'spring',
    weatherBadge: '🌸 Spring Blossoms',
    questId: 'queen-rescue',
    heroTitle: 'KING',
    relicKind: 'royal-queen',
    relicShort: 'QUEEN',
    bossBiome: 'citadel',
    victoryStamp: '💐 SHAHI VIVAH!',
    stageBonus: 'Cherry Petals · Royal Rescue',
    route: JUNGLE_ROUTE,
    storyTitle: 'Royal Spring Crusade · Save & Marry the Queen',
    storyHook: 'Spring cherry blossoms fall across Big River Kingdom as Mahashesh abducts the Queen beyond Vindhya Aranya!',
    victoryHeadline: 'Queen rescued & Shahi Vivah Royal Wedding celebrated!',
    victorySummary: 'Spring blossoms rain across Big River Kingdom as Mahashesh falls and the King marries the Queen!',
    completeHeadline: 'Shahi Vivah · Spring Kingdom & Royal Wedding Restored!',
    completeReward: 'Royal Marriage · Spring Sovereign',
    mapStory: {
      tag: 'SPRING CRUSADE',
      weatherLabel: 'SPRING BLOSSOM BREEZE',
      introCallout: '🐉 MAHASHESH SEIZES THE QUEEN!',
      finaleMidCallout: '💐 ROYAL VARMALA!',
      finaleEndCallout: '👑 KING MARRIES QUEEN!',
      victoryEmblem: '💐💍❤️',
      introAct1Title: 'Under blooming spring skies, Mahashesh seizes the Queen!',
      introAct1Rise: 'Crimson sky-fire chains lift the Queen above Big River Valley!',
      introAct1Caption: 'March across forests, waterfalls, and dawn islands to rescue the Queen.',
      introAct2Title: 'Six Elemental Spirit Allies rally under falling petals!',
      introAct2Caption: 'Defeat bosses along Big River Road to unlock every Spirit Creature.',
      finaleAct1Title: 'Mahashesh crashes down — the Queen breaks free!',
      finaleAct1Caption: 'Spring sunlight beams across Rajkumari Durg as crimson chains shatter.',
      finaleAct2Tag: 'SHAHI VARMALA CEREMONY',
      finaleAct2Title: 'Under golden blossom arches, King & Queen exchange garlands!',
      finaleAct2Caption: 'Flower petals and sacred embers glow above Big River Valley.',
      finaleAct3Tag: 'KING MARRIES QUEEN · SPRING UTSAV',
      finaleAct3Title: 'The King marries the Queen amidst royal fireworks!',
      finaleAct3Caption: 'Spring blossoms & all 6 Spirit Allies celebrate across the Kingdom!',
    },
  },
  {
    id: 'desert',
    title: 'Desert Crossing',
    subtitle: 'Summer · Scorching Dunes',
    terrain: 'desert',
    weather: 'summer',
    weatherBadge: '☀️ Summer Heatwave',
    questId: 'desert-sun',
    heroTitle: 'SUN-RUNNER',
    relicKind: 'sun-prism',
    relicShort: 'SUN-PRISM',
    bossBiome: 'desert',
    victoryStamp: '☀️ OASIS AWAKENED!',
    stageBonus: 'Blazing Noon · Oasis Caravan',
    route: DESERT_ROUTE,
    storyTitle: 'Heist of the Oasis Sun-Prism',
    storyHook: 'Sand-Leviathan Vritra stole the ancient Sun-Prism crystal, sealing every desert aquifer under scorching summer mirages!',
    victoryHeadline: 'Sun-Prism ignited & Cool Oasis Springs reopened!',
    victorySummary: 'Sandstorm Emperor Vritra shatters and subterranean crystal waters flood Desert Crossing!',
    completeHeadline: 'Mirage Broken · Master Navigator of the Oasis!',
    completeReward: 'Solar Prism · Oasis Pathfinder',
    mapStory: {
      tag: 'SUMMER CARAVAN EXPEDITION',
      weatherLabel: 'SCORCHING SUMMER MIRAGE',
      introCallout: '🏜️ SUN-PRISM STOLEN!',
      finaleMidCallout: '💎 AQUEDUCTS ROAR OPEN!',
      finaleEndCallout: '☀️ DESERT OASIS RESTORED!',
      victoryEmblem: '🏜️✨💧',
      introAct1Title: 'Mirage heatwaves engulf Desert Crossing at high noon!',
      introAct1Rise: 'Sand-Emperor Vritra steals the Caravan Sun-Prism & seals the wells!',
      introAct1Caption: 'Lead your desert guild across red canyons and buried cisterns to unlock the aqueducts.',
      introAct2Title: 'Desert Spirit Allies shield your caravan from the blazing gale!',
      introAct2Caption: 'Crack sandstone armor with sharp tactical answers and elemental summons.',
      finaleAct1Title: 'Vritra collapses into the dunes as the Sun-Prism shines free!',
      finaleAct1Caption: 'Ancient bronze sluices burst open across every parched oasis.',
      finaleAct2Tag: 'EMERALD SPRINGS FLOW',
      finaleAct2Title: 'Cool glacier water floods the Grand Aqueducts!',
      finaleAct2Caption: 'Trade caravans cheer beneath shimmering palm canopies.',
      finaleAct3Tag: 'OASIS PATHFINDER',
      finaleAct3Title: 'The Golden Sun-Prism lights the Silk Dunes forever!',
      finaleAct3Caption: 'Your guild raises the crystal astrolabe as water fountains dance in the sun!',
    },
  },
  {
    id: 'frost',
    title: 'Rangers of the North',
    subtitle: 'Winter · Endless Snowfall',
    terrain: 'frost',
    weather: 'winter',
    weatherBadge: '❄️ Winter Snowfall',
    questId: 'winter-north',
    heroTitle: 'FROST-WARDEN',
    relicKind: 'aurora-beacon',
    relicShort: 'BEACON',
    bossBiome: 'frost',
    victoryStamp: '❄️ AURORA LIT!',
    stageBonus: 'Subzero Frost · Beacon Quest',
    route: FROST_ROUTE,
    storyTitle: 'Light the Seven Extinguished Aurora Beacons',
    storyHook: 'Glacial Wraith Him-Yaksh snuffed out the North’s 7 Signal Beacons, trapping every icebreaker ship in perpetual blizzard!',
    victoryHeadline: 'Northern Beacons lit & Blizzard Fleets rescued!',
    victorySummary: 'Him-Yaksh’s permafrost obelisk cracks apart and emerald Aurora fire roars atop all seven watchtowers!',
    completeHeadline: 'All Seven Beacons Lit · Aurora Fleet Saved!',
    completeReward: 'Aurora Flame · Northern Warden',
    mapStory: {
      tag: 'WINTER BEACON EXPEDITION',
      weatherLabel: 'SUBZERO BLIZZARD WHITEOUT',
      introCallout: '❄️ BEACONS EXTINGUISHED!',
      finaleMidCallout: '🔥 AURORA LIGHTS BLAZE!',
      finaleEndCallout: '🌌 NORTHERN FLEET SAVED!',
      victoryEmblem: '❄️🔥🌌',
      introAct1Title: 'Subzero blizzards extinguish the Northern Signal Towers!',
      introAct1Rise: 'Glacial Wraith Him-Yaksh encases the Aurora Core in black permafrost!',
      introAct1Caption: 'Cut across drift-ice fjords and crystal caverns to save the stranded icebreaker fleet.',
      introAct2Title: 'Elemental Spirit Allies kindle blazing warmth against the gale!',
      introAct2Caption: 'Keep answer streaks blazing to crack subzero armor shields.',
      finaleAct1Title: 'Him-Yaksh’s ice spire shatters beneath dancing northern lights!',
      finaleAct1Caption: 'The captured Aurora Flame surges skyward like emerald fire.',
      finaleAct2Tag: 'SIGNAL TOWERS REKINDLED',
      finaleAct2Title: 'Bonfires ignite from Pinewall Pass to Crystal Fjord!',
      finaleAct2Caption: 'Icebreaker horns echo across thawing midnight waters as sailors wave torches.',
      finaleAct3Tag: 'NORTHERN LIGHTS WARDEN',
      finaleAct3Title: 'The Aurora illuminates every northern peak in victory!',
      finaleAct3Caption: 'Frost-Warden stands watch beneath blazing sky ribbons with all 6 Spirit Allies!',
    },
  },
  {
    id: 'dwarf',
    title: 'Dwarvish Iron Roads',
    subtitle: 'Mountains · Alpine Peaks',
    terrain: 'dwarf',
    weather: 'mountains',
    weatherBadge: '⛰️ High Mountains',
    questId: 'mountain-forges',
    heroTitle: 'ARTIFICER',
    relicKind: 'forge-anvil',
    relicShort: 'HEART-ANVIL',
    bossBiome: 'dwarf',
    victoryStamp: '⚒️ FORGE RELIT!',
    stageBonus: 'Alpine Winds · Forge Citadel',
    route: DWARF_ROUTE,
    storyTitle: 'Restart the Chained Heart-Forge of Kazad-Peak',
    storyHook: 'Forgelord Loha-Asura sabotaged the mountain gear-lifts and chained the Great Steam-Anvil beneath high alpine cliffs!',
    victoryHeadline: 'Heart-Forge restarted & Mountain Sky-Trains running!',
    victorySummary: 'Molten gold surges through Kazad-Peak’s subterranean pipes as Loha-Asura’s warhammer shatters!',
    completeHeadline: 'Heart-Forge Running · Master Artificer of the Peaks!',
    completeReward: 'Runic Gear-Core · Chief Artificer',
    mapStory: {
      tag: 'ALPINE STEAM EXPEDITION',
      weatherLabel: 'HIGH MOUNTAIN GALES',
      introCallout: '⚒️ HEART-FORGE LOCKED!',
      finaleMidCallout: '🔥 STEAM GEARS ROAR!',
      finaleEndCallout: '⛰️ KAZAD-PEAK REBORN!',
      victoryEmblem: '⛰️⚒️🔥',
      introAct1Title: 'Alpine storms howl as Kazad-Peak’s Great Furnace goes cold!',
      introAct1Rise: 'Colossus Loha-Asura chains the Mountain Heart-Anvil in solid basalt!',
      introAct1Caption: 'Descend flooded copper tunnels and suspended chasm rails to recover 7 Runic Gears.',
      introAct2Title: 'Elemental Spirits soar beside you through jagged granite valleys!',
      introAct2Caption: 'Crack obsidian armor with rapid answers and timely Spirit Summons.',
      finaleAct1Title: 'Loha-Asura’s great hammer cracks on the Summit Anvil!',
      finaleAct1Caption: 'Golden magma channels ignite deep below the mountain peaks.',
      finaleAct2Tag: 'HEART-ANVIL IGNITED',
      finaleAct2Title: 'Ancient steam engines and alpine sky-lifts thunder back to life!',
      finaleAct2Caption: 'Dwarvish engineers flood the mountain halls in golden lanterns and sparks.',
      finaleAct3Tag: 'CHIEF ARTIFICER',
      finaleAct3Title: 'Every high mountain pass shines with forge-light!',
      finaleAct3Caption: 'Artificer strikes the Runic Anvil as mountain eagles circle above the clouds!',
    },
  },
  {
    id: 'city',
    title: 'Kimble Imperial City',
    subtitle: 'Monsoon · Urban Bastion',
    terrain: 'city',
    weather: 'storm',
    weatherBadge: '⛈️ Monsoon Siege',
    questId: 'city-siege',
    heroTitle: 'CAPTAIN',
    relicKind: 'city-bell',
    relicShort: 'HARBOUR BELL',
    bossBiome: 'city',
    victoryStamp: '🔔 HARBOUR FREED!',
    stageBonus: 'Lightning & Rain · Urban Coup',
    route: CITY_ROUTE,
    storyTitle: 'Break the Monsoon Mutiny at Kimble Harbour',
    storyHook: 'During a blinding monsoon squall, Rogue Admiral Kaelen seized Kimble’s cannon docks and silenced the Harbour Warning Bell!',
    victoryHeadline: 'Harbour Mutiny crushed & Great Bell Tolled!',
    victorySummary: 'Monsoon clouds split in rainbow mist as Watch-Captain retakes the Belfry and frees the merchant armada!',
    completeHeadline: 'Kimble Harbour Freed · Watch-Captain Honored!',
    completeReward: 'Harbour Bell Crest · Fleet Strategist',
    mapStory: {
      tag: 'MONSOON HARBOUR MUTINY',
      weatherLabel: 'TORRENTIAL HARBOUR STORM',
      introCallout: '⛈️ HARBOUR BLOCKADED!',
      finaleMidCallout: '🔔 BELFRY BELL RINGS!',
      finaleEndCallout: '⛵ KIMBLE FLEET FREED!',
      victoryEmblem: '⛈️🔔⛵',
      introAct1Title: 'Thunder rolls over Kimble’s flooded canals and clocktowers!',
      introAct1Rise: 'Rogue Admiral Kaelen locks the sea-wall chains & silences the Harbour Bell!',
      introAct1Caption: 'Infiltrate storm sewers, dockyards, and belfry ramparts to break the blockade.',
      introAct2Title: 'Spirit Companions leap across rain-slicked rooftops beside you!',
      introAct2Caption: 'Outsmart traitor patrols with crisp precision and devastating combos.',
      finaleAct1Title: 'Admiral Kaelen’s twin sabers clatter across the Belfry stones!',
      finaleAct1Caption: 'The massive sea-gate winches release with thunderous splashes.',
      finaleAct2Tag: 'THE GREAT HARBOUR BELL',
      finaleAct2Title: 'Golden chimes echo across every flooded plaza & pier!',
      finaleAct2Caption: 'Monsoon clouds break as merchant ships unfurl white sails under a bright sky.',
      finaleAct3Tag: 'DEFENDER OF KIMBLE',
      finaleAct3Title: 'Lawful trade and sunlit calm return to Kimble City!',
      finaleAct3Caption: 'Harbour fireworks illuminate the clocktower alongside your 6 Spirit Allies!',
    },
  },
  {
    id: 'eclipse',
    title: 'Eclipse Wastelands',
    subtitle: 'Eclipse · Shattered Realms',
    terrain: 'eclipse',
    weather: 'eclipse',
    weatherBadge: '🌑 Solar Eclipse',
    questId: 'eclipse-war',
    heroTitle: 'STAR-KEEPER',
    relicKind: 'eclipse-sundial',
    relicShort: 'SUNDIAL',
    bossBiome: 'eclipse',
    victoryStamp: '🌑 DAWN RESTORED!',
    stageBonus: 'Void Corona · Cosmic Clock',
    route: ECLIPSE_ROUTE,
    storyTitle: 'Repair the Shattered Sundial of Dawn',
    storyHook: 'Void Titan Vaitar tore apart the Cosmic Sundial, freezing the sun in Endless Eclipse across every shattered skybridge!',
    victoryHeadline: 'Cosmic Sundial aligned & Endless Night Ended!',
    victorySummary: 'Emperor Vaitar dissolves into starlight as all seven Sundial Shards lock in place and sunrise floods the Wastelands!',
    completeHeadline: 'Sundial Repaired · Dawn Brought Back to All Skies!',
    completeReward: 'Solar Chronometer · Star-Keeper',
    mapStory: {
      tag: 'ECLIPSE TIMELINE MISSION',
      weatherLabel: 'TOTAL SOLAR ECLIPSE',
      introCallout: '🌑 SUNDIAL SHATTERED!',
      finaleMidCallout: '☀️ SUNDIAL ALIGNED!',
      finaleEndCallout: '✨ ENDLESS NIGHT BROKEN!',
      victoryEmblem: '🌑⚖️☀️',
      introAct1Title: 'A frozen Total Solar Eclipse locks the horizon in endless twilight!',
      introAct1Rise: 'Void Titan Vaitar shatters the Celestial Sundial across 7 wastelands!',
      introAct1Caption: 'Cross obsidian bridges and rift sanctuaries to gather every lost sun-shard.',
      introAct2Title: 'Astral Spirit Allies synchronize their elemental power with your blade!',
      introAct2Caption: 'Shatter Vaitar’s void armor to restart cosmic time.',
      finaleAct1Title: 'Void Titan Vaitar falls & every dark eclipse crack closes!',
      finaleAct1Caption: 'The seven golden shards whirl back into the Celestial Sundial.',
      finaleAct2Tag: 'CELESTIAL ALIGNMENT',
      finaleAct2Title: 'Sunlight tears open the eclipse corona across the sky!',
      finaleAct2Caption: 'Golden shockwaves sweep the obsidian bridges turning night into dawn.',
      finaleAct3Tag: 'KEEPER OF DAWN',
      finaleAct3Title: 'True sunrise returns across the Eclipse Wastelands!',
      finaleAct3Caption: 'The Star-Keeper guards the gleaming Sundial with all 6 Spirit Allies!',
    },
  },
];

const QUEST_CAMPAIGNS = {
  'queen-rescue': {
    id: 'queen-rescue',
    tag: 'QUEST I',
    title: 'Big River Kingdom · Spring Rescue',
    subtitle: '🌸 Spring Petals · Rescue & marry the Queen across 7 lush stages',
    iconKind: 'queen-quest',
    defaultTerrain: 'river',
  },
  'eclipse-war': {
    id: 'eclipse-war',
    tag: 'QUEST II',
    title: 'Eclipse Invasion · All Realms',
    subtitle: '🌑 Solar Eclipse · Fight across 6 realms & crush Emperor Vaitar',
    iconKind: 'eclipse-quest',
    defaultTerrain: 'eclipse',
  },
};
const SAFAL_YATRA_PROGRESS_KEY = 'safalpath-safar-yatra-progress-v2';
const SAFAL_DEFEATS_KEY = 'safalpath-guardian-defeats-v1';
const freshRun = () => ({ round: 0, lives: 3, hp: 100, maxHp: 100, combo: 0, score: 0, seconds: 35, questions: [] });
const MODES = {
  arcade: {
    title: 'Arcade Ladder',
    badge: 'BEST OF 3 ROUNDS',
    detail: '3 fast rounds · 35s clock · direct stage-to-stage KO duel',
    questionStyle: 'Crisp Best-of-3 rapid duel questions testing core mastery and output prediction.',
    rounds: 3, seconds: 35, lives: 3, hp: 75, damage: 25, multiplier: 1.25,
  },
  scenarios: {
    title: 'Tactical Scenarios',
    badge: 'CASE & DEBUG',
    detail: '5 applied case rounds · 55s clock · heavy 35 DMG strikes',
    questionStyle: 'Deep real-world troubleshooting, architectural decision, or workplace case scenarios.',
    rounds: 5, seconds: 55, lives: 3, hp: 150, damage: 35, multiplier: 1.75,
  },
  speed: {
    title: 'Time Attack Blitz',
    badge: '20s SHOT CLOCK',
    detail: '6 rapid waves · 20s flash timer · 2× chain score',
    questionStyle: 'Ultra-concise fast-reflex questions (<16 words) for split-second speed mastery.',
    rounds: 6, seconds: 20, lives: 3, hp: 120, damage: 25, multiplier: 2,
  },
  gauntlet: {
    title: 'Shadow Gauntlet',
    badge: 'HARDCORE BOSSES',
    detail: '8 intense waves · 45s clock · 160 HP · edge-case mastery',
    questionStyle: 'Challenging edge cases, trade-offs, and failure-mode mastery questions.',
    rounds: 8, seconds: 45, lives: 3, hp: 160, damage: 25, multiplier: 1.8,
  },
  rivalry: {
    title: 'Daily Rivalry',
    badge: 'DAILY MUTATOR',
    detail: '5 waves · rotating combat rules · interview showdown',
    questionStyle: 'Competitive interview-grade domain judgment and role-specific reasoning.',
    rounds: 5, seconds: 40, lives: 3, hp: 100, damage: 25, multiplier: 1.5,
  },
  endless: {
    title: 'Champion Defense',
    badge: 'ENDURANCE SURVIVAL',
    detail: '8 scaling waves · heal +1 heart every 3× combo streak',
    questionStyle: 'Multi-topic mastery waves scaling from fundamentals to applied execution.',
    rounds: 8, seconds: 45, lives: 3, hp: 160, damage: 25, multiplier: 1.9,
  },
};

const formatQuestionForMode = (item, modeId, roleLabel, guardianName) => {
  const [q, options, answer] = item;
  if (modeId === 'scenarios' && !/^Scenario|^Case/i.test(q)) {
    return {
      q: `Field Case (${roleLabel || 'Practice'} vs ${guardianName}): ${q}`,
      options,
      answer,
      explanation: EXPLANATIONS[q] || '',
    };
  }
  if (modeId === 'gauntlet' && !/^Boss Trial/i.test(q)) {
    return {
      q: `Mastery Check — ${q}`,
      options,
      answer,
      explanation: EXPLANATIONS[q] || '',
    };
  }
  return { q, options, answer, explanation: EXPLANATIONS[q] || '' };
};
const ARENA_BADGES = [
  { id: 'arena-rookie', title: 'Arena Rookie', detail: 'Defeat your first arena boss.' },
  { id: 'dragon-slayer', title: 'Dragon Slayer', detail: 'Win the Dragon Gauntlet.' },
  { id: 'combo-champion', title: 'Combo Champion', detail: 'Answer three questions correctly in a row.' },
  { id: 'speed-demon', title: 'Speed Demon', detail: 'Score 500 points in Blitz Trial.' },
  { id: 'untouchable', title: 'Untouchable', detail: 'Win a battle without losing a heart.' },
  { id: 'daily-champion', title: 'Daily Champion', detail: 'Win the rotating Daily Trial.' },
  { id: 'treasure-scout', title: 'Treasure Scout', detail: 'Win a Treasure Hunt and claim the hidden relic.' },
  { id: 'survivor', title: 'Iron Survivor', detail: 'Conquer Endless Survival mode.' },
  { id: 'fury-striker', title: 'Fury Striker', detail: 'Unleash a critical hit or Fury strike.' },
  { id: 'bounty-hunter', title: 'Bounty Hunter', detail: 'Claim a Daily Arena Bounty reward.' },
  { id: 'relic-finder', title: 'Relic Seeker', detail: 'Unlock a Mystery Relic Chest after battle.' },
  { id: 'rank-master', title: 'Crown Ascendant', detail: 'Reach 2,000+ Total Arena Points.' },
  { id: 'perfect-wave', title: 'Flawless Duelist', detail: 'Reach a 4× answer combo in battle.' },
  { id: 'companion-caller', title: 'Beast Tamer', detail: 'Summon a companion creature to battle a boss.' },
  { id: 'jungle-0', title: 'Van Veer', detail: 'Defeat Banraksh and enter Vindhya Aranya.' },
  { id: 'jungle-1', title: 'Gufa Veer', detail: 'Defeat Shilak Raksh in the echo caves.' },
  { id: 'jungle-2', title: 'Jal Yatri', detail: 'Cross Elephant Falls and defeat Megh-Kapi.' },
  { id: 'jungle-3', title: 'Sagar Saarthi', detail: 'Cross the Sapphire Ocean and defeat Makara.' },
  { id: 'jungle-4', title: 'Shankha Shodhak', detail: 'Explore the sunken cave and defeat Jal-Sarp.' },
  { id: 'jungle-5', title: 'Dweep Rakshak', detail: 'Defeat Agninaag on the Island of Dawn.' },
  { id: 'jungle-6', title: 'Safal Veer', detail: 'Defeat Mahashesh and rescue the queen.' },
  { id: 'kraken-slayer', title: 'Eclipse Conqueror', detail: 'Conquer Quest II and defeat Emperor Vaitar of the Shattered Realms.' },
];
const ARENA_RANKS = [
  { name: 'Woodland Scout', icon: '🌿', min: 0 },
  { name: 'Cave Explorer', icon: '🪨', min: 500 },
  { name: 'Wave Rider', icon: '🌊', min: 1200 },
  { name: 'Sunblade Knight', icon: '⚔️', min: 2500 },
  { name: 'Dragon Vanquisher', icon: '🛡️', min: 5000 },
  { name: 'Maharaja Legend', icon: '👑', min: 10000 },
];
const DAILY_BOUNTIES = [
  { id: 'first-win', title: 'First Strike', detail: 'Defeat any Arena stage boss today', reward: 75 },
  { id: 'combo-3', title: 'Streak Master', detail: 'Reach a 3× combo in a single battle', reward: 100 },
  { id: 'mode-trial', title: 'Mode Specialist', detail: 'Finish a Speed Blitz, Tactical Scenarios, or Champion Defense run', reward: 120 },
];
const COMPANIONS = [
  { id: 'wolf', name: 'Vanya', role: 'Forest Spirit', effect: '-20 HP Pounce + 100 pts', unlockOrder: 0 },
  { id: 'garuda', name: 'Garuda', role: 'Sky Storm Hawk', effect: '-15 HP + Remove 2 options', unlockOrder: 1 },
  { id: 'dolphin', name: 'Nila', role: 'Ocean Serpent', effect: 'Shield + Heal 1 Heart', unlockOrder: 2 },
  { id: 'phoenix', name: 'Surya', role: 'Solar Phoenix', effect: 'Fury 2× · -15 HP · +10s', unlockOrder: 3 },
  { id: 'vajra', name: 'Vajra', role: 'Volt Sabre-Tiger', effect: '-30 HP + Shatter Boss Armor!', unlockOrder: 4 },
  { id: 'leviathan', name: 'Himadri', role: 'Glacial Sea-Drake', effect: '+1 ❤️ · Shatter Armor + 150 pts', unlockOrder: 5 },
];
const PLAYABLE_HEROES = [
  { id: 'king', name: 'Arav', role: 'Sovereign Blade', icon: '⚔️', abilityName: 'Royal Decree Strike', abilityDesc: '30 DMG · -1 Boss Armor · +10s' },
  { id: 'mage', name: 'Aria', role: 'Astral Sage', icon: '🔮', abilityName: 'Chrono-Nova Pulse', abilityDesc: 'Remove 2 options · +12s · 20 DMG' },
  { id: 'assassin', name: 'Rudra', role: 'Crimson Striker', icon: '🗡️', abilityName: 'Shadow Twin-Slash', abilityDesc: '2× Fury · +15 Blade DMG · 25 DMG' },
  { id: 'guardian', name: 'Kavach', role: 'Iron Sentinel', icon: '🛡️', abilityName: 'Immortal Bulwark', abilityDesc: '+1 ❤️ Heart · Aegis Shield · 15 DMG' },
];
const readArenaBadges = () => { try { const badges = JSON.parse(localStorage.getItem('safalpath-arena-badges') || '[]'); return Array.isArray(badges) ? badges : []; } catch { return []; } };
const readUsedCompanions = (key) => { try { const data = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(data) ? data : []; } catch { return []; } };
const readUnlockedCompanions = (key) => { try { const data = JSON.parse(localStorage.getItem(key) || '["wolf"]'); return Array.isArray(data) && data.length ? data : ['wolf']; } catch { return ['wolf']; } };
const readGuardianDefeats = () => { try { const data = JSON.parse(localStorage.getItem(SAFAL_DEFEATS_KEY) || '{}'); return data && typeof data === 'object' ? data : {}; } catch { return {}; } };
const readDailyBounties = (key) => { try { const data = JSON.parse(localStorage.getItem(key) || '{}'); return data && typeof data === 'object' ? data : {}; } catch { return {}; } };
const shuffle = (items) => [...items].sort(() => Math.random() - 0.5);

export default function Arena() {
  const { user, syncUser } = useAuth();
  const currentUserId = String(user?._id || user?.id || 'demo-user');
  const category = categoryFor(user);
  const questionBank = useMemo(() => questionsForLearner(user, category), [user?.targetRole, user?.degree, category]);
  const recentQuestionKey = `safalpath-arena-recent-questions-${user?._id || user?.id || user?.email || 'learner'}-${category}`;
  const trackLabel = [user?.targetRole, user?.degree].filter(Boolean).join(' · ') || 'Open learning';
  const [leaderboard, setLeaderboard] = useState([]);
  const [leaderboardScope, setLeaderboardScope] = useState('all');
  const [leaderboardSort, setLeaderboardSort] = useState('total');
  const [leaderboardRefresh, setLeaderboardRefresh] = useState(0);
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);
  const [leaderboardError, setLeaderboardError] = useState('');
  const [leaderboardUpdateNote, setLeaderboardUpdateNote] = useState('');
  const [lastBattleXp, setLastBattleXp] = useState(0);
  const [showArenaOverview, setShowArenaOverview] = useState(() => {
    try {
      if (!sessionStorage.getItem('safalpath-arena-overview-seen')) {
        sessionStorage.setItem('safalpath-arena-overview-seen', '1');
        return true;
      }
    } catch { /* ignore */ }
    return false;
  });
  const [showOpening, setShowOpening] = useState(false);
  const [showTravel, setShowTravel] = useState(false);
  const [previewGuardian, setPreviewGuardian] = useState(null);
  const [showRescueVideo, setShowRescueVideo] = useState(false);
  const [showBestiary, setShowBestiary] = useState(false);
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  const [questionSource, setQuestionSource] = useState('groq');
  const [questionNotice, setQuestionNotice] = useState('');
  const [run, setRun] = useState(freshRun);
  const [active, setActive] = useState(false);
  const [answerState, setAnswerState] = useState('');
  const [battleFx, setBattleFx] = useState('');
  const [koState, setKoState] = useState('');
  const [damagePopup, setDamagePopup] = useState(null);
  const [best, setBest] = useState(() => Number(localStorage.getItem('safalpath-arena-best')) || 0);
  const [totalArenaPts, setTotalArenaPts] = useState(() => Math.max(Number(localStorage.getItem('safalpath-arena-total')) || 0, Number(localStorage.getItem('safalpath-arena-best')) || 0));
  const [wins, setWins] = useState(() => Number(localStorage.getItem('safalpath-arena-wins')) || 0);
  const [guardianDefeats, setGuardianDefeats] = useState(readGuardianDefeats);
  const [reward, setReward] = useState('');
  const [showVictory, setShowVictory] = useState(false);
  const [showDefeat, setShowDefeat] = useState(false);
  const [lastOutcome, setLastOutcome] = useState({ score: 0, maxCombo: 0, remainingHp: 0, guardianIndex: 0 });
  const [mode, setMode] = useState('arcade');
  const [arenaTab, setArenaTab] = useState('play');
  const [switchingTrack, setSwitchingTrack] = useState(false);
  const switchArenaTrack = async (preset) => {
    if (active || mapMarch || switchingTrack) return;
    setSwitchingTrack(true);
    unlockArenaAudio();
    playArenaSound('powerup', soundEnabled);
    setQuestionNotice('');
    if (user) syncUser({ ...user, targetRole: preset.role, degree: preset.degree });
    try {
      const { data } = await API.put('/user/profile/preferences', { targetRole: preset.role, degree: preset.degree });
      syncUser(data.user, data.levelInfo);
    } catch { /* optimistic local preference preserved */ }
    finally { setSwitchingTrack(false); }
  };
  const [realmTerrain, setRealmTerrain] = useState('river');
  const [showAtlasModal, setShowAtlasModal] = useState(false);
  const [arenaBadges, setArenaBadges] = useState(readArenaBadges);
  const [newBadges, setNewBadges] = useState([]);
  const [mistakes, setMistakes] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(() => localStorage.getItem('safalpath-arena-sound') !== 'off');
  const [activeQuest, setActiveQuest] = useState('queen-rescue');
  const activeMapMeta = FANTASY_ATLAS_MAPS.find((m) => m.terrain === realmTerrain) || FANTASY_ATLAS_MAPS[0];
  const questMeta = QUEST_CAMPAIGNS[activeQuest] || QUEST_CAMPAIGNS['queen-rescue'];
  const activeRoute = activeMapMeta.route;
  const activeWeather = activeMapMeta.weather || 'spring';
  const heroStorageKey = `safalpath-arena-hero-${currentUserId}`;
  const [selectedHeroId, setSelectedHeroId] = useState(() => localStorage.getItem(`safalpath-arena-hero-${currentUserId}`) || 'king');
  const [heroAbilityUsed, setHeroAbilityUsed] = useState(false);
  const activeHeroMeta = PLAYABLE_HEROES.find((h) => h.id === selectedHeroId) || PLAYABLE_HEROES[0];
  const selectPlayableHero = (heroId) => {
    setSelectedHeroId(heroId);
    try { localStorage.setItem(heroStorageKey, heroId); } catch { /* ignore */ }
    unlockArenaAudio();
    playArenaSound('powerup', soundEnabled);
  };
  const heroDisplayName = `${selectedHeroId === 'king' ? (activeMapMeta.heroTitle || 'KING') : activeHeroMeta.name.toUpperCase()} ${user?.name?.split(' ')[0]?.toUpperCase() || 'HERO'}`;
  const questProgressKey = realmTerrain === 'river' ? SAFAL_YATRA_PROGRESS_KEY : `safalpath-atlas-${realmTerrain}-${currentUserId}`;
  const [jungleProgress, setJungleProgress] = useState(() => Math.max(0, Math.min(activeRoute.length, Number(localStorage.getItem(questProgressKey)) || 0)));
  const jungleStage = Math.min(jungleProgress, activeRoute.length - 1);
  const [selectedMapStop, setSelectedMapStop] = useState(jungleStage);
  useEffect(() => { setSelectedMapStop(jungleStage); }, [jungleStage]);
  const todayKey = new Date().toISOString().slice(0, 10);
  const dailyBestKey = `safalpath-arena-daily-best-${todayKey}`;
  const dailyBountyKey = `safalpath-arena-bounties-${todayKey}`;
  const [dailyBest, setDailyBest] = useState(() => Number(localStorage.getItem(dailyBestKey)) || 0);
  const [dailyBounties, setDailyBounties] = useState(() => readDailyBounties(dailyBountyKey));
  const [relicChest, setRelicChest] = useState(null);
  const dailyModifiers = [
    { name: 'Swift Current', detail: 'Combo tide · 45 seconds · 1.5× score', seconds: 45, lives: 3, multiplier: 1.5 },
    { name: 'Glass Heart', detail: 'Two hearts · 45 seconds · 2× score', seconds: 45, lives: 2, multiplier: 2 },
    { name: 'Second Wind', detail: 'Four hearts · 45 seconds · steady climb', seconds: 45, lives: 4, multiplier: 1 },
  ];
  const dayNumber = Math.floor(Date.now() / 86400000);
  const dailyModifier = dailyModifiers[dayNumber % dailyModifiers.length];
  const usedCompanionsKey = `safalpath-arena-used-companions-${currentUserId}-${activeQuest}`;
  const unlockedCompanionsKey = `safalpath-unlocked-companions-${currentUserId}`;
  const [removedOptions, setRemovedOptions] = useState([]);
  const [shieldActive, setShieldActive] = useState(false);
  const [furyActive, setFuryActive] = useState(false);
  const [critLanded, setCritLanded] = useState(false);
  const [unlockedCompanions, setUnlockedCompanions] = useState(() => readUnlockedCompanions(unlockedCompanionsKey));
  const [unlockCutscene, setUnlockCutscene] = useState(null);
  const [usedCompanions, setUsedCompanions] = useState(() => readUsedCompanions(usedCompanionsKey));
  const [activeCompanion, setActiveCompanion] = useState(null);
  const [summonCutscene, setSummonCutscene] = useState(null);
  const [stance, setStance] = useState('valor');
  const [bossArmor, setBossArmor] = useState(2);
  const [maxBossArmor, setMaxBossArmor] = useState(2);
  const [staggered, setStaggered] = useState(false);
  const [shrineOpen, setShrineOpen] = useState(false);
  const [shrineUsed, setShrineUsed] = useState(false);
  const [whetstoneBonus, setWhetstoneBonus] = useState(0);
  const timeoutRef = useRef(null);
  const mapMarchRef = useRef(null);
  const questMapRef = useRef(null);
  const routeScrollRef = useRef(null);
  const [mapMarch, setMapMarch] = useState(null);
  const questions = run.questions;
  const current = questions[run.round];

  useEffect(() => () => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    if (mapMarchRef.current) window.clearTimeout(mapMarchRef.current);
    stopArenaMusic();
  }, []);

  useEffect(() => {
    const battleGuardian = activeRoute[run.jungleStage] || activeRoute[jungleStage];
    if (active && !summonCutscene && !unlockCutscene && soundEnabled) {
      startArenaMusic(battleGuardian?.biome || 'forest', true);
    } else if (!showOpening && !showTravel && !showRescueVideo && !previewGuardian && !summonCutscene && !unlockCutscene) {
      stopArenaMusic();
    }
  }, [active, activeRoute, soundEnabled, run.jungleStage, jungleStage, showOpening, showTravel, showRescueVideo, previewGuardian, summonCutscene, unlockCutscene]);

  useEffect(() => {
    const serverBest = Number(user?.skillArena?.bestScore) || 0;
    const serverTotal = Math.max(Number(user?.skillArena?.totalScore) || 0, serverBest);
    const serverWins = Number(user?.skillArena?.wins) || 0;
    setBest(serverBest);
    setTotalArenaPts(serverTotal);
    setWins(serverWins);
    localStorage.setItem('safalpath-arena-best', String(serverBest));
    localStorage.setItem('safalpath-arena-total', String(serverTotal));
    localStorage.setItem('safalpath-arena-wins', String(serverWins));
    setJungleProgress(Math.max(0, Math.min(activeRoute.length, Number(localStorage.getItem(questProgressKey)) || 0)));
    setUsedCompanions(readUsedCompanions(usedCompanionsKey));
    setUnlockedCompanions(readUnlockedCompanions(unlockedCompanionsKey));
  }, [currentUserId, activeQuest, questProgressKey, activeRoute.length, usedCompanionsKey, unlockedCompanionsKey, user?.skillArena?.bestScore, user?.skillArena?.totalScore, user?.skillArena?.wins]);

  const toggleSound = () => {
    unlockArenaAudio();
    setSoundEnabled((prev) => {
      const next = !prev;
      localStorage.setItem('safalpath-arena-sound', next ? 'on' : 'off');
      if (next) playArenaSound('powerup', true);
      else stopArenaMusic();
      return next;
    });
  };

  useEffect(() => {
    let live = true;
    setLeaderboardLoading(true);
    API.get(`/user/skill-arena/leaderboard?scope=${leaderboardScope}&sortBy=${leaderboardSort}`)
      .then(({ data }) => { if (live) { setLeaderboard(Array.isArray(data.leaderboard) ? data.leaderboard : []); setLeaderboardError(''); } })
      .catch(() => { if (live) { setLeaderboard([]); setLeaderboardError('Arena rankings need a saved account connection. You can keep playing and retry later.'); } })
      .finally(() => { if (live) setLeaderboardLoading(false); });
    return () => { live = false; };
  }, [leaderboardScope, leaderboardSort, leaderboardRefresh]);

  const saveArenaRun = (score, won) => {
    API.post('/user/skill-arena/record', { score, won, mode, category, scope: leaderboardScope, sortBy: leaderboardSort })
      .then(({ data }) => {
        if (Array.isArray(data.leaderboard)) setLeaderboard(data.leaderboard);
        if (data.user) syncUser(data.user, data.levelInfo);
        const xpEarned = Number(data.xpAwarded) || (won ? 25 : 10);
        setLastBattleXp(xpEarned);
        setLeaderboardError('');
        setLeaderboardUpdateNote(`+${score.toLocaleString()} Arena pts · +${xpEarned} XP synced to leaderboard!`);
      })
      .catch(() => {
        setLeaderboardError('This run was saved locally. Connect the account service to join the shared Arena rankings.');
      });
  };

  const saveArenaBonus = (points, label) => {
    setTotalArenaPts((prev) => {
      const next = prev + points;
      localStorage.setItem('safalpath-arena-total', String(next));
      return next;
    });
    API.post('/user/skill-arena/bonus', { points, label, scope: leaderboardScope, sortBy: leaderboardSort })
      .then(({ data }) => {
        if (Array.isArray(data.leaderboard)) setLeaderboard(data.leaderboard);
        if (data.user) syncUser(data.user, data.levelInfo);
        setLeaderboardUpdateNote(`${label}: +${points} Arena pts · +${data.xpAwarded || 15} XP added!`);
      })
      .catch(() => {
        setLeaderboardUpdateNote(`${label}: +${points} Arena pts saved locally!`);
      });
  };

  const unlockArenaBadges = (ids = []) => {
    setArenaBadges((prev) => {
      const merged = [...new Set([...prev, ...ids])];
      const added = merged.filter((id) => !prev.includes(id));
      if (added.length) setNewBadges(added);
      localStorage.setItem('safalpath-arena-badges', JSON.stringify(merged));
      return merged;
    });
  };

  const claimBounty = (bounty) => {
    const state = dailyBounties[bounty.id];
    if (!state?.ready || state?.claimed) return;
    playArenaSound('victory', soundEnabled);
    const updated = { ...dailyBounties, [bounty.id]: { ready: true, claimed: true } };
    setDailyBounties(updated);
    localStorage.setItem(dailyBountyKey, JSON.stringify(updated));
    saveArenaBonus(bounty.reward, `Daily Bounty · ${bounty.title}`);
    unlockArenaBadges(['bounty-hunter', ...(totalArenaPts + bounty.reward >= 2000 ? ['rank-master'] : [])]);
  };

  const openMysteryChest = () => {
    if (!relicChest || relicChest.opened) return;
    playArenaSound('crit', soundEnabled);
    const bonus = relicChest.points;
    setRelicChest((prev) => ({ ...prev, opened: true }));
    saveArenaBonus(bonus, 'Mystery Relic Chest');
    unlockArenaBadges(['relic-finder', ...(totalArenaPts + bonus >= 2000 ? ['rank-master'] : [])]);
  };

  const finish = (won, score, maxCombo, remainingLives, remainingHp = 0, usedCrit = false) => {
    setActive(false);
    setKoState('');
    setBattleFx('');
    if (run.reviewMode) {
      setReward(won ? 'Rematch complete · missed concepts cleared' : 'Rematch finished · review the answers and try again');
      if (won) playArenaSound('victory', soundEnabled);
      return;
    }
    const nextTotal = totalArenaPts + score;
    setTotalArenaPts(nextTotal);
    localStorage.setItem('safalpath-arena-total', String(nextTotal));
    if (score > best) { setBest(score); localStorage.setItem('safalpath-arena-best', String(score)); }
    if (mode === 'rivalry' && score > dailyBest) { setDailyBest(score); localStorage.setItem(dailyBestKey, String(score)); }
    saveArenaRun(score, won);

    const nextBounties = { ...dailyBounties };
    if (won) nextBounties['first-win'] = { ...(nextBounties['first-win'] || {}), ready: true };
    if (maxCombo >= 3) nextBounties['combo-3'] = { ...(nextBounties['combo-3'] || {}), ready: true };
    if (['speed', 'scenarios', 'endless'].includes(mode)) nextBounties['mode-trial'] = { ...(nextBounties['mode-trial'] || {}), ready: true };
    setDailyBounties(nextBounties);
    localStorage.setItem(dailyBountyKey, JSON.stringify(nextBounties));

    const routeStage = Math.min(run.jungleStage ?? jungleStage, activeRoute.length - 1);
    const stars = !won ? 0 : remainingLives >= run.maxLives ? 3 : remainingLives >= run.maxLives - 1 ? 2 : 1;
    setLastOutcome({ score, maxCombo, remainingHp, guardianIndex: routeStage, stars });
    let clearedRouteStage = null;
    if (won) {
      playArenaSound('victory', soundEnabled);
      const next = wins + 1; setWins(next); localStorage.setItem('safalpath-arena-wins', String(next));
      clearedRouteStage = routeStage;
      const nextProgress = Math.min(activeRoute.length, routeStage + 1);
      setJungleProgress(nextProgress); localStorage.setItem(questProgressKey, String(nextProgress));
      const defeatKey = realmTerrain === 'river' ? routeStage : `${realmTerrain}-${routeStage}`;
      const updatedDefeats = { ...guardianDefeats, [defeatKey]: (guardianDefeats[defeatKey] || 0) + 1 };
      setGuardianDefeats(updatedDefeats);
      localStorage.setItem(SAFAL_DEFEATS_KEY, JSON.stringify(updatedDefeats));
      setReward(routeStage === activeRoute.length - 1 ? activeMapMeta.completeReward : `${activeRoute[routeStage].name} defeated · ${activeRoute[routeStage].reward}`);
      const chestRoll = mode === 'scenarios' || maxCombo >= 3 || Math.random() < 0.55;
      setRelicChest(chestRoll ? { points: [50, 75, 100][Math.floor(Math.random() * 3)], opened: false } : null);
      setShowDefeat(false);
      const nextCreature = COMPANIONS.find((c) => !unlockedCompanions.includes(c.id));
      const isFinalRouteStage = routeStage === activeRoute.length - 1;
      if (nextCreature) {
        const mergedUnlocked = [...unlockedCompanions, nextCreature.id];
        setUnlockedCompanions(mergedUnlocked);
        try { localStorage.setItem(unlockedCompanionsKey, JSON.stringify(mergedUnlocked)); } catch { /* ignore */ }
        setUnlockCutscene({ comp: nextCreature, guardian: activeRoute[routeStage], isFinalRouteStage });
        setShowRescueVideo(false);
        setShowVictory(false);
      } else if (isFinalRouteStage) {
        setShowRescueVideo(true);
        setShowVictory(false);
      } else {
        setShowVictory(true);
      }
    } else {
      playArenaSound('defeat', soundEnabled);
      setRelicChest(null);
      setReward(`${activeRoute[routeStage].name} held the line · +${score} pts saved to leaderboard`);
      setShowVictory(false);
      setShowDefeat(true);
    }
    const earned = new Set(arenaBadges);
    if (won) earned.add('arena-rookie');
    if (won && mode === 'gauntlet') earned.add('dragon-slayer');
    if (won && mode === 'rivalry') earned.add('daily-champion');
    if (won && mode === 'scenarios') earned.add('treasure-scout');
    if (won && mode === 'endless') earned.add('survivor');
    if (usedCrit || critLanded || maxCombo >= 3) earned.add('fury-striker');
    if (maxCombo >= 3) earned.add('combo-champion');
    if (maxCombo >= 4) earned.add('perfect-wave');
    if (nextTotal >= 2000) earned.add('rank-master');
    if (mode === 'speed' && score >= 500) earned.add('speed-demon');
    if (won && remainingLives === run.maxLives) earned.add('untouchable');
    if (won && clearedRouteStage !== null && activeQuest === 'queen-rescue') earned.add(`jungle-${clearedRouteStage}`);
    if (won && clearedRouteStage === activeRoute.length - 1 && activeQuest === 'eclipse-war') earned.add('kraken-slayer');
    const updated = [...earned];
    setNewBadges(updated.filter((id) => !arenaBadges.includes(id)));
    setArenaBadges(updated);
    localStorage.setItem('safalpath-arena-badges', JSON.stringify(updated));
  };

  const randomizeQuestion = ({ q, options, answer, explanation = '' }) => {
    const ordered = shuffle(options.map((text, index) => ({ text, correct: index === answer })));
    return { q, options: ordered.map((item) => item.text), answer: ordered.findIndex((item) => item.correct), explanation };
  };

  const stopPctFor = (idx, total) => Math.min(89, 5 + (Math.max(0, Math.min(idx, total - 1)) / Math.max(1, total - 1)) * 83);

  const openCutsceneAfterMarch = (stage, skipOpening) => {
    if (mapMarchRef.current) window.clearTimeout(mapMarchRef.current);
    setMapMarch(null);
    if (skipOpening || stage > 0) { setShowOpening(false); setShowTravel(true); }
    else { setShowTravel(false); setShowOpening(true); }
  };

  const getStageBattleStats = (rules, isFinalBoss) => {
    const rounds = isFinalBoss ? Math.min(11, Math.max(8, rules.rounds + 4)) : rules.rounds;
    const hp = isFinalBoss ? Math.max(rules.hp + 90, (rounds - 1) * rules.damage) : rules.hp;
    const lives = isFinalBoss ? Math.min(5, rules.lives + 1) : rules.lives;
    return { rounds, hp, lives };
  };

  const start = async (skipOpening = false) => {
    if (generatingQuestions || mapMarch) return;
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    if (mapMarchRef.current) window.clearTimeout(mapMarchRef.current);
    setGeneratingQuestions(true); setQuestionNotice(''); setShowDefeat(false); setShowVictory(false);
    const stage = jungleProgress >= activeRoute.length ? 0 : jungleProgress;
    const isFinalBoss = stage === activeRoute.length - 1;
    const baseRules = MODES[mode] || MODES.arcade;
    const rules = mode === 'rivalry' ? { ...baseRules, ...dailyModifier } : baseRules;
    const { rounds: effectiveRounds, hp: effectiveHp, lives: effectiveLives } = getStageBattleStats(rules, isFinalBoss);
    let questions = [];
    let source = 'groq';
    let recent = [];
    try { const stored = JSON.parse(localStorage.getItem(recentQuestionKey) || '[]'); recent = Array.isArray(stored) ? stored.filter((item) => typeof item === 'string').slice(-80) : []; } catch { recent = []; }
    try {
      const { data } = await API.post('/ai/arena-questions', {
        count: effectiveRounds,
        mode: rules.title,
        modeId: mode,
        questionStyle: rules.questionStyle,
        stageName: activeRoute[stage]?.stageName || activeRoute[stage]?.place || realmTerrain,
        category,
        guardian: activeRoute[stage]?.name || 'Mahashesh',
        targetRole: user?.targetRole || '',
        degree: user?.degree || '',
        previousQuestions: recent,
      }, { timeout: 30000 });
      if (!Array.isArray(data.questions) || data.questions.length < effectiveRounds) throw new Error('Groq did not return a complete question set.');
      questions = data.questions.slice(0, effectiveRounds).map((item) => ({ q: item.q, options: item.options, answer: item.answer, explanation: item.explanation || '' }));
      source = data.source === 'groq' ? 'groq' : 'local';
    } catch {
      source = 'local';
      const used = new Set(recent.map((question) => question.toLocaleLowerCase().replace(/\s+/g, ' ').trim()));
      const fresh = shuffle(questionBank).filter((item) => !used.has(item[0].toLocaleLowerCase().replace(/\s+/g, ' ').trim()));
      const fallback = fresh.length ? fresh : shuffle(questionBank);
      questions = Array.from({ length: effectiveRounds }, (_, index) => {
        const formatted = formatQuestionForMode(fallback[index % fallback.length], mode, user?.targetRole || category, activeRoute[stage]?.name || 'Boss');
        return randomizeQuestion(formatted);
      });
      setQuestionNotice('Groq question generation is unavailable. This round uses mode-tailored local practice questions; configure GROQ_API_KEY on the backend for fresh AI questions.');
    }
    setQuestionSource(source);
    const maxRounds = questions.length;
    const hp = effectiveHp;
    setRun({ ...freshRun(), jungleStage: stage, lives: effectiveLives, hp, maxHp: hp, seconds: rules.seconds, roundSeconds: rules.seconds, maxRounds, maxLives: effectiveLives, damage: rules.damage, multiplier: rules.multiplier, questions });
    try { localStorage.setItem(recentQuestionKey, JSON.stringify([...recent, ...questions.map((item) => item.q)].slice(-80))); } catch { /* Storage can be unavailable in private browsing. */ }
    if (stage === 0 && jungleProgress >= activeRoute.length) {
      setJungleProgress(0);
      localStorage.setItem(questProgressKey, '0');
      setUsedCompanions([]);
      localStorage.setItem(usedCompanionsKey, '[]');
    }
    setAnswerState(''); setBattleFx(''); setKoState(''); setDamagePopup(null);
    setRemovedOptions([]);
    setShieldActive(false); setFuryActive(false); setCritLanded(false);
    setActiveCompanion(null); setSummonCutscene(null);
    const initArmor = stage === activeRoute.length - 1 || mode === 'gauntlet' ? 3 : 2;
    setBossArmor(initArmor); setMaxBossArmor(initArmor); setStaggered(false);
    setStance('valor'); setShrineOpen(false); setShrineUsed(false); setWhetstoneBonus(0); setHeroAbilityUsed(false);
    setMistakes([]); setReward('');
    setShowRescueVideo(false);
    setGeneratingQuestions(false);

    // Phase 1: Scroll Quest Map into focus and visibly march Hero along the Quest Road first
    unlockArenaAudio();
    playArenaSound('powerup', soundEnabled);
    setSelectedMapStop(stage);
    const toPct = stopPctFor(stage, activeRoute.length);
    const fromPct = stage > 0 ? stopPctFor(stage - 1, activeRoute.length) : Math.max(1.2, toPct - 4.8);
    setMapMarch({ fromPct, toPct, stage, atTarget: false, skipOpening, guardianName: activeRoute[stage]?.name || 'Guardian' });

    if (questMapRef.current) {
      questMapRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (routeScrollRef.current) {
      const scroller = routeScrollRef.current;
      const targetScroll = Math.max(0, ((stage + 0.5) / activeRoute.length) * scroller.scrollWidth - scroller.clientWidth / 2);
      scroller.scrollTo({ left: targetScroll, behavior: 'smooth' });
    }

    window.setTimeout(() => {
      setMapMarch((prev) => (prev ? { ...prev, atTarget: true } : prev));
    }, 70);
    mapMarchRef.current = window.setTimeout(() => {
      openCutsceneAfterMarch(stage, skipOpening);
    }, 1400);
  };

  const beginTravel = () => { playArenaSound('powerup', soundEnabled); setShowOpening(false); setShowTravel(true); };
  const beginBattle = () => {
    playArenaSound('powerup', soundEnabled);
    setShowTravel(false);
    setShowOpening(false);
    setActive(true);
  };
  const retreatFromBattle = () => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    setActive(false);
    stopArenaMusic();
  };

  const startReview = () => {
    if (!mistakes.length) return;
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    const questions = mistakes.map((item) => randomizeQuestion(item));
    const maxRounds = questions.length;
    const hp = maxRounds * 25;
    setMode('arcade');
    setShowDefeat(false); setShowVictory(false); setShowRescueVideo(false);
    setRun({ ...freshRun(), jungleStage, lives: 3, hp, maxHp: hp, seconds: 35, roundSeconds: 35, maxRounds, maxLives: 3, damage: 25, multiplier: 1, reviewMode: true, questions });
    setAnswerState(''); setBattleFx(''); setKoState(''); setDamagePopup(null);
    setRemovedOptions([]);
    setShieldActive(false); setFuryActive(false); setCritLanded(false);
    setActiveCompanion(null); setSummonCutscene(null);
    setBossArmor(2); setMaxBossArmor(2); setStaggered(false);
    setStance('valor'); setShrineOpen(false); setShrineUsed(false); setWhetstoneBonus(0); setHeroAbilityUsed(false);
    setMistakes([]); setReward(''); setActive(true);
  };

  const summonCompanion = (comp) => {
    if (!active || answerState || koState || summonCutscene || !unlockedCompanions.includes(comp.id) || usedCompanions.includes(comp.id)) return;
    unlockArenaAudio();
    const updatedUsed = [...new Set([...usedCompanions, comp.id])];
    setUsedCompanions(updatedUsed);
    try { localStorage.setItem(usedCompanionsKey, JSON.stringify(updatedUsed)); } catch { /* ignore */ }
    setActiveCompanion(comp);
    unlockArenaBadges(['companion-caller']);

    let dmg = 0;
    let bonusPts = 0;
    let heal = 0;
    let bonusTime = 0;
    let popupText = '';
    let fxTone = 'crit';
    let removeOptions = false;
    let grantShield = false;
    let grantFury = false;
    let shatterArmor = false;

    if (comp.id === 'wolf') {
      dmg = 20;
      bonusPts = 100;
      popupText = '🐺 VANYA POUNCE -20 HP!';
    } else if (comp.id === 'garuda') {
      dmg = 15;
      bonusPts = 75;
      popupText = '🦅 GARUDA TALON -15 HP!';
      fxTone = 'hit';
      removeOptions = true;
    } else if (comp.id === 'dolphin') {
      heal = 1;
      grantShield = true;
      popupText = '🐬 NILA SHIELD +1 ❤️!';
      fxTone = 'blocked';
    } else if (comp.id === 'phoenix') {
      dmg = 15;
      bonusPts = 75;
      bonusTime = 10;
      grantFury = true;
      popupText = '🔥 SURYA FLARE -15 HP · 2× · +10s!';
    } else if (comp.id === 'vajra') {
      dmg = 30;
      bonusPts = 120;
      shatterArmor = true;
      popupText = '⚡ VAJRA THUNDER -30 HP · ARMOR SHATTERED!';
    } else if (comp.id === 'leviathan') {
      dmg = 15;
      heal = 1;
      bonusPts = 150;
      shatterArmor = true;
      popupText = '❄️ HIMADRI FROST +1 ❤️ · SHATTER!';
      fxTone = 'blocked';
    }

    setSummonCutscene({ comp, dmg, bonusPts, heal, bonusTime, popupText, fxTone, removeOptions, grantShield, grantFury, shatterArmor });
  };

  const completeSummonCutscene = () => {
    const payload = summonCutscene;
    setSummonCutscene(null);
    if (!payload) return;

    const { dmg, bonusPts, heal, bonusTime, popupText, fxTone, removeOptions, grantShield, grantFury, shatterArmor } = payload;
    if (grantShield) setShieldActive(true);
    if (grantFury) setFuryActive(true);
    if (shatterArmor) { setBossArmor(0); setStaggered(true); }
    if (removeOptions && current?.options) {
      setRemovedOptions((prev) => {
        if (prev.length >= 2) return prev;
        const candidates = shuffle(current.options.map((_, idx) => idx).filter((idx) => idx !== current.answer && !prev.includes(idx)));
        return [...prev, ...candidates.slice(0, 2 - prev.length)];
      });
    }

    const nextHp = Math.max(0, run.hp - dmg);
    const nextLives = Math.min(run.maxLives, run.lives + heal);
    const nextScore = run.score + bonusPts;
    setBattleFx(fxTone);
    playArenaSound(fxTone, soundEnabled);
    setDamagePopup({ id: Date.now(), text: popupText, tone: fxTone === 'blocked' ? 'blocked' : 'crit' });
    setRun((prev) => ({ ...prev, hp: nextHp, lives: nextLives, score: nextScore, seconds: prev.seconds + (bonusTime || 0) }));

    if (nextHp <= 0) {
      setKoState('monster-ko');
      timeoutRef.current = window.setTimeout(() => {
        setDamagePopup({ id: Date.now() + 1, text: '💥 COMPANION FINISHER!', tone: 'ko' });
        timeoutRef.current = window.setTimeout(() => {
          finish(true, nextScore, Math.max(run.maxCombo || 0, run.combo), nextLives, 0, true);
        }, 850);
      }, 550);
    } else {
      timeoutRef.current = window.setTimeout(() => {
        setBattleFx('');
        setDamagePopup(null);
      }, 950);
    }
  };

  const claimShrineBlessing = (choice) => {
    if (!shrineOpen) return;
    unlockArenaAudio();
    playArenaSound('powerup', soundEnabled);
    setShrineOpen(false);
    setShrineUsed(true);
    if (choice === 'heal') {
      setRun((prev) => ({ ...prev, lives: Math.min(prev.maxLives, prev.lives + 1) }));
      setDamagePopup({ id: Date.now(), text: '💧 AMRIT BLESSING +1 ❤️!', tone: 'blocked' });
    } else if (choice === 'whetstone') {
      setWhetstoneBonus(15);
      setDamagePopup({ id: Date.now(), text: '⚔️ BLADE HONED +15 DMG!', tone: 'crit' });
    } else if (choice === 'oracle' && current?.options) {
      setRemovedOptions((prev) => {
        if (prev.length >= 2) return prev;
        const cand = shuffle(current.options.map((_, idx) => idx).filter((idx) => idx !== current.answer && !prev.includes(idx)));
        return [...prev, ...cand.slice(0, 1)];
      });
      setDamagePopup({ id: Date.now(), text: '🔮 ORACLE EYE · 1 OPTION REMOVED!', tone: 'hit' });
    }
    timeoutRef.current = window.setTimeout(() => setDamagePopup(null), 900);
  };

  const triggerHeroAbility = () => {
    if (!active || heroAbilityUsed || answerState || koState || shrineOpen || summonCutscene) return;
    unlockArenaAudio();
    setHeroAbilityUsed(true);

    let dmg = 20;
    let bonusPts = 80;
    let extraTime = 0;
    let heal = 0;
    let fxTone = 'crit';
    let popupText = '';

    if (selectedHeroId === 'king') {
      dmg = 30;
      extraTime = 10;
      const nextArmor = Math.max(0, bossArmor - 1);
      setBossArmor(nextArmor);
      if (nextArmor === 0) setStaggered(true);
      popupText = '⚔️ ROYAL DECREE -30 HP · -1 ARMOR · +10s!';
    } else if (selectedHeroId === 'mage') {
      dmg = 20;
      extraTime = 12;
      fxTone = 'hit';
      if (current?.options) {
        setRemovedOptions((prev) => {
          if (prev.length >= 2) return prev;
          const candidates = shuffle(current.options.map((_, idx) => idx).filter((idx) => idx !== current.answer && !prev.includes(idx)));
          return [...prev, ...candidates.slice(0, 2 - prev.length)];
        });
      }
      popupText = '🔮 CHRONO-NOVA -20 HP · -2 OPTIONS · +12s!';
    } else if (selectedHeroId === 'assassin') {
      dmg = 25;
      bonusPts = 90;
      setFuryActive(true);
      setWhetstoneBonus((w) => w + 15);
      popupText = '🗡️ SHADOW TWIN-SLASH -25 HP · 2× FURY!';
    } else {
      dmg = 15;
      bonusPts = 75;
      heal = 1;
      fxTone = 'blocked';
      setShieldActive(true);
      popupText = '🛡️ IMMORTAL BULWARK +1 ❤️ · AEGIS SHIELD!';
    }

    const nextHp = Math.max(0, run.hp - dmg);
    const nextLives = Math.min(run.maxLives, run.lives + heal);
    const nextScore = run.score + bonusPts;
    setBattleFx(fxTone);
    playArenaSound(fxTone, soundEnabled);
    setDamagePopup({ id: Date.now(), text: popupText, tone: fxTone === 'blocked' ? 'blocked' : 'crit' });
    setRun((prev) => ({ ...prev, hp: nextHp, lives: nextLives, score: nextScore, seconds: prev.seconds + extraTime }));

    if (nextHp <= 0) {
      setKoState('monster-ko');
      timeoutRef.current = window.setTimeout(() => {
        setDamagePopup({ id: Date.now() + 1, text: `💥 ${activeHeroMeta.abilityName.toUpperCase()} K.O.!`, tone: 'ko' });
        timeoutRef.current = window.setTimeout(() => {
          finish(true, nextScore, Math.max(run.maxCombo || 0, run.combo), nextLives, 0, true);
        }, 850);
      }, 550);
    } else {
      timeoutRef.current = window.setTimeout(() => {
        setBattleFx('');
        setDamagePopup(null);
      }, 950);
    }
  };

  const choose = (index) => {
    if (!active || answerState || koState || shrineOpen) return;
    const correct = index === current.answer;
    if (!correct) setMistakes((items) => [...items, { q: current.q, options: current.options, answer: current.answer, chosen: index < 0 ? 'Time expired' : current.options[index], explanation: current.explanation || EXPLANATIONS[current.q] || '' }]);
    const shieldBlocked = !correct && shieldActive;
    const nextCombo = correct ? run.combo + 1 : 0;
    const isCrit = correct && (furyActive || nextCombo >= 3 || staggered);
    if (isCrit) setCritLanded(true);
    const dmgMultiplier = furyActive ? 2 : 1;
    const critBonusDmg = nextCombo >= 3 ? 10 : 0;
    const stanceBonusDmg = stance === 'berserk' ? 15 : 0;
    const rawDamage = correct ? run.damage * dmgMultiplier + critBonusDmg + stanceBonusDmg + whetstoneBonus : 0;
    const staggerMult = staggered && correct ? 1.5 : 1;
    const totalDamage = Math.round(rawDamage * staggerMult);
    const allClearFinisher = correct && run.round + 1 >= run.maxRounds && mistakes.length === 0;
    const hp = allClearFinisher ? 0 : Math.max(0, run.hp - totalDamage);
    const furyScoreMult = furyActive ? 1.5 : 1;
    const stanceScoreMult = stance === 'berserk' ? 1.35 : 1;
    const staggerPts = staggered && correct ? 150 : 0;
    const survivalScale = mode === 'endless' ? 1 + Math.min(nextCombo, 5) * 0.15 : 1;
    const gainedPts = correct ? Math.round((100 + Math.min(run.combo, 4) * 25) * run.multiplier * furyScoreMult * stanceScoreMult * survivalScale) + staggerPts : 0;
    const score = run.score + gainedPts;
    const maxCombo = Math.max(run.maxCombo || 0, nextCombo);
    const bonusLife = mode === 'endless' && correct && nextCombo > 0 && nextCombo % 3 === 0 && run.lives < run.maxLives ? 1 : 0;
    const lives = Math.min(run.maxLives, run.lives - (correct || shieldBlocked ? 0 : 1) + bonusLife);

    let nextArmor = bossArmor;
    let nextStagger = staggered;
    let extraSeconds = 0;
    if (correct) {
      if (whetstoneBonus) setWhetstoneBonus(0);
      if (stance === 'aegis' && nextCombo % 2 === 0 && !shieldActive) setShieldActive(true);
      if (staggered) {
        nextStagger = false;
        nextArmor = maxBossArmor;
      } else {
        nextArmor = Math.max(0, bossArmor - 1);
        if (nextArmor === 0) {
          nextStagger = true;
          extraSeconds = 8;
        }
      }
      setBossArmor(nextArmor);
      setStaggered(nextStagger);
    }

    setAnswerState(correct ? 'correct' : shieldBlocked ? 'blocked' : 'wrong');
    if (correct) {
      setBattleFx(isCrit ? 'crit' : 'hit');
      const armorMsg = nextStagger && !staggered ? ' · 🛡️ ARMOR SHATTERED!' : staggered ? ' (STAGGER ×1.5!)' : '';
      setDamagePopup({ id: Date.now(), text: isCrit ? `⚡ CRIT -${totalDamage} HP${armorMsg}` : `-${totalDamage} HP${armorMsg}`, tone: isCrit ? 'crit' : 'hit' });
      playArenaSound(isCrit ? 'crit' : 'hit', soundEnabled);
    } else if (shieldBlocked) {
      setBattleFx('blocked');
      setDamagePopup({ id: Date.now(), text: '🛡️ BLOCKED!', tone: 'blocked' });
      playArenaSound('blocked', soundEnabled);
    } else {
      setBattleFx('lunge');
      setDamagePopup({ id: Date.now(), text: index < 0 ? '⌛ TIME OUT · -1 ❤️' : '💥 -1 ❤️', tone: 'wrong' });
      playArenaSound('wrong', soundEnabled);
    }

    const round = run.round + 1;
    const battleOver = hp <= 0 || round >= run.maxRounds || lives <= 0;
    const won = hp <= 0;

    if (battleOver) {
      setRun((prev) => ({ ...prev, hp, lives, combo: nextCombo, maxCombo, score }));
      timeoutRef.current = window.setTimeout(() => {
        setKoState(won ? 'monster-ko' : 'player-ko');
        setDamagePopup({ id: Date.now() + 1, text: won ? '💥 GUARDIAN DEFEATED!' : '💔 OVERWHELMED!', tone: won ? 'ko' : 'wrong' });
        timeoutRef.current = window.setTimeout(() => {
          setRun((prev) => ({ ...prev, round, hp, lives, combo: nextCombo, maxCombo, score }));
          finish(won, score, maxCombo, lives, hp, critLanded || isCrit);
        }, 900);
      }, 650);
    } else {
      timeoutRef.current = window.setTimeout(() => {
        setShieldActive((activeShield) => activeShield && !shieldBlocked);
        if (correct && furyActive) setFuryActive(false);
        setRemovedOptions([]);
        setBattleFx('');
        setDamagePopup(null);
        const stanceTime = stance === 'aegis' ? 4 : 0;
        setRun((prev) => ({ ...prev, round, hp, lives, combo: nextCombo, maxCombo, score, seconds: run.roundSeconds + extraSeconds + stanceTime }));
        setAnswerState('');
        if (!shrineUsed && round === Math.floor(run.maxRounds / 2)) {
          setShrineOpen(true);
        }
      }, 800);
    }
  };

  useEffect(() => {
    if (!active || answerState || koState || summonCutscene || shrineOpen) return undefined;
    if (run.seconds === 0) { choose(-1); return undefined; }
    const timer = window.setInterval(() => setRun((prev) => ({ ...prev, seconds: Math.max(0, prev.seconds - 1) })), 1000);
    return () => window.clearInterval(timer);
  }, [active, answerState, koState, summonCutscene, run.round, run.seconds]);

  const activeGuardian = activeRoute[run.jungleStage] || activeRoute[jungleStage];
  const hpPercent = run.maxHp ? Math.max(0, Math.round((run.hp / run.maxHp) * 100)) : 0;
  const isEnraged = active && hpPercent > 0 && hpPercent <= 45;
  const isFinalWave = active && run.round + 1 === run.maxRounds;
  const yourRankIndex = leaderboard.findIndex((entry) => String(entry.id || entry._id) === currentUserId);
  const currentRankIdx = ARENA_RANKS.reduce((bestIdx, tier, idx) => (totalArenaPts >= tier.min ? idx : bestIdx), 0);
  const currentRank = ARENA_RANKS[currentRankIdx];
  const nextRank = ARENA_RANKS[currentRankIdx + 1] || null;
  const rankProgress = nextRank ? Math.min(100, Math.max(0, Math.round(((totalArenaPts - currentRank.min) / (nextRank.min - currentRank.min)) * 100))) : 100;
  const claimedBounties = DAILY_BOUNTIES.filter((b) => dailyBounties[b.id]?.claimed).length;
  const scoutStop = activeRoute[selectedMapStop] || activeRoute[jungleStage];
  const scoutStatus = selectedMapStop < jungleProgress ? 'cleared' : selectedMapStop === jungleStage && jungleProgress < activeRoute.length ? 'current' : 'locked';
  const scoutDefeats = guardianDefeats[realmTerrain === 'river' ? selectedMapStop : `${realmTerrain}-${selectedMapStop}`] || 0;
  const placeSuffix = activeGuardian?.biome?.includes('cave') || activeGuardian?.biome === 'dwarf' ? 'Stronghold' : activeMapMeta.terrain === 'river' ? 'Arena' : 'Realm';
  const activeModeMeta = MODES[mode] || MODES.arcade;
  const activeModeWithDaily = mode === 'rivalry' ? { ...activeModeMeta, ...dailyModifier } : activeModeMeta;
  const isFinalBossNext = jungleProgress === activeRoute.length - 1;
  const activeStageStats = getStageBattleStats(activeModeWithDaily, isFinalBossNext);
  const currentStageNum = Math.min((run.jungleStage ?? jungleStage) + 1, activeRoute.length);
  const currentStageName = activeGuardian?.stageName || activeMapMeta.title || activeGuardian?.place || 'Realm Arena';
  const selectRealmMap = (mapEntry, openStoryIntro = true) => {
    if (active || mapMarch) return;
    unlockArenaAudio();
    playArenaSound('powerup', soundEnabled);
    setRealmTerrain(mapEntry.terrain);
    setActiveQuest(mapEntry.questId || 'eclipse-war');
    setReward('');
    setShowAtlasModal(false);
    if (openStoryIntro) setShowOpening(true);
  };
  const selectRandomRealmMap = () => {
    const pick = FANTASY_ATLAS_MAPS[Math.floor(Math.random() * FANTASY_ATLAS_MAPS.length)];
    if (pick) selectRealmMap(pick, true);
  };
  const arenaCallout = koState === 'monster-ko'
    ? 'K.O.! CREATURE DEFEATED!'
    : koState === 'player-ko'
      ? 'DEFEATED · RISE AGAIN!'
      : staggered
        ? 'GUARD SHATTERED · STAGGER ×1.5!'
        : battleFx === 'crit'
          ? 'CRITICAL ART · SUPER EFFECTIVE!'
          : battleFx === 'blocked'
            ? 'AEGIS PARRY · DAMAGE BLOCKED!'
            : battleFx === 'lunge'
              ? 'COUNTER STRIKE · -1 HEART!'
              : run.combo >= 3
                ? `${run.combo}× ROYAL COMBO!`
                : 'READY · FIGHT!';
  const impactCallout = koState === 'monster-ko'
    ? '💥 K.O. FINISHER!'
    : battleFx === 'crit'
      ? '⚡ CRITICAL ART!'
      : battleFx === 'hit'
        ? '⚔️ DIRECT STRIKE!'
        : battleFx === 'blocked'
          ? '🛡️ PARRIED!'
          : battleFx === 'lunge'
            ? '💢 COUNTER HIT!'
            : '';

  return <div className="arena-page space-y-6">
    {showArenaOverview && <ArenaVideoCutscene heroId={selectedHeroId} type="overview" questId={activeQuest} realmTerrain={realmTerrain} relicKind={activeMapMeta.relicKind} finalBossBiome={activeMapMeta.bossBiome} weather={activeWeather} mapStory={activeMapMeta.mapStory} guardian={activeRoute[jungleStage]} heroName={heroDisplayName} stageNum={currentStageNum} stageName={currentStageName} modeTitle={activeModeMeta.title} trackLabel={trackLabel} soundEnabled={soundEnabled} onToggleSound={toggleSound} onComplete={() => { setShowArenaOverview(false); setShowAtlasModal(true); }} onClose={() => setShowArenaOverview(false)} />}

    {showOpening && <ArenaVideoCutscene heroId={selectedHeroId} type="intro" questId={activeQuest} realmTerrain={realmTerrain} relicKind={activeMapMeta.relicKind} finalBossBiome={activeMapMeta.bossBiome} weather={activeWeather} mapStory={activeMapMeta.mapStory} guardian={activeRoute[run.jungleStage] || activeRoute[jungleStage]} heroName={heroDisplayName} stageNum={currentStageNum} stageName={currentStageName} modeTitle={activeModeMeta.title} trackLabel={trackLabel} soundEnabled={soundEnabled} onToggleSound={toggleSound} onComplete={() => { if (run.questions.length) { beginTravel(); } else { setShowOpening(false); start(true); } }} onClose={() => setShowOpening(false)} />}

    {showTravel && <ArenaVideoCutscene heroId={selectedHeroId} type="travel" questId={activeQuest} realmTerrain={realmTerrain} relicKind={activeMapMeta.relicKind} finalBossBiome={activeMapMeta.bossBiome} weather={activeWeather} mapStory={activeMapMeta.mapStory} guardian={activeRoute[run.jungleStage] || activeRoute[jungleStage]} heroName={heroDisplayName} stageNum={currentStageNum} stageName={currentStageName} modeTitle={activeModeMeta.title} trackLabel={trackLabel} soundEnabled={soundEnabled} onToggleSound={toggleSound} onComplete={beginBattle} onClose={() => { setShowTravel(false); setActive(true); }} />}

    {previewGuardian && <ArenaVideoCutscene heroId={selectedHeroId} type="travel" questId={activeQuest} realmTerrain={realmTerrain} relicKind={activeMapMeta.relicKind} finalBossBiome={activeMapMeta.bossBiome} weather={activeWeather} mapStory={activeMapMeta.mapStory} guardian={previewGuardian} heroName={heroDisplayName} stageNum={activeRoute.findIndex((g) => g.name === previewGuardian.name) + 1} stageName={previewGuardian.stageName || previewGuardian.title} modeTitle={activeModeMeta.title} trackLabel={trackLabel} soundEnabled={soundEnabled} onToggleSound={toggleSound} onComplete={() => setPreviewGuardian(null)} onClose={() => setPreviewGuardian(null)} />}

    {unlockCutscene && <ArenaVideoCutscene heroId={selectedHeroId} type="unlock" questId={activeQuest} realmTerrain={realmTerrain} relicKind={activeMapMeta.relicKind} finalBossBiome={activeMapMeta.bossBiome} weather={activeWeather} mapStory={activeMapMeta.mapStory} companion={unlockCutscene.comp} guardian={unlockCutscene.guardian} heroName={heroDisplayName} stageNum={currentStageNum} stageName={currentStageName} modeTitle={activeModeMeta.title} trackLabel={trackLabel} soundEnabled={soundEnabled} onToggleSound={toggleSound} onComplete={() => { const isFinal = unlockCutscene.isFinalRouteStage; setUnlockCutscene(null); if (isFinal) setShowRescueVideo(true); else setShowVictory(true); }} onClose={() => { const isFinal = unlockCutscene.isFinalRouteStage; setUnlockCutscene(null); if (isFinal) setShowRescueVideo(true); else setShowVictory(true); }} />}

    {showRescueVideo && <ArenaVideoCutscene heroId={selectedHeroId} type="rescue" questId={activeQuest} realmTerrain={realmTerrain} relicKind={activeMapMeta.relicKind} finalBossBiome={activeMapMeta.bossBiome} weather={activeWeather} mapStory={activeMapMeta.mapStory} guardian={activeRoute[activeRoute.length - 1]} heroName={heroDisplayName} stageNum={activeRoute.length} stageName={activeRoute[activeRoute.length - 1]?.stageName} modeTitle={activeModeMeta.title} trackLabel={trackLabel} soundEnabled={soundEnabled} onToggleSound={toggleSound} onComplete={() => { setShowRescueVideo(false); setShowVictory(true); }} onClose={() => { setShowRescueVideo(false); setShowVictory(true); }} />}

    {summonCutscene && <ArenaVideoCutscene heroId={selectedHeroId} type="summon" questId={activeQuest} realmTerrain={realmTerrain} relicKind={activeMapMeta.relicKind} finalBossBiome={activeMapMeta.bossBiome} weather={activeWeather} mapStory={activeMapMeta.mapStory} companion={summonCutscene.comp} impactLabel={summonCutscene.popupText} guardian={activeGuardian} heroName={heroDisplayName} stageNum={currentStageNum} stageName={currentStageName} modeTitle={activeModeMeta.title} trackLabel={trackLabel} soundEnabled={soundEnabled} onToggleSound={toggleSound} onComplete={completeSummonCutscene} onClose={completeSummonCutscene} />}

    {showAtlasModal && (
      <div className="fantasy-atlas-overlay" role="dialog" aria-modal="true" aria-labelledby="fantasy-atlas-title">
        <section className="fantasy-atlas-scroll">
          <button type="button" className="atlas-close-seal" onClick={() => setShowAtlasModal(false)} aria-label="Close Fantasy Map Atlas">×</button>
          <header className="atlas-scroll-header">
            <small>Select a map for this quest · Each World has its own Story &amp; Live Weather</small>
            <h2 id="fantasy-atlas-title">Fantasy Worlds Atlas</h2>
          </header>
          <div className="atlas-carousel-frame">
            <button type="button" className="atlas-nav-arrow" onClick={() => { const idx = FANTASY_ATLAS_MAPS.findIndex((m) => m.terrain === realmTerrain); const prev = FANTASY_ATLAS_MAPS[(idx - 1 + FANTASY_ATLAS_MAPS.length) % FANTASY_ATLAS_MAPS.length]; unlockArenaAudio(); setRealmTerrain(prev.terrain); setActiveQuest(prev.questId || 'eclipse-war'); }} aria-label="Previous Realm Map"><ChevronLeft size={22}/></button>
            <div className="atlas-cards-grid">
              {FANTASY_ATLAS_MAPS.map((mapItem) => {
                const selected = realmTerrain === mapItem.terrain;
                return (
                  <button
                    type="button"
                    key={mapItem.id}
                    className={`atlas-map-tile ${selected ? 'selected' : ''}`}
                    onClick={() => selectRealmMap(mapItem)}
                  >
                    <strong>{mapItem.title}</strong>
                    <small>{mapItem.weatherBadge} · {mapItem.subtitle}</small>
                    <div className="atlas-mini-frame">
                      <RealmMiniMap terrain={mapItem.terrain} weather={mapItem.weather} />
                    </div>
                    <span>{mapItem.storyTitle}</span>
                  </button>
                );
              })}
            </div>
            <button type="button" className="atlas-nav-arrow" onClick={() => { const idx = FANTASY_ATLAS_MAPS.findIndex((m) => m.terrain === realmTerrain); const next = FANTASY_ATLAS_MAPS[(idx + 1) % FANTASY_ATLAS_MAPS.length]; unlockArenaAudio(); setRealmTerrain(next.terrain); setActiveQuest(next.questId || 'eclipse-war'); }} aria-label="Next Realm Map"><ChevronRight size={22}/></button>
          </div>
          <footer className="atlas-scroll-footer">
            <button type="button" className="atlas-wood-btn" onClick={selectRandomRealmMap}><Shuffle size={14}/> Random World Map</button>
            <button type="button" className="atlas-wood-btn primary" onClick={() => selectRealmMap(activeMapMeta, true)}><Compass size={14}/> Watch {activeMapMeta.title} Story →</button>
          </footer>
        </section>
      </div>
    )}

    {showBestiary && <div className="arena-bestiary-overlay" role="dialog" aria-modal="true" aria-labelledby="arena-bestiary-title"><section className="arena-bestiary-card theme-card"><header><div><span className="eyebrow"><BookOpen size={13}/> GUARDIAN FIELD GUIDE · {activeMapMeta.title.toUpperCase()}</span><h2 id="arena-bestiary-title">{activeMapMeta.storyTitle}</h2><p>{activeMapMeta.storyHook}</p></div><button type="button" className="dragon-victory-close" onClick={() => setShowBestiary(false)} aria-label="Close bestiary">×</button></header><div className="arena-bestiary-grid">{activeRoute.map((guardian, idx) => { const dKey = realmTerrain === 'river' ? idx : `${realmTerrain}-${idx}`; const count = guardianDefeats[dKey] || 0; const unlocked = idx <= jungleProgress; return <article key={guardian.name} className={`bestiary-entry biome-${guardian.biome} ${count > 0 ? 'defeated' : ''} ${!unlocked ? 'locked' : ''}`}><div className="bestiary-avatar"><BossMonsterSvg biome={guardian.biome} questId={activeQuest} size={48}/>{count > 0 && <i>×{count}</i>}</div><div className="bestiary-copy"><small>{guardian.place} · {guardian.element.toUpperCase()}</small><b>{guardian.name}</b><p>{guardian.lore}</p><div className="bestiary-meta"><span>⚔️ {guardian.attack}</span><span>🏅 {guardian.reward}</span><button type="button" className="bestiary-preview-btn" onClick={() => { unlockArenaAudio(); setShowBestiary(false); setPreviewGuardian(guardian); }}><Film size={12}/> VS Clash</button></div></div></article>; })}</div></section></div>}

    {showVictory && <div className="dragon-victory-overlay" role="dialog" aria-modal="true" aria-labelledby="dragon-victory-title"><div className="dragon-victory-confetti" aria-hidden="true">{Array.from({ length: 38 }, (_, index) => <i key={index} style={{ left: `${(index * 37 + 7) % 100}%`, animationDelay: `${(index % 12) * 0.08}s`, backgroundColor: `hsl(${index * 37}, 82%, 65%)` }}/>)}</div><section className="dragon-victory-card"><button type="button" className="dragon-victory-close" onClick={() => setShowVictory(false)} aria-label="Close victory celebration">×</button><div className="dragon-victory-scene has-sunburst" aria-hidden="true"><div className="victory-sunburst"/><span className="victory-defeated-stamp">{run.jungleStage === activeRoute.length - 1 ? (activeMapMeta.victoryStamp || '🏆 REALM RESTORED!') : 'K.O.! DEFEATED'}</span>{run.jungleStage === activeRoute.length - 1 ? <><span className="victory-king"><PlayableHeroSvg heroId={selectedHeroId} size={68}/></span><span className="victory-garland">{realmTerrain === 'river' ? '💐💍' : (activeMapMeta.mapStory?.victoryEmblem || '✨🔥🏆')}</span><span className="victory-queen">{realmTerrain === 'river' ? <QueenSvg size={68}/> : <RealmRelicSvg kind={activeMapMeta.relicKind} size={72}/>}</span><span className="victory-dragon"><BossMonsterSvg biome={activeRoute[activeRoute.length - 1]?.biome || 'eclipse'} questId={activeQuest} size={62}/></span><span className="victory-crown">{realmTerrain === 'river' ? '👑' : '✨'}</span></> : <><span className="victory-king"><PlayableHeroSvg heroId={selectedHeroId} size={68}/></span><span className="jungle-victory-monster"><BossMonsterSvg biome={activeRoute[run.jungleStage]?.biome || 'forest'} questId={activeQuest} size={66}/></span><span className="victory-ko-stars">💫</span></>}<span className="victory-firework">✦</span></div><div className="victory-stars" aria-label={`${lastOutcome.stars || 1} out of 3 battle stars`}>{[1, 2, 3].map((star) => <span key={star} className={star <= (lastOutcome.stars || 1) ? 'earned' : ''}>★</span>)}</div><span className="eyebrow"><Trophy size={14}/> {run.jungleStage === activeRoute.length - 1 ? activeMapMeta.title.toUpperCase() : `STAGE CLEARED · ${activeMapMeta.weatherBadge.toUpperCase()}`}</span><h2 id="dragon-victory-title">{run.jungleStage === activeRoute.length - 1 ? activeMapMeta.victoryHeadline : `${activeRoute[run.jungleStage]?.name} defeated!`}</h2><p>{run.jungleStage === activeRoute.length - 1 ? `${activeMapMeta.victorySummary} (${run.score.toLocaleString()} pts)` : `${activeRoute[run.jungleStage]?.title} cleared with ${run.score.toLocaleString()} points. Next Battle Stage unlocked.`}</p><div className="victory-score-strip"><span><b>+{lastOutcome.score.toLocaleString()}</b><small>Battle score</small></span><span><b>{totalArenaPts.toLocaleString()}</b><small>Total Arena pts</small></span><span><b>+{lastBattleXp || 25} XP</b><small>Profile XP</small></span>{yourRankIndex >= 0 && <span><b>#{yourRankIndex + 1}</b><small>Leaderboard</small></span>}</div>{relicChest && <div className={`mystery-chest-box ${relicChest.opened ? 'opened' : ''}`}><span className="chest-icon" aria-hidden="true">{relicChest.opened ? '💎' : <ArenaIconSvg kind="chest" size={40}/>}</span><div><b>{relicChest.opened ? `Relic Unboxed: +${relicChest.points} Bonus Arena Pts!` : 'Mystery Relic Chest Dropped!'}</b><small>{relicChest.opened ? 'Bonus points and +15 XP synced to your leaderboard.' : 'Tap to crack open the guardian’s relic cache.'}</small></div>{!relicChest.opened && <button type="button" className="bounty-claim-btn" onClick={openMysteryChest}>Open Chest</button>}</div>}<div className="dragon-victory-reward"><Sparkles size={16}/>{reward}</div>{newBadges.length > 0 && <div className="dragon-new-badges"><BadgeCheck size={15}/> New title: {newBadges.map((id) => ARENA_BADGES.find((badge) => badge.id === id)?.title).filter(Boolean).join(' · ')}</div>}<div className="dragon-victory-actions"><button className="primary-button" onClick={() => { setShowVictory(false); start(true); }}><Swords size={15}/>{jungleProgress >= activeRoute.length ? `Restart ${activeMapMeta.title}` : 'Advance to Next Stage'}</button><button className="secondary-button" onClick={() => { setShowVictory(false); setArenaTab('ranks'); }}>See updated rankings</button></div></section></div>}

    {showDefeat && <div className="arena-defeat-overlay" role="dialog" aria-modal="true" aria-labelledby="arena-defeat-title"><div className="defeat-embers" aria-hidden="true">{Array.from({ length: 18 }, (_, index) => <i key={index} style={{ left: `${(index * 41 + 9) % 100}%`, animationDelay: `${(index % 7) * 0.18}s` }}/>)}</div><section className="arena-defeat-card"><button type="button" className="dragon-victory-close" onClick={() => setShowDefeat(false)} aria-label="Close battle summary">×</button><div className="arena-defeat-scene" aria-hidden="true"><span className="defeat-guardian"><BossMonsterSvg biome={activeRoute[lastOutcome.guardianIndex]?.biome || 'citadel'} questId={activeQuest} size={78}/></span><span className="defeat-broken-shield">💔</span><span className="defeat-slash">⚡</span></div><span className="eyebrow defeat-eyebrow"><Skull size={14}/> STAGE HELD · TRY AGAIN</span><h2 id="arena-defeat-title">{activeRoute[lastOutcome.guardianIndex]?.name} stood strong!</h2><p>The boss countered with {activeRoute[lastOutcome.guardianIndex]?.attack || 'a heavy blow'} ({lastOutcome.remainingHp} vitality left). Your effort still earned leaderboard points and XP.</p><div className="victory-score-strip defeat-strip"><span><b>+{lastOutcome.score.toLocaleString()}</b><small>Battle score</small></span><span><b>{totalArenaPts.toLocaleString()}</b><small>Total Arena pts</small></span><span><b>+{lastBattleXp || 10} XP</b><small>Effort XP</small></span></div><div className="dragon-victory-actions">{mistakes.length > 0 && <button type="button" className="primary-button" onClick={startReview}><RefreshCw size={15}/> Practice {mistakes.length} missed question{mistakes.length === 1 ? '' : 's'}</button>}<button type="button" className={mistakes.length > 0 ? 'secondary-button' : 'primary-button'} onClick={() => start(true)}><RotateCcw size={15}/> Rematch {activeRoute[lastOutcome.guardianIndex]?.name}</button><button type="button" className="secondary-button" onClick={() => setShowDefeat(false)}>Back to map</button></div></section></div>}

    <header className="arena-hero jungle-hero"><div><span className="eyebrow"><Swords size={14}/> {activeMapMeta.title.toUpperCase()} · {activeMapMeta.weatherBadge.toUpperCase()}</span><h1>{activeMapMeta.storyTitle}</h1><p>{activeMapMeta.storyHook}</p><div className="arena-hero-tools"><span className="arena-track"><Sparkles size={14}/> {user?.degree || 'Open learning'} · {user?.targetRole || 'Your career path'} · {category.toUpperCase()}</span><button type="button" className="arena-tool-pill" onClick={() => { unlockArenaAudio(); setShowArenaOverview(true); }}><Compass size={14}/> Arena Guide</button><button type="button" className="arena-tool-pill atlas-pill-btn" onClick={() => { unlockArenaAudio(); setShowAtlasModal(true); }}><Compass size={14}/> Switch World</button><button type="button" className="arena-tool-pill" onClick={() => { unlockArenaAudio(); setShowOpening(true); }}><Film size={14}/> Story</button><button type="button" className="arena-tool-pill" onClick={toggleSound} aria-pressed={soundEnabled}>{soundEnabled ? <Volume2 size={14}/> : <VolumeX size={14}/>}{soundEnabled ? 'Audio On' : 'Muted'}</button></div></div><div className="arena-hero-figure jungle-hero-figure" aria-hidden="true"><PlayableHeroSvg heroId={selectedHeroId} size={94}/><i>{realmTerrain === 'river' ? <CompanionSvg id="garuda" size={38}/> : <RealmRelicSvg kind={activeMapMeta.relicKind} size={40}/>}</i></div></header>

    <div className="arena-hub-tabs" role="tablist" aria-label="Skill Up Arena sections">
      <button type="button" role="tab" aria-selected={arenaTab === 'play'} className={arenaTab === 'play' ? 'active' : ''} onClick={() => setArenaTab('play')}>⚔️ Quest &amp; Battle</button>
      <button type="button" role="tab" aria-selected={arenaTab === 'worlds'} className={arenaTab === 'worlds' ? 'active' : ''} onClick={() => setArenaTab('worlds')}>🗺️ Worlds &amp; Bestiary ({FANTASY_ATLAS_MAPS.length})</button>
      <button type="button" role="tab" aria-selected={arenaTab === 'ranks'} className={arenaTab === 'ranks' ? 'active' : ''} onClick={() => setArenaTab('ranks')}>🏆 Ranks, Bounties &amp; Badges</button>
    </div>

    {arenaTab === 'worlds' && <div className="adventure-quest-switcher" role="tablist" aria-label="Quick Switch Story Campaign">
      {Object.values(QUEST_CAMPAIGNS).map((campaign) => {
        const isCurrent = activeQuest === campaign.id;
        return (
          <button
            key={campaign.id}
            type="button"
            role="tab"
            aria-selected={isCurrent}
            disabled={active || Boolean(mapMarch)}
            className={`quest-campaign-card ${isCurrent ? 'active' : ''} quest-${campaign.id}`}
            onClick={() => {
              if (active || mapMarch) return;
              unlockArenaAudio();
              playArenaSound('powerup', soundEnabled);
              setActiveQuest(campaign.id);
              setRealmTerrain(campaign.defaultTerrain);
              setReward('');
            }}
          >
            <span className="quest-card-emblem"><ArenaIconSvg kind={campaign.iconKind} size={38}/></span>
            <span className="quest-card-copy">
              <small>{campaign.tag} · QUICK CAMPAIGN</small>
              <b>{campaign.title}</b>
              <em>{campaign.subtitle}</em>
            </span>
          </button>
        );
      })}
    </div>}

    {arenaTab === 'worlds' && <section className="parchment-atlas-strip" aria-label="Fantasy Worlds Map Selector">
      <div className="parchment-atlas-head">
        <div>
          <small>SELECT A MAP · EACH WORLD HAS UNIQUE WEATHER &amp; STORY</small>
          <h3>Fantasy Worlds Atlas</h3>
        </div>
        <div className="parchment-atlas-actions">
          <button type="button" className="atlas-wood-btn" onClick={() => setShowBestiary(true)}><BookOpen size={13}/> Guardian Bestiary</button>
          <button type="button" className="atlas-wood-btn" onClick={selectRandomRealmMap} disabled={active || Boolean(mapMarch)}><Shuffle size={13}/> Random Map</button>
          <button type="button" className="atlas-wood-btn primary" onClick={() => setShowAtlasModal(true)} disabled={active || Boolean(mapMarch)}><Compass size={13}/> Open Full Atlas</button>
        </div>
      </div>
      <div className="parchment-atlas-cards">
        {FANTASY_ATLAS_MAPS.map((mapItem) => (
          <button
            type="button"
            key={mapItem.id}
            disabled={active || Boolean(mapMarch)}
            className={`atlas-mini-card ${realmTerrain === mapItem.terrain ? 'selected' : ''}`}
            onClick={() => selectRealmMap(mapItem)}
          >
            <b>{mapItem.title}</b>
            <small>{mapItem.weatherBadge}</small>
            <div className="atlas-mini-frame">
              <RealmMiniMap terrain={mapItem.terrain} weather={mapItem.weather} />
            </div>
          </button>
        ))}
      </div>
    </section>}

    {arenaTab === 'play' && <section ref={questMapRef} className={`jungle-route theme-card adventure-world-map parchment-world-map quest-map-${activeQuest} terrain-${realmTerrain} weather-${activeWeather} ${mapMarch ? 'is-marching' : ''}`} aria-label="Adventure quest route">
      <ArenaMapCanvas progress={mapMarch ? mapMarch.stage : jungleProgress} activeStage={mapMarch ? mapMarch.stage : jungleStage} totalStops={activeRoute.length} questId={activeQuest} realmTerrain={realmTerrain} weather={activeWeather} />
      <header>
        <div>
          <div className="map-weather-header-row">
            <span className="eyebrow"><MapPin size={14}/> {activeMapMeta.title.toUpperCase()} · {Math.round((jungleProgress / activeRoute.length) * 100)}% CONQUERED</span>
            <span className={`map-weather-pill is-${activeWeather}`}>{activeMapMeta.weatherBadge}</span>
          </div>
          <h2>{jungleProgress >= activeRoute.length ? activeMapMeta.completeHeadline : `${activeMapMeta.storyTitle} · Stage ${jungleStage + 1}/${activeRoute.length}`}</h2>
          <p>{jungleProgress >= activeRoute.length ? 'All 7 stages conquered! Switch to any of the 6 Fantasy Worlds above for a new weather biome & storyline.' : `Next Confrontation: ${heroDisplayName} VS ${activeRoute[jungleStage]?.name} at ${activeRoute[jungleStage]?.stageName || activeRoute[jungleStage]?.place}.`}</p>
        </div>
        <span className="jungle-map-compass" aria-hidden="true"><ArenaIconSvg kind="compass" size={34}/></span>
      </header>
      {mapMarch && (
        <div className="map-march-banner" role="status" aria-live="polite">
          <span>🧭 Marching across {FANTASY_ATLAS_MAPS.find((m) => m.terrain === realmTerrain)?.title || 'the World Map'} to <b>{heroDisplayName} VS {mapMarch.guardianName}</b>…</span>
          <button type="button" onClick={() => openCutsceneAfterMarch(mapMarch.stage, mapMarch.skipOpening)}>VS Intro →</button>
        </div>
      )}
      <div ref={routeScrollRef} className="jungle-route-scroll">
        <div className="jungle-route-path" role="list" aria-label="Expedition Quest Road">
          <div
            className={`safar-king-traveller ${mapMarch ? 'marching' : ''}`}
            style={{ left: `${mapMarch ? (mapMarch.atTarget ? mapMarch.toPct : mapMarch.fromPct) : stopPctFor(jungleProgress, activeRoute.length)}%` }}
            aria-hidden="true"
          >
            <span><PlayableHeroSvg heroId={selectedHeroId} size={32}/></span>
            <small>YOU</small>
          </div>
          {activeRoute.map((stop, index) => {
            const cleared = index < jungleProgress;
            const currentStop = index === jungleStage && jungleProgress < activeRoute.length;
            const arriving = mapMarch?.stage === index;
            const inspected = selectedMapStop === index;
            const isBoss = index === activeRoute.length - 1;
            return (
              <div
                key={stop.name}
                role="listitem"
                className={`jungle-stop ${stop.biome} ${cleared ? 'cleared' : ''} ${currentStop ? 'current' : ''} ${arriving ? 'arriving' : ''} ${isBoss ? 'boss-stop' : ''} ${inspected ? 'inspected' : ''}`}
              >
                {index < activeRoute.length - 1 && <span className="jungle-vine-link" aria-hidden="true" />}
                <button
                  type="button"
                  className="jungle-stop-marker"
                  onClick={() => { unlockArenaAudio(); playArenaSound('powerup', soundEnabled); setSelectedMapStop(index); }}
                  aria-label={`${stop.name} (${stop.place})`}
                  aria-pressed={inspected}
                >
                  {(currentStop || arriving) && <i className="map-beacon-ring" aria-hidden="true" />}
                  {cleared ? '✓' : <BossMonsterSvg biome={stop.biome} questId={activeQuest} size={isBoss ? 52 : 44}/>}
                  {!cleared && !currentStop && <i className="map-lock-pip" aria-hidden="true">🔒</i>}
                </button>
                <div className="jungle-stop-copy">
                  <small>{stop.place}</small>
                  <b>{stop.name}</b>
                  <em>{cleared ? stop.reward : stop.element}</em>
                </div>
                {currentStop && !active && (
                  <button type="button" className="jungle-stop-action" onClick={() => start(false)} disabled={generatingQuestions || Boolean(mapMarch)}>
                    <Swords size={11}/> {mapMarch ? 'Moving…' : isBoss ? 'Final Boss' : 'Battle'}
                  </button>
                )}
              </div>
            );
          })}
          <div className={`jungle-queen ${jungleProgress >= activeRoute.length ? 'rescued' : ''}`} aria-hidden="true">
            {realmTerrain === 'river' ? <QueenSvg size={32}/> : <RealmRelicSvg kind={activeMapMeta.relicKind} size={36}/>}
            <small>{activeMapMeta.relicShort || 'RELIC'}</small>
          </div>
        </div>
      </div>

      <div className={`adventure-scout-panel biome-${scoutStop.biome}`}>
        <div className="scout-monster-badge">
          <BossMonsterSvg biome={scoutStop.biome} questId={activeQuest} size={52}/>
          <span className={`scout-status-tag status-${scoutStatus}`}>
            {scoutStatus === 'cleared' ? '✓ CONQUERED' : scoutStatus === 'current' ? '⚔️ ACTIVE STAGE' : '🔒 AHEAD'}
          </span>
        </div>
        <div className="scout-copy">
          <small>{scoutStop.place} · {scoutStop.element.toUpperCase()} STAGE {scoutDefeats > 0 ? `· DEFEATED ×${scoutDefeats}` : ''}</small>
          <h3>{heroDisplayName} VS {scoutStop.name} — {scoutStop.title}</h3>
          <p>{scoutStop.lore} Signature move: <b>{scoutStop.attack}</b> · Reward: <b>{scoutStop.reward}</b></p>
        </div>
        <div className="scout-actions">
          <button type="button" className="secondary-button" onClick={() => { unlockArenaAudio(); setPreviewGuardian(scoutStop); }}>
            <Film size={14}/> VS Clash Intro
          </button>
          {scoutStatus === 'current' && !active ? (
            <button type="button" className="primary-button" onClick={() => start(false)} disabled={generatingQuestions || Boolean(mapMarch)}>
              <Swords size={14}/> {mapMarch ? 'Moving on map…' : jungleProgress === activeRoute.length - 1 ? `Fight ${scoutStop.name}` : `Enter ${placeSuffix}`}
            </button>
          ) : (
            <button type="button" className="secondary-button" onClick={() => setShowBestiary(true)}>
              <BookOpen size={14}/> All 7 Stages
            </button>
          )}
        </div>
        <div className="adventure-quick-dots" role="tablist" aria-label="Quick select stage">
          {activeRoute.map((stop, idx) => (
            <button
              key={stop.name}
              type="button"
              role="tab"
              aria-selected={selectedMapStop === idx}
              aria-label={`Select Stage ${idx + 1}: ${stop.name}`}
              className={`quick-dot ${idx < jungleProgress ? 'cleared' : idx === jungleStage ? 'current' : ''} ${selectedMapStop === idx ? 'selected' : ''}`}
              onClick={() => { unlockArenaAudio(); playArenaSound('powerup', soundEnabled); setSelectedMapStop(idx); }}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      </div>
    </section>}

    {arenaTab === 'play' && <section className={`arena-lobby theme-card ${mode === 'scenarios' ? 'treasure-hunt-lobby' : ''} ${mode === 'endless' ? 'survival-lobby' : ''}`}>
      <div className={`arena-monster-card jungle-encounter-card biome-${activeRoute[jungleStage].biome}`}>
        <div className="arena-monster-stage">
          <span className="arena-monster" aria-hidden="true">{mode === 'scenarios' ? <ArenaIconSvg kind="chest" size={56}/> : jungleProgress >= activeRoute.length ? (realmTerrain === 'river' ? <QueenSvg size={58}/> : <RealmRelicSvg kind={activeMapMeta.relicKind} size={58}/>) : <BossMonsterSvg biome={activeRoute[jungleStage].biome} questId={activeQuest} size={62}/>}</span>
          <i className="monster-floor-shadow" aria-hidden="true"/>
        </div>
        <div><span className="eyebrow">{reward ? 'LATEST ENCOUNTER' : `STAGE ${jungleStage + 1} MATCHUP · ${activeMapMeta.weatherBadge.toUpperCase()} · ${heroDisplayName} VS ${activeRoute[jungleStage].name.toUpperCase()}`}</span>
          <h2>{jungleProgress >= activeRoute.length ? `All Stages Clear — ${activeMapMeta.title}!` : `${activeRoute[jungleStage].stageName || activeRoute[jungleStage].title} — ${activeRoute[jungleStage].name}`}</h2>
          <p>{reward || `${activeModeMeta.title} (${activeModeMeta.badge}) · ${activeMapMeta.storyTitle}: ${activeRoute[jungleStage].lore}`}</p>
          {reward && <b className="arena-reward"><Sparkles size={15}/> {activeMapMeta.title} reward · {reward}</b>}
        </div>
      </div>
      {mistakes.length > 0 && <details className="arena-review-panel"><summary>Review {mistakes.length} missed question{mistakes.length === 1 ? '' : 's'}</summary><ol>{mistakes.map((item, index) => <li key={`${index}-${item.q}`}><b>{item.q}</b><p><span>Your answer:</span> {item.chosen}</p><p><span>Best answer:</span> {item.options[item.answer]}</p><small>{item.explanation || EXPLANATIONS[item.q] || 'Review the idea, then try another example on your next trail.'}</small></li>)}</ol><button type="button" className="primary-button" onClick={startReview}><RefreshCw size={15}/> Practice missed questions</button></details>}
      <div className="hero-roster-picker" role="radiogroup" aria-label="Choose Playable Warrior & Special Ability">
        <span>SELECT PLAYABLE CHARACTER &amp; SPECIAL ABILITY</span>
        <div className="hero-roster-grid">
          {PLAYABLE_HEROES.map((hero) => {
            const picked = selectedHeroId === hero.id;
            return (
              <button
                key={hero.id}
                type="button"
                role="radio"
                aria-checked={picked}
                disabled={generatingQuestions || Boolean(mapMarch)}
                className={`hero-roster-card hero-${hero.id} ${picked ? 'selected' : ''}`}
                onClick={() => selectPlayableHero(hero.id)}
              >
                <div className="hero-roster-avatar">
                  <PlayableHeroSvg heroId={hero.id} size={46} />
                </div>
                <div className="hero-roster-copy">
                  <small>{hero.role.toUpperCase()}</small>
                  <b>{hero.name}</b>
                  <em>{hero.icon} {hero.abilityName}</em>
                  <span>{hero.abilityDesc}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
      <div className="arena-degree-strip">
        <span>QUESTION BANK BY DEGREE · {category.toUpperCase()} ({trackLabel})</span>
        <div className="arena-degree-pills">
          {DEGREE_PRESETS.map((preset) => {
            const isCurr = user?.degree === preset.degree && user?.targetRole === preset.role;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={switchingTrack || generatingQuestions || Boolean(mapMarch)}
                className={`arena-degree-chip ${isCurr ? 'active' : ''}`}
                onClick={() => switchArenaTrack(preset)}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>
      <div className="arena-mode-picker"><span>CHOOSE QUESTION &amp; BATTLE MODE · {trackLabel.toUpperCase()}</span>{Object.entries(MODES).map(([id, option]) => <button type="button" disabled={generatingQuestions} className={`arena-mode-option mode-${id} ${mode === id ? 'selected' : ''}`} key={id} onClick={() => setMode(id)}><em className="mode-style-tag">{option.badge}</em><b>{option.title}</b><small>{id === 'rivalry' ? dailyModifier.detail : option.detail}</small></button>)}</div>
      {questionNotice && <p className="arena-question-source local" role="status">{questionNotice}</p>}
      <div className="arena-lobby-footer"><span>Stage {jungleStage + 1} · {activeMapMeta.weatherBadge} · {activeModeMeta.title}{isFinalBossNext ? ` · FINAL BOSS SURGE: ${activeStageStats.hp} HP · ${activeStageStats.rounds} Qs · ${activeStageStats.lives} ❤️` : ` · ${activeStageStats.hp} HP · ${activeStageStats.rounds} Qs`}</span><button type="button" className="primary-button" onClick={() => start(false)} disabled={generatingQuestions || Boolean(mapMarch)}>{generatingQuestions ? <><Loader2 size={16} className="arena-ai-loading"/> Preparing {activeModeMeta.title}…</> : mapMarch ? <><Swords size={16}/> Marching along map…</> : <><Sparkles size={16}/>{jungleProgress === activeRoute.length - 1 ? `Challenge Final Boss: ${activeRoute[jungleStage].name}` : jungleProgress >= activeRoute.length ? `Begin New ${activeMapMeta.title}` : `Fight ${activeRoute[jungleStage].name} (Stage ${jungleStage + 1})`}</>}</button></div>
    </section>}

    {arenaTab === 'ranks' && <>
      <section className="arena-stats"><article><Trophy/><b>{totalArenaPts.toLocaleString()}</b><small>Total Arena pts</small></article><article><Sparkles/><b>{best.toLocaleString()}</b><small>Best run</small></article><article><Shield/><b>{wins}</b><small>Victories</small></article><article><Flame/><b>{dailyBest.toLocaleString()}</b><small>Today’s best</small></article></section>

      <section className="arena-rank-banner theme-card" aria-label="Warrior rank progression">
        <div className="arena-rank-crest"><span>{currentRank.icon}</span></div>
        <div className="arena-rank-copy">
          <div><small>ARENA WARRIOR RANK</small><b>{currentRank.name}</b></div>
          <div className="arena-rank-bar"><i style={{ width: `${rankProgress}%` }}/></div>
          <small>{nextRank ? `${(nextRank.min - totalArenaPts).toLocaleString()} pts to ${nextRank.icon} ${nextRank.name}` : 'Maximum Arena rank achieved!'}</small>
        </div>
        <div className="arena-rank-streak"><b>🔥 {user?.skillArena?.winStreak || 0}</b><small>Win streak</small></div>
      </section>

      <section className="arena-bounties-card theme-card" aria-label="Daily Arena Bounties">
        <header><div><span className="eyebrow"><Sparkles size={13}/> DAILY ARENA BOUNTIES</span><h2>Complete missions for bonus leaderboard points.</h2></div><span className="arena-achievement-count">{claimedBounties}/{DAILY_BOUNTIES.length} claimed</span></header>
        <div className="arena-bounties-grid">
          {DAILY_BOUNTIES.map((bounty) => {
            const state = dailyBounties[bounty.id] || {};
            return <article key={bounty.id} className={`bounty-item ${state.claimed ? 'claimed' : state.ready ? 'ready' : ''}`}>
              <div><b>{bounty.title}</b><small>{bounty.detail}</small></div>
              {state.claimed ? <span className="bounty-done">✓ Claimed</span> : state.ready ? <button type="button" className="bounty-claim-btn" onClick={() => claimBounty(bounty)}>Claim +{bounty.reward} pts</button> : <span className="bounty-reward">+{bounty.reward} pts</span>}
            </article>;
          })}
        </div>
      </section>

      <section className="skill-arena-leaderboard theme-card" aria-labelledby="skill-arena-leaderboard-title"><header><div><span className="eyebrow"><Medal size={14}/> SKILL UP ARENA · LEADERBOARD</span><h2 id="skill-arena-leaderboard-title">Challenge the champions.</h2><p>Every battle updates your cumulative Arena points and awards profile XP. Toggle between total points and single-run high scores.</p></div><button type="button" className="arena-rank-refresh-btn" onClick={() => setLeaderboardRefresh((n) => n + 1)} aria-label="Refresh Arena leaderboard"><RefreshCw size={15} className={leaderboardLoading ? 'arena-ai-loading' : ''}/></button></header>{leaderboardUpdateNote && <div className="arena-leaderboard-updated" role="status"><Sparkles size={14}/><span>{leaderboardUpdateNote}</span></div>}<div className="arena-leaderboard-controls"><div className="skill-arena-rank-tabs" role="group" aria-label="Choose leaderboard scope"><button type="button" className={leaderboardScope === 'all' ? 'selected' : ''} aria-pressed={leaderboardScope === 'all'} onClick={() => setLeaderboardScope('all')}>Arena Masters</button><button type="button" className={leaderboardScope === 'track' ? 'selected' : ''} aria-pressed={leaderboardScope === 'track'} onClick={() => setLeaderboardScope('track')}>My role + degree</button></div><div className="skill-arena-rank-tabs" role="group" aria-label="Sort leaderboard by"><button type="button" className={leaderboardSort === 'total' ? 'selected' : ''} aria-pressed={leaderboardSort === 'total'} onClick={() => setLeaderboardSort('total')}>Total points</button><button type="button" className={leaderboardSort === 'best' ? 'selected' : ''} aria-pressed={leaderboardSort === 'best'} onClick={() => setLeaderboardSort('best')}>Best run</button></div></div>{leaderboardLoading ? <p className="skill-arena-rank-empty" role="status">Loading Arena rankings…</p> : leaderboardError ? <p className="skill-arena-rank-error" role="status">{leaderboardError}</p> : leaderboard.length === 0 ? <p className="skill-arena-rank-empty">No Arena scores in this board yet. Battle your first guardian to claim a place.</p> : <ol className="skill-arena-rank-list">{leaderboard.map((entry, index) => { const entryId = String(entry.id || entry._id || ''); const isYou = entryId === currentUserId; const shownScore = leaderboardSort === 'best' ? (entry.bestScore || 0) : (entry.totalScore || entry.bestScore || 0); return <li key={entryId || `${entry.name}-${index}`} className={isYou ? 'is-you' : ''}><span className="skill-arena-rank-number">{index < 3 ? ['🥇','🥈','🥉'][index] : index + 1}</span><span className="skill-arena-rank-avatar" aria-hidden="true">{entry.avatar || '🌱'}</span><span className="skill-arena-rank-person"><b>{entry.name}{isYou ? ' · you' : ''}</b><small>{entry.targetRole || 'Open learning'} · {entry.degree || 'Other'}{entry.winStreak >= 2 ? ` · 🔥 ${entry.winStreak} streak` : ''}</small></span><span className="skill-arena-rank-score"><b>{shownScore.toLocaleString()} pts</b><small>{leaderboardSort === 'best' ? `total ${(entry.totalScore || entry.bestScore || 0).toLocaleString()} · ` : `best ${(entry.bestScore || 0).toLocaleString()} · `}{entry.wins || 0} wins</small></span></li>; })}</ol>}{!leaderboardLoading && leaderboardError && <button type="button" className="skill-arena-rank-retry" onClick={() => setLeaderboardRefresh((n) => n + 1)}>Retry rankings</button>}<small className="skill-arena-track-label">Your path: {trackLabel}</small></section>

      <section className="arena-achievement-board theme-card"><header><div><span className="eyebrow"><Medal size={13}/> ARENA QUEST BOARD</span><h2>Earn your battle titles.</h2><p>Achievements save on this device and unlock as your play style improves.</p></div><span className="arena-achievement-count">{arenaBadges.length}/{ARENA_BADGES.length} unlocked</span></header><div className="arena-achievement-grid">{ARENA_BADGES.map((badge) => { const unlocked = arenaBadges.includes(badge.id); return <article key={badge.id} className={unlocked ? 'unlocked' : ''}>{unlocked ? <BadgeCheck size={19}/> : <LockKeyhole size={18}/>}<span><b>{badge.title}</b><small>{badge.detail}</small></span>{newBadges.includes(badge.id) && <i>NEW</i>}</article>; })}</div></section>
    </>}

    {active && <div className="arena-battle-fullscreen-overlay" role="dialog" aria-modal="true" aria-label="Skill Up Arena Fullscreen Battle">
      <section className={`arena-battle is-fullscreen-battle theme-card weather-${activeWeather} ${mode === 'scenarios' ? 'treasure-hunt-battle' : ''} ${mode === 'endless' ? 'survival-battle' : ''} ${battleFx ? `fx-${battleFx}` : ''} ${koState ? `ko-${koState}` : ''} ${isEnraged ? 'monster-enraged' : ''} ${run.lives === 1 ? 'low-lives' : ''}`}>
        <div className="battle-stage-marquee">
          <span>STAGE {currentStageNum} · {currentStageName.toUpperCase()} · {activeMapMeta.weatherBadge.toUpperCase()}</span>
          <b>{activeModeMeta.title.toUpperCase()} · {activeModeMeta.badge}</b>
        </div>
        <div className="tekken-hud-bar">
          <div className="tekken-fighter-plate hero-plate">
            <div className="tekken-plate-head">
              <b>{activeCompanion ? `${activeCompanion.name.toUpperCase()} & ${heroDisplayName}` : heroDisplayName}</b>
              <span className="tekken-stance-tag">{stance.toUpperCase()}</span>
            </div>
            <div className="tekken-hearts-bar" aria-label={`${run.lives} hearts remaining`}>
              {Array.from({ length: run.maxLives }, (_, i) => (
                <span key={i} className={`tekken-hp-pip ${i < run.lives ? 'lit' : 'lost'}`}>
                  <Heart size={14} fill={i < run.lives ? 'currentColor' : 'none'}/>
                </span>
              ))}
              <small>{run.score.toLocaleString()} PTS</small>
            </div>
          </div>

          <div className="tekken-center-clock">
            <small>ROUND {run.round + 1}/{run.maxRounds}</small>
            <strong className={run.seconds <= 5 ? 'urgent' : ''}><Zap size={14}/>{run.seconds}s</strong>
            <button type="button" className="tekken-retreat-btn" onClick={retreatFromBattle}>✕ Map</button>
          </div>

          <div className="tekken-fighter-plate boss-plate">
            <div className="tekken-plate-head">
              <span>{staggered ? '⚡ STAGGERED' : `🛡️ ${bossArmor}/${maxBossArmor}`}</span>
              <b>{activeGuardian?.name?.toUpperCase()}</b>
            </div>
            <div className="arena-health tekken-boss-bar" role="progressbar" aria-label="Guardian vitality" aria-valuenow={hpPercent} aria-valuemin="0" aria-valuemax="100">
              <span className="hp-ghost" style={{ width: `${hpPercent}%` }}/>
              <i style={{ width: `${hpPercent}%` }}/>
            </div>
            <div className="tekken-boss-sub">
              <small>{run.hp} / {run.maxHp} HP</small>
              <div className={`boss-stagger-meter ${staggered ? 'is-staggered' : ''}`}>
                {!staggered && <div>{Array.from({ length: maxBossArmor }, (_, idx) => <i key={idx} className={idx < bossArmor ? 'intact' : 'broken'}/>)}</div>}
              </div>
            </div>
          </div>
        </div>

        <div className={`arena-duel-stage biome-${activeGuardian?.biome || 'forest'} weather-${activeWeather} ${staggered ? 'boss-staggered' : ''} ${run.combo >= 2 ? 'combo-hot' : ''}`}>
          <ArenaDuelCanvas biome={activeGuardian?.biome || 'forest'} weather={activeWeather} fx={battleFx} enraged={isEnraged} koState={koState} staggered={staggered} />
          <div className="tekken-announcer-pill">{arenaCallout}</div>
          <div className="arena-ambient-particles" aria-hidden="true"><i/><i/><i/><i/><i/><i/></div>
          <div className="duel-hero-side">
            <div className="duel-hero-cluster">
              <div className={`duel-hero-stage ${shieldActive ? 'shielded' : ''} ${furyActive ? 'furied' : ''}`}>
                <span className="duel-hero-avatar" aria-hidden="true"><PlayableHeroSvg heroId={selectedHeroId} size={82}/></span>
                {shieldActive && <i className="duel-hero-shield" aria-hidden="true">🛡️</i>}
                {furyActive && <i className="duel-hero-fury" aria-hidden="true">⚡</i>}
              </div>
              <div className={`duel-companion-ally ${activeCompanion ? 'summoned' : 'standby'}`} title={activeCompanion ? `${activeCompanion.name} battling!` : 'Vanya spirit partner ready'}>
                <CompanionSvg id={activeCompanion?.id || 'wolf'} size={54}/>
              </div>
            </div>
            <small>{activeCompanion ? `${activeCompanion.name} (Active Ally)` : 'Spirit Summons Ready'}</small>
          </div>

          <div className="duel-clash-lane" aria-hidden="true">
            <span className="duel-vs-badge">{isFinalWave ? 'FINAL ROUND' : 'VS'}</span>
            {impactCallout && <span className={`duel-impact-callout tone-${koState === 'monster-ko' ? 'ko' : battleFx || 'hit'}`}>{impactCallout}</span>}
            {(battleFx === 'hit' || battleFx === 'crit') && <i className={`duel-projectile duel-energy-beam to-monster ${battleFx === 'crit' ? 'crit' : ''}`}/>}
            {(battleFx === 'lunge' || battleFx === 'blocked') && <i className={`duel-projectile duel-energy-beam to-hero ${battleFx === 'blocked' ? 'shielded' : ''}`}/>}
          </div>

          <div className="duel-monster-side">
            <div className="arena-enemy-stage">
              <span className="arena-enemy-avatar" aria-hidden="true"><BossMonsterSvg biome={activeGuardian?.biome || 'forest'} questId={activeQuest} size={110}/></span>
              <i className="monster-aura" aria-hidden="true"/>
              <i className="monster-slash-fx" aria-hidden="true"/>
              <i className="monster-shield-fx" aria-hidden="true"/>
              {damagePopup && <span key={damagePopup.id} className={`arena-damage-popup tone-${damagePopup.tone}`}>{damagePopup.text}</span>}
            </div>
            <small>{koState === 'monster-ko' ? 'K.O.!' : isEnraged ? '🔥 ENRAGED' : activeGuardian?.name}</small>
          </div>
        </div>

        <div className="arena-battle-tactics-strip">
          <div className="arena-combo-meter" aria-label={`Combo ${run.combo}`}>
            <div className="combo-pips">{[1, 2, 3, 4, 5].map((pip) => <i key={pip} className={run.combo >= pip ? 'lit' : ''}/>)}</div>
            <span className="arena-combo">{shieldActive ? '🛡️ SHIELD READY' : furyActive ? '⚡ FURY 2×' : whetstoneBonus ? '⚔️ +15 HONED' : run.combo >= 3 ? `🔥 ${run.combo}× CRIT!` : run.combo >= 1 ? `${run.combo}× COMBO` : 'COMBO READY'}</span>
          </div>
          <div className="arena-stance-bar" role="group" aria-label="Battle Stance">
            <span>STANCE &amp; HERO POWER</span>
            <div className="stance-pills">
              <button type="button" className={stance === 'valor' ? 'active' : ''} onClick={() => setStance('valor')} disabled={Boolean(answerState)}>⚔️ Valor <small>Balanced</small></button>
              <button type="button" className={stance === 'berserk' ? 'active berserk' : ''} onClick={() => setStance('berserk')} disabled={Boolean(answerState)}>🔥 Berserk <small>+15 DMG · 1.35×</small></button>
              <button type="button" className={stance === 'aegis' ? 'active aegis' : ''} onClick={() => setStance('aegis')} disabled={Boolean(answerState)}>🛡️ Aegis <small>+4s · Shield 2×</small></button>
              <button
                type="button"
                className={`hero-signature-ability-btn hero-${selectedHeroId} ${heroAbilityUsed ? 'used' : 'ready'}`}
                onClick={triggerHeroAbility}
                disabled={heroAbilityUsed || Boolean(answerState) || Boolean(koState) || Boolean(summonCutscene)}
                title={`${activeHeroMeta.abilityName}: ${activeHeroMeta.abilityDesc}`}
              >
                {activeHeroMeta.icon} {activeHeroMeta.abilityName} <small>{heroAbilityUsed ? 'USED' : activeHeroMeta.abilityDesc}</small>
              </button>
            </div>
          </div>
        </div>

        {shrineOpen && (
          <div className="arena-shrine-event" role="dialog" aria-label="Mid-Battle Shrine Blessing">
            <div className="shrine-copy">
              <span className="eyebrow"><Sparkles size={13}/> BATTLEFIELD SHRINE · CHOOSE ONE BLESSING</span>
              <b>An ancient spirit altar opens before the next wave! (Timer paused)</b>
            </div>
            <div className="shrine-options">
              <button type="button" onClick={() => claimShrineBlessing('heal')}>💧 Drink Amrit <small>+1 ❤️ Heart</small></button>
              <button type="button" onClick={() => claimShrineBlessing('whetstone')}>⚔️ Hone Blade <small>+15 Next Hit DMG</small></button>
              <button type="button" onClick={() => claimShrineBlessing('oracle')}>🔮 Oracle Eye <small>Remove 1 wrong option</small></button>
            </div>
          </div>
        )}

        <div className="arena-companions">
          <span>ELEMENTAL SPIRIT SUMMONS · ONCE PER EXPEDITION ({COMPANIONS.filter((c) => unlockedCompanions.includes(c.id) && !usedCompanions.includes(c.id)).length}/{unlockedCompanions.length} UNLOCKED READY)</span>
          <div className="companion-summon-row">
            {COMPANIONS.map((comp) => {
              const isUnlocked = unlockedCompanions.includes(comp.id);
              const used = usedCompanions.includes(comp.id);
              return (
                <button
                  type="button"
                  key={comp.id}
                  className={`companion-btn ${!isUnlocked ? 'locked-creature' : used ? 'used' : ''} ${activeCompanion?.id === comp.id ? 'active-ally' : ''}`}
                  disabled={!isUnlocked || used || Boolean(answerState) || Boolean(koState) || Boolean(summonCutscene)}
                  onClick={() => summonCompanion(comp)}
                  title={!isUnlocked ? `Defeat Monster #${comp.unlockOrder} to unlock ${comp.name}!` : used ? `${comp.name} already summoned and resting until next expedition` : comp.effect}
                >
                  <CompanionSvg id={comp.id} size={28}/>
                  <span><b>{comp.name}</b><small>{!isUnlocked ? `🔒 Defeat Boss #${comp.unlockOrder}` : used ? 'Expended · Resting' : comp.effect}</small></span>
                  {!isUnlocked ? <i className="companion-lock-seal">LOCKED</i> : used ? <i className="companion-used-seal">USED</i> : null}
                </button>
              );
            })}
          </div>
        </div>

        <article className="arena-question"><span>ATTACK COMMAND · {activeModeMeta.title.toUpperCase()} · ROUND {run.round + 1} · {trackLabel.toUpperCase()} <i className={`arena-question-source-tag ${questionSource}`}>{questionSource === 'groq' ? '✦ GROQ AI' : 'LOCAL PRACTICE'}</i></span><h2>{current?.q}</h2><div className="arena-options">{current?.options.map((option, index) => <button type="button" key={`${run.round}-${option}`} className={`${answerState && index === current.answer ? 'correct' : answerState === 'wrong' && index !== current.answer ? 'dimmed' : ''} ${removedOptions.includes(index) ? 'removed' : ''}`} onClick={() => choose(index)} disabled={Boolean(answerState) || Boolean(koState) || removedOptions.includes(index)}><i>{String.fromCharCode(65 + index)}</i>{removedOptions.includes(index) ? 'Eliminated by Garuda' : option}</button>)}</div>{answerState && <><p className={`arena-feedback ${answerState}`} role="status">{answerState === 'correct' ? `${battleFx === 'crit' ? 'SUPER EFFECTIVE! CRITICAL ART! ' : 'Direct strike! '}${activeGuardian?.name} loses vitality.` : answerState === 'blocked' ? `Nila’s tidal shield blocked ${activeGuardian?.attack || 'the hit'}. Your heart is safe.` : `${activeGuardian?.name} counters with ${activeGuardian?.attack || 'a strike'}!`}</p>{current?.explanation && <p className="arena-question-explanation">{current.explanation}</p>}</>}</article>
      </section>
    </div>}
  </div>;
}

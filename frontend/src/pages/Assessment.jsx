import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Clock3, Globe2, LockKeyhole, ShieldCheck, Sparkles, Trophy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { API, useAuth } from '../context/AuthContext';
import { getRoleProfile } from '../lib/roleProfile';
import Celebration from '../components/Celebration';
import { ThemeToggle } from '../components/Topbar';
import { WeatherToggle } from '../components/GlobalWeatherOverlay';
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
  'Node.js & APIs': [
    { q: 'What does Express middleware call to pass control to the next handler?', options: ['continue()', 'next()', 'forward()', 'yield()'], answer: 1, why: 'Calling next() passes execution to subsequent middleware or route handlers.' },
    { q: 'Which HTTP status code best signals an unauthenticated request?', options: ['200', '401', '404', '502'], answer: 1, why: '401 Unauthorized indicates missing or invalid authentication credentials.' },
    { q: 'Why hash user passwords with bcrypt instead of plain SHA-256?', options: ['bcrypt is reversible', 'bcrypt uses salt and configurable work factor to resist brute force', 'SHA-256 cannot run in Node.js', 'bcrypt shrinks passwords'], answer: 1, why: 'Adaptive slow hashing with per-user salts protects stored credentials against rainbow tables and GPUs.' },
    { q: 'Which HTTP method should be idempotent when updating an entire resource?', options: ['POST', 'PUT', 'CONNECT', 'TRACE'], answer: 1, why: 'Repeating an identical PUT replaces the resource cleanly to the same final state.' },
    { q: 'Why validate req.body size and schema before querying MongoDB?', options: ['To prevent oversized payloads, injection, and invalid writes early', 'To bypass HTTPS', 'To remove JWT checks', 'To slow down Express'], answer: 0, why: 'Input validation protects database integrity and prevents resource exhaustion.' },
  ],
  'Databases & SQL': [
    { q: 'What does a B-tree database index primarily optimize?', options: ['Lookup and range query speed', 'Disk encryption', 'HTML rendering', 'Network bandwidth only'], answer: 0, why: 'Indexes allow logarithmic lookup instead of scanning every row.' },
    { q: 'Which SQL clause filters rows AFTER GROUP BY aggregation?', options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'], answer: 1, why: 'WHERE filters individual rows before grouping; HAVING filters grouped results.' },
    { q: 'What does ACID stand for in transactional databases?', options: ['Atomic, Consistent, Isolated, Durable', 'Async, Cached, Indexed, Distributed', 'Active, Connected, Inline, Direct', 'None of these'], answer: 0, why: 'ACID guarantees reliable multi-step database transactions.' },
    { q: 'When is a JOIN preferred over N+1 queries inside a loop?', options: ['Always to cut repeated database round trips', 'Never for relational tables', 'Only on CSV exports', 'Only when tables lack primary keys'], answer: 0, why: 'Single JOIN or batch IN queries avoid dozens of serial round trips.' },
    { q: 'What does EXPLAIN analyze in SQL?', options: ['Query execution plan and index usage', 'Password complexity', 'CSS layout', 'TLS certificate age'], answer: 0, why: 'EXPLAIN reveals sequential scans versus index scans and join costs.' },
  ],
  'System Design': [
    { q: 'Why place a read-through cache like Redis in front of a primary database?', options: ['To serve hot reads in memory and reduce DB load', 'To replace all backups', 'To eliminate client validation', 'To disable load balancers'], answer: 0, why: 'In-memory caches absorb frequent identical reads with sub-millisecond latency.' },
    { q: 'What problem does a token-bucket rate limiter solve?', options: ['Protects APIs from abuse and burst traffic spikes', 'Compiles CSS faster', 'Replaces SQL foreign keys', 'Increases latency intentionally'], answer: 0, why: 'Rate limiting keeps upstream services stable under abusive or accidental bursts.' },
    { q: 'Why use a message queue for sending emails or PDF exports?', options: ['Decouples slow jobs so HTTP responses stay fast', 'Removes error logging', 'Makes DNS synchronous', 'Prevents retries'], answer: 0, why: 'Background workers handle retries without blocking user-facing requests.' },
    { q: 'What does horizontal scaling mean?', options: ['Adding more server instances behind a load balancer', 'Doubling a single disk only', 'Minifying HTML', 'Removing database indexes'], answer: 0, why: 'Horizontal scaling distributes traffic across multiple stateless nodes.' },
    { q: 'What does a CDN primarily reduce for global users?', options: ['Geographic network latency for static and cached assets', 'Database SQL syntax errors', 'Local RAM on phones', 'Unit test count'], answer: 0, why: 'Edge servers deliver assets closer to the user.' },
  ],
  'Python & Data': [
    { q: 'Which built-in Python structure stores unique unordered items with fast O(1) membership?', options: ['list', 'set', 'tuple', 'deque'], answer: 1, why: 'Python sets use hash tables for constant-time membership testing.' },
    { q: 'What does df.dropna(subset=["salary"]) do in pandas?', options: ['Drops rows where salary is missing (NaN)', 'Deletes the salary column', 'Sets salary to zero', 'Sorts rows ascending'], answer: 0, why: 'subset targets missing values specifically in the named column.' },
    { q: 'Why prefer vectorized NumPy operations over Python for-loops on large arrays?', options: ['Contiguous C-level execution avoids Python interpreter loop overhead', 'Loops cannot multiply numbers', 'NumPy ignores floats', 'Lists are read-only'], answer: 0, why: 'Vectorization executes tightly optimized native loops.' },
    { q: 'What does a list comprehension [x * 2 for x in nums if x > 0] produce?', options: ['Doubled positive numbers from nums', 'A dictionary', 'A generator object', 'In-place mutation of nums'], answer: 0, why: 'List comprehensions build a new filtered/mapped list concisely.' },
    { q: 'Why check df.duplicated().sum() during data cleaning?', options: ['To detect repeated records that can skew aggregates or model training', 'To encrypt data', 'To convert floats to strings', 'To plot histograms'], answer: 0, why: 'Duplicate rows inflate counts and bias metrics.' },
  ],
  'SQL & Analytics': [
    { q: 'What does COUNT(DISTINCT user_id) compute?', options: ['Number of unique non-null users', 'Total rows including nulls', 'Maximum user_id', 'Average sessions'], answer: 0, why: 'DISTINCT deduplicates values before counting.' },
    { q: 'What does a LEFT JOIN keep even without a match on the right table?', options: ['All rows from the left table', 'Only matching rows', 'All rows from the right table', 'Zero rows'], answer: 0, why: 'LEFT JOIN preserves left rows and fills unmatched right columns with NULL.' },
    { q: 'Which window function assigns consecutive ranks without gaps for ties?', options: ['RANK()', 'DENSE_RANK()', 'ROW_NUMBER()', 'SUM()'], answer: 1, why: 'DENSE_RANK leaves no gaps after tied scores.' },
    { q: 'Why filter null dates before cohort retention calculation?', options: ['Missing timestamps corrupt cohort group counts', 'SQL forbids GROUP BY on dates', 'Nulls automatically become today', 'Dates require FLOAT types'], answer: 0, why: 'Clean timestamps keep cohort retention curves accurate.' },
    { q: 'Which metric best guards against outliers in skewed salary data?', options: ['Median (50th percentile)', 'Mean', 'Sum', 'Range'], answer: 0, why: 'Median resists extreme high or low outliers.' },
  ],
  'Statistics & ML': [
    { q: 'What happens if you fit a scaler (StandardScaler) BEFORE splitting train and test sets?', options: ['Data leakage inflates test evaluation', 'Training accuracy drops to 0%', 'Python throws a syntax error', 'Test features disappear'], answer: 0, why: 'Test distribution statistics leak into training transformations.' },
    { q: 'Which metric is preferred on highly imbalanced fraud detection (1% positive)?', options: ['Precision-Recall / F1 score', 'Raw Accuracy alone', 'R-squared', 'Mean Absolute Error'], answer: 0, why: 'Predicting all-negative already scores 99% accuracy while catching zero fraud.' },
    { q: 'What indicates high variance (overfitting)?', options: ['Very low training error but high validation error', 'High error on both train and test', 'Equal high accuracy on train and test', 'Zero weights'], answer: 0, why: 'Overfit models memorize training noise instead of generalizing.' },
    { q: 'What does p < 0.05 mean in an A/B test?', options: ['Observed difference is unlikely under the null hypothesis assuming assumptions hold', 'The new feature guarantees 100% revenue growth', 'Probability the hypothesis is true is 95%', 'Sample size is irrelevant'], answer: 0, why: 'p-value measures extremity under the null hypothesis, not practical effect size alone.' },
    { q: 'Why use k-fold cross-validation?', options: ['Reduces evaluation variance across multiple train/validation splits', 'Eliminates need for clean data', 'Forces linear regression to be nonlinear', 'Replaces feature engineering'], answer: 0, why: 'Multiple folds yield a more stable generalization estimate.' },
  ],
  'Business & finance': [
    { q: 'What does a cash-flow statement mainly show?', options: ['Cash entering and leaving over a period', 'Only the company’s brand value', 'Future stock prices', 'Employee satisfaction'], answer: 0, why: 'A cash-flow statement summarizes operating, investing, and financing cash movements.' },
    { q: 'If fixed costs are unchanged, what happens to average fixed cost as output rises?', options: ['It falls', 'It rises', 'It stays equal to total fixed cost', 'It becomes revenue'], answer: 0, why: 'The same fixed cost is spread across more units.' },
    { q: 'What is gross margin percentage?', options: ['(Revenue - COGS) / Revenue', 'Total Debt / Equity', 'Operating Expenses * 12', 'Cash / Inventory'], answer: 0, why: 'Gross margin measures revenue retained after direct cost of goods sold.' },
    { q: 'What does customer acquisition cost (CAC) divided by lifetime value (LTV) indicate?', options: ['Unit economics sustainability of growth', 'Server uptime', 'Tax rate', 'Employee churn'], answer: 0, why: 'Healthy businesses keep LTV comfortably higher than CAC.' },
    { q: 'Which is the clearest measurable business objective?', options: ['Improve everything soon', 'Increase repeat purchases by 8% this quarter', 'Become the best company', 'Make customers happier somehow'], answer: 1, why: 'A useful objective names an outcome, a measurable target, and a time period.' },
  ],
  'Marketing & Growth': [
    { q: 'What is Click-Through Rate (CTR)?', options: ['Clicks / Impressions × 100%', 'Revenue / Ad Spend', 'Signups / Emails Sent', 'Bounces / Visits'], answer: 0, why: 'CTR measures how effectively creative/copy converts impressions into clicks.' },
    { q: 'What is a cohort retention curve used for?', options: ['Tracking whether users return over weeks after joining', 'Measuring font contrast', 'Calculating payroll tax', 'Counting ad impressions'], answer: 0, why: 'Retention cohorts expose whether product value sticks beyond day one.' },
    { q: 'What does A/B testing a landing headline require?', options: ['Random traffic split, single change, and sufficient sample size', 'Changing 6 variables on different weeks', 'Showing variant A only to VIPs', 'Stopping after 10 clicks'], answer: 0, why: 'Controlled isolation lets you attribute conversion changes reliably.' },
    { q: 'Which channel metric reflects true profitability better than ROAS alone?', options: ['Contribution margin after fulfillment & discounts', 'Total page views', 'Social followers', 'Raw impressions'], answer: 0, why: 'High ROAS can still lose money if margins or returns are poor.' },
    { q: 'What causes high bounce rate on a paid search landing page?', options: ['Mismatch between ad promise and above-the-fold page relevance', 'Fast page load speed', 'Clear pricing', 'Short forms'], answer: 0, why: 'Message-match and clarity directly drive initial engagement.' },
  ],
  'Strategy & KPIs': [
    { q: 'Why pair a North Star metric with guardrail metrics?', options: ['To grow core value without hurting quality, trust, or margins', 'To ignore revenue', 'To increase dashboard count', 'To replace customer feedback'], answer: 0, why: 'Guardrails stop teams from gaming top-line numbers at the expense of retention.' },
    { q: 'What is a leading indicator compared to a lagging indicator?', options: ['An early signal predicting future outcomes (e.g. trial activation)', 'Last year’s audited profit', 'Total historical revenue', 'Closed invoices'], answer: 0, why: 'Leading metrics let teams adjust course before quarterly results close.' },
    { q: 'What should drive prioritization in a SWOT / Impact-Effort matrix?', options: ['High customer impact relative to realistic execution cost', 'Loudest stakeholder opinion', 'Alphabetical order', 'Copying competitors blindly'], answer: 0, why: 'Structured prioritization concentrates scarce team capacity on leverage.' },
    { q: 'What is a customer interview best used for?', options: ['Testing assumptions about a real need and workflow friction', 'Proving every idea is correct', 'Setting final pricing with 1 person', 'Avoiding analytics'], answer: 0, why: 'Qualitative interviews reveal the "why" behind behavioral numbers.' },
    { q: 'When evaluating a vendor or partnership, what reduces lock-in risk?', options: ['Clear SLA terms, data portability, and exit clauses', 'Skipping legal review', 'Single-source annual prepay without trial', 'Undefined deliverables'], answer: 0, why: 'Exit clarity protects operational continuity.' },
  ],
  'Design & product': [
    { q: 'What is a prototype primarily for?', options: ['Exploring and testing an idea early', 'Proving the final product is complete', 'Replacing user feedback', 'Preventing iteration'], answer: 0, why: 'Prototypes make assumptions tangible so they can be tested and improved.' },
    { q: 'Which is a useful usability test prompt?', options: ['Ask the participant to complete a realistic task', 'Tell them which button to click', 'Ask if the design is beautiful only', 'Explain the correct answer first'], answer: 0, why: 'Task-based testing shows whether a person can use the design naturally.' },
    { q: 'What does progressive disclosure achieve in complex UIs?', options: ['Shows essential controls first and reveals advanced options only when needed', 'Hides navigation permanently', 'Adds more animations', 'Increases cognitive load'], answer: 0, why: 'Reducing visual clutter helps users complete primary tasks faster.' },
    { q: 'A product metric should be selected based on…', options: ['The user outcome or business question being evaluated', 'Which number looks largest', 'How easy it is to inflate', 'Competitor screenshots'], answer: 0, why: 'Metrics should connect directly to meaningful user value.' },
    { q: 'When user feedback conflicts, what is a useful next step?', options: ['Look for patterns and investigate the underlying needs', 'Follow the loudest comment automatically', 'Ignore all feedback', 'Ship every requested feature'], answer: 0, why: 'Underlying needs and repeated patterns help prioritize cleanly.' },
  ],
  'UX Research & Metrics': [
    { q: 'Why avoid leading questions in user interviews ("Wouldn’t you love faster checkout?")?', options: ['Leading phrasing biases answers toward polite agreement', 'Users cannot understand questions', 'It records audio faster', 'It replaces prototypes'], answer: 0, why: 'Open, neutral questions uncover actual past behavior rather than hypothetical praise.' },
    { q: 'What does Task Completion Rate measure in usability testing?', options: ['Share of participants finishing a goal without critical blockers', 'Pixel density', 'Font size', 'Server CPU'], answer: 0, why: 'Completion rate pairs with time-on-task to quantify UX clarity.' },
    { q: 'How many participants typically uncover major usability flaws in a focused qualitative round?', options: ['5 to 8 representative users per flow', '1,000 minimum', 'Only internal engineers', '1 participant'], answer: 0, why: 'Small targeted sessions catch recurring structural bottlenecks rapidly.' },
    { q: 'Why combine funnel analytics with session insights?', options: ['Analytics tells you WHERE users drop; qualitative research tells you WHY', 'Analytics renders icons', 'Surveys replace metrics', 'Neither informs design'], answer: 0, why: 'Quantitative + qualitative evidence prevents guessing.' },
    { q: 'What makes a heuristic evaluation actionable?', options: ['Tying each violation to a severity rating and specific usability principle', 'Saying "looks outdated"', 'Changing brand colors', 'Removing labels'], answer: 0, why: 'Severity-ranked findings focus engineering fixes effectively.' },
  ],
  'Accessibility & Systems': [
    { q: 'What minimum WCAG AA contrast ratio applies to normal body text?', options: ['4.5:1', '1.5:1', '10:1', '2:1'], answer: 0, why: '4.5:1 ensures readable foreground/background contrast across displays.' },
    { q: 'Why never convey status solely by color (e.g. red vs green dots)?', options: ['Color-blind users and screen readers miss color-only states without text/icon labels', 'CSS ignores green', 'HTML removes color', 'It slows JavaScript'], answer: 0, why: 'Pairing color with icons/text guarantees universal comprehension.' },
    { q: 'Why enforce visible :focus-visible outlines on interactive buttons?', options: ['Keyboard and switch-device navigators rely on clear focus indicators', 'Mouse users dislike buttons', 'It reduces contrast', 'It disables clicks'], answer: 0, why: 'Keyboard accessibility breaks when focus rings are removed without replacement.' },
    { q: 'What is the role of design tokens in a component library?', options: ['Centralized semantic variables for color, spacing, and typography across platforms', 'Encrypted API keys', 'Random hex codes', 'Database migrations'], answer: 0, why: 'Tokens keep theming, dark mode, and brand consistency synchronized.' },
    { q: 'On mobile touch UIs, what minimum tap-target size helps prevent mis-taps?', options: ['44px × 44px', '12px × 12px', '8px × 8px', '100px × 100px'], answer: 0, why: '44px touch targets accommodate thumb interaction accurately.' },
  ],
  'Engineering & quantitative': [
    { q: 'Why include units in an engineering calculation?', options: ['To check that quantities are dimensionally consistent', 'To make the result look longer', 'To avoid checking assumptions', 'To replace measurements'], answer: 0, why: 'Units help catch incompatible quantities and calculation mistakes.' },
    { q: 'What is a tolerance in a manufactured part?', options: ['The permitted variation from a specified dimension', 'The part’s color', 'A maintenance schedule', 'A purchase order'], answer: 0, why: 'Tolerance defines acceptable variation around a nominal measurement.' },
    { q: 'A prototype fails a load test. What should happen next?', options: ['Record the conditions, inspect likely causes, and revise safely', 'Hide the result', 'Increase load immediately', 'Declare success'], answer: 0, why: 'Evidence-based failure analysis guides safe redesign.' },
    { q: 'What does a free-body diagram help you do?', options: ['Show the forces acting on an isolated object', 'Estimate project budget', 'Choose paint color', 'Record attendance'], answer: 0, why: 'Free-body diagrams isolate bodies and represent all external forces/moments.' },
    { q: 'Why apply a Factor of Safety (FoS) > 1 in structural or power systems?', options: ['Accounts for material variability, dynamic loads, and uncertainty', 'Makes parts heavier for style', 'Eliminates inspection', 'Halves efficiency'], answer: 0, why: 'Safety margins guard against unexpected peak stress or wear.' },
  ],
  'Materials & Design': [
    { q: 'What does Young’s Modulus (E) measure in structural materials?', options: ['Stiffness — ratio of stress to strain in the elastic region', 'Thermal conductivity', 'Electrical resistance', 'Surface roughness'], answer: 0, why: 'Higher Young’s modulus means less elastic deformation under load.' },
    { q: 'Why chamfer or fillet sharp internal corners on machined metal parts?', options: ['Reduces stress concentration and fatigue cracking', 'Increases weight', 'Prevents welding', 'Blocks CAD export'], answer: 0, why: 'Sharp corners multiply local stress under cyclic loading.' },
    { q: 'What is the purpose of GD&T (Geometric Dimensioning & Tolerancing)?', options: ['Defines functional fit, datum references, and permissible geometry clearly', 'Replaces bills of materials', 'Sets retail prices', 'Formats PDFs'], answer: 0, why: 'GD&T ensures parts manufactured globally assemble reliably.' },
    { q: 'Why select a ductile material over a brittle one under shock impact?', options: ['Absorbs energy via plastic deformation before fracturing', 'Melts faster', 'Costs zero', 'Has higher density always'], answer: 0, why: 'Ductility gives warning deformation rather than sudden catastrophic fracture.' },
    { q: 'What does an FEA mesh sensitivity check verify?', options: ['Simulated stress converges consistently as mesh refines', 'Printer ink level', 'Database schema', 'Cable length'], answer: 0, why: 'Coarse meshes can underestimate peak stresses.' },
  ],
  'Thermodynamics & Systems': [
    { q: 'What does the First Law of Thermodynamics express?', options: ['Conservation of energy across heat, work, and internal energy', 'Entropy always decreases', 'Heat flows cold to hot spontaneously', 'Voltage equals current'], answer: 0, why: 'Energy cannot be created or destroyed, only converted.' },
    { q: 'What limits maximum theoretical heat engine efficiency (Carnot)?', options: ['Source and sink absolute temperatures (1 - Tc/Th)', 'Paint finish', 'Pipe color', 'Operator height'], answer: 0, why: 'Carnot efficiency bounds real cycles strictly by reservoir temperatures.' },
    { q: 'In electrical power distribution, why step voltage up for long transmission lines?', options: ['Lower current reduces I²R resistive line losses', 'Higher current heats cables nicely', 'Transformers add energy', 'AC becomes DC automatically'], answer: 0, why: 'Transmitting power at high voltage cuts ohmic heat loss.' },
    { q: 'What is PID control used for in engineering systems?', options: ['Closes feedback loop using proportional, integral, and derivative error terms', 'Prints blueprints', 'Tests concrete slump', 'Formats SQL'], answer: 0, why: 'PID controllers stabilize temperature, motor speed, and process variables.' },
    { q: 'Why inspect pump NPSH (Net Positive Suction Head)?', options: ['Prevents destructive cavitation vapor bubbles inside the impeller', 'Measures pipe paint', 'Reduces reservoir size', 'Increases noise'], answer: 0, why: 'Maintaining adequate suction pressure protects pump blades.' },
  ],
  'Science & research': [
    { q: 'What is a control group used for in an experiment?', options: ['To provide a comparison baseline condition', 'To guarantee a hypothesis is true', 'To remove measurement', 'To choose desired results'], answer: 0, why: 'Control conditions isolate the effect of the tested variable.' },
    { q: 'A result is reproducible when…', options: ['Independent researchers follow the documented method and obtain compatible results', 'It matches expectations once', 'No method is logged', 'Raw data is deleted'], answer: 0, why: 'Clear protocols let the community validate findings.' },
    { q: 'Why report uncertainty or confidence intervals with a measurement?', options: ['Shows precision limits and sampling variability', 'Makes science weaker', 'Hides sample size', 'Replaces statistics'], answer: 0, why: 'Uncertainty quantifies measurement confidence honestly.' },
    { q: 'Which is the best first step when a dataset has missing values?', options: ['Inspect how much is missing and whether missingness is systematic', 'Fill everything with zero blindly', 'Delete all rows immediately', 'Pick convenient values'], answer: 0, why: 'Understanding missingness prevents bias.' },
    { q: 'What is a primary research source?', options: ['Original peer-reviewed study, dataset, or experiment record', 'Social post summary', 'Marketing flyer', 'Opinion blog'], answer: 0, why: 'Primary sources report direct evidence.' },
  ],
  'Teaching & learning': [
    { q: 'Which check best shows whether learners can apply a concept?', options: ['A new example requiring transfer of the concept', 'Repeating definitions verbatim', 'Attendance alone', 'Copy-pasting slides'], answer: 0, why: 'Transfer tasks prove real comprehension beyond memorization.' },
    { q: 'What is formative feedback?', options: ['Actionable guidance during learning to improve the next attempt', 'Only a final year-end grade', 'A rank table', 'Silence'], answer: 0, why: 'Timely feedback shapes learning while revision is possible.' },
    { q: 'Why use multiple representations (diagram + worked example)?', options: ['Learners build stronger mental models across visual and verbal channels', 'Removes learning goals', 'Replaces practice', 'Shortens class unnecessarily'], answer: 0, why: 'Dual coding reinforces abstract ideas.' },
    { q: 'Which is a constructive response to a learner’s mistake?', options: ['Pinpoint the step that diverged and guide a retry', 'Label the learner incapable', 'Skip the error', 'Give answers without explanation'], answer: 0, why: 'Diagnostic guidance fosters growth.' },
    { q: 'What does spaced practice involve?', options: ['Revisiting retrieval across separate sessions over time', 'Cramming once before dawn', 'Ignoring weak areas', 'Reading passively'], answer: 0, why: 'Spaced retrieval builds durable memory.' },
  ],
  'Writing & society': [
    { q: 'Which claim is most clearly supported by evidence?', options: ['A claim linked to relevant, verifiable primary sources', 'A claim repeated loudly', 'A claim with no citations', 'A vague slogan'], answer: 0, why: 'Traceable evidence anchors credible writing.' },
    { q: 'What should a strong analytical paragraph usually do?', options: ['Develop one central point backed by specific evidence and analysis', 'Introduce 4 unrelated claims', 'Skip transitions', 'Repeat the prompt'], answer: 0, why: 'Focused structure clarifies persuasion.' },
    { q: 'Why compare sources that disagree?', options: ['To examine context, methodology, and competing interpretations', 'To hide disagreement', 'To quote only one sentence', 'To avoid nuance'], answer: 0, why: 'Synthesis weighs conflicting evidence fairly.' },
    { q: 'A good paraphrase should…', options: ['Restate the idea in fresh wording while crediting the original source', 'Swap 2 synonyms without citing', 'Copy verbatim quotes untagged', 'Alter the author’s claim'], answer: 0, why: 'Ethical scholarship pairs original phrasing with citation.' },
    { q: 'What makes a strong research question?', options: ['Focused, debatable, and investigable with available evidence', 'So broad it covers everything', 'Already assumes its answer', 'Yes/no trivia'], answer: 0, why: 'Focused scope yields rigorous inquiry.' },
  ],
  'Workplace problem solving': [
    { q: 'When facing an ambiguous cross-team project, what is the strongest first step?', options: ['Clarify success criteria, constraints, and owners upfront', 'Start building in isolation immediately', 'Wait until the deadline', 'Skip stakeholder check-ins'], answer: 0, why: 'Aligning on scope prevents wasted effort.' },
    { q: 'What makes a weekly action plan realistic?', options: ['Matches actual hours, clear priorities, and buffer time', 'Books 100% capacity with zero breaks', 'Ignores dependencies', 'Has no deadlines'], answer: 0, why: 'Sustainable execution beats overcommitted lists.' },
    { q: 'Which is an example of effective active communication?', options: ['Summarize agreed next steps and check alignment before closing', 'Assume everyone heard the same thing', 'Interrupt mid-sentence', 'Send unformatted 2-page paragraphs'], answer: 0, why: 'Recapping decisions avoids downstream friction.' },
    { q: 'How should you handle discovering an error right before client delivery?', options: ['Flag the risk transparently with impact assessment and a concrete fix timeline', 'Hide it silently', 'Blame teammates', 'Ship broken work'], answer: 0, why: 'Early transparency protects trust and allows mitigation.' },
    { q: 'What makes post-project reflection valuable?', options: ['Captures repeatable wins, root causes of delays, and one process change', 'Finds someone to blame', 'Lists only praise', 'Is skipped once shipped'], answer: 0, why: 'Structured retrospectives compound team skill.' },
  ],
  'Clinical Anatomy & Triage': [
    { q: 'ST elevation in leads II, III, and aVF most specifically suggests ischemia in which myocardial wall?', options: ['Inferior wall (Right Coronary Artery territory)', 'Anterior wall (LAD)', 'Lateral wall (LCx)', 'Isolated right atrium'], answer: 0, why: 'Leads II, III, and aVF monitor the inferior aspect of the heart supplied predominantly by the RCA.' },
    { q: 'Which shock state presents classically with elevated JVP/PCWP and decreased cardiac output?', options: ['Cardiogenic shock', 'Hypovolemic shock', 'Neurogenic shock', 'Early septic shock'], answer: 0, why: 'Pump failure raises filling pressures (JVP/PCWP) while cardiac output falls.' },
    { q: 'A trauma patient arrives stridorous with deviated trachea and absent breath sounds on the right hemithorax. Immediate action?', options: ['Immediate needle decompression followed by tube thoracostomy', 'Wait for formal CT chest', 'Start oral bronchodilator', 'Administer hypertonic saline'], answer: 0, why: 'Tension pneumothorax is a clinical emergency requiring immediate decompression before imaging.' },
    { q: 'Damage to which cranial nerve causes uvula deviation AWAY from the affected side?', options: ['Vagus nerve (CN X)', 'Hypoglossal nerve (CN XII)', 'Facial nerve (CN VII)', 'Trigeminal nerve (CN V)'], answer: 0, why: 'An intact contralateral palatal elevator pulls the uvula away from the paralyzed vagal side.' },
    { q: 'What does a rising serum lactate level during emergency sepsis resuscitation indicate?', options: ['Ongoing tissue hypoperfusion requiring reassessment of fluids and perfusion', 'Resolved infection', 'Normal liver clearance guarantee', 'Isolated vitamin deficiency'], answer: 0, why: 'Lactate trends guide resuscitation adequacy in septic shock.' },
  ],
  'Pharmacology & Safety': [
    { q: 'Why are non-selective beta-blockers like propranolol contraindicated in bronchial asthma?', options: ['Beta-2 blockade triggers bronchospasm and worsens airway resistance', 'They cause acute hyperglycemia', 'They paralyze renal cilia', 'They increase mucociliary clearance'], answer: 0, why: 'Airway smooth muscle relaxation relies on Beta-2 receptors.' },
    { q: 'What is the specific antidote for acute opioid respiratory depression?', options: ['Naloxone (IV/IM/intranasal competitive mu-receptor antagonist)', 'Flumazenil', 'Atropine', 'N-acetylcysteine'], answer: 0, why: 'Naloxone rapidly reverses opioid-induced CNS and respiratory depression.' },
    { q: 'Which laboratory monitor tracks unfractionated heparin anticoagulation therapy?', options: ['aPTT (Activated Partial Thromboplastin Time)', 'PT / INR', 'Serum amylase', 'Reticulocyte count'], answer: 0, why: 'Unfractionated heparin prolongs intrinsic pathway clotting measured by aPTT; warfarin uses INR.' },
    { q: 'Why administer N-acetylcysteine (NAC) early in acetaminophen (paracetamol) overdose?', options: ['Replenishes hepatic glutathione stores to detoxify NAPQI', 'Blocks renal tubular secretion', 'Neutralizes gastric acid directly', 'Stimulates erythropoiesis'], answer: 0, why: 'Glutathione conjugates toxic NAPQI metabolites before centrilobular hepatic necrosis occurs.' },
    { q: 'An elderly patient on ACE inhibitors develops painless lip swelling and hoarseness. Primary suspect?', options: ['Bradykinin-mediated angioedema requiring immediate drug cessation & airway vigilance', 'Simple iron toxicity', 'Benign aspirin flush', 'Vitamin B12 deficit'], answer: 0, why: 'ACE breaks down bradykinin; inhibiting it can precipitate airway-threatening angioedema.' },
  ],
  'Law & Legal Reasoning': [
    { q: 'Under IRAC legal analysis, what follows stating the governing statutory rule or precedent?', options: ['Application of every element of that rule to both parties’ specific facts', 'Jumping straight to sentencing', 'Replacing evidence with moral opinion', 'Omitting counter-arguments'], answer: 0, why: 'Systematic application bridges abstract rules with concrete case facts.' },
    { q: 'What makes an agreement "voidable" rather than "void ab initio"?', options: ['One party (e.g. coerced or misled) holds the option to enforce or rescind it', 'It involves illegal subject matter', 'Zero consideration was exchanged', 'No offer existed'], answer: 0, why: 'Consent vitiated by coercion, fraud, or misrepresentation leaves rescission up to the aggrieved party.' },
    { q: 'What is the purpose of an indemnity clause in commercial contracts?', options: ['Shifts specific third-party loss or liability exposure to the indemnifying party', 'Eliminates court jurisdiction globally', 'Waives tax registration', 'Acts as an automatic NDA'], answer: 0, why: 'Indemnity allocates defined financial responsibility for covered breaches or third-party claims.' },
    { q: 'Why distinguish ratio decidendi from obiter dicta in case law?', options: ['Only ratio decidendi forms binding legal precedent on lower courts', 'Obiter dicta binds all tribunals permanently', 'Both are non-binding statutes', 'Ratio refers only to filing fees'], answer: 0, why: 'The core reasoning necessary to decide the dispute establishes binding precedent.' },
    { q: 'Which standard of proof governs civil contract disputes compared to criminal trials?', options: ['Preponderance of probabilities (civil) vs beyond reasonable doubt (criminal)', 'Identical reasonable doubt standard in both', 'Guesswork in civil courts', 'Arbitrary fee payment'], answer: 0, why: 'Civil liability weighs probability; criminal conviction demands proof beyond reasonable doubt.' },
  ],
  'Study skills & communication': [
    { q: 'Which approach usually helps long-term recall?', options: ['Retrieval practice with spaced review', 'Rereading once only', 'Highlighting every sentence', 'Cramming all night'], answer: 0, why: 'Active recall strengthens memory consolidation.' },
    { q: 'What makes feedback easier to act on?', options: ['Specific observation paired with one concrete next step', 'Vague labels', 'Just a letter score', 'Unrelated comparisons'], answer: 0, why: 'Actionable feedback shows exactly what to change.' },
    { q: 'When an assignment feels overwhelming, what works best?', options: ['Break it into a concrete 15-minute first milestone', 'Wait for motivation indefinitely', 'Ignore the rubric', 'Start 5 tasks simultaneously'], answer: 0, why: 'Small wins overcome procrastination.' },
    { q: 'What distinguishes active listening?', options: ['Checking understanding and paraphrasing key concerns', 'Preparing counterarguments mid-sentence', 'Checking notifications', 'Changing topics'], answer: 0, why: 'Verification confirms shared clarity.' },
    { q: 'Why review mistakes after an assessment?', options: ['Identifies specific mental-model gaps before the next test', 'Increases anxiety without benefit', 'Reduces score', 'Wastes time'], answer: 0, why: 'Error logs target study time precisely.' },
  ],
};

// Strictly maps topics to the user's job role + qualification ONLY
const topicsForRole = (user) => {
  const role = String(user?.targetRole || '').toLowerCase();
  const degree = String(user?.degree || '').toLowerCase();
  if (/mbbs|md \/ ms|bds|bams|bhms|bums|b\.pharm|m\.pharm|nursing|gnm|bpt|physio|doctor|physician|surgeon|clinical|medical|pharmacist|health/.test(`${role} ${degree}`)) {
    return ['Clinical Anatomy & Triage', 'Pharmacology & Safety', 'Science & research'];
  }
  if (/\bllb\b|\bllm\b|advocate|lawyer|legal|judicial/.test(`${role} ${degree}`)) {
    return ['Law & Legal Reasoning', 'Writing & society', 'Workplace problem solving'];
  }
  if (/data scientist|data analyst|machine learning|analytics/.test(role)) {
    return ['Python & Data', 'SQL & Analytics', 'Statistics & ML', 'Coding challenge'];
  }
  if (/backend|full stack|devops|cloud|cyber/.test(role)) {
    return ['Node.js & APIs', 'Databases & SQL', 'System Design', 'Coding challenge'];
  }
  if (/software|frontend|developer|programmer|qa|test|engineer(?!.*(mechanical|civil|electrical))/.test(role) || (!role && /\bbca\b|\bmca\b|computer/.test(degree))) {
    return ['JavaScript', 'React', 'Web fundamentals', 'Node.js & APIs', 'Coding challenge'];
  }
  if (/ui\/ux|design/.test(role)) {
    return ['Design & product', 'UX Research & Metrics', 'Accessibility & Systems'];
  }
  if (/product manager/.test(role)) {
    return ['Design & product', 'Strategy & KPIs', 'UX Research & Metrics'];
  }
  if (/digital market|marketing/.test(role)) {
    return ['Marketing & Growth', 'Strategy & KPIs', 'Business & finance'];
  }
  if (/business|finance|account|bba|mba|b\.com|m\.com|sales|operations/.test(`${role} ${degree}`)) {
    return ['Business & finance', 'Strategy & KPIs', 'Marketing & Growth'];
  }
  if (/mechanical|civil|electrical/.test(role)) {
    return ['Engineering & quantitative', 'Materials & Design', 'Thermodynamics & Systems'];
  }
  if (/teacher|educator|research|ph\.d|doctorate|b\.sc|m\.sc|b\.a|m\.a/.test(`${role} ${degree}`)) {
    return ['Teaching & learning', 'Science & research', 'Writing & society'];
  }
  return ['Workplace problem solving', 'Study skills & communication'];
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
  java: `class Main {\n  static boolean isPalindrome(String text) {\n    // Ignore punctuation and letter case.\n    return false;\n  }\n  public static void main(String[] args) { System.out.print(isPalindrome("A man, a plan, a canal: Panama")); }\n}`,
};
const CODING_LANGUAGES = [
  { id: 'javascript', label: 'JavaScript · Node 18' },
  { id: 'python', label: 'Python 3' },
  { id: 'cpp', label: 'C++ · GNU 10.2' },
  { id: 'java', label: 'Java 15' },
];

const UI_COPY = {
  en: {
    eyebrow: 'SAFALPATH ROLE-LOCKED ASSESSMENTS',
    title: 'Focused checks for your exact job role.',
    subtitle: 'Topics are filtered strictly to your target role. Choose your interface & coding language before entering the protected fullscreen exam.',
    topicLabel: 'Role-matched topic',
    langLabel: 'Assessment language',
    progLangLabel: 'Coding challenge language',
    beginBtn: 'Begin fullscreen assessment',
    prevBtn: 'Previous',
    nextBtn: 'Next question',
    submitBtn: 'Submit assessment',
    questionLabel: 'QUESTION',
    ofLabel: 'OF',
    warningMsg: (w) => `Proctor warning ${w} of 5. More than 5 cheating, tab-switch, or fullscreen-exit events ends the exam automatically.`,
    returnFs: 'Return to Fullscreen',
    bilingualHint: '',
  },
  hi: {
    eyebrow: 'SAFALPATH · रोल-विशिष्ट परीक्षा',
    title: 'आपके जॉब रोल के अनुसार केंद्रित मूल्यांकन।',
    subtitle: 'केवल आपकी लक्षित भूमिका से जुड़े विषय दिखाए जाते हैं। अपनी पसंदीदा भाषा चुनें और फुलस्क्रीन परीक्षा शुरू करें।',
    topicLabel: 'भूमिका-विशिष्ट विषय (Topic)',
    langLabel: 'मूल्यांकन भाषा (Language)',
    progLangLabel: 'कोडिंग भाषा (Programming Language)',
    beginBtn: 'फुलस्क्रीन परीक्षा शुरू करें',
    prevBtn: 'पिछला प्रश्न',
    nextBtn: 'अगला प्रश्न',
    submitBtn: 'परीक्षा सबमिट करें',
    questionLabel: 'प्रश्न',
    ofLabel: 'कुल',
    warningMsg: (w) => `चेतावनी ${w}/5: टैब बदलने, नकल करने या 5 से अधिक बार फुलस्क्रीन से बाहर निकलने पर परीक्षा तुरंत समाप्त हो जाएगी।`,
    returnFs: 'फुलस्क्रीन वापस करें',
    bilingualHint: 'हिन्दी निर्देश: नीचे दिए गए प्रश्न और विकल्पों को ध्यान से पढ़कर सबसे सटीक उत्तर चुनें।',
  },
};

export default function Assessment() {
  const navigate = useNavigate();
  const { syncUser, user } = useAuth();
  const profile = getRoleProfile(user);
  const availableCategories = useMemo(() => topicsForRole(user), [user?.degree, user?.targetRole]);
  const [category, setCategory] = useState(() => topicsForRole(user)[0]);
  const [uiLanguage, setUiLanguage] = useState('en');
  const [codingLanguage, setCodingLanguage] = useState('javascript');
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState({});
  const [current, setCurrent] = useState(0);
  const [codingCode, setCodingCode] = useState(CODING_STARTERS.javascript);
  const [codingPassed, setCodingPassed] = useState(false);
  const [codingRunning, setCodingRunning] = useState(false);
  const [codingOutput, setCodingOutput] = useState('');
  const [seconds, setSeconds] = useState(DURATION);
  const [warnings, setWarnings] = useState(0);
  const [finished, setFinished] = useState(false);
  const [fullscreenActive, setFullscreenActive] = useState(false);
  const [rewardXp, setRewardXp] = useState(0);
  const [saveError, setSaveError] = useState('');
  const [showReview, setShowReview] = useState(false);
  const [returnSeconds, setReturnSeconds] = useState(8);
  const finishStarted = useRef(false);
  const [celebrating, setCelebrating] = useState(false);
  const [sessionQuestions, setSessionQuestions] = useState(null);
  const [rulesAccepted, setRulesAccepted] = useState(false);
  const [integrityStatus, setIntegrityStatus] = useState('clear');
  const warningCountRef = useRef(0);
  const lastWarningAtRef = useRef(0);

  const copy = UI_COPY[uiLanguage] || UI_COPY.en;
  const questionBank = useMemo(() => (category === 'Coding challenge' ? [...BANK[category], CODING_TASK] : (BANK[category] || BANK['Workplace problem solving'])), [category]);
  const questions = (started || finished) && sessionQuestions ? sessionQuestions : questionBank;

  useEffect(() => {
    if (!availableCategories.includes(category)) setCategory(availableCategories[0]);
  }, [availableCategories, category]);

  const finish = useCallback(async (forceFlagged = false) => {
    if (finishStarted.current) return;
    const warningsAtFinish = Math.max(warnings, warningCountRef.current, forceFlagged ? 6 : 0);
    const attemptStatus = warningsAtFinish > 5 ? 'flagged' : 'clear';
    finishStarted.current = true;
    setStarted(false);
    setFinished(true);
    setCelebrating(attemptStatus === 'clear');
    setIntegrityStatus(attemptStatus);
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    setFullscreenActive(false);
    const score = questions.reduce((sum, item, index) => sum + (item.kind === 'coding' ? (codingPassed ? 1 : 0) : answers[index] === item.answer ? 1 : 0), 0);
    try {
      const { data } = await API.post('/user/assessment/complete', { category, score, total: questions.length, warnings: warningsAtFinish });
      syncUser(data.user, data.levelInfo);
      setIntegrityStatus(data.integrityStatus || attemptStatus);
      setRewardXp((data.xpAwarded || 0) + (data.weeklyXpAwarded || 0));
    } catch (err) {
      setSaveError(err.response?.data?.error || 'Your score is ready, but progress could not sync.');
    }
  }, [answers, category, codingPassed, questions, syncUser, warnings]);

  useEffect(() => {
    if (!started || finished) return undefined;
    const id = setInterval(() => setSeconds((n) => {
      if (n <= 1) { clearInterval(id); setTimeout(finish, 0); return 0; }
      return n - 1;
    }), 1000);
    return () => clearInterval(id);
  }, [started, finished, finish]);

  useEffect(() => {
    if (!started || finished) return undefined;
    const warn = (reason) => {
      const now = Date.now();
      if (now - lastWarningAtRef.current < 1400) return;
      lastWarningAtRef.current = now;
      warningCountRef.current += 1;
      const next = warningCountRef.current;
      setWarnings(next);
      if (next > 5) setTimeout(() => finish(true), 0);
      return reason;
    };
    const visibility = () => { if (document.hidden) warn('tab switch'); };
    const blur = () => warn('window switch');
    const fullscreen = () => {
      const active = Boolean(document.fullscreenElement);
      setFullscreenActive(active);
      if (!active && started) warn('fullscreen removed');
    };
    const guard = (event) => { event.preventDefault(); warn(`blocked ${event.type}`); };
    const keys = (event) => {
      const k = event.key.toLowerCase();
      if ((event.ctrlKey || event.metaKey) && ['c', 'v', 'x', 'p', 'u'].includes(k)) guard(event);
      if (event.key === 'F12' || ((event.ctrlKey || event.metaKey) && event.shiftKey && ['i', 'j', 'c'].includes(k))) guard(event);
    };
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('blur', blur);
    document.addEventListener('fullscreenchange', fullscreen);
    document.addEventListener('copy', guard);
    document.addEventListener('cut', guard);
    document.addEventListener('paste', guard);
    document.addEventListener('contextmenu', guard);
    document.addEventListener('keydown', keys);
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('blur', blur);
      document.removeEventListener('fullscreenchange', fullscreen);
      document.removeEventListener('copy', guard);
      document.removeEventListener('cut', guard);
      document.removeEventListener('paste', guard);
      document.removeEventListener('contextmenu', guard);
      document.removeEventListener('keydown', keys);
    };
  }, [started, finished, finish]);

  const begin = async () => {
    if (!rulesAccepted) return;
    const session = shuffleAssessment(questionBank);
    setSessionQuestions(session);
    setAnswers({});
    setCurrent(0);
    setSeconds(DURATION);
    setWarnings(0);
    warningCountRef.current = 0;
    lastWarningAtRef.current = 0;
    setIntegrityStatus('clear');
    setFinished(false);
    setShowReview(false);
    setSaveError('');
    setRewardXp(0);
    setCodingCode(CODING_STARTERS[codingLanguage] || CODING_STARTERS.javascript);
    setCodingPassed(false);
    setCodingOutput('');
    finishStarted.current = false;
    setStarted(true);
    try {
      await document.documentElement.requestFullscreen?.();
      setFullscreenActive(Boolean(document.fullscreenElement));
    } catch {
      setFullscreenActive(false);
    }
  };

  const restoreFullscreen = async () => {
    try {
      await document.documentElement.requestFullscreen?.();
      setFullscreenActive(Boolean(document.fullscreenElement));
    } catch {
      /* Browser blocked fullscreen */
    }
  };

  const runCodingTask = async () => {
    setCodingRunning(true);
    setCodingOutput('Running sample test…');
    setCodingPassed(false);
    try {
      const { data } = await API.post('/ai/run-code', {
        language: codingLanguage,
        code: codingCode,
        stdin: '',
        problemTitle: 'Assessment: Valid Palindrome',
        expectedOutput: 'true',
      }, { timeout: 12000 });
      const passed = data.exitCode === 0 && !data.stderr && data.passedTest === true;
      setCodingPassed(passed);
      setCodingOutput(passed ? `Accepted · output: ${String(data.stdout || '').trim()}` : (data.stderr || `Output: ${data.stdout || '(no output)'} · expected: true`));
    } catch (err) {
      setCodingOutput(err.response?.data?.error || 'Could not run the sample. Check your code and try again.');
    } finally {
      setCodingRunning(false);
    }
  };

  const leave = async () => {
    if (started && !finished) {
      if (!window.confirm('End this assessment now? The attempt will be recorded as flagged and will not earn XP.')) return;
      await finish(true);
    }
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    navigate('/dashboard');
  };

  useEffect(() => {
    if (!finished || showReview) return undefined;
    setReturnSeconds(8);
    let remaining = 8;
    const timer = setInterval(() => {
      remaining -= 1;
      setReturnSeconds(remaining);
      if (remaining <= 0) {
        clearInterval(timer);
        navigate('/dashboard');
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [finished, showReview, navigate]);

  const score = questions.reduce((sum, item, index) => sum + (item.kind === 'coding' ? (codingPassed ? 1 : 0) : answers[index] === item.answer ? 1 : 0), 0);
  const percent = Math.round((score / questions.length) * 100);

  return (
    <div className={`assessment-page space-y-6 ${started ? 'is-taking-assessment' : ''}`}>
      {celebrating && (
        <Celebration
          title={percent >= 80 ? 'Brilliant assessment!' : 'Assessment complete!'}
          message={`${score}/${questions.length} correct${rewardXp ? ` · +${rewardXp} XP` : ''}`}
          onClose={() => setCelebrating(false)}
        />
      )}

      {!started && !finished && (
        <div className="assessment-intro-heading">
          <div>
            <span className="eyebrow"><ShieldCheck size={14} /> {copy.eyebrow} · {profile.role.toUpperCase()}</span>
            <h1 className="page-title">{copy.title}</h1>
            <p className="page-subtitle">{copy.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <WeatherToggle compact />
            <ThemeToggle />
            <button className="assessment-back-button" onClick={leave}><ArrowLeft size={15} /> Back to dashboard</button>
          </div>
        </div>
      )}

      {!started && !finished && (
        <section className="assessment-intro theme-card">
          <div className="assessment-lock-icon"><LockKeyhole size={23} /></div>
          <div className="assessment-intro-copy">
            <h2>10-minute protected test for {profile.role}</h2>
            <p>Topics strictly match <b>{profile.role}</b> ({profile.degree}). Question &amp; option order shuffles every run.</p>
          </div>

          <div className="assessment-lang-selects">
            <label>
              {copy.topicLabel}
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {availableCategories.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label>
              <span className="inline-flex items-center gap-1"><Globe2 size={13} /> {copy.langLabel}</span>
              <select value={uiLanguage} onChange={(e) => setUiLanguage(e.target.value)}>
                <option value="en">English</option>
                <option value="hi">हिन्दी + English (Bilingual)</option>
              </select>
            </label>
            {profile.isTechnical && (
              <label>
                {copy.progLangLabel}
                <select value={codingLanguage} onChange={(e) => { setCodingLanguage(e.target.value); setCodingCode(CODING_STARTERS[e.target.value]); }}>
                  {CODING_LANGUAGES.map((lang) => <option key={lang.id} value={lang.id}>{lang.label}</option>)}
                </select>
              </label>
            )}
          </div>

          <ul className="assessment-rules">
            <li><Clock3 size={15} /> 10-minute strict countdown</li>
            <li><ShieldCheck size={15} /> Fullscreen protected mode (navigation hidden)</li>
            <li><Sparkles size={15} /> Role-only questions &amp; multi-language support</li>
            <li><AlertTriangle size={15} /> More than 5 cheating, tab-switch, or fullscreen exits ends the exam (&gt;5 limit)</li>
          </ul>

          <label className="assessment-integrity-accept">
            <input type="checkbox" checked={rulesAccepted} onChange={(event) => setRulesAccepted(event.target.checked)} />
            <span>I accept the protected exam rules (maximum 5 warnings allowed; over 5 auto-ends with 0 XP).</span>
          </label>
          <button className="primary-button" disabled={!rulesAccepted} onClick={begin}>
            <Sparkles size={16} /> {copy.beginBtn}
          </button>
          <small className="assessment-disclaimer">
            Fullscreen, focus, tab-switch, and clipboard controls protect exam integrity; questions &amp; options shuffle on every attempt.
          </small>
        </section>
      )}

      {started && (
        <main className="assessment-focus-screen">
          <header className="assessment-focus-header">
            <button onClick={leave}><ArrowLeft size={16} /> Exit</button>
            <span><LockKeyhole size={15} /> {fullscreenActive ? 'Fullscreen Locked' : 'Focus Alert'} · {category} ({uiLanguage === 'hi' ? 'हिन्दी' : 'EN'})</span>
            {!fullscreenActive && (
              <button type="button" onClick={restoreFullscreen}><ShieldCheck size={15} /> {copy.returnFs}</button>
            )}
            <b className={seconds < 60 ? 'urgent' : ''}><Clock3 size={16} /> {prettyTime(seconds)}</b>
          </header>

          <section
            className="assessment-room theme-card"
            onCopy={(e) => e.preventDefault()}
            onCut={(e) => e.preventDefault()}
            onPaste={(e) => e.preventDefault()}
            onContextMenu={(e) => e.preventDefault()}
          >
            <div className="assessment-progress">
              <span>{copy.questionLabel} {String(current + 1).padStart(2, '0')} <i>{copy.ofLabel} {questions.length}</i></span>
              <div><i style={{ width: `${((current + 1) / questions.length) * 100}%` }} /></div>
            </div>
            {warnings > 0 && <p className="assessment-warning"><AlertTriangle size={15} /> {copy.warningMsg(warnings)}</p>}
            {copy.bilingualHint && <p className="assessment-bilingual-note">{copy.bilingualHint}</p>}

            <article className="assessment-question">
              <span>{category.toUpperCase()} · {profile.role.toUpperCase()} · Q{current + 1}</span>
              <h1>{questions[current].q}</h1>
              {questions[current].kind === 'coding' ? (
                <div className="assessment-code-task">
                  <p>
                    Implement a function that checks whether a string is a palindrome. Ignore letter case and non-alphanumeric characters.
                    Sample: <code>"A man, a plan, a canal: Panama"</code> should print <code>true</code>.
                  </p>
                  <label className="assessment-code-language">
                    Code language
                    <select
                      value={codingLanguage}
                      onChange={(event) => {
                        const language = event.target.value;
                        setCodingLanguage(language);
                        setCodingCode(CODING_STARTERS[language]);
                        setCodingPassed(false);
                        setCodingOutput('');
                      }}
                    >
                      {CODING_LANGUAGES.map((language) => <option key={language.id} value={language.id}>{language.label}</option>)}
                    </select>
                  </label>
                  <textarea
                    aria-label="Coding assessment editor"
                    value={codingCode}
                    onChange={(event) => { setCodingCode(event.target.value); setCodingPassed(false); setCodingOutput(''); }}
                    spellCheck={false}
                  />
                  <div className="assessment-code-actions">
                    <button className="secondary-button" onClick={() => { setCodingCode(CODING_STARTERS[codingLanguage]); setCodingPassed(false); setCodingOutput(''); }}>
                      Reset starter
                    </button>
                    <button className="primary-button" disabled={codingRunning} onClick={runCodingTask}>
                      <CheckCircle2 size={15} />{codingRunning ? 'Running sample…' : 'Run sample test'}
                    </button>
                    {codingPassed && <b>Sample passed</b>}
                  </div>
                  {codingOutput && (
                    <pre className={codingPassed ? 'assessment-code-output passed' : 'assessment-code-output'} role="status">
                      {codingOutput}
                    </pre>
                  )}
                </div>
              ) : (
                <div className="assessment-options">
                  {questions[current].options.map((option, index) => (
                    <button key={option} onClick={() => setAnswers((a) => ({ ...a, [current]: index }))} className={answers[current] === index ? 'selected' : ''}>
                      <i>{String.fromCharCode(65 + index)}</i>{option}
                    </button>
                  ))}
                </div>
              )}
            </article>

            <footer className="assessment-controls">
              <button className="secondary-button" disabled={!current} onClick={() => setCurrent((n) => n - 1)}>
                <ArrowLeft size={15} /> {copy.prevBtn}
              </button>
              <span>{Object.keys(answers).length} answered · {warnings}/5 warnings</span>
              {current < questions.length - 1 ? (
                <button className="primary-button" onClick={() => setCurrent((n) => n + 1)}>
                  {copy.nextBtn} <ArrowRight size={15} />
                </button>
              ) : (
                <button className="primary-button" disabled={questions[current].kind === 'coding' && !codingPassed} onClick={() => finish(false)}>
                  {copy.submitBtn} <CheckCircle2 size={15} />
                </button>
              )}
            </footer>
          </section>
        </main>
      )}

      {finished && (
        <section className="assessment-results theme-card">
          <div className="assessment-result-icon"><Trophy size={28} /></div>
          <span className="eyebrow">ASSESSMENT {integrityStatus === 'flagged' ? 'TERMINATED (>5 VIOLATIONS)' : 'COMPLETE'}</span>
          <h2>{integrityStatus === 'flagged' ? 'Attempt flagged & ended.' : percent >= 80 ? 'Strong work.' : 'Good practice.'}</h2>
          <p>
            You scored <b>{score} of {questions.length}</b> in {category}.{' '}
            {warnings ? `${warnings} focus warning${warnings === 1 ? '' : 's'} recorded.` : 'Zero focus violations recorded.'}
          </p>
          {integrityStatus === 'flagged' ? (
            <div className="assessment-flagged-result">
              <AlertTriangle size={16} /> Attempt flagged because proctor rules exceeded 5 violations (cheating, tab switch, or fullscreen exits), so 0 XP was awarded.
            </div>
          ) : (
            rewardXp > 0 && (
              <div className="assessment-reward-earned">
                <Sparkles size={16} /> +{rewardXp} XP earned · progress saved to your profile
              </div>
            )
          )}
          {saveError && <p className="inline-error">{saveError}</p>}
          <div className="assessment-result-actions">
            <button className="primary-button" onClick={leave}>Return to dashboard ({returnSeconds})</button>
            <button className="secondary-button" onClick={() => setShowReview((value) => !value)}>
              {showReview ? 'Hide answer review' : 'Review answers'}
            </button>
          </div>
          {showReview && (
            <div className="assessment-review">
              {questions.map((item, index) => (
                <article
                  key={item.q}
                  className={item.kind === 'coding' ? (codingPassed ? 'correct' : 'incorrect') : answers[index] === item.answer ? 'correct' : 'incorrect'}
                >
                  <b>{index + 1}. {item.q}</b>
                  {item.kind === 'coding' ? (
                    <><p>{codingPassed ? 'Sample test passed' : 'Sample test not passed'}</p><small>{item.why}</small></>
                  ) : (
                    <><p><CheckCircle2 size={14} /> Correct answer: {item.options[item.answer]}</p><small>{item.why}</small></>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

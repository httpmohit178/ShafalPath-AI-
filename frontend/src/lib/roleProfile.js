export const TARGET_ROLES = [
  'Software Engineer',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Data Analyst',
  'Data Scientist',
  'UI/UX Designer',
  'Product Manager',
  'Business Analyst',
  'Digital Marketer',
  'Mechanical Engineer',
  'Civil Engineer',
  'Electrical Engineer',
  'Teacher / Educator',
  'Researcher',
  'Entrepreneur / Freelancer',
  'Other',
];

export const DEGREES = [
  'Other / not listed',
  'B.Tech / B.E.',
  'B.Sc.',
  'B.Com.',
  'B.A.',
  'BBA',
  'BCA',
  'M.Tech / M.E.',
  'M.Sc.',
  'M.Com.',
  'M.A.',
  'MBA',
  'MCA',
  'Diploma',
  'Ph.D. / Doctorate',
  'Bootcamp / Certificate',
  'High school',
  'Working professional',
];

export function getRoleProfile(userOrRole, degreeOverride) {
  const role = typeof userOrRole === 'string'
    ? userOrRole
    : String(userOrRole?.targetRole || 'Software Engineer');
  const degree = degreeOverride != null
    ? String(degreeOverride)
    : String((typeof userOrRole === 'object' ? userOrRole?.degree : '') || 'Other / not listed');

  const combined = `${role} ${degree}`.toLowerCase();
  const isTechRole = /software|developer|engineer(?!.*(mechanical|civil|electrical))|data scientist|data analyst|machine learning|\bqa\b|test engineer|devops|cyber|programmer|information technology|computer/i.test(role);
  const isTechDegreeOnly = !role && /\bbca\b|\bmca\b|computer/i.test(degree);
  const isTechnical = isTechRole || isTechDegreeOnly;

  if (isTechnical) {
    return {
      role,
      degree,
      trackId: 'tech',
      trackLabel: 'Software & Tech Track',
      isTechnical: true,
      heroSubtitle: `${degree} · ${role} — Coding practice, system fundamentals, projects, and Arena duels tailored for technical hiring.`,
      quickActions: [
        { label: 'Live Coding Sandbox', to: '/coding', hint: 'Solve & run JS, Python, C++, Java' },
        { label: 'DSA Recommender', to: '/dsa', hint: 'Pattern-based LeetCode sets' },
        { label: 'Skill Up Arena', to: '/arena', hint: 'Tech battles & creature unlocks' },
      ],
      jobBoards: [
        { name: 'LinkedIn Tech', type: 'Engineering network', description: 'Filter by tech stack, remote roles, and referrals.', url: (q, place) => `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(q)}&location=${encodeURIComponent(place)}` },
        { name: 'Wellfound', type: 'Startup engineering', description: 'High-growth product startups hiring builders directly.', url: () => 'https://wellfound.com/jobs' },
        { name: 'Naukri Tech', type: 'India IT & product', description: 'Software, cloud, and data roles across Indian hubs.', url: () => 'https://www.naukri.com/' },
        { name: 'Indeed', type: 'Full-stack & QA', description: 'Entry-level developer and internship listings.', url: (q, place) => `https://www.indeed.com/jobs?q=${encodeURIComponent(q)}&l=${encodeURIComponent(place)}` },
        { name: 'Glassdoor', type: 'Salary & interviews', description: 'Read technical interview rounds before applying.', url: (q) => `https://www.glassdoor.co.in/Job/index.htm?sc.keyword=${encodeURIComponent(q)}` },
        { name: 'GitHub / Open Source', type: 'Developer teams', description: 'Showcase commits and explore engineering careers.', url: () => 'https://github.com/trending' },
      ],
      projectHints: {
        title: 'e.g. Distributed Task Queue / React Analytics App',
        description: 'What engineering problem does it solve, what architecture did you choose, and what latency or reliability did it achieve?',
        stack: 'React, Node.js, PostgreSQL, Redis, Docker',
        milestones: ['Design API schema & architecture', 'Implement core backend & database', 'Build responsive UI & error states', 'Write tests, benchmark & deploy'],
      },
      resumeHints: {
        skills: 'JavaScript, TypeScript, React, Node.js, SQL, Git, Testing',
        experience: 'Software Intern · Example Labs · 2024\n• Built REST endpoints reducing query latency by 32%\n• Shipped accessible React UI workflows',
        projects: 'SafalPath Workspace · React, Node.js, MongoDB · 2025\n• Engineered JWT auth, live sandbox & AI coaching pipeline',
        education: 'B.Tech Computer Science · Example University · 2025',
        jdPlaceholder: 'Paste a Software / Data / Tech job description to check framework, language, and CS keyword match...',
      },
      interviewRounds: [
        'Role skills & scenarios',
        'Experience & projects',
        'Technical DSA & problem solving',
        'Core CS & system design',
        'Behavioral & communication',
      ],
    };
  }

  if (/ui\/ux|design|product manager/i.test(combined)) {
    return {
      role,
      degree,
      trackId: 'design',
      trackLabel: 'Product & Design Track',
      isTechnical: false,
      heroSubtitle: `${degree} · ${role} — Case studies, product strategy, user research assessments, and mock rounds.`,
      quickActions: [
        { label: 'Project Case Studio', to: '/project-studio', hint: 'Document research & product outcomes' },
        { label: 'Product Assessment', to: '/assessment', hint: 'Usability, metrics & product thinking' },
        { label: 'Mock Interview', to: '/interview', hint: 'Product sense & critique practice' },
      ],
      jobBoards: [
        { name: 'LinkedIn Jobs', type: 'Product & Design', description: 'Explore PM, Associate PM, and Product Designer openings.', url: (q, place) => `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(q)}&location=${encodeURIComponent(place)}` },
        { name: 'Dribbble Jobs', type: 'UI/UX & Visual', description: 'Curated creative, interface, and design system roles.', url: () => 'https://dribbble.com/jobs' },
        { name: 'Wellfound', type: 'Early-stage product', description: 'Join founding design and product teams at startups.', url: () => 'https://wellfound.com/jobs' },
        { name: 'Behance Careers', type: 'Portfolio first', description: 'Roles looking for visual case studies and prototypes.', url: () => 'https://www.behance.net/joblist' },
        { name: 'Indeed', type: 'UX & Strategy', description: 'Search product analyst and UX researcher jobs nearby.', url: (q, place) => `https://www.indeed.com/jobs?q=${encodeURIComponent(q)}&l=${encodeURIComponent(place)}` },
        { name: 'Glassdoor', type: 'Design critiques', description: 'Review take-home design tasks and PM loop tips.', url: (q) => `https://www.glassdoor.co.in/Job/index.htm?sc.keyword=${encodeURIComponent(q)}` },
      ],
      projectHints: {
        title: 'e.g. Mobile Onboarding Redesign Case Study',
        description: 'Describe the user pain point, research interviews conducted, wireframes tested, and activation lift.',
        stack: 'Figma, Maze, Notion, SQL, Mixpanel',
        milestones: ['Conduct 5 user discovery interviews', 'Map user flows & low-fi wireframes', 'Run usability prototype test', 'Measure impact & write case study'],
      },
      resumeHints: {
        skills: 'Figma, User Research, Prototyping, Wireframing, Product Strategy, A/B Testing',
        experience: 'Product / UX Intern · Studio Co · 2024\n• Redesigned checkout flow raising completion by 18%\n• Facilitated weekly usability testing',
        projects: 'Transit Wallet Case Study · Figma, User Testing · 2025\n• Validated tap-to-pay prototype across 12 commuters',
        education: 'B.Des / MBA Product · Example Institute · 2025',
        jdPlaceholder: 'Paste a Product Manager or UI/UX Designer job description to check research, metrics, and tooling match...',
      },
      interviewRounds: [
        'Role skills & scenarios',
        'Experience & projects',
        'Product sense & case critique',
        'Behavioral & communication',
        'Situational judgment',
      ],
    };
  }

  if (/business|market|bba|mba|b\.com|m\.com|finance|account|sales|hr|operations/i.test(combined)) {
    return {
      role,
      degree,
      trackId: 'business',
      trackLabel: 'Business, Marketing & Management Track',
      isTechnical: false,
      heroSubtitle: `${degree} · ${role} — Case execution, JD keyword alignment, business assessments, and stakeholder interviews.`,
      quickActions: [
        { label: 'JD Keyword Matcher', to: '/jd-matcher', hint: 'Tailor resume to business roles' },
        { label: 'Business Assessment', to: '/assessment', hint: 'Finance, KPIs & strategy quiz' },
        { label: 'Mock Interview', to: '/interview', hint: 'Case scenarios & STAR storytelling' },
      ],
      jobBoards: [
        { name: 'LinkedIn Jobs', type: 'Management & Growth', description: 'Business analyst, marketing, finance, and ops openings.', url: (q, place) => `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(q)}&location=${encodeURIComponent(place)}` },
        { name: 'IIMJobs', type: 'Management & Strategy', description: 'Consulting, finance, marketing, and leadership roles.', url: () => 'https://www.iimjobs.com/' },
        { name: 'Naukri', type: 'India Corporate', description: 'Graduate trainee, analyst, and growth roles across India.', url: () => 'https://www.naukri.com/' },
        { name: 'Indeed', type: 'Full-time & Internships', description: 'Operations, marketing, and finance openings near you.', url: (q, place) => `https://www.indeed.com/jobs?q=${encodeURIComponent(q)}&l=${encodeURIComponent(place)}` },
        { name: 'Internshala', type: 'Campus & Freshers', description: 'Internships and fresher roles in marketing, HR, and BBA/MBA.', url: () => 'https://internshala.com/jobs/' },
        { name: 'Glassdoor', type: 'Company reviews', description: 'Inspect compensation bands and interview questions.', url: (q) => `https://www.glassdoor.co.in/Job/index.htm?sc.keyword=${encodeURIComponent(q)}` },
      ],
      projectHints: {
        title: 'e.g. D2C Customer Retention & ROI Analysis',
        description: 'Define the market goal, funnel metrics analyzed, campaign/process changes tested, and measurable revenue impact.',
        stack: 'Excel, Power BI, Google Analytics, HubSpot, SQL',
        milestones: ['Audit baseline funnel & KPI data', 'Define target segment & hypothesis', 'Execute pilot campaign / financial model', 'Present ROI report & next steps'],
      },
      resumeHints: {
        skills: 'Excel Modeling, Power BI, Market Research, Stakeholder Comm, Google Analytics, CRM',
        experience: 'Business Analyst Intern · Retail Group · 2024\n• Automated weekly KPI dashboards saving 6 hrs/week\n• Identified churn drivers across top SKUs',
        projects: 'Campus Growth Campaign · Meta Ads, GA4 · 2025\n• Increased event signups by 42% within ₹5k budget',
        education: 'BBA / MBA Marketing · Example University · 2025',
        jdPlaceholder: 'Paste a Business Analyst, Marketing, Finance, or Operations job description to check skills & metrics alignment...',
      },
      interviewRounds: [
        'Role skills & scenarios',
        'Experience & projects',
        'Case study & business metrics',
        'Behavioral & communication',
        'Situational judgment',
      ],
    };
  }

  if (/mechanical|civil|electrical|engineering/i.test(combined)) {
    return {
      role,
      degree,
      trackId: 'engineering',
      trackLabel: 'Core Engineering Track',
      isTechnical: false,
      heroSubtitle: `${degree} · ${role} — Lab/capstone project milestones, quantitative engineering checks, and core prep.`,
      quickActions: [
        { label: 'Core Engineering Quiz', to: '/assessment', hint: 'Units, tolerances & system safety' },
        { label: 'Capstone Studio', to: '/project-studio', hint: 'Track CAD/hardware milestones' },
        { label: 'Semester Exam Prep', to: '/semester', hint: 'Plan core subjects & CGPA' },
      ],
      jobBoards: [
        { name: 'LinkedIn Core Eng', type: 'Manufacturing & Infra', description: 'Mechanical, civil, power, and EPC engineering teams.', url: (q, place) => `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(q)}&location=${encodeURIComponent(place)}` },
        { name: 'Naukri Core', type: 'India Core Sector', description: 'GET, plant operations, CAD design, and QA engineer roles.', url: () => 'https://www.naukri.com/' },
        { name: 'Indeed', type: 'Plant & Field Roles', description: 'Design, maintenance, site, and testing positions.', url: (q, place) => `https://www.indeed.com/jobs?q=${encodeURIComponent(q)}&l=${encodeURIComponent(place)}` },
        { name: 'Internshala', type: 'Engineering GET/Intern', description: 'Industrial training and CAD/embedded apprenticeships.', url: () => 'https://internshala.com/internships/' },
        { name: 'Glassdoor', type: 'PSU & Private Prep', description: 'Technical interview logs for core engineering firms.', url: (q) => `https://www.glassdoor.co.in/Job/index.htm?sc.keyword=${encodeURIComponent(q)}` },
        { name: 'GradConnection / Campus', type: 'Graduate Programs', description: 'Graduate Engineer Trainee intakes and timelines.', url: () => 'https://www.indeed.com/jobs?q=Graduate+Engineer+Trainee' },
      ],
      projectHints: {
        title: 'e.g. Solar Micro-Inverter Thermal Optimization',
        description: 'Outline system specifications, CAD/simulation setup, safety tolerances verified, and test bench results.',
        stack: 'AutoCAD, SolidWorks, MATLAB, ANSYS, PLC',
        milestones: ['Finalize requirements & tolerance specs', 'Complete CAD / simulation model', 'Run load & safety bench testing', 'Document test data & failure analysis'],
      },
      resumeHints: {
        skills: 'SolidWorks, AutoCAD, MATLAB, Quality Control (Six Sigma), GD&T, Root Cause Analysis',
        experience: 'GET Intern · Precision Motors · 2024\n• Conducted tolerance stack-up checks cutting scrap by 9%\n• Assisted shop-floor preventive maintenance',
        projects: 'Automated Pipe Inspection Rover · CAD, Arduino · 2025\n• Designed chassis meeting 3x static load safety factor',
        education: 'B.Tech Mechanical / Civil / Electrical · 2025',
        jdPlaceholder: 'Paste a Core Engineering / GET job description to match CAD tools, standards, and testing keywords...',
      },
      interviewRounds: [
        'Role skills & scenarios',
        'Experience & projects',
        'Core engineering principles',
        'Behavioral & communication',
        'Situational judgment',
      ],
    };
  }

  if (/teacher|educator|research|ph\.d|doctorate|b\.sc|m\.sc|b\.a|m\.a/i.test(combined)) {
    return {
      role,
      degree,
      trackId: 'academic',
      trackLabel: 'Teaching & Research Track',
      isTechnical: false,
      heroSubtitle: `${degree} · ${role} — Pedagogy/research methods, structured notes, assessments, and academic prep.`,
      quickActions: [
        { label: 'Topic & Pedagogy Quiz', to: '/assessment', hint: 'Research reproducibility & teaching' },
        { label: 'Research & Study Notes', to: '/notes', hint: 'Organize sources & summaries' },
        { label: 'Semester Exam Prep', to: '/semester', hint: 'Track coursework & papers' },
      ],
      jobBoards: [
        { name: 'LinkedIn Education', type: 'Schools, EdTech & Labs', description: 'Teaching, curriculum, and research associate roles.', url: (q, place) => `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(q)}&location=${encodeURIComponent(place)}` },
        { name: 'HigherEd / Academic', type: 'University & Labs', description: 'Faculty, lecturer, and fellowship openings globally.', url: () => 'https://www.higheredjobs.com/' },
        { name: 'Indeed Education', type: 'Teaching & Tutoring', description: 'Classroom teaching, instructional design, and lab roles.', url: (q, place) => `https://www.indeed.com/jobs?q=${encodeURIComponent(q)}&l=${encodeURIComponent(place)}` },
        { name: 'Naukri Academic', type: 'India EdTech & Institutes', description: 'Subject matter expert, lecturer, and R&D postings.', url: () => 'https://www.naukri.com/' },
        { name: 'ResearchGate Jobs', type: 'Scientific R&D', description: 'Fellowships, PhD openings, and lab research positions.', url: () => 'https://www.researchgate.net/jobs' },
        { name: 'Glassdoor', type: 'Institution Reviews', description: 'Check demo-lecture tips and faculty interview notes.', url: (q) => `https://www.glassdoor.co.in/Job/index.htm?sc.keyword=${encodeURIComponent(q)}` },
      ],
      projectHints: {
        title: 'e.g. Empirical Study on Active Recall in Classrooms',
        description: 'Summarize research question, control vs test methodology, citation sources, and measurable learning outcome.',
        stack: 'SPSS, R, Zotero, LaTeX, Formative Assessment',
        milestones: ['Review primary literature & define hypothesis', 'Collect baseline sample / control group', 'Analyze results & report uncertainty', 'Draft publication or teaching module'],
      },
      resumeHints: {
        skills: 'Curriculum Design, Research Methods, Statistical Analysis, Technical Writing, Public Speaking',
        experience: 'Teaching / Research Assistant · Dept Lab · 2024\n• Led weekly lab tutorials for 45 undergraduates\n• Co-authored literature synthesis with 28 citations',
        projects: 'Open Concept Workbook Series · LaTeX · 2025\n• Created worked examples used by 120+ learners',
        education: 'M.Sc. / M.A. / Ph.D. · Example University · 2025',
        jdPlaceholder: 'Paste a Teaching, Curriculum, or Research Associate description to align methods and subject expertise...',
      },
      interviewRounds: [
        'Role skills & scenarios',
        'Experience & projects',
        'Teaching demo & research methods',
        'Behavioral & communication',
        'Situational judgment',
      ],
    };
  }

  return {
    role,
    degree,
    trackId: 'general',
    trackLabel: 'Career & Readiness Track',
    isTechnical: false,
    heroSubtitle: `${degree} · ${role} — Resume storytelling, project proof, assessments, and guided interview prep.`,
    quickActions: [
      { label: 'Project Studio', to: '/project-studio', hint: 'Turn ideas into portfolio proof' },
      { label: 'Skills Assessment', to: '/assessment', hint: 'Timed clarity & reasoning check' },
      { label: 'Mock Interview', to: '/interview', hint: 'Practice crisp answers with Aria' },
    ],
    jobBoards: [
      { name: 'LinkedIn Jobs', type: 'Professional network', description: 'Search openings aligned with your skills and location.', url: (q, place) => `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(q)}&location=${encodeURIComponent(place)}` },
      { name: 'Indeed', type: 'Broad job search', description: 'Full-time, freelance, and entry-level roles nearby.', url: (q, place) => `https://www.indeed.com/jobs?q=${encodeURIComponent(q)}&l=${encodeURIComponent(place)}` },
      { name: 'Naukri', type: 'India career portal', description: 'Listings across operations, consulting, and startups.', url: () => 'https://www.naukri.com/' },
      { name: 'Wellfound', type: 'Startup teams', description: 'Work closely with founders in versatile roles.', url: () => 'https://wellfound.com/jobs' },
      { name: 'Internshala', type: 'Early career', description: 'Skill-first internships and graduate openings.', url: () => 'https://internshala.com/jobs/' },
      { name: 'Glassdoor', type: 'Company insights', description: 'Research employer culture and interview steps.', url: (q) => `https://www.glassdoor.co.in/Job/index.htm?sc.keyword=${encodeURIComponent(q)}` },
    ],
    projectHints: {
      title: 'e.g. Local Small-Business Growth Blueprint',
      description: 'Define the customer problem, steps you executed, measurable results achieved, and key takeaway.',
      stack: 'Notion, Sheets, Canva, Research, Communication',
      milestones: ['Define goal & stakeholder need', 'Plan execution timeline', 'Deliver working solution / service', 'Document measurable outcome'],
    },
    resumeHints: {
      skills: 'Project Ownership, Communication, Problem Solving, Spreadsheet Analysis, Client Delivery',
      experience: 'Operations / Freelance Lead · Self-Initiated · 2024\n• Delivered 6 client projects on schedule with 100% retention',
      projects: 'Community Event Launch · Budgeting, Outreach · 2025\n• Coordinated 150 attendees end-to-end',
      education: 'Degree / Diploma · Example Institution · 2025',
      jdPlaceholder: 'Paste any job description here to compare required skills against your saved resume...',
    },
    interviewRounds: [
      'Role skills & scenarios',
      'Experience & projects',
      'Problem solving & ownership',
      'Behavioral & communication',
      'Situational judgment',
    ],
  };
}

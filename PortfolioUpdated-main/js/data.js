// All portfolio data extracted from Mohammed Faiz Y's PortfolioUpdated

export const SITE = {
  name: 'Mohammed Faiz Y',
  shortName: 'Faiz',
  monogram: 'MF',
  role: 'IT Student · Aspiring Software Developer',
  email: 'faizacct@gmail.com',
  phone: '+91 73974 70456',
  phoneRaw: '917397470456',
  whatsappUrl: 'https://wa.me/917397470456',
  github: 'https://github.com/FAIZ1409',
  linkedin: 'https://www.linkedin.com/in/mohammed-faiz-a82623290/',
  leetcode: 'https://leetcode.com/u/Mohammed_Faiz',
  resumeUrl: 'Faiz_FSD_Resume.pdf',
  // Replace with your own Formspree form endpoint (https://formspree.io)
  formspreeUrl: 'https://formspree.io/f/mdezawql',
};

export const ROLES = [
  'Frontend Developer',
  'Java Developer',
  'MERN Stack Developer',
  'Software Development Enthusiast',
];

export const PROJECTS = [
  {
    id: 'areniq',
    title: 'ArenIQ — Water Body Encroachment Monitoring',
    category: 'Full-stack + ML',
    filters: ['fullstack', 'ai'],
    image: 'img/projects/areniq.svg',
    whatItIs: 'Satellite + citizen-reporting platform that detects and classifies water body encroachments.',
    whyUseIt: 'Automates illegal dumping, sand mining, and construction monitoring across 100+ reports in real time.',
    contribution: [
      'Built Flutter mobile reporting app (OTP auth, GPS tagging, Supabase) & React/Node.js APIs.',
      'Automated Sentinel-2 NDWI satellite retrieval via Copernicus CDSE API.',
      'Trained Random Forest classifier (75% accuracy) for encroachment categories.',
    ],
    tech: ['Flutter', 'React', 'Node.js', 'Python', 'Supabase'],
    url: 'https://github.com/FAIZ1409/ArenIQ',
  },
  {
    id: 'solartrace',
    title: 'SolarTrace — Geospatial Solar Siting',
    category: 'Full-stack · Geospatial',
    filters: ['fullstack', 'web'],
    image: 'img/projects/solartrace.svg',
    whatItIs: 'Geospatial decision-support web app for evaluating optimal solar panel siting.',
    whyUseIt: 'Combines live NASA solar climatology and OpenStreetMap terrain data into one interactive map.',
    contribution: [
      'Built interactive React + TypeScript + Tailwind UI with Leaflet maps and Recharts.',
      'Engineered Node.js ingestion pipeline (NASA POWER & Overpass API → Supabase PostgreSQL) with retry fallback.',
      'Implemented Supabase Auth (email/password & Google OAuth).',
    ],
    tech: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase'],
    url: '',
  },
  {
    id: 'fra-atlas',
    title: 'FRA-ATLAS WebGIS Platform',
    category: 'AI · WebGIS',
    filters: ['ai', 'fullstack'],
    image: 'img/projects/fra-atlas.svg',
    whatItIs: 'AI-enabled WebGIS platform for forest resource assessment and spatial analytics.',
    whyUseIt: 'Helps environmental teams visualize forest cover and make data-backed conservation decisions.',
    contribution: [
      'Developed interactive GIS mapping layers and spatial visualization dashboards.',
      'Built analytics workflows for HackIndia national-level hackathon.',
    ],
    tech: ['GIS', 'AI', 'WebGIS', 'Analytics'],
    url: 'https://github.com/FAIZ1409/FRAATLAS-AND-DSS',
  },
  {
    id: 'food-freshness',
    title: 'Food Freshness AI Detector',
    category: 'AI · Computer Vision',
    filters: ['ai'],
    image: 'img/projects/food-freshness.svg',
    whatItIs: 'Computer vision system that predicts food freshness and spoilage from images.',
    whyUseIt: 'Reduces food waste by classifying expiry status instantly using colour-pattern analysis.',
    contribution: [
      'Trained TensorFlow image classification models for spoilage detection.',
      'Built FastAPI backend endpoints and connected the prediction UI.',
    ],
    tech: ['TensorFlow', 'FastAPI', 'Python', 'CV'],
    url: 'https://github.com/FAIZ1409/Advanceproduct-expiry-prediction',
  },
  {
    id: 'expense-tracker',
    title: 'Expense Tracker Web App',
    category: 'Full-stack',
    filters: ['fullstack', 'web'],
    image: 'img/projects/expense-tracker.svg',
    whatItIs: 'Full-stack personal finance tracker with real-time charts and budgeting.',
    whyUseIt: 'Gives users instant visibility into spending habits with secure account persistence.',
    contribution: [
      'Built full-stack CRUD flows, user authentication, and interactive analytics charts.',
      'Designed responsive dashboard for real-time expense categorization.',
    ],
    tech: ['React', 'Node.js', 'MongoDB', 'Charts'],
    url: 'https://github.com/FAIZ1409/Expense_tracker-Final',
  },
  {
    id: 'financial-analyser',
    title: 'Financial Document Analyser',
    category: 'AI · Full-stack',
    filters: ['ai', 'fullstack'],
    image: 'img/projects/financial-analyser.svg',
    whatItIs: 'End-to-end AI platform for parsing, auditing, and summarizing financial documents.',
    whyUseIt: 'Eliminates manual spreadsheet review by flagging anomalies and extracting key metrics automatically.',
    contribution: [
      'Implemented intelligent document data extraction and anomaly detection pipeline.',
      'Integrated full-stack web interface for automated insight generation.',
    ],
    tech: ['AI', 'Python', 'Full-stack', 'NLP'],
    url: 'https://github.com/FAIZ1409/Financial-Document-Analyser',
  },
  {
    id: 'mood-predictor',
    title: 'Mood Predictor',
    category: 'AI · Web',
    filters: ['ai', 'web'],
    image: 'img/projects/mood-predictor.svg',
    whatItIs: 'Real-time facial emotion and mood classifier using computer vision.',
    whyUseIt: 'Detects user mood live via webcam using lightweight wrinkle-pattern analysis.',
    contribution: [
      'Built OpenCV wrinkle-pattern feature extraction and mood classification logic.',
      'Created a modern React frontend displaying real-time predictions.',
    ],
    tech: ['OpenCV', 'React', 'Python'],
    url: 'https://github.com/FAIZ1409/Emotion-Analyser',
  },
  {
    id: 'magic-eraser',
    title: 'Magic Eraser',
    category: 'AR · Creative',
    filters: ['ai', 'web'],
    image: 'img/projects/magic-eraser.svg',
    whatItIs: 'Gesture-controlled AR wand that erases objects from a live camera feed.',
    whyUseIt: 'Demonstrates touchless spatial interaction with real-time hand tracking and particle effects.',
    contribution: [
      'Implemented finger-tracking gesture detection over live camera video.',
      'Added dynamic particle burst effects and smooth canvas erase transitions.',
    ],
    tech: ['Hand Tracking', 'AR', 'Computer Vision'],
    url: 'https://github.com/FAIZ1409/MagicEraser',
  },
  {
    id: 'portfolio-3d',
    title: 'Interactive 3D Developer Portfolio',
    category: 'Web · 3D & GSAP',
    filters: ['web'],
    image: 'img/projects/portfolio-3d.svg',
    whatItIs: 'Interactive WebGL + GSAP 3D portfolio showcasing projects, skills, and experience.',
    whyUseIt: 'Turns a static resume into an engaging, responsive 3D experience with live Q&A.',
    contribution: [
      'Built Three.js shattering glass-shard hero, 3D starfield, and GSAP ScrollTrigger choreography.',
      'Integrated Formspree contact delivery, theme switching, and Faiz Assistant chatbot.',
    ],
    tech: ['Three.js', 'GSAP', 'JavaScript', 'CSS3'],
    url: '',
  },
];

export const CERTIFICATIONS = [
  {
    id: 'cert-meta-react',
    title: 'Introduction to Frontend with Advanced React',
    issuer: 'Meta',
    date: 'Certified',
    category: 'Frontend Engineering',
    summary:
      'Comprehensive training on modern React architecture, hooks, state management, component composition, and frontend testing best practices.',
    skills: ['React.js', 'Hooks', 'Component Patterns', 'Testing'],
  },
  {
    id: 'cert-infosys-java',
    title: 'Programming in Java',
    issuer: 'Infosys Springboard',
    date: 'Certified',
    category: 'Core Java',
    summary:
      'Object-oriented programming, collections framework, exception handling, multithreading, and Java application design.',
    skills: ['Java', 'OOP', 'Collections', 'Multithreading'],
  },
  {
    id: 'cert-cn-dbms',
    title: 'Database Management — Top Performer',
    issuer: 'Coding Ninjas',
    date: 'Top Performer',
    category: 'Databases',
    summary:
      'Recognized as a Top Performer in relational database design, normalization, indexing, transactions, and complex SQL querying.',
    skills: ['SQL', 'Schema Design', 'Indexing', 'Normalization'],
  },
  {
    id: 'cert-oracle-java',
    title: 'Java Foundations',
    issuer: 'Oracle Academy',
    date: 'Oct 2024',
    category: 'Java',
    summary:
      'Foundational Java programming certification covering syntax, control flow, classes, and problem-solving.',
    skills: ['Java', 'Algorithms', 'OOP'],
  },
  {
    id: 'cert-cn-spring',
    title: 'Java Web Development & Spring Boot',
    issuer: 'Coding Ninjas',
    date: '2023–2024',
    category: 'Backend Engineering',
    summary:
      'Building production REST APIs, dependency injection, Spring Data JPA, and scalable backend services using Spring Boot.',
    skills: ['Spring Boot', 'REST APIs', 'Java', 'Backend'],
  },
];

export const BOT_MAIN_CHIPS = [
  ['About Faiz', 'Tell me about Faiz'],
  ['Skills', 'What are his skills?'],
  ['Projects', 'Show projects'],
  ['Experience', 'Work experience'],
  ['Contact', 'How to contact?'],
];

export const BOT_KB = [
  {
    re: /\b(hi|hello|hey|hola|namaste|greetings)\b/i,
    text: "Hello! I'm Faiz's assistant. What would you like to know?",
    chips: BOT_MAIN_CHIPS,
  },
  {
    re: /skill|tech|stack|language|react|java|python|node|mongo|spring|aws|tools?\b/i,
    text: 'Faiz works with:\n• Languages: Java, Python, C, SQL\n• Frontend: React.js, JavaScript, HTML5, CSS\n• Backend: Node.js, Express.js, Spring Boot, REST APIs\n• Databases: MongoDB, SQL\n• Cloud: AWS\n• Tools: GitHub, VS Code, Figma, Tableau, Power BI\n• 800+ problems solved on LeetCode',
    links: [
      { text: 'LeetCode Profile', href: SITE.leetcode },
      { text: 'See all skills', href: '#skills' },
    ],
    chips: [
      ['Projects', 'Show projects'],
      ['Resume', 'Resume'],
    ],
  },
  {
    re: /project|built|build|areniq|atlas|freshness|tracker|eraser|mood|solar/i,
    text: 'Featured projects:\n• ArenIQ — water body encroachment monitoring (Flutter, React, Node.js, Python, satellite data + Random Forest)\n• SolarTrace — geospatial solar siting tool in React, TypeScript & Tailwind.\n• FRA-ATLAS — AI-enabled WebGIS for forest resource assessment\n• Food Freshness AI Detector — computer vision with TensorFlow & FastAPI',
    links: [
      { text: 'Browse projects', href: '#projects' },
      { text: 'GitHub profile', href: SITE.github },
    ],
    chips: [
      ['Skills', 'What are his skills?'],
      ['Achievements', 'Achievements'],
    ],
  },
  {
    re: /experience|intern|job|work|employ|uptoskills|analyst|infosys/i,
    text: '• Java Developer Intern, Infosys Springboard (Jul–Sep 2026): built real-time tracking module with Spring Boot & WebSocket, delivering updates in 50ms.\n• MERN Stack Developer Intern, UptoSkills (Jan–Apr 2026): improved API response time by 30%.\n• Data Analyst, Customer Analytics LLC (Jul–Aug 2024): analyzed 50K+ records with SQL.',
    links: [{ text: 'View experience', href: '#experience' }],
    chips: [
      ['Education', 'Education'],
      ['Resume', 'Resume'],
    ],
  },
  {
    re: /educat|college|cgpa|degree|school|study|university|b\.?tech/i,
    text: "Faiz is pursuing a B.Tech in Information Technology at St. Joseph's College of Engineering, Chennai (2023–2027), CGPA 8.64. He completed CBSE Class XII at Asan Memorial Senior Secondary School with 90.2%.",
    links: [{ text: 'View education', href: '#education' }],
    chips: [
      ['Certifications', 'Certifications'],
      ['Skills', 'What are his skills?'],
    ],
  },
  {
    re: /certif|course|training|meta|coding ninjas|oracle|infosys/i,
    text: 'Certifications include:\n• Introduction to Frontend with Advanced React — Meta\n• Programming in Java — Infosys Springboard\n• Database Management — Coding Ninjas\n• Java Foundations — Oracle Academy\n• Java Web Development & Spring Boot — Coding Ninjas',
    links: [{ text: 'View certifications', href: '#education' }],
    chips: [['Achievements', 'Achievements']],
  },
  {
    re: /achiev|hackathon|award|won|win|makeathon|hackindia|zenith|finalist|prize/i,
    text: 'Highlights:\n• MAKEATHON 1.0 & 2.0 Finalist\n• HackIndia Finalist — AI-driven forest resource assessment platform\n• ZENITH26 Symposium — 1st in InnoQuiz, 2nd in Codebreakers\n• School Pupil Leader',
    links: [{ text: 'View achievements', href: '#achievements' }],
    chips: [['Projects', 'Show projects']],
  },
  {
    re: /resume|cv|download/i,
    text: "You can open Faiz's resume as a PDF here:",
    links: [{ text: 'Open resume (PDF)', href: SITE.resumeUrl }],
    chips: [['Contact', 'How to contact?']],
  },
  {
    re: /contact|email|mail|phone|call|reach|hire|linkedin|github|connect/i,
    text: `You can reach Faiz here:\n• Email: ${SITE.email}\n• Phone / WhatsApp: ${SITE.phone}`,
    links: [
      { text: 'LinkedIn', href: SITE.linkedin },
      { text: 'GitHub', href: SITE.github },
      { text: 'Contact form', href: '#contact' },
    ],
  },
  {
    re: /about|who|faiz|yourself|introduc/i,
    text: "Mohammed Faiz Y is an Information Technology student and aspiring software developer who builds full-stack web apps and applied AI projects. He's a hackathon finalist, has completed internships at Infosys Springboard, UptoSkills, and Customer Analytics LLC, and is always learning.",
    chips: [
      ['Skills', 'What are his skills?'],
      ['Projects', 'Show projects'],
      ['Resume', 'Resume'],
    ],
  },
];

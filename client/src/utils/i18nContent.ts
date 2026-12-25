import type { Lang } from '../context/LanguageContext';
import type {
  Education,
  Experience,
  HeroCampaign,
  Profile,
  Project,
  SiteSettings,
  SkillCategory,
} from '../types';

const PROFILE_EN = {
  title: 'Digital Solutions Developer & Full-Stack Engineer',
  headline:
    'I turn ideas and business needs into high-performing, scalable, and intelligent digital solutions.',
  editorialIntro:
    'I design and build digital solutions that turn ideas into practical tools. From software engineering to artificial intelligence, process digitization, and data analytics, I help organizations solve real technology challenges.',
  shortDomains: [
    'Web Application Development',
    'Software Solutions & APIs',
    'Business Process Digitization',
    'Data Analytics & Artificial Intelligence',
    'UI/UX Design',
    'Cloud & Software Architecture',
  ],
  biography: [
    'I am FAYOMI Jésutola Ezéchias, a software solutions developer based in Benin. My work focuses on designing, structuring, and building digital tools tailored to the real needs of organizations.',
    'Through my experience in web development, data management, UI/UX design, and service digitization, I approach every project with both a technical and user-centered mindset: understanding the business need first before choosing the right architecture and stack.',
    'I have a strong interest in data analytics and integrating artificial intelligence into business applications. The goal stays straightforward: turn raw data into actionable insights, streamline workflows, and support better decision-making.',
    'Alongside software engineering, I actively share technical knowledge through web development teaching, mentoring student projects, and serving on academic defense juries.',
  ],
  vision:
    'Build reliable, maintainable, and understandable solutions without unnecessary complexity. Every digital product deserves a clear architecture, a thoughtful user experience, and genuine utility for the people using it every day.',
  pedagogySummary:
    'I also teach web development in a vocational training center: sharing technical fundamentals, guiding learners through practical projects, evaluating final defenses, and serving as jury chair and examiner.',
  nationality: 'Beninese',
  location: 'Benin',
  availabilityLabel: 'Open to opportunities & collaborations',
  availabilityNote: 'Available for technical engagements, Full-Stack roles, and digitization projects.',
  expertise: [
    {
      title: 'Software Development',
      subtitle: 'Web apps, APIs & software',
      description:
        'Design and development of structured web applications and software solutions using React, TypeScript, Node.js, Express, PHP/Laravel, and Python.',
    },
    {
      title: 'Data Analytics & Artificial Intelligence',
      subtitle: 'Data insights & applied AI',
      description:
        'Descriptive analytics, executive dashboards, data analysis APIs, and AI model integration to assist decision-making.',
    },
    {
      title: 'Digital Transformation',
      subtitle: 'Business process digitization',
      description:
        'Modernization of internal tools, structured information flows, billing, reporting, and service digitization for organizations.',
    },
    {
      title: 'UI/UX Design',
      subtitle: 'Clear interfaces & smooth flows',
      description:
        'Wireframing, interactive prototyping, and user-centered interface design using Figma, Sketch, Uizard, and Visily.',
    },
    {
      title: 'Cloud & IT Infrastructure',
      subtitle: 'Architecture, systems & networking',
      description:
        'Database design, application architecture, IT maintenance, networking fundamentals, and deployment environment preparation.',
    },
  ],
};

const SETTINGS_EN = {
  siteTitle: 'FAYOMI Jésutola Ezéchias — Digital Solutions Developer & Full-Stack Engineer',
  siteTagline: 'Web engineering, data analytics, applied AI, and business process digitization.',
  footerText:
    'Professional portfolio & administrable CMS — verified content updated directly from the admin panel.',
  location: 'Benin',
};

const PROJECTS_EN: Record<string, Partial<Project>> = {
  'openai-analytics': {
    shortDescription:
      'Reusable intelligent API enabling applications to integrate automated data analytics and decision-support capabilities.',
    fullDescription:
      'OpenAI Analytics is a backend and frontend solution designed as a reusable analytical layer. It allows third-party applications to send business data and receive structured descriptive analytics, actionable statistics, contextualized interpretation, and recommendations to support decision-making.',
    problem:
      'Many business applications accumulate operational data without an accessible analytics layer or clear synthesis for decision-makers. Manually building analytics and AI modules into every product slows down development and complicates maintenance.',
    objectives: [
      'Design a modular, documented REST analytics API reusable across multiple applications.',
      'Automate descriptive analysis and structured statistics from application datasets.',
      'Integrate AI models to interpret results and propose actionable recommendations.',
      'Enforce strict request and response validation using Pydantic schemas.',
      'Provide a clean React interface to explore generated analyses and summaries.',
    ],
    solution:
      'The solution uses a decoupled architecture combining FastAPI for async REST endpoints, Pydantic for strict data contract validation, SQLAlchemy for persistence, AI models for interpretation and recommendations, and a React frontend for visualization and interaction.',
    features: [
      'Automated descriptive analysis of submitted datasets.',
      'Structured statistical outputs and readable summaries.',
      'Contextualized data interpretation powered by AI models.',
      'Recommendation generation to support decision-making.',
      'Multi-application API architecture.',
      'Strict payload validation (Pydantic).',
    ],
    contributions: [
      'Backend architecture design and REST endpoints with FastAPI.',
      'Validation schemas and persistence model design (Pydantic, SQLAlchemy).',
      'AI model orchestration for interpretation and recommendations.',
      'Development of the React interface for exploring analytics.',
    ],
    technologies: ['Python', 'FastAPI', 'Pydantic', 'SQLAlchemy', 'React', 'AI Models'],
    participationType: 'Professional Engagement',
    role: 'Analytics API architecture, development & AI integration',
    statusLabel: 'Deployed',
    note: 'No numerical performance metrics are displayed unless publicly documented and verified.',
    caseStudySections: [
      {
        key: 'context',
        title: '1. Project Context',
        content:
          'OpenAI Analytics was built during a professional engagement to equip multiple business applications with intelligent data analytics capabilities without rebuilding the same analytical logic for each product.',
      },
      {
        key: 'problem',
        title: '2. Problem Statement',
        content:
          'Business teams often hold raw data yet lack simple tools to summarize, interpret, and extract improvement opportunities. The challenge was to expose these services through a clean, reliable, easy-to-integrate central API.',
      },
      {
        key: 'objectives',
        title: '3. Objectives',
        content:
          'Deliver a reusable analytics API covering descriptive statistics, automated interpretation, contextualized recommendations, and seamless integration across varied software ecosystems.',
      },
      {
        key: 'architecture',
        title: '4. Technical Architecture',
        content:
          'The architecture cleanly separates the presentation layer (React), the API & validation layer (FastAPI + Pydantic), the statistical processing & AI orchestration engine, and the relational persistence layer (SQLAlchemy).',
      },
      {
        key: 'api',
        title: '5. API Workflow',
        content:
          'Client apps submit structured payloads with the dataset and business context. FastAPI validates requests via Pydantic, runs statistical computation followed by AI interpretation, and returns a normalized JSON response ready for frontend or backend consumption.',
      },
      {
        key: 'data',
        title: '6. Data Management',
        content:
          'SQLAlchemy structures and persists entities required to track analyses and configurations. Inputs are normalized and verified prior to processing to prevent failures caused by heterogeneous formats.',
      },
      {
        key: 'ai',
        title: '7. AI Integration',
        content:
          'AI complements deterministic Python analytics: statistics are computed accurately in code first, then passed inside a structured context to the AI model to produce clear interpretation and relevant recommendations.',
      },
      {
        key: 'stack',
        title: '8. Technologies Used',
        content: 'Backend: Python, FastAPI, Pydantic, SQLAlchemy. Frontend: React. Intelligence: API-based AI models.',
      },
      {
        key: 'contributions',
        title: '9. Contributions',
        content:
          'Reusable REST API design, validation and data-access models, descriptive analytics + AI interpretation pipeline, and contribution to the React client interface.',
      },
      {
        key: 'screenshots',
        title: '10. Screenshots',
        content:
          'Application screenshots are managed directly from the CMS and can be replaced with approved production captures at any time.',
      },
    ],
    architectureLayers: [
      {
        id: 'clients',
        label: 'Client Applications',
        subtitle: 'Consumers of the analytics layer',
        items: ['React Interface', 'Third-party business apps', 'External REST clients'],
        accent: 'slate',
      },
      {
        id: 'api',
        label: 'API & Validation Layer',
        subtitle: 'Secure REST exposure',
        items: ['FastAPI (Python)', 'Pydantic contracts', 'Payload normalization'],
        accent: 'blue',
      },
      {
        id: 'engine',
        label: 'Analytics & AI Engine',
        subtitle: 'Hybrid deterministic + AI processing',
        items: ['Descriptive stats', 'Prompt orchestration', 'Actionable recommendations'],
        accent: 'cyan',
      },
      {
        id: 'data',
        label: 'Persistence Layer',
        subtitle: 'Structuring & tracking',
        items: ['SQLAlchemy ORM', 'Relational database', 'History & configurations'],
        accent: 'indigo',
      },
    ],
  },
  'codeb-energies': {
    shortDescription:
      'Digital support for an energy and infrastructure company: web platform, visual identity, KPI dashboards, and reporting.',
    fullDescription:
      'Digital engagement covering web development and maintenance, visual communication, and executive performance reporting for a company operating in the energy and infrastructure sector.',
    problem:
      'The organization needed a cohesive digital presence, professional communication materials, and clear reporting tools to monitor activity KPIs.',
    objectives: [
      'Develop and maintain the corporate web platform.',
      'Harmonize visual identity and communication assets.',
      'Structure dashboards and reports for KPI tracking.',
    ],
    solution:
      'Delivered web updates using PHP/Laravel and Bootstrap, created brand-aligned graphic assets, and built reporting dashboards to track performance indicators.',
    features: [
      'Web development and maintenance.',
      'Communication assets design.',
      'Visual identity creation.',
      'Executive tracking dashboards.',
      'Periodic reporting and KPI analysis.',
    ],
    contributions: [
      'Web development and maintenance.',
      'Communication materials and visual identity.',
      'Dashboards, reporting, and KPI analysis.',
    ],
    participationType: 'Professional Engagement',
    role: 'Remote Web Developer & Graphic Designer',
    statusLabel: 'Deployed',
  },
  safcy: {
    shortDescription:
      'Civic reporting and tracking platform prototype for stolen vehicles, lost phones or documents, missing persons, and found items.',
    fullDescription:
      'SAFCY is a civic platform prototype designed to centralize, organize, and track reports related to losses, thefts, missing persons, and found items through a clear web workflow.',
    problem:
      'Reports of lost/stolen belongings and missing persons are typically scattered across social media, making search, verification, and follow-up difficult.',
    objectives: [
      'Centralize reports inside one structured, searchable space.',
      'Clearly categorize cases: vehicles/motorcycles, phones, documents, missing persons, and found items.',
      'Provide a simple reporting flow with transparent status tracking.',
    ],
    solution:
      'Built a full-stack prototype using React on the frontend, Node.js for the server API, and MongoDB for storing reports and their statuses.',
    features: [
      'Stolen vehicle and motorcycle reporting.',
      'Lost phone declaration.',
      'Lost document reporting.',
      'Missing person notices.',
      'Found item listings.',
      'Structured status tracking.',
    ],
    contributions: [
      'Functional concept and user journey design.',
      'Full-stack React, Node.js, and MongoDB prototype development.',
    ],
    participationType: 'Personal Project',
    role: 'Product design & Full-Stack prototype development',
    statusLabel: 'Prototype',
    disclaimer:
      'This project is presented as a working prototype under evolution, not as a publicly deployed commercial platform.',
  },
  'cfp-savoir-faire-graduation-night': {
    shortDescription:
      'Interactive event platform built for a graduation ceremony with real-time messages displayed on a giant screen.',
    fullDescription:
      'Volunteer event platform designed for the CFP Savoir-Faire graduation ceremony. It dynamically highlights graduates on a giant screen while letting parents and guests send live messages synchronized instantly.',
    problem:
      'How to make a graduation ceremony more interactive and memorable by enabling attending families to share live congratulations effortlessly?',
    objectives: [
      'Display graduating students dynamically on a giant screen.',
      'Let parents and guests send messages directly from their phones.',
      'Broadcast messages in real time, either named or anonymously.',
    ],
    solution:
      'Built a responsive React web app synchronized in real time via Firebase Realtime Database, supported by Python scripts and deployed on Netlify.',
    features: [
      'Dynamic giant-screen display of graduates.',
      'Mobile-friendly guest messaging form.',
      'Instant real-time synchronization.',
      'Named or anonymous posting option.',
    ],
    contributions: [
      'Event experience design.',
      'End-to-end application development and real-time sync setup.',
      'Live deployment support during the ceremony.',
    ],
    participationType: 'Volunteer Personal Project',
    role: 'Event platform design & full development',
    statusLabel: 'Completed',
  },
  'phyto-care-ai': {
    shortDescription:
      'Concept for a smart plant-health monitoring solution combining AI, Machine Learning, sensors, and IoT.',
    fullDescription:
      'Phyto-Care AI is a conceptual project exploring how smart agriculture, IoT sensors, and machine learning can support crop health monitoring.',
    problem:
      'Late detection of plant stress or disease causes preventable crop losses. This concept explores combining sensor readings and ML models into an accessible interface.',
    objectives: [
      'Explore an architecture pairing connected sensors with Machine Learning analysis.',
      'Prototype clear monitoring views accessible to non-technical users.',
    ],
    solution:
      'Conceptual research and exploratory interfaces using Python, Streamlit, React, and Machine Learning building blocks.',
    features: [
      'Conceptual plant-health monitoring workflow.',
      'IoT/sensor data collection model.',
      'Exploratory dashboards (Streamlit / React).',
    ],
    contributions: ['Functional conceptualization and technical exploration.'],
    participationType: 'Personal Project',
    role: 'Concept lead & technical exploration',
    statusLabel: 'Concept',
    disclaimer:
      'This is a conceptual project in exploration phase and not a commercially deployed product.',
  },
  'eazy-m-eazy-menu': {
    shortDescription:
      'Restaurant digitization and management software featuring an integrated QR Code digital menu.',
    fullDescription:
      'Eazy-M (Eazy Menu) is a web software solution designed to modernize restaurant operations, combining back-office management with a built-in digital menu accessible via QR Code.',
    problem:
      'Restaurants need to update their menus easily while streamlining the dine-in experience without relying solely on printed menus.',
    objectives: [
      'Centralize dishes, categories, and restaurant info.',
      'Integrate a QR Code digital menu directly inside the Eazy-M platform.',
    ],
    solution:
      'Developed with PHP, Laravel, and Bootstrap with the QR Restaurant feature natively integrated inside Eazy-M.',
    features: [
      'Menu items and categories management.',
      'Built-in QR Code digital menu (QR Restaurant).',
      'Mobile-friendly customer interface.',
    ],
    contributions: ['Development of Eazy-M web app and its integrated QR Restaurant feature.'],
    participationType: 'Professional Engagement',
    role: 'Web application development',
    statusLabel: 'Built, not deployed',
    note: 'QR Restaurant is an integrated feature inside Eazy-M and is not presented as an independent project.',
  },
  'mtn-momo-redesign': {
    shortDescription:
      'Conceptual UI/UX redesign of the MTN Mobile Money app focused on visual clarity and user experience.',
    fullDescription:
      'Independent UI/UX design initiative exploring an alternative visual hierarchy and smoother user flow for everyday mobile money payments.',
    problem:
      'Study how to simplify information hierarchy, readability of primary actions, and visual comfort in a daily mobile finance app.',
    objectives: [
      'Clarify access to frequent transactions.',
      'Craft a modern, airy, cohesive interface identity.',
      'Design reusable components and screens in Figma and Sketch.',
    ],
    solution:
      'High-fidelity mockups and user flow exploration created independently using Figma and Sketch.',
    features: [
      'Redesigned visual architecture of key screens.',
      'Prioritized frequent actions.',
      'Typography and contrast exploration.',
    ],
    contributions: ['Complete UI/UX design of the conceptual study.'],
    participationType: 'Personal Initiative / Volunteer',
    role: 'Independent UI/UX Designer',
    statusLabel: 'Concept, not deployed',
    disclaimer:
      'Independent UI/UX design study. Not commissioned by and not officially produced for MTN.',
  },
  'crm-tinz': {
    shortDescription:
      'CRM application for managing sales leads and commercial opportunities — contributed to feature development.',
    fullDescription:
      'CRM Tinz is a deployed commercial platform for tracking leads and opportunities. I contributed to developing selected features within the React, Node.js, and Express stack.',
    problem:
      'Centralize lead tracking and structure sales pipeline stages inside a collaborative web interface.',
    objectives: [
      'Simplify viewing and updating prospects and opportunities.',
      'Contribute cleanly to the React / Node.js / Express codebase.',
    ],
    solution:
      'Targeted frontend and backend feature implementation inside a React, Node.js, and Express architecture.',
    features: [
      'Prospect tracking.',
      'Commercial opportunity pipeline.',
      'React business interfaces connected to a Node.js / Express API.',
    ],
    contributions: ['Contributed to building selected features of the platform (team collaboration).'],
    participationType: 'Professional Engagement',
    role: 'Feature development contribution',
    statusLabel: 'Deployed',
    disclaimer:
      'Collaborative contribution: I am not the sole developer of this platform.',
  },
  'mail-tinz': {
    shortDescription:
      'Platform enabling users to acquire professional email addresses and manage communications via an integrated webmail.',
    fullDescription:
      'Mail Tinz is a web platform designed to simplify obtaining professional email addresses and provide a clean inbox interface for managing communications.',
    problem:
      'Allow individuals and organizations to easily obtain a custom professional email address and centralize their messaging.',
    objectives: [
      'Provide a streamlined workflow for acquiring professional email addresses.',
      'Deliver a clean webmail interface for reading and managing messages.',
    ],
    solution: 'Application development powered by React on the frontend and Node.js on the backend.',
    features: [
      'Professional email acquisition flow.',
      'Webmail inbox interface.',
      'Communication reading and management.',
    ],
    contributions: ['Frontend and backend feature development for the platform.'],
    participationType: 'Professional Engagement',
    role: 'Application developer',
    statusLabel: 'Built, not deployed',
    disclaimer: 'This project was built in a professional context but is not yet deployed in production.',
  },
};

const EXPERIENCES_EN: Record<string, Partial<Experience>> = {
  ITTIQ: {
    role: 'Software Developer',
    period: 'Apr 2026 – Present',
    type: 'Full-time · On-site',
    description:
      'Contributing to the design and development of scalable digital solutions addressing real-world challenges within a dynamic engineering team in Cotonou.',
    responsibilities: [
      'Contributing to the design and development of scalable digital solutions addressing real-world challenges.',
      'Transforming business requirements into functional and user-friendly applications.',
      'Ensuring software quality through testing, debugging, and performance optimization.',
      'Collaborating within a dynamic team to deliver high-impact technology solutions.',
      'Continuously learning and applying modern technologies and engineering best practices.',
    ],
    contributions: [
      'Full-stack web and mobile development within a product team.',
      'Continuous improvement of maintainability, code quality, and application performance.',
    ],
  },
  'LIAM INDUSTRIAL SUPPLY': {
    role: 'Data Administrator / Billing Administrator',
    type: 'Professional Experience',
    periodNote: 'Dates editable from CMS',
    description:
      'Rigorous management of billing data, payment tracking, database updates, and operational reporting.',
    responsibilities: [
      'Billing data management.',
      'Payment tracking.',
      'Invoice management.',
      'Claims follow-up.',
      'Process optimization.',
      'Database updates.',
      'Report production.',
    ],
    contributions: [
      'Continuous structuring and reliability of billing datasets.',
      'Process improvements across tracking and reporting.',
    ],
    technologies: ['Database Management', 'Reporting', 'Process Optimization'],
  },
  'CODEB ENERGIES SARL': {
    role: 'Remote Web Developer & Graphic Designer',
    location: 'Remote',
    type: 'Professional Engagement',
    periodNote: 'Dates editable from CMS',
    description:
      'Digital and visual support spanning web development, brand communication, and KPI dashboard reporting.',
    responsibilities: [
      'Web development and maintenance.',
      'Communication asset creation.',
      'Visual identity design.',
      'Dashboarding and reporting.',
      'KPI analysis.',
    ],
    contributions: [
      'Alignment between web presence and visual identity.',
      'Actionable reporting for operational tracking.',
    ],
    technologies: ['PHP', 'Laravel', 'Bootstrap', 'Graphic Design', 'KPI & Reporting'],
  },
  'HORACIO PRODUCTION': {
    role: 'Graphic Designer & Visual Content Creator',
    type: 'Professional Experience',
    periodNote: 'Dates editable from CMS',
    description: 'Contribution to visual identity and graphic communication materials.',
    responsibilities: ['Visual identity.', 'Visual content creation.', 'Communication materials.'],
    contributions: ['Delivery of visual assets tailored to communication needs.'],
    technologies: ['Visual Identity', 'Visual Content', 'Graphic Design'],
  },
  'ADE MARKETING DIGITAL': {
    role: 'Web Designer & UX Analyst',
    type: 'Professional Experience',
    periodNote: 'Dates editable from CMS',
    description:
      'Web design and user experience analysis conducted in close coordination with the development team.',
    responsibilities: ['Web design.', 'UX analysis.', 'Coordination with the development team.'],
    contributions: ['Aligned UX/UI designs with technical implementation constraints.'],
    technologies: ['Web Design', 'UX', 'Technical Coordination'],
  },
  'LIKE PLUS': {
    role: 'Web Application Developer',
    type: 'Professional Experience',
    periodNote: 'Dates editable from CMS',
    description: 'Hands-on experience building web applications.',
    responsibilities: ['Contributed to web application development.'],
    contributions: ['Designed and built web features.'],
    technologies: ['Web Development'],
  },
  'Formation professionnelle': {
    organization: 'Vocational Training Center',
    role: 'Web Development Instructor, Jury Chair & Examiner',
    location: 'Benin',
    type: 'Teaching & Academic Mentoring',
    periodNote: 'Institution and dates editable from CMS',
    description:
      'Web development instruction in a vocational training center, including student mentoring and defense jury participation.',
    responsibilities: [
      'Teaching technical skills.',
      'Mentoring learners.',
      'Guiding student projects.',
      'Participating in final defenses.',
      'Serving as Jury Chair and Examiner.',
    ],
    contributions: [
      'Hands-on project guidance from concept to final defense.',
      'Structured evaluation of technical and methodological skills.',
    ],
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'PHP', 'Pedagogy'],
  },
};

const EDUCATION_EN: Record<string, Partial<Education>> = {
  'Licence professionnelle en Systèmes Informatiques et Logiciels': {
    title: "Bachelor's Degree in Computer Systems & Software Engineering",
    status: 'Completed',
    description:
      'Academic program focused on computer systems, algorithms, software engineering, databases, and application development.',
    isEditableNotice: 'Academic year editable from CMS.',
  },
  'Master 1 – Cloud Architecture': {
    title: 'Master 1 – Cloud Architecture',
    status: 'Details editable in CMS',
    description:
      'Graduate track focused on cloud architecture, distributed systems, modern infrastructure, and technical governance.',
    isEditableNotice:
      'Institution, academic year, and official degree title are intentionally kept editable in the CMS.',
  },
};

const SKILL_CATEGORIES_EN: Record<string, { name: string; description: string }> = {
  'developpement-logiciel': {
    name: 'Software Development',
    description: 'Front-end, back-end technologies, and languages for building web apps and APIs.',
  },
  'data-analytics-intelligence-artificielle': {
    name: 'Data Analytics & Artificial Intelligence',
    description: 'Tools for data analysis, visualization, and integrating intelligent solutions.',
  },
  'ui-ux-design': {
    name: 'UI/UX Design',
    description: 'Interface design, prototyping, and user experience structuring.',
  },
  'infrastructure-et-systemes': {
    name: 'Infrastructure & Systems',
    description: 'Technical foundations for reliable, maintainable, and optimized digital services.',
  },
};

const SKILLS_EN: Record<string, string> = {
  "Intégration de modèles d'IA": 'AI Model Integration',
  "Développement d'API d'analyse de données": 'Data Analytics API Development',
  "Conception d'interfaces": 'Interface Design',
  "Analyse de l'expérience utilisateur": 'User Experience Analysis',
  'Maintenance informatique': 'IT Maintenance',
  'Réseaux informatiques': 'Computer Networking',
  'Digitalisation des services': 'Service Digitization',
  'Gestion des bases de données': 'Database Management',
  'Optimisation des processus numériques': 'Digital Process Optimization',
  Prototypage: 'Prototyping',
};

const CAMPAIGNS_EN: Record<string, Partial<HeroCampaign>> = {
  'Noël 2026': {
    badgeLabel: 'Merry Christmas 2026',
    headline: 'Merry Christmas & Happy Holidays',
    subtitle:
      'Thank you for visiting and for your trust. Wishing you warm moments with loved ones and exciting digital projects ahead.',
    ctaLabel: 'Explore projects',
    secondaryCtaLabel: 'Contact me',
  },
  'Nouvel An 2027': {
    badgeLabel: 'Happy New Year 2027',
    headline: 'Best wishes for an ambitious new year',
    subtitle:
      'May this new year bring innovation, meaningful digital products, and fruitful collaborations.',
    ctaLabel: 'Browse portfolio',
    secondaryCtaLabel: 'Collaborate',
  },
  'Pâques 2027': {
    badgeLabel: 'Happy Easter',
    headline: 'Happy Easter Holidays',
    subtitle: 'Sending warm wishes of peace, renewal, and success in all your endeavors.',
    ctaLabel: 'View projects',
    secondaryCtaLabel: 'Contact me',
  },
  'Fête Nationale du Bénin – 1er Août': {
    badgeLabel: 'August 1 · Benin',
    headline: 'Happy Benin Independence Day',
    subtitle: 'Proudly building useful, reliable, and lasting digital solutions from Cotonou.',
    ctaLabel: 'Explore projects',
    secondaryCtaLabel: 'Contact me',
  },
};

export function localizeProfile(profile: Profile | null | undefined, lang: Lang): Profile | null {
  if (!profile) return null;
  if (lang === 'fr') return profile;
  return {
    ...profile,
    title: PROFILE_EN.title,
    headline: PROFILE_EN.headline,
    editorialIntro: PROFILE_EN.editorialIntro,
    shortDomains: PROFILE_EN.shortDomains,
    biography: PROFILE_EN.biography,
    vision: PROFILE_EN.vision,
    pedagogySummary: PROFILE_EN.pedagogySummary,
    nationality: PROFILE_EN.nationality,
    location: PROFILE_EN.location,
    availability: {
      ...profile.availability,
      label: PROFILE_EN.availabilityLabel,
      note: PROFILE_EN.availabilityNote,
    },
    expertise: (profile.expertise ?? []).map((item, idx) => ({
      ...item,
      ...(PROFILE_EN.expertise[idx] || {}),
    })),
  };
}

export function localizeSettings(
  settings: SiteSettings | null | undefined,
  lang: Lang,
): SiteSettings | null {
  if (!settings) return null;
  if (lang === 'fr') return settings;
  return {
    ...settings,
    siteTitle: SETTINGS_EN.siteTitle,
    siteTagline: SETTINGS_EN.siteTagline,
    footerText: SETTINGS_EN.footerText,
    location: SETTINGS_EN.location,
  };
}

export function localizeProject(project: Project, lang: Lang): Project {
  if (lang === 'fr') return project;
  const en = PROJECTS_EN[project.slug];
  if (!en) return project;
  return { ...project, ...en };
}

export function localizeExperience(exp: Experience, lang: Lang): Experience {
  if (lang === 'fr') return exp;
  const en = EXPERIENCES_EN[exp.organization];
  if (!en) return exp;
  return { ...exp, ...en };
}

export function localizeEducation(edu: Education, lang: Lang): Education {
  if (lang === 'fr') return edu;
  const en = EDUCATION_EN[edu.title];
  if (!en) return edu;
  return { ...edu, ...en };
}

export function localizeSkillCategory(cat: SkillCategory, lang: Lang): SkillCategory {
  if (lang === 'fr') return cat;
  const catEn = SKILL_CATEGORIES_EN[cat.slug];
  return {
    ...cat,
    name: catEn?.name || cat.name,
    description: catEn?.description || cat.description,
    skills: (cat.skills ?? []).map((skill) => ({
      ...skill,
      name: SKILLS_EN[skill.name] || skill.name,
    })),
  };
}

export function localizeCampaign(camp: HeroCampaign, lang: Lang): HeroCampaign {
  if (lang === 'fr') return camp;
  const en = CAMPAIGNS_EN[camp.title];
  if (!en) return camp;
  return { ...camp, ...en };
}

import { Profile } from '../models/Profile.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { Project } from '../models/Project.js';
import { Experience } from '../models/Experience.js';
import { Education } from '../models/Education.js';
import { SkillCategory } from '../models/SkillCategory.js';
import { Skill } from '../models/Skill.js';
import { HeroCampaign } from '../models/HeroCampaign.js';
import { logger } from '../utils/logger.js';

export const INITIAL_PROFILE = {
  key: 'primary',
  fullName: 'FAYOMI Jésutola Ezéchias',
  brandName: 'FAYOMI',
  logoMarkLetter: 'F',
  logoDark: null,
  logoLight: null,
  title: 'Développeur de solutions numériques & Full-Stack Engineer',
  headline:
    'Je transforme les idées et les besoins métier en solutions numériques performantes, évolutives et intelligentes.',
  editorialIntro:
    "Je conçois et développe des solutions numériques qui transforment les idées en outils concrets. Du développement logiciel à l'intelligence artificielle, en passant par la digitalisation des processus et l'analyse de données, j'accompagne les organisations dans leurs défis technologiques.",
  shortDomains: [
    'Développement d’applications web',
    'Solutions logicielles & API',
    'Digitalisation des processus métier',
    'Data Analytics & Intelligence Artificielle',
    'Conception UI/UX',
    'Cloud & architecture informatique',
  ],
  biography: [
    "Je suis FAYOMI Jésutola Ezéchias, développeur de solutions informatiques basé au Bénin. Mon travail consiste à concevoir, structurer et développer des outils numériques adaptés aux réalités et aux besoins concrets des organisations.",
    "À travers mes expériences en développement web, gestion des données, conception UI/UX et digitalisation de services, j'aborde chaque projet avec une approche à la fois technique et orientée usage : comprendre le besoin métier avant de choisir l'architecture et les technologies appropriées.",
    "Je porte un intérêt particulier à l'analyse des données et à l'intégration de solutions d'intelligence artificielle au sein d'applications métier. L'objectif reste simple : rendre les données exploitables, fluidifier les processus et faciliter la prise de décision.",
    "En parallèle de mes activités de conception logicielle, je m'investis dans la transmission des compétences techniques à travers l'enseignement du développement web, l'encadrement de projets d'apprenants et la participation à des jurys de soutenance.",
  ],
  vision:
    "Construire des solutions fiables, maintenables et compréhensibles, sans complexité superflue. Chaque projet numérique mérite une architecture claire, une expérience utilisateur soignée et une utilité réelle pour celles et ceux qui l'utilisent au quotidien.",
  pedagogySummary:
    "J'interviens également dans la formation professionnelle en développement web : transmission des fondamentaux techniques, accompagnement pratique des apprenants sur leurs projets, évaluation lors des soutenances et participation en tant que président de jury et examinateur.",
  nationality: 'Béninoise',
  location: 'Bénin',
  email: '',
  whatsapp: '',
  linkedin: '',
  github: '',
  photo: null,
  cv: null,
  availability: {
    available: true,
    label: 'Disponible pour opportunités & collaborations',
    note: 'Ouvert aux missions techniques, postes Full-Stack et projets de digitalisation.',
  },
  expertise: [
    {
      title: 'Software Development',
      subtitle: 'Applications web, API & logiciels',
      description:
        "Conception et développement d'applications web et de solutions logicielles structurées avec React, TypeScript, Node.js, Express, PHP/Laravel et Python.",
      icon: 'code',
    },
    {
      title: 'Data Analytics & Artificial Intelligence',
      subtitle: 'Exploitation des données & IA appliquée',
      description:
        "Analyse descriptive, tableaux de bord, API d'analyse de données et intégration de modèles d'intelligence artificielle pour assister la prise de décision.",
      icon: 'brain',
    },
    {
      title: 'Digital Transformation',
      subtitle: 'Digitalisation des processus métier',
      description:
        "Modernisation des outils internes, structuration des flux d'information, facturation, reporting et dématérialisation de services pour les organisations.",
      icon: 'workflow',
    },
    {
      title: 'UI/UX Design',
      subtitle: 'Interfaces claires & parcours fluides',
      description:
        "Wireframing, prototypage interactif et conception d'interfaces centrées sur l'utilisateur avec Figma, Sketch, Uizard et Visily.",
      icon: 'layout',
    },
    {
      title: 'Cloud & IT Infrastructure',
      subtitle: 'Architecture, systèmes & réseaux',
      description:
        "Structuration de bases de données, architecture applicative, maintenance informatique, notions réseaux et préparation des environnements de déploiement.",
      icon: 'cloud',
    },
  ],
};

export const INITIAL_SETTINGS = {
  key: 'global',
  siteTitle: 'FAYOMI Jésutola Ezéchias — Développeur de solutions numériques & Full-Stack Engineer',
  siteTagline: 'Solutions web, data analytics, IA et digitalisation des processus métier.',
  metaDescription:
    "Portfolio professionnel de FAYOMI Jésutola Ezéchias, développeur de solutions informatiques basé au Bénin : développement web Full-Stack, Data Analytics, IA, UI/UX et digitalisation.",
  metaKeywords: [
    'FAYOMI Jésutola Ezéchias',
    'Développeur Full-Stack Bénin',
    'React TypeScript Node.js',
    'Data Analytics',
    'Intelligence Artificielle',
    'UI/UX Design',
    'Digitalisation',
  ],
  defaultTheme: 'dark' as const,
  ogImage: null,
  contactEmail: '',
  whatsapp: '',
  whatsappEnabled: true,
  whatsappDefaultMessage:
    "Bonjour FAYOMI Ezéchias, je souhaite échanger au sujet d'une opportunité ou d'un projet.",
  linkedin: '',
  github: '',
  location: 'Bénin',
  footerText:
    'Portfolio professionnel et CMS administrable — contenu vérifiable, mis à jour directement depuis l’espace d’administration.',
  availabilityEnabled: true,
  heroCarouselAutoplay: true,
  heroCarouselIntervalMs: 6500,
  heroIncludeDefaultSlide: true,
  heroTimezone: 'Africa/Porto-Novo',
};

export const INITIAL_PROJECTS = [
  {
    title: 'OPENAI ANALYTICS',
    slug: 'openai-analytics',
    shortDescription:
      "API intelligente et réutilisable permettant d'intégrer des capacités d'analyse de données et d'assistance décisionnelle dans différentes applications.",
    fullDescription:
      "OpenAI Analytics est une solution backend et frontend conçue comme une brique analytique réutilisable. Elle permet à des applications tierces de transmettre leurs données métier afin d'obtenir une analyse descriptive structurée, des statistiques exploitables, une interprétation contextualisée et des recommandations pour faciliter la prise de décision.",
    problem:
      "De nombreuses applications métier accumulent des données opérationnelles sans disposer de couche analytique accessible ni de synthèse compréhensible pour les décideurs. Intégrer manuellement des modules d'analyse et d'intelligence artificielle dans chaque produit alourdit le développement et complique la maintenance.",
    objectives: [
      "Concevoir une API analytique modulaire, documentée et réutilisable par plusieurs applications.",
      "Automatiser la production d'analyses descriptives et de statistiques structurées à partir de jeux de données applicatifs.",
      "Intégrer des modèles d'intelligence artificielle pour interpréter les résultats et proposer des recommandations actionnables.",
      "Assurer une validation rigoureuse des données entrantes et sortantes grâce à des schémas stricts.",
      "Proposer une interface React claire permettant d'explorer les analyses et les synthèses générées.",
    ],
    solution:
      "La solution repose sur une architecture découplée associant FastAPI pour l'exposition de l'API REST asynchrone, Pydantic pour la validation stricte des contrats de données, SQLAlchemy pour la couche de persistance, des modèles d'intelligence artificielle pour la synthèse et les recommandations, et un frontend React pour la visualisation et l'interaction.",
    features: [
      'Analyse descriptive automatisée des jeux de données transmis.',
      'Production de statistiques structurées et synthèses lisibles.',
      'Interprétation contextualisée des données via modèles d’IA.',
      'Génération de recommandations pour assister la prise de décision.',
      'Architecture API pensée pour une intégration multi-applications.',
      'Validation stricte des requêtes et réponses (Pydantic).',
    ],
    contributions: [
      "Conception de l'architecture backend et des endpoints REST sous FastAPI.",
      'Structuration des schémas de validation et des modèles de persistance (Pydantic, SQLAlchemy).',
      "Intégration des appels aux modèles d'intelligence artificielle pour l'interprétation et la recommandation.",
      "Développement de l'interface React dédiée à l'exploitation des analyses.",
    ],
    technologies: ['Python', 'FastAPI', 'Pydantic', 'SQLAlchemy', 'React', 'Modèles d’IA'],
    category: 'data-ai',
    participationType: 'Mission professionnelle',
    role: "Conception et développement de la couche API d'analyse et intégration IA",
    status: 'deployed',
    statusLabel: 'Déployé',
    disclaimer: '',
    note: 'Aucune métrique de performance chiffrée n’est affichée tant qu’elle n’est pas publiquement documentée et vérifiée.',
    coverImage: null,
    gallery: [],
    demoUrl: '',
    githubUrl: '',
    isFeatured: true,
    isPublished: true,
    isCaseStudy: true,
    priority: 100,
    displayOrder: 1,
    caseStudySections: [
      {
        key: 'context',
        title: '1. Contexte du projet',
        content:
          "OpenAI Analytics s'inscrit dans une mission professionnelle visant à doter différentes applications métier de capacités d'analyse de données intelligentes sans devoir redévelopper la même logique analytique pour chaque produit.",
      },
      {
        key: 'problem',
        title: '2. Problématique',
        content:
          "Les équipes et utilisateurs métier disposent souvent de données brutes mais manquent d'outils simples pour les résumer, les interpréter rapidement et identifier des axes d'amélioration. L'enjeu était de proposer une brique centrale capable d'exposer ces services via une API propre, fiable et facile à brancher.",
      },
      {
        key: 'objectives',
        title: '3. Objectifs',
        content:
          "Fournir une API analytique réutilisable permettant : l'analyse descriptive, la production de statistiques fiables, l'interprétation automatisée des données, la génération de recommandations contextualisées et une intégration fluide au sein d'écosystèmes applicatifs variés.",
      },
      {
        key: 'architecture',
        title: '4. Architecture technique',
        content:
          "L'architecture sépare nettement la couche de présentation (React), la couche d'exposition API (FastAPI + validation Pydantic), le moteur de traitement statistique et d'orchestration IA, et la couche de persistance relationnelle (SQLAlchemy). Ce découplage facilite l'évolution des modèles d'IA et la maintenance du service.",
      },
      {
        key: 'api',
        title: "5. Fonctionnement de l'API",
        content:
          "Les applications clientes soumettent des requêtes structurées contenant les données à analyser et le contexte métier. FastAPI valide le payload avec Pydantic, orchestre le calcul statistique puis l'appel au modèle d'intelligence artificielle, et retourne une réponse JSON normalisée directement exploitable côté frontend ou backend.",
      },
      {
        key: 'data',
        title: '6. Gestion des données',
        content:
          "La couche de données s'appuie sur SQLAlchemy pour structurer et persister les entités nécessaires au suivi des analyses et des configurations. Les entrées sont normalisées et vérifiées avant traitement afin de limiter les erreurs liées à des formats hétérogènes.",
      },
      {
        key: 'ai',
        title: "7. Intégration de l'intelligence artificielle",
        content:
          "L'intelligence artificielle intervient en complément du calcul analytique déterministe : les statistiques sont d'abord calculées côté code Python, puis transmises dans un contexte structuré au modèle d'IA chargé de produire une interprétation claire et des recommandations pertinentes pour l'aide à la décision.",
      },
      {
        key: 'stack',
        title: '8. Technologies utilisées',
        content:
          "Backend : Python, FastAPI, Pydantic, SQLAlchemy. Frontend : React. Couche intelligente : intégration de modèles d'intelligence artificielle par API.",
      },
      {
        key: 'contributions',
        title: '9. Contributions réalisées',
        content:
          "Conception de l'API REST réutilisable, structuration des modèles de validation et d'accès aux données, mise en place du pipeline d'analyse descriptive et d'interprétation IA, ainsi que participation à l'interface client React.",
      },
      {
        key: 'screenshots',
        title: "10. Captures d'écran",
        content:
          "Les captures d'écran de l'application sont administrables depuis le CMS. Aucun visuel fictif n'est affiché tant que les captures réelles autorisées à la publication n'ont pas été importées.",
      },
    ],
    architectureLayers: [
      {
        id: 'clients',
        label: 'Applications Clientes',
        subtitle: 'Consommateurs de la brique analytique',
        items: ['Interface React', 'Applications métier tierces', 'Clients REST externes'],
        accent: 'slate',
      },
      {
        id: 'api',
        label: 'Couche API & Validation',
        subtitle: 'Exposition REST sécurisée',
        items: ['FastAPI (Python)', 'Contrats Pydantic', 'Normalisation des payloads'],
        accent: 'blue',
      },
      {
        id: 'engine',
        label: 'Moteur Analytique & IA',
        subtitle: 'Traitement hybride déterministe + IA',
        items: ['Analyse descriptive & stats', 'Orchestration de prompts', 'Recommandations métier'],
        accent: 'cyan',
      },
      {
        id: 'data',
        label: 'Couche de Persistance',
        subtitle: 'Structuration & suivi',
        items: ['SQLAlchemy ORM', 'Base relationnelle', 'Historique & configurations'],
        accent: 'indigo',
      },
    ],
  },
  {
    title: 'CODEB ENERGIES',
    slug: 'codeb-energies',
    shortDescription:
      "Accompagnement digital d'une entreprise spécialisée dans les énergies et les infrastructures : web, identité visuelle, tableaux de bord et reporting KPI.",
    fullDescription:
      "Mission d'accompagnement digital couvrant à la fois le développement et la maintenance web, la communication visuelle et l'exploitation des données de pilotage pour une entreprise opérant dans le secteur des énergies et des infrastructures.",
    problem:
      "L'organisation avait besoin d'une présence numérique cohérente, de supports de communication professionnels et d'outils de reporting lisibles pour suivre ses indicateurs d'activité.",
    objectives: [
      'Assurer le développement et la maintenance du support web.',
      "Harmoniser l'identité visuelle et les supports de communication.",
      'Structurer des tableaux de bord et rapports pour le suivi des KPI.',
    ],
    solution:
      "Mise en place d'évolutions web sous PHP/Laravel et Bootstrap, création de supports graphiques alignés sur la marque, et production de tableaux de bord de suivi des indicateurs de performance.",
    features: [
      'Développement et maintenance web.',
      'Conception de supports de communication.',
      "Création et déclinaison d'identité visuelle.",
      'Tableaux de bord de suivi.',
      'Reporting périodique et analyse des KPI.',
    ],
    contributions: [
      'Développement et maintenance web.',
      'Supports de communication et identité visuelle.',
      'Tableaux de bord, reporting et analyse des KPI.',
    ],
    technologies: ['PHP', 'Laravel', 'Bootstrap'],
    category: 'business-solutions',
    participationType: 'Mission professionnelle',
    role: 'Développeur Web et Designer graphique à distance',
    status: 'deployed',
    statusLabel: 'Déployé',
    disclaimer: '',
    note: '',
    coverImage: null,
    gallery: [],
    demoUrl: '',
    githubUrl: '',
    isFeatured: true,
    isPublished: true,
    isCaseStudy: false,
    priority: 90,
    displayOrder: 2,
    caseStudySections: [],
    architectureLayers: [],
  },
  {
    title: 'SAFCY',
    slug: 'safcy',
    shortDescription:
      'Plateforme numérique de signalement et de suivi citoyen pour les véhicules volés, téléphones ou documents perdus, personnes disparues et objets retrouvés.',
    fullDescription:
      "SAFCY est un prototype de plateforme citoyenne pensé pour centraliser, organiser et suivre des signalements liés aux pertes, vols, disparitions et objets retrouvés. Le projet explore comment une interface web claire peut faciliter la circulation d'informations vérifiables entre citoyens.",
    problem:
      "Les signalements de biens perdus ou volés et de personnes disparues sont souvent dispersés sur les réseaux sociaux, ce qui complique la recherche, le suivi et la mise en relation lorsque quelque chose est retrouvé.",
    objectives: [
      'Centraliser les signalements dans un espace structuré et consultable.',
      'Catégoriser clairement les cas : véhicules et motos volés, téléphones, documents, personnes disparues et objets retrouvés.',
      'Proposer un parcours de signalement simple et un suivi clair des statuts.',
    ],
    solution:
      "Conception et développement d'un prototype Full-Stack avec React côté interface, Node.js pour la logique serveur et MongoDB pour la persistance des signalements et de leurs statuts.",
    features: [
      'Signalement de véhicules et motos volés.',
      'Déclaration de téléphones perdus.',
      'Signalement de documents perdus.',
      'Publication de cas de personnes disparues.',
      'Recensement des objets retrouvés.',
      'Suivi structuré des signalements.',
    ],
    contributions: [
      'Conception du concept fonctionnel et des parcours de signalement.',
      "Développement du prototype frontend React et de l'API Node.js / MongoDB.",
    ],
    technologies: ['React', 'Node.js', 'MongoDB'],
    category: 'prototypes-concepts',
    participationType: 'Projet personnel',
    role: 'Conception produit et développement du prototype Full-Stack',
    status: 'prototype',
    statusLabel: 'Prototype',
    disclaimer:
      "Ce projet est présenté comme un prototype fonctionnel en cours d'évolution, et non comme une plateforme publique déployée.",
    note: '',
    coverImage: null,
    gallery: [],
    demoUrl: '',
    githubUrl: '',
    isFeatured: true,
    isPublished: true,
    isCaseStudy: false,
    priority: 85,
    displayOrder: 3,
    caseStudySections: [],
    architectureLayers: [],
  },
  {
    title: 'CFP SAVOIR-FAIRE – GRADUATION NIGHT',
    slug: 'cfp-savoir-faire-graduation-night',
    shortDescription:
      "Plateforme événementielle interactive conçue pour une cérémonie de remise de diplômes avec affichage en temps réel sur écran géant.",
    fullDescription:
      "Projet événementiel réalisé dans un cadre de volontariat pour accompagner une cérémonie de remise de diplômes du CFP Savoir-Faire. La plateforme permet de valoriser dynamiquement les diplômés sur grand écran tout en offrant aux parents et proches la possibilité d'envoyer des messages synchronisés instantanément.",
    problem:
      "Comment rendre une cérémonie de remise de diplômes plus interactive et mémorable en permettant aux familles présentes d'exprimer leurs félicitations en direct ?",
    objectives: [
      'Afficher dynamiquement les étudiants diplômés sur un écran géant.',
      'Permettre aux parents et proches d’envoyer des messages simplement depuis leur téléphone.',
      'Diffuser les messages en temps réel, avec identité ou anonymement.',
    ],
    solution:
      "Développement d'une interface web réactive avec React et synchronisation instantanée via Firebase Realtime Database, appuyée par des scripts Python et hébergée sur Netlify.",
    features: [
      'Affichage dynamique des diplômés sur écran géant.',
      "Interface mobile-friendly d'envoi de messages pour les parents.",
      'Affichage instantané et synchronisation en temps réel.',
      'Choix de publication avec identité ou de façon anonyme.',
    ],
    contributions: [
      "Conception de l'expérience événementielle.",
      "Développement complet de l'application et mise en place de la synchronisation temps réel.",
      'Accompagnement lors de la mise en ligne pour la cérémonie.',
    ],
    technologies: ['React', 'Python', 'Firebase Realtime Database', 'Netlify'],
    category: 'web-development',
    participationType: 'Projet personnel dans un cadre de volontariat',
    role: 'Conception et développement de la plateforme événementielle',
    status: 'completed',
    statusLabel: 'Réalisé',
    disclaimer: '',
    note: '',
    coverImage: null,
    gallery: [],
    demoUrl: '',
    githubUrl: '',
    isFeatured: true,
    isPublished: true,
    isCaseStudy: false,
    priority: 80,
    displayOrder: 4,
    caseStudySections: [],
    architectureLayers: [],
  },
  {
    title: 'PHYTO-CARE AI',
    slug: 'phyto-care-ai',
    shortDescription:
      'Concept de solution intelligente de surveillance de la santé des plantes associant IA, Machine Learning, capteurs et objets connectés.',
    fullDescription:
      "Phyto-Care AI est un projet conceptuel explorant la rencontre entre l'agriculture intelligente, l'IoT et l'intelligence artificielle pour accompagner le suivi sanitaire des cultures.",
    problem:
      "La détection tardive des anomalies ou du stress chez les plantes entraîne des pertes évitables. L'objectif du concept est d'étudier comment combiner des relevés capteurs et des modèles de Machine Learning dans une interface accessible.",
    objectives: [
      "Explorer une architecture associant capteurs connectés et analyse par Machine Learning.",
      'Prototyper des vues de suivi intelligibles pour des utilisateurs non spécialistes.',
    ],
    solution:
      "Travaux conceptuels et prototypage d'interfaces exploratoires avec Python, Streamlit, React et des briques de Machine Learning.",
    features: [
      'Modélisation conceptuelle du suivi de santé des plantes.',
      'Réflexion sur la collecte de données via capteurs / IoT.',
      'Exploration d’interfaces de visualisation (Streamlit / React).',
    ],
    contributions: ['Conceptualisation fonctionnelle et exploration technique.'],
    technologies: ['Python', 'Streamlit', 'React', 'Machine Learning'],
    category: 'data-ai',
    participationType: 'Projet personnel',
    role: 'Porteur du concept et exploration technique',
    status: 'conceptual',
    statusLabel: 'Projet conceptuel',
    disclaimer:
      "Il s'agit d'un projet conceptuel en phase d'exploration et non d'une solution commerciale déployée.",
    note: '',
    coverImage: null,
    gallery: [],
    demoUrl: '',
    githubUrl: '',
    isFeatured: false,
    isPublished: true,
    isCaseStudy: false,
    priority: 70,
    displayOrder: 5,
    caseStudySections: [],
    architectureLayers: [],
  },
  {
    title: 'EAZY-M / EAZY MENU',
    slug: 'eazy-m-eazy-menu',
    shortDescription:
      'Solution de digitalisation et de gestion des restaurants intégrant nativement un menu numérique accessible par QR Code.',
    fullDescription:
      "Eazy-M (Eazy Menu) est une solution logicielle web destinée à moderniser la gestion des établissements de restauration. Elle regroupe la gestion opérationnelle et une fonctionnalité intégrée de menu numérique consultable directement via QR Code.",
    problem:
      "Les restaurants ont besoin de mettre à jour leurs cartes facilement tout en fluidifiant l'expérience client en salle sans dépendre uniquement de menus papier.",
    objectives: [
      'Centraliser la gestion des plats, catégories et informations du restaurant.',
      'Intégrer un menu numérique accessible par QR Code directement au sein de la solution Eazy-M.',
    ],
    solution:
      "Développement d'une application web structurée avec PHP, Laravel et Bootstrap intégrant la fonctionnalité QR Restaurant au cœur de la plateforme Eazy-M.",
    features: [
      'Gestion des offres et catégories de menu.',
      'Fonctionnalité intégrée de menu numérique par QR Code (QR Restaurant).',
      'Interface responsive adaptée aux smartphones des clients.',
    ],
    contributions: ['Développement de la solution web Eazy-M et de sa fonctionnalité intégrée QR Restaurant.'],
    technologies: ['PHP', 'Laravel', 'Bootstrap'],
    category: 'business-solutions',
    participationType: 'Mission professionnelle',
    role: 'Développement applicatif web',
    status: 'developed-not-deployed',
    statusLabel: 'Développé, non déployé',
    disclaimer: '',
    note: 'Le module QR Restaurant est une fonctionnalité intégrée à Eazy-M et ne constitue pas un projet indépendant.',
    coverImage: null,
    gallery: [],
    demoUrl: '',
    githubUrl: '',
    isFeatured: false,
    isPublished: true,
    isCaseStudy: false,
    priority: 65,
    displayOrder: 6,
    caseStudySections: [],
    architectureLayers: [],
  },
  {
    title: 'MTN MOMO REDESIGN',
    slug: 'mtn-momo-redesign',
    shortDescription:
      "Refonte conceptuelle de l'interface de l'application MTN Mobile Money visant à repenser l'organisation visuelle et l'expérience utilisateur.",
    fullDescription:
      "Initiative personnelle de design UI/UX proposant une exploration visuelle et ergonomique alternative pour un parcours de paiement mobile quotidien.",
    problem:
      "Étudier comment simplifier la hiérarchie de l'information, la lisibilité des actions principales et le confort visuel dans une application de services financiers mobiles.",
    objectives: [
      "Clarifier l'accès aux opérations courantes.",
      "Proposer une identité d'interface moderne, aérée et cohérente.",
      "Travailler les maquettes et composants réutilisables sous Figma et Sketch.",
    ],
    solution:
      "Conception de maquettes haute fidélité et exploration de parcours utilisateurs réalisées indépendamment sous Figma et Sketch.",
    features: [
      "Refonte de l'architecture visuelle des écrans clés.",
      'Hiérarchisation des actions fréquentes.',
      'Exploration typographique et harmonie des contrastes.',
    ],
    contributions: ["Conception UI/UX complète de l'étude conceptuelle."],
    technologies: ['Figma', 'Sketch'],
    category: 'ui-ux-design',
    participationType: 'Initiative personnelle / Volontariat',
    role: 'Conception UI/UX indépendante',
    status: 'concept-not-deployed',
    statusLabel: 'Concept non déployé',
    disclaimer:
      'Projet indépendant de conception UI/UX. Non commandité et non officiellement réalisé pour MTN.',
    note: '',
    coverImage: null,
    gallery: [],
    demoUrl: '',
    githubUrl: '',
    isFeatured: false,
    isPublished: true,
    isCaseStudy: false,
    priority: 60,
    displayOrder: 7,
    caseStudySections: [],
    architectureLayers: [],
  },
  {
    title: 'CRM TINZ',
    slug: 'crm-tinz',
    shortDescription:
      'Application CRM dédiée à la gestion des prospects et des opportunités commerciales — participation au développement de fonctionnalités.',
    fullDescription:
      "CRM Tinz est une plateforme commerciale déployée permettant de suivre les prospects et les opportunités d'affaires. J'ai contribué au développement de certaines fonctionnalités au sein de la stack JavaScript/Node.js.",
    problem:
      'Centraliser le suivi commercial des prospects et structurer les étapes de conversion dans une interface web collaborative.',
    objectives: [
      'Faciliter la consultation et la mise à jour des prospects et opportunités.',
      'Contribuer de manière cohérente à la base de code React / Node.js / Express.',
    ],
    solution:
      'Implémentation ciblée de fonctionnalités frontend et backend au sein d’une architecture React, Node.js et Express.',
    features: [
      'Suivi des prospects.',
      'Gestion des opportunités commerciales.',
      'Interfaces métier React connectées à une API Node.js / Express.',
    ],
    contributions: [
      "Participation au développement de certaines fonctionnalités de la plateforme (contribution collaborative).",
    ],
    technologies: ['React', 'Node.js', 'Express'],
    category: 'web-development',
    participationType: 'Mission professionnelle',
    role: 'Contribution au développement de certaines fonctionnalités',
    status: 'deployed',
    statusLabel: 'Déployé',
    disclaimer:
      "Contribution réalisée dans un cadre collaboratif : je ne suis pas l'unique développeur de cette plateforme.",
    note: '',
    coverImage: null,
    gallery: [],
    demoUrl: '',
    githubUrl: '',
    isFeatured: false,
    isPublished: true,
    isCaseStudy: false,
    priority: 55,
    displayOrder: 8,
    caseStudySections: [],
    architectureLayers: [],
  },
  {
    title: 'MAIL TINZ',
    slug: 'mail-tinz',
    shortDescription:
      "Plateforme permettant d'acquérir des adresses e-mail professionnelles et de gérer ses communications via un service de messagerie intégré.",
    fullDescription:
      "Mail Tinz est une solution web conçue pour simplifier l'accès aux adresses e-mail professionnelles et offrir une interface de messagerie permettant de consulter et gérer les échanges.",
    problem:
      "Permettre à des utilisateurs et structures d'obtenir facilement une adresse e-mail professionnelle et de centraliser la gestion de leurs communications.",
    objectives: [
      "Proposer un parcours d'acquisition d'adresse e-mail professionnelle.",
      'Fournir une interface web claire de consultation et de gestion des messages.',
    ],
    solution:
      'Développement applicatif reposant sur React côté client et Node.js côté serveur.',
    features: [
      "Parcours d'acquisition d'adresses e-mail professionnelles.",
      'Interface de messagerie web.',
      'Gestion et consultation des communications.',
    ],
    contributions: ['Développement de fonctionnalités frontend et backend de la plateforme.'],
    technologies: ['React', 'Node.js'],
    category: 'web-development',
    participationType: 'Mission professionnelle',
    role: 'Développement applicatif',
    status: 'developed-not-deployed',
    statusLabel: 'Développé, non déployé',
    disclaimer: 'Ce projet a été développé dans un cadre professionnel mais n’est pas encore déployé en production.',
    note: '',
    coverImage: null,
    gallery: [],
    demoUrl: '',
    githubUrl: '',
    isFeatured: false,
    isPublished: true,
    isCaseStudy: false,
    priority: 50,
    displayOrder: 9,
    caseStudySections: [],
    architectureLayers: [],
  },
];

export const INITIAL_EXPERIENCES = [
  {
    organization: 'ITTIQ',
    role: 'Développeur logiciels',
    period: 'avr. 2026 – aujourd’hui',
    location: 'Cotonou, Littoral, Bénin',
    type: 'Temps plein · Sur site',
    description:
      "Conception et développement de solutions numériques évolutives répondant à des enjeux concrets, en transformant les besoins métier en applications fiables et ergonomiques au sein d'une équipe technique dynamique.",
    responsibilities: [
      'Contribution à la conception et au développement de solutions numériques évolutives répondant à des défis concrets.',
      'Transformation des besoins métier en applications fonctionnelles et conviviales.',
      'Assurance de la qualité logicielle par les tests, le débogage et l’optimisation des performances.',
      'Collaboration au sein d’une équipe dynamique pour livrer des solutions technologiques à fort impact.',
      'Apprentissage continu et application des technologies modernes et des bonnes pratiques d’ingénierie.',
    ],
    contributions: [
      'Développement web et mobile full-stack au sein d’une équipe produit.',
      'Amélioration continue de la maintenabilité, de la qualité et des performances applicatives.',
    ],
    technologies: [
      'React.js',
      'Laravel',
      'PHP',
      'MySQL',
      'Bootstrap',
      'MongoDB',
      'PostgreSQL',
      'React Native',
      'Node.js',
      'Express.js',
    ],
    periodNote: '',
    isPublished: true,
    displayOrder: 1,
  },
  {
    organization: 'LIAM INDUSTRIAL SUPPLY',
    role: 'Administrateur gestionnaire des données / Billing Administrator',
    period: '',
    location: '',
    type: 'Expérience professionnelle',
    description:
      'Gestion rigoureuse des données de facturation, suivi administratif et financier des flux, mise à jour des bases de données et production de rapports de suivi.',
    responsibilities: [
      'Gestion des données de facturation.',
      'Suivi des paiements.',
      'Gestion des factures.',
      'Suivi des réclamations.',
      'Optimisation des processus.',
      'Mise à jour des bases de données.',
      'Production de rapports.',
    ],
    contributions: [
      'Fiabilisation et structuration continue des données de facturation.',
      'Contribution à l’amélioration des processus de suivi et de reporting.',
    ],
    technologies: ['Gestion de bases de données', 'Reporting', 'Optimisation de processus'],
    periodNote: 'Période modifiable depuis le CMS',
    isPublished: true,
    displayOrder: 2,
  },
  {
    organization: 'CODEB ENERGIES SARL',
    role: 'Développeur Web et Designer graphique à distance',
    period: '',
    location: 'À distance',
    type: 'Mission professionnelle',
    description:
      "Accompagnement numérique et visuel couvrant le développement web, la communication graphique et la structuration de tableaux de bord de performance.",
    responsibilities: [
      'Développement et maintenance web.',
      'Création de supports de communication.',
      "Conception d'identité visuelle.",
      'Conception de tableaux de bord et reporting.',
      'Analyse des indicateurs de performance (KPI).',
    ],
    contributions: [
      'Cohérence entre présence web et identité visuelle.',
      'Mise en place de rapports exploitables pour le suivi d’activité.',
    ],
    technologies: ['PHP', 'Laravel', 'Bootstrap', 'Design graphique', 'KPI & Reporting'],
    periodNote: 'Période modifiable depuis le CMS',
    isPublished: true,
    displayOrder: 3,
  },
  {
    organization: 'HORACIO PRODUCTION',
    role: 'Designer graphique & création de contenus visuels',
    period: '',
    location: '',
    type: 'Expérience professionnelle',
    description:
      "Contribution à la création de l'identité visuelle et de supports graphiques destinés à la communication.",
    responsibilities: [
      'Identité visuelle.',
      'Création de contenus visuels.',
      'Supports de communication.',
    ],
    contributions: ["Production de supports visuels adaptés aux besoins de communication."],
    technologies: ['Identité visuelle', 'Contenus visuels', 'Design graphique'],
    periodNote: 'Période modifiable depuis le CMS',
    isPublished: true,
    displayOrder: 4,
  },
  {
    organization: 'ADE MARKETING DIGITAL',
    role: 'Web Designer & Analyse UX',
    period: '',
    location: '',
    type: 'Expérience professionnelle',
    description:
      "Participation à la conception web et à l'analyse de l'expérience utilisateur en lien direct avec l'équipe de développement.",
    responsibilities: [
      'Web design.',
      'Analyse UX.',
      'Coordination avec une équipe de développement.',
    ],
    contributions: ['Alignement entre maquettes UX/UI et contraintes d’intégration technique.'],
    technologies: ['Web Design', 'UX', 'Coordination technique'],
    periodNote: 'Période modifiable depuis le CMS',
    isPublished: true,
    displayOrder: 5,
  },
  {
    organization: 'LIKE PLUS',
    role: "Développeur d'applications web",
    period: '',
    location: '',
    type: 'Expérience professionnelle',
    description: "Expérience en développement d'applications web.",
    responsibilities: ["Participation au développement d'applications web."],
    contributions: ["Conception et développement de fonctionnalités web."],
    technologies: ['Développement Web'],
    periodNote: 'Période modifiable depuis le CMS',
    isPublished: true,
    displayOrder: 6,
  },
  {
    organization: 'Formation professionnelle',
    role: 'Formateur en développement web, Président de jury & Examinateur',
    period: '',
    location: 'Bénin',
    type: 'Enseignement & encadrement pédagogique',
    description:
      "Expérience d'enseignement en développement web dans un centre de formation professionnelle, incluant le suivi des apprenants et la participation aux jurys de soutenance.",
    responsibilities: [
      'Transmission des compétences techniques.',
      'Encadrement des apprenants.',
      'Accompagnement des projets.',
      'Participation aux soutenances.',
      'Intervention comme Président de jury et Examinateur.',
    ],
    contributions: [
      'Accompagnement pratique de la conception à la soutenance des projets.',
      'Évaluation structurée des compétences techniques et méthodologiques.',
    ],
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'PHP', 'Pédagogie'],
    periodNote: 'Établissement et dates modifiables depuis le CMS',
    isPublished: true,
    displayOrder: 7,
  },
];

export const INITIAL_EDUCATION = [
  {
    title: 'Licence professionnelle en Systèmes Informatiques et Logiciels',
    institution: 'HECM',
    period: '',
    category: 'diploma' as const,
    status: 'Obtenue',
    description:
      "Formation académique axée sur les systèmes informatiques, l'algorithmique, le développement logiciel, les bases de données et l'ingénierie applicative.",
    isEditableNotice: 'Année académique modifiable depuis le CMS.',
    credentialUrl: '',
    isPublished: true,
    displayOrder: 1,
  },
  {
    title: 'Master 1 – Cloud Architecture',
    institution: '',
    period: '',
    category: 'diploma' as const,
    status: 'Informations à compléter dans le CMS',
    description:
      "Parcours orienté architecture Cloud, systèmes distribués, infrastructure moderne et gouvernance technique.",
    isEditableNotice:
      "L'établissement, l'année académique et l'intitulé officiel sont volontairement laissés modifiables depuis le CMS.",
    credentialUrl: '',
    isPublished: true,
    displayOrder: 2,
  },
];

export const INITIAL_SKILL_CATEGORIES = [
  {
    name: 'Développement logiciel',
    slug: 'developpement-logiciel',
    description: 'Technologies front-end, back-end et langages pour concevoir des applications web et API.',
    icon: 'code',
    displayOrder: 1,
    skills: [
      'HTML5',
      'CSS3',
      'Bootstrap',
      'JavaScript',
      'TypeScript',
      'React',
      'PHP',
      'Laravel',
      'Livewire',
      'Node.js',
      'Express.js',
      'Python',
    ],
  },
  {
    name: 'Data Analytics & Intelligence Artificielle',
    slug: 'data-analytics-intelligence-artificielle',
    description: 'Outils d’analyse, de visualisation de données et d’intégration de solutions intelligentes.',
    icon: 'brain',
    displayOrder: 2,
    skills: [
      'Python',
      'Pandas',
      'NumPy',
      'Power BI',
      'Power Query',
      'Streamlit',
      'Machine Learning',
      "Intégration de modèles d'IA",
      "Développement d'API d'analyse de données",
    ],
  },
  {
    name: 'UI/UX Design',
    slug: 'ui-ux-design',
    description: 'Conception d’interfaces, prototypage et structuration de l’expérience utilisateur.',
    icon: 'layout',
    displayOrder: 3,
    skills: [
      'Figma',
      'Sketch',
      'Uizard',
      'Visily',
      'Wireframing',
      'Prototypage',
      "Conception d'interfaces",
      "Analyse de l'expérience utilisateur",
    ],
  },
  {
    name: 'Infrastructure et systèmes',
    slug: 'infrastructure-et-systemes',
    description: 'Bases techniques pour assurer la fiabilité, la continuité et l’optimisation des services.',
    icon: 'server',
    displayOrder: 4,
    skills: [
      'Maintenance informatique',
      'Réseaux informatiques',
      'Digitalisation des services',
      'Gestion des bases de données',
      'Optimisation des processus numériques',
    ],
  },
];

export const INITIAL_HERO_CAMPAIGNS = [
  {
    title: 'Noël 2026',
    publishMode: 'scheduled' as const,
    isEnabled: true,
    startAt: new Date('2026-12-20T00:00:00+01:00'),
    endAt: new Date('2026-12-27T23:59:59+01:00'),
    repeatYearly: true,
    priority: 100,
    displayMode: 'carousel-with-default' as const,
    badgeLabel: 'Joyeux Noël 2026',
    headline: 'Joyeux Noël et très belles fêtes de fin d’année',
    subtitle:
      'Merci pour votre visite et votre confiance. Je vous souhaite de chaleureux moments auprès de vos proches et de beaux projets numériques à venir.',
    ctaLabel: 'Découvrir mes projets',
    ctaUrl: '/projets',
    secondaryCtaLabel: 'Me contacter',
    secondaryCtaUrl: '/contact',
    backgroundImage: null,
    backgroundImageMobile: null,
    portraitOverride: null,
    logoOverride: null,
    overlayOpacity: 48,
    accentColor: '#D97706',
    visualEffect: 'snow' as const,
  },
  {
    title: 'Nouvel An 2027',
    publishMode: 'scheduled' as const,
    isEnabled: true,
    startAt: new Date('2026-12-28T00:00:00+01:00'),
    endAt: new Date('2027-01-05T23:59:59+01:00'),
    repeatYearly: true,
    priority: 95,
    displayMode: 'carousel-with-default' as const,
    badgeLabel: 'Bonne Année 2027',
    headline: 'Meilleurs vœux pour une nouvelle année ambitieuse',
    subtitle:
      'Que cette nouvelle année soit placée sous le signe de l’innovation, de solutions concrètes et de collaborations fructueuses.',
    ctaLabel: 'Explorer le portfolio',
    ctaUrl: '/projets',
    secondaryCtaLabel: 'Collaborer',
    secondaryCtaUrl: '/contact',
    backgroundImage: null,
    backgroundImageMobile: null,
    portraitOverride: null,
    logoOverride: null,
    overlayOpacity: 50,
    accentColor: '#38BDF8',
    visualEffect: 'sparkles' as const,
  },
  {
    title: 'Pâques 2027',
    publishMode: 'scheduled' as const,
    isEnabled: true,
    startAt: new Date('2027-03-26T00:00:00+01:00'),
    endAt: new Date('2027-03-30T23:59:59+01:00'),
    repeatYearly: false,
    priority: 80,
    displayMode: 'carousel-with-default' as const,
    badgeLabel: 'Joyeuses Pâques',
    headline: 'Joyeuses fêtes de Pâques',
    subtitle: 'Je vous adresse mes vœux de paix, de renouveau et de réussite dans vos projets.',
    ctaLabel: 'Voir mes réalisations',
    ctaUrl: '/projets',
    secondaryCtaLabel: 'Me contacter',
    secondaryCtaUrl: '/contact',
    backgroundImage: null,
    backgroundImageMobile: null,
    portraitOverride: null,
    logoOverride: null,
    overlayOpacity: 45,
    accentColor: '#10B981',
    visualEffect: 'petals' as const,
  },
  {
    title: 'Fête Nationale du Bénin – 1er Août',
    publishMode: 'scheduled' as const,
    isEnabled: true,
    startAt: new Date('2026-08-01T00:00:00+01:00'),
    endAt: new Date('2026-08-03T23:59:59+01:00'),
    repeatYearly: true,
    priority: 90,
    displayMode: 'carousel-with-default' as const,
    badgeLabel: '1er Août · Bénin',
    headline: 'Bonne fête nationale du Bénin',
    subtitle:
      'Engagé depuis Cotonou dans la conception de solutions numériques utiles, fiables et durables.',
    ctaLabel: 'Découvrir mes projets',
    ctaUrl: '/projets',
    secondaryCtaLabel: 'Me contacter',
    secondaryCtaUrl: '/contact',
    backgroundImage: null,
    backgroundImageMobile: null,
    portraitOverride: null,
    logoOverride: null,
    overlayOpacity: 48,
    accentColor: '#059669',
    visualEffect: 'confetti' as const,
  },
];

export async function seedDatabase(options: { force?: boolean } = {}): Promise<void> {
  const { force = false } = options;

  // Profile
  const existingProfile = await Profile.findOne({ key: 'primary' });
  if (!existingProfile || force) {
    await Profile.findOneAndUpdate({ key: 'primary' }, INITIAL_PROFILE, { upsert: true, new: true });
    logger.info('Seeded profile');
  }

  // SiteSettings
  const existingSettings = await SiteSettings.findOne({ key: 'global' });
  if (!existingSettings || force) {
    await SiteSettings.findOneAndUpdate({ key: 'global' }, INITIAL_SETTINGS, { upsert: true, new: true });
    logger.info('Seeded site settings');
  }

  // Projects
  const projectCount = await Project.countDocuments();
  if (projectCount === 0 || force) {
    for (const projectData of INITIAL_PROJECTS) {
      await Project.findOneAndUpdate({ slug: projectData.slug }, projectData, {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      });
    }
    logger.info('Seeded projects', { count: INITIAL_PROJECTS.length });
  }

  // Experiences
  const experienceCount = await Experience.countDocuments();
  if (experienceCount === 0 || force) {
    if (force) await Experience.deleteMany({});
    await Experience.insertMany(INITIAL_EXPERIENCES);
    logger.info('Seeded experiences', { count: INITIAL_EXPERIENCES.length });
  }

  // Education
  const educationCount = await Education.countDocuments();
  if (educationCount === 0 || force) {
    if (force) await Education.deleteMany({});
    await Education.insertMany(INITIAL_EDUCATION);
    logger.info('Seeded education', { count: INITIAL_EDUCATION.length });
  }

  // Skill Categories & Skills
  const skillCatCount = await SkillCategory.countDocuments();
  if (skillCatCount === 0 || force) {
    if (force) {
      await Skill.deleteMany({});
      await SkillCategory.deleteMany({});
    }
    for (const cat of INITIAL_SKILL_CATEGORIES) {
      const createdCat = await SkillCategory.findOneAndUpdate(
        { slug: cat.slug },
        {
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          icon: cat.icon,
          displayOrder: cat.displayOrder,
          isPublished: true,
        },
        { upsert: true, new: true },
      );

      for (let i = 0; i < cat.skills.length; i += 1) {
        const skillName = cat.skills[i];
        await Skill.create({
          name: skillName,
          category: createdCat._id,
          description: '',
          displayOrder: i + 1,
          isPublished: true,
        });
      }
    }
    logger.info('Seeded skill categories and skills');
  }

  // Hero Seasonal Campaigns
  const campaignCount = await HeroCampaign.countDocuments();
  if (campaignCount === 0 || force) {
    if (force) await HeroCampaign.deleteMany({});
    await HeroCampaign.insertMany(INITIAL_HERO_CAMPAIGNS);
    logger.info('Seeded hero seasonal campaigns', { count: INITIAL_HERO_CAMPAIGNS.length });
  }
}

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Lang = 'fr' | 'en';

const STORAGE_KEY = 'fayomi_portfolio_lang';

const TRANSLATIONS = {
  fr: {
    // Nav
    'nav.home': 'Accueil',
    'nav.about': 'À propos',
    'nav.skills': 'Compétences',
    'nav.experience': 'Expériences',
    'nav.projects': 'Projets',
    'nav.education': 'Formation académique',
    'nav.contact': 'Contact',
    'nav.connect': 'Échanger',
    'nav.menu': 'Navigation',
    'nav.networks': 'Réseaux',
    'nav.socialsEmpty':
      'Les liens sociaux s’afficheront ici dès qu’ils seront renseignés dans le CMS.',
    'nav.rights': 'Tous droits réservés.',

    // Hero
    'hero.viewProjects': 'Découvrir mes projets',
    'hero.contact': 'Me contacter',
    'hero.downloadCv': 'Télécharger mon CV',
    'hero.cvViaCms': 'CV (via CMS)',
    'hero.portrait': 'Portrait',
    'hero.portraitHint': 'Emplacement prêt pour votre photographie professionnelle depuis le CMS',
    'hero.availableDefault': 'Disponible pour opportunités & collaborations',

    // Home
    'home.approachEyebrow': 'Approche',
    'home.approachTitle': 'Des outils concrets pour des besoins réels',
    'home.discoverJourney': 'Découvrir mon parcours',
    'home.viewSkills': 'Voir les compétences techniques',
    'home.portfolioEyebrow': 'Portfolio',
    'home.selectedProjects': 'Projets sélectionnés',
    'home.selectedDesc':
      'Une sélection de réalisations déployées, missions professionnelles, prototypes et projets événementiels présentés avec leurs statuts réels.',
    'home.allProjects': 'Tous les projets',
    'home.expertiseEyebrow': 'Expertise',
    'home.expertiseTitle': 'Domaines d’intervention',
    'home.expertiseDesc':
      'Une approche transversale reliant ingénierie logicielle, exploitation des données, expérience utilisateur et structuration technique.',
    'home.collabEyebrow': 'Collaboration',
    'home.collabTitle': 'Un projet numérique, une mission technique ou un poste à pourvoir ?',
    'home.collabDesc':
      'Entreprises, recruteurs et partenaires : échangeons sur vos besoins en développement web, digitalisation, analyse de données ou intégration de solutions intelligentes.',
    'home.viewJourney': 'Voir mon parcours',

    // Projects
    'projects.eyebrow': 'Portfolio',
    'projects.title': 'Projets & études de cas',
    'projects.subtitle':
      'Chaque projet indique avec transparence son statut réel (déployé, réalisé, développé non déployé, prototype ou concept) ainsi que la nature de ma participation.',
    'projects.searchPlaceholder': 'Rechercher un projet ou une techno...',
    'projects.loading': 'Chargement des projets...',
    'projects.emptyTitle': 'Aucun projet ne correspond à ce filtre',
    'projects.emptyDesc':
      'Essayez une autre catégorie ou effacez votre recherche pour consulter l’ensemble des projets publiés.',
    'projects.resetFilters': 'Réinitialiser les filtres',
    'projects.discover': 'Découvrir le projet',
    'projects.context': 'Cadre',
    'projects.back': 'Retour au portfolio',
    'projects.notFound': 'Projet introuvable',
    'projects.notFoundDesc': 'Ce projet n’existe pas ou n’est pas actuellement publié.',
    'projects.demo': 'Voir la démo',
    'projects.github': 'Dépôt GitHub',
    'projects.noExternalLinks': 'Liens externes non publiés',
    'projects.caseStudyBadge': 'Étude de cas technique',
    'projects.status': 'Statut',
    'projects.participation': 'Participation',
    'projects.role': 'Mon rôle',
    'projects.roleUnspecified': 'Non précisé',
    'projects.fullPresentation': 'Présentation détaillée',
    'projects.architecture': 'Architecture technique',
    'projects.caseStudyTitle': 'Étude de cas complète',
    'projects.problem': 'Problématique',
    'projects.objectives': 'Objectifs',
    'projects.solution': 'Solution apportée',
    'projects.gallery': 'Galerie & captures',
    'projects.noGallery': 'Aucune capture d’écran importée pour le moment',
    'projects.features': 'Fonctionnalités clés',
    'projects.contributions': 'Contributions réalisées',
    'projects.technologies': 'Technologies & outils',
    'projects.discussTitle': 'Discuter de ce projet',
    'projects.discussDesc':
      'Intéressé par cette approche technique ou une collaboration similaire ?',
    'projects.relatedEyebrow': 'Découvrir aussi',
    'projects.relatedTitle': 'Projets similaires',
    'projects.seeAll': 'Voir tout',

    // Categories
    'cat.all': 'Tous les projets',
    'cat.web-development': 'Développement Web',
    'cat.data-ai': 'Data & Intelligence Artificielle',
    'cat.business-solutions': 'Solutions métier',
    'cat.ui-ux-design': 'UI/UX Design',
    'cat.prototypes-concepts': 'Prototypes & Concepts',

    // Status
    'status.deployed': 'Déployé',
    'status.completed': 'Réalisé',
    'status.developed-not-deployed': 'Développé, non déployé',
    'status.prototype': 'Prototype',
    'status.conceptual': 'Projet conceptuel',
    'status.concept-not-deployed': 'Concept non déployé',

    // About
    'about.eyebrow': 'À propos',
    'about.location': 'Localisation',
    'about.nationality': 'Nationalité',
    'about.downloadCv': 'Télécharger mon CV (PDF)',
    'about.cvSoon': 'CV PDF disponible dès import dans le CMS.',
    'about.journeyHeading': 'Parcours & orientation',
    'about.visionHeading': 'Vision professionnelle',
    'about.pedagogyHeading': 'Transmission & jurys',
    'about.educationBtn': 'Formation académique',
    'about.experienceBtn': 'Expériences professionnelles',
    'about.portfolioBtn': 'Explorer le portfolio',

    // Skills
    'skills.eyebrow': 'Savoir-faire technique',
    'skills.title': 'Compétences techniques',
    'skills.subtitle':
      'Organisation claire par domaine d’intervention, sans pourcentages arbitraires ni barres de maîtrise fictives.',
    'skills.emptyTitle': 'Compétences en cours de publication',
    'skills.emptyDesc':
      'Les catégories et compétences seront affichées ici dès leur configuration dans le CMS.',

    // Experience
    'exp.eyebrow': 'Parcours professionnel',
    'exp.title': 'Expériences professionnelles',
    'exp.subtitle':
      'Missions de développement, gestion de données, design UX/UI et transmission pédagogique. Les dates non confirmées restent modifiables dans l’espace d’administration.',
    'exp.responsibilities': 'Missions & responsabilités',
    'exp.contributions': 'Principales contributions',
    'exp.emptyTitle': 'Aucune expérience publiée',
    'exp.emptyDesc':
      'Les expériences professionnelles apparaîtront ici dès leur publication depuis le CMS.',

    // Education
    'edu.eyebrow': 'Parcours académique',
    'edu.title': 'Formation & certifications',
    'edu.subtitle':
      'Seules les formations réelles sont présentées ici. Les formations complémentaires, certifications, attestations et séminaires sont ajoutés directement depuis le CMS.',
    'edu.credential': 'Voir le justificatif',
    'edu.emptyTitle': 'Aucune formation publiée',
    'edu.emptyDesc':
      'Les formations académiques et certifications apparaîtront ici dès leur publication depuis le CMS.',

    // Contact
    'contact.eyebrow': 'Contact',
    'contact.title': 'Échangeons sur votre besoin',
    'contact.subtitle':
      'Entreprises, recruteurs, équipes produit et partenaires techniques : utilisez le formulaire ci-dessous pour m’écrire directement.',
    'contact.infoTitle': 'Coordonnées',
    'contact.location': 'Localisation',
    'contact.email': 'E-mail',
    'contact.whatsapp': 'WhatsApp',
    'contact.whatsappCta': 'Démarrer une conversation',
    'contact.linkedin': 'LinkedIn',
    'contact.linkedinCta': 'Voir le profil LinkedIn',
    'contact.availability': 'Disponibilité',
    'contact.nameLabel': 'Nom complet',
    'contact.namePlaceholder': 'Votre nom',
    'contact.emailLabel': 'Adresse e-mail',
    'contact.emailPlaceholder': 'vous@organisation.com',
    'contact.subjectLabel': 'Sujet',
    'contact.subjectPlaceholder': 'Objet de votre prise de contact',
    'contact.messageLabel': 'Message',
    'contact.messagePlaceholder':
      'Présentez votre contexte, votre besoin ou l’opportunité envisagée...',
    'contact.send': 'Envoyer le message',
    'contact.sentTitle': 'Message envoyé',
    'contact.sentDesc':
      'Merci pour votre message. Il a bien été enregistré et je vous répondrai dès que possible.',
    'contact.sendAnother': 'Envoyer un autre message',
    'contact.emptyInfo':
      'Les coordonnées directes (e-mail, WhatsApp, LinkedIn) sont administrables depuis le CMS.',
  },
  en: {
    // Nav
    'nav.home': 'Home',
    'nav.about': 'About',
    'nav.skills': 'Skills',
    'nav.experience': 'Experience',
    'nav.projects': 'Projects',
    'nav.education': 'Education',
    'nav.contact': 'Contact',
    'nav.connect': "Let's talk",
    'nav.menu': 'Navigation',
    'nav.networks': 'Socials',
    'nav.socialsEmpty': 'Social links will appear here once configured in the CMS.',
    'nav.rights': 'All rights reserved.',

    // Hero
    'hero.viewProjects': 'Explore projects',
    'hero.contact': 'Contact me',
    'hero.downloadCv': 'Download Resume',
    'hero.cvViaCms': 'Resume (via CMS)',
    'hero.portrait': 'Portrait',
    'hero.portraitHint': 'Ready for your professional portrait uploaded from the CMS',
    'hero.availableDefault': 'Open to opportunities & collaborations',

    // Home
    'home.approachEyebrow': 'Approach',
    'home.approachTitle': 'Practical tools for real-world needs',
    'home.discoverJourney': 'Read my story',
    'home.viewSkills': 'View technical skills',
    'home.portfolioEyebrow': 'Portfolio',
    'home.selectedProjects': 'Selected Projects',
    'home.selectedDesc':
      'A curated selection of deployed solutions, client work, prototypes, and event platforms presented with their real status.',
    'home.allProjects': 'All projects',
    'home.expertiseEyebrow': 'Expertise',
    'home.expertiseTitle': 'Areas of Focus',
    'home.expertiseDesc':
      'A cross-disciplinary approach linking software engineering, data analytics, user experience, and system architecture.',
    'home.collabEyebrow': 'Collaboration',
    'home.collabTitle': 'Have a digital project, technical role, or partnership in mind?',
    'home.collabDesc':
      'Companies, recruiters, and partners: let’s talk about web engineering, process digitization, data analytics, or applied AI.',
    'home.viewJourney': 'View experience',

    // Projects
    'projects.eyebrow': 'Portfolio',
    'projects.title': 'Projects & Case Studies',
    'projects.subtitle':
      'Every project transparently displays its real status (deployed, completed, developed not deployed, prototype, or concept) and my exact role.',
    'projects.searchPlaceholder': 'Search a project or stack...',
    'projects.loading': 'Loading projects...',
    'projects.emptyTitle': 'No projects match this filter',
    'projects.emptyDesc': 'Try another category or clear your search to view all published projects.',
    'projects.resetFilters': 'Reset filters',
    'projects.discover': 'Explore project',
    'projects.context': 'Context',
    'projects.back': 'Back to portfolio',
    'projects.notFound': 'Project not found',
    'projects.notFoundDesc': 'This project does not exist or is not currently published.',
    'projects.demo': 'Live demo',
    'projects.github': 'GitHub repository',
    'projects.noExternalLinks': 'External links not published',
    'projects.caseStudyBadge': 'Technical Case Study',
    'projects.status': 'Status',
    'projects.participation': 'Engagement',
    'projects.role': 'My Role',
    'projects.roleUnspecified': 'Not specified',
    'projects.fullPresentation': 'Overview',
    'projects.architecture': 'Technical Architecture',
    'projects.caseStudyTitle': 'In-Depth Case Study',
    'projects.problem': 'Problem Statement',
    'projects.objectives': 'Objectives',
    'projects.solution': 'Solution',
    'projects.gallery': 'Gallery & Screenshots',
    'projects.noGallery': 'No screenshots uploaded yet',
    'projects.features': 'Key Features',
    'projects.contributions': 'Contributions',
    'projects.technologies': 'Technologies & Tools',
    'projects.discussTitle': 'Discuss this project',
    'projects.discussDesc': 'Interested in this technical approach or a similar collaboration?',
    'projects.relatedEyebrow': 'See also',
    'projects.relatedTitle': 'Related Projects',
    'projects.seeAll': 'View all',

    // Categories
    'cat.all': 'All projects',
    'cat.web-development': 'Web Development',
    'cat.data-ai': 'Data & Artificial Intelligence',
    'cat.business-solutions': 'Business Solutions',
    'cat.ui-ux-design': 'UI/UX Design',
    'cat.prototypes-concepts': 'Prototypes & Concepts',

    // Status
    'status.deployed': 'Deployed',
    'status.completed': 'Completed',
    'status.developed-not-deployed': 'Built, not deployed',
    'status.prototype': 'Prototype',
    'status.conceptual': 'Concept',
    'status.concept-not-deployed': 'Concept, not deployed',

    // About
    'about.eyebrow': 'About',
    'about.location': 'Location',
    'about.nationality': 'Nationality',
    'about.downloadCv': 'Download Resume (PDF)',
    'about.cvSoon': 'Resume PDF available once uploaded in the CMS.',
    'about.journeyHeading': 'Background & Focus',
    'about.visionHeading': 'Professional Vision',
    'about.pedagogyHeading': 'Teaching & Defense Juries',
    'about.educationBtn': 'Education',
    'about.experienceBtn': 'Work Experience',
    'about.portfolioBtn': 'Browse portfolio',

    // Skills
    'skills.eyebrow': 'Technical Stack',
    'skills.title': 'Technical Skills',
    'skills.subtitle':
      'Clear categorization by engineering domain without arbitrary proficiency percentages or progress bars.',
    'skills.emptyTitle': 'Skills being published',
    'skills.emptyDesc': 'Skill categories and items will appear once configured in the CMS.',

    // Experience
    'exp.eyebrow': 'Career',
    'exp.title': 'Professional Experience',
    'exp.subtitle':
      'Software engineering, data management, UX/UI design, and teaching roles. Unconfirmed dates remain editable in the CMS.',
    'exp.responsibilities': 'Responsibilities',
    'exp.contributions': 'Key Contributions',
    'exp.emptyTitle': 'No experience published',
    'exp.emptyDesc': 'Professional experiences will appear here once published from the CMS.',

    // Education
    'edu.eyebrow': 'Academic Path',
    'edu.title': 'Education & Certifications',
    'edu.subtitle':
      'Only real credentials are listed here. Additional training, certifications, and seminars are managed from the CMS.',
    'edu.credential': 'View credential',
    'edu.emptyTitle': 'No education entries published',
    'edu.emptyDesc': 'Academic entries and certifications will appear here once published.',

    // Contact
    'contact.eyebrow': 'Contact',
    'contact.title': 'Let’s discuss your needs',
    'contact.subtitle':
      'Companies, recruiters, product teams, and technical partners: reach out directly using the form below.',
    'contact.infoTitle': 'Contact Details',
    'contact.location': 'Location',
    'contact.email': 'Email',
    'contact.whatsapp': 'WhatsApp',
    'contact.whatsappCta': 'Start a conversation',
    'contact.linkedin': 'LinkedIn',
    'contact.linkedinCta': 'View LinkedIn profile',
    'contact.availability': 'Availability',
    'contact.nameLabel': 'Full Name',
    'contact.namePlaceholder': 'Your name',
    'contact.emailLabel': 'Email Address',
    'contact.emailPlaceholder': 'you@company.com',
    'contact.subjectLabel': 'Subject',
    'contact.subjectPlaceholder': 'How can I help?',
    'contact.messageLabel': 'Message',
    'contact.messagePlaceholder': 'Tell me about your context, project, or opportunity...',
    'contact.send': 'Send message',
    'contact.sentTitle': 'Message sent',
    'contact.sentDesc':
      'Thank you for reaching out. Your message has been saved and I will reply soon.',
    'contact.sendAnother': 'Send another message',
    'contact.emptyInfo':
      'Direct contact details (email, WhatsApp, LinkedIn) can be managed from the CMS.',
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.fr;

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'fr' || saved === 'en') return saved;
    } catch {
      // ignore
    }
    return 'fr';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  const toggleLang = () => setLang(lang === 'fr' ? 'en' : 'fr');

  const t = (key: TranslationKey) => TRANSLATIONS[lang][key] ?? TRANSLATIONS.fr[key] ?? key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}

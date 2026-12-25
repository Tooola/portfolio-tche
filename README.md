# Portfolio Professionnel & CMS Administrable — FAYOMI Jésutola Ezéchias

Application web Full-Stack moderne, responsive et prête pour la production combinant un **portfolio éditorial haut de gamme** et un **CMS administrateur sécurisé** (`/admin`) connecté à une API REST Express et une base de données MongoDB.

## Fonctionnalités principales

### Site public
- **Accueil** : Hero éditorial avec emplacement photographie professionnelle, badge de disponibilité administrable, CTAs (projets, contact, téléchargement CV PDF), projets sélectionnés, domaines d'expertise et appel à l'action contact.
- **À propos** (`/a-propos`) : biographie, vision professionnelle, engagement pédagogique et jurys de soutenance, téléchargement du CV.
- **Formation académique** (`/formation`) : timeline extensible (diplômes, certifications, attestations, séminaires, formations).
- **Compétences techniques** (`/competences`) : présentation structurée par catégories **sans pourcentages ni barres arbitraires**.
- **Expériences professionnelles** (`/experiences`) : timeline détaillée des expériences et missions.
- **Portfolio dynamique** (`/projets` et `/projets/:slug`) : filtres par catégorie fonctionnels, recherche, pages détaillées générées par slug, galerie avec lightbox, mentions obligatoires et étude de cas technique approfondie (10 sections + schéma d'architecture) pour **OPENAI ANALYTICS**.
- **Contact** (`/contact`) : formulaire validé côté client (React Hook Form + Zod) et serveur, protection anti-spam (honeypot + rate limiting), persistance MongoDB et bouton WhatsApp flottant administrable.
- **Thèmes Dark & Light** : Dark Mode principal (`#05080F` / `#071426` / `#2563EB` / `#38BDF8`) et Light Mode, préférence conservée dans le navigateur.

### Espace d'administration CMS (`/admin`)
- Authentification sécurisée par JWT en cookies HTTP-only (`bcryptjs` 12 rounds) + protection des routes.
- Initialisation sécurisée du premier compte administrateur (`/admin/setup` ou script CLI `npm run create-admin`).
- Réinitialisation et modification de mot de passe.
- Tableau de bord avec statistiques temps réel issues de MongoDB.
- CRUD complet pour : **Projets** (brouillon/publié, mise en avant, image de couverture, galerie multi-images, éditeur enrichi), **Expériences**, **Formations**, **Compétences & catégories**, **Profil & CV PDF**, **Messages reçus** (lu/non lu/archivé/supprimé) et **Paramètres & SEO**.

## Stack technique
- **Frontend** : React 18, TypeScript, Vite, Tailwind CSS, React Router DOM, Framer Motion, Lucide React, React Hook Form, Zod, TanStack Query.
- **Backend** : Node.js, Express, TypeScript, Mongoose, JWT, Bcryptjs, Zod, Helmet, Express Rate Limit, Multer, Cloudinary (avec fallback local en développement).
- **Base de données** : MongoDB / MongoDB Atlas.
- **Tests** : Vitest + Supertest + `mongodb-memory-server`.

## Prérequis
- Node.js `>= 20`
- Un compte **MongoDB Atlas** ou une instance MongoDB locale (ou utiliser `dev:memory` pour un essai local immédiat sans configuration)
- Optionnel : compte **Cloudinary** pour le stockage média en production

## Installation & configuration

```bash
# 1. Installer les dépendances backend et frontend
npm run install:all

# 2. Copier les fichiers d'environnement
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Éditez `server/.env` avec votre `MONGODB_URI`, un `JWT_SECRET` aléatoire fort et (recommandé) vos clés Cloudinary.

## Initialisation des données et du premier administrateur

```bash
# Peupler MongoDB avec les contenus initiaux authentiques (9 projets, 6 expériences, 2 formations, 4 catégories de compétences)
npm run seed

# Créer le premier compte administrateur de façon sécurisée (interactif)
npm run create-admin
```

*(Alternative : lorsque la base ne contient aucun administrateur, accédez à `/admin/setup` muni du `ADMIN_SETUP_TOKEN` défini dans `server/.env`.)*

## Démarrage en développement

```bash
# Terminal 1 — API Express (avec MongoDB configuré dans server/.env)
npm run dev:server

# Terminal 1 (alternative sans MongoDB installé localement)
npm --prefix server run dev:memory

# Terminal 2 — Frontend Vite
npm run dev:client
```

- Site public : `http://localhost:5173`
- CMS Admin : `http://localhost:5173/admin`
- Santé API : `http://localhost:5000/api/health`

## Builds & Tests

```bash
# Vérification TypeScript complète
npm run typecheck

# Build production (server + client)
npm run build

# Tests d'intégration API + MongoDB réel
npm run test:server
```

## Documentation complémentaire
- [ARCHITECTURE.md](docs/ARCHITECTURE.md)
- [API.md](docs/API.md)
- [DEPLOYMENT.md](docs/DEPLOYMENT.md)

# Architecture Technique

## Vue d'ensemble
Le projet est organisé en monorepo séparant clairement :
- `client/` : application SPA React + TypeScript + Vite (site public et CMS `/admin`).
- `server/` : API REST Express + TypeScript connectée à MongoDB via Mongoose.
- `docs/` : documentation technique, API et déploiement.

```text
[Navigateur / Recruteur / Admin]
        │
        ▼
[Client React + Vite + TanStack Query]
        │  REST JSON + Cookies HTTP-only (credentials: include)
        ▼
[API Express + TypeScript]
   ├── Middlewares : Helmet, CORS, Rate Limit, Sanitize NoSQL, Zod, JWT Auth
   ├── Contrôleurs : Public, Auth, Admin CRUD, Media, SEO
   ├── Services    : Cloudinary / Stockage local, Email SMTP, Seed authentique
   └── Mongoose    : MongoDB / MongoDB Atlas
```

## Modèles de données (`server/src/models/`)
| Modèle | Rôle | Index / Contraintes notables |
|---|---|---|
| `Admin` | Comptes administrateurs CMS | `email` unique, `passwordHash` exclu par défaut (`select: false`) |
| `Profile` | Identité, bio, photo, CV PDF, disponibilité, expertise | `key: 'primary'` unique |
| `Project` | Projets portfolio + études de cas + couches d'architecture | `slug` unique, index `{ isPublished, displayOrder, priority }` |
| `Experience` | Expériences professionnelles et pédagogiques | `displayOrder`, `isPublished` |
| `Education` | Diplômes, certifications, attestations, séminaires | `category`, `displayOrder` |
| `SkillCategory` | Catégories de compétences | `slug` unique |
| `Skill` | Compétences rattachées à une catégorie | `category` (ObjectId → `SkillCategory`) |
| `ContactMessage` | Messages envoyés depuis `/contact` | `status` (`unread` / `read` / `archived`), `createdAt` |
| `SiteSettings` | SEO global, thème par défaut, réseaux, WhatsApp | `key: 'global'` unique |
| `MediaAsset` | Registre des fichiers uploadés (Cloudinary / local) | `publicId` unique |

## Sécurité applicative
- **Authentification** : JWT signé (`HS256`) stocké dans un cookie `HttpOnly`, `SameSite`, `Secure` en production (et support du header `Authorization: Bearer` pour tests/API).
- **Mots de passe** : hachage `bcryptjs` avec 12 rounds.
- **Bootstrap admin sécurisé** : `/api/admin/auth/setup` n'est actif que si la collection `Admin` est vide et exige `ADMIN_SETUP_TOKEN` (en production, `npm run create-admin` est également disponible).
- **Validation & durcissement** : schémas Zod sur toutes les entrées, nettoyage anti-injection NoSQL (`$`, `__proto__`), `helmet`, allowlist CORS avec `credentials: true`, rate limiting dédié pour `/api/admin/auth`, `/api/contact` et les uploads.
- **Médias** : filtrage strict des types MIME et des tailles (images max 8 Mo, CV PDF max 12 Mo) + protection contre la traversée de répertoire lors de la suppression locale.
- **Anti-spam** : champ honeypot invisible + limitation de débit horaire sur `POST /api/contact`.

## Gestion des médias
En production, configurez les variables `CLOUDINARY_*` dans `server/.env` : les images sont automatiquement optimisées (`quality: 'auto'`, `fetch_format: 'auto'`, largeur max `1920px`). En développement local sans clés Cloudinary, le service bascule proprement sur un stockage disque sécurisé dans `server/uploads/` servi via `/uploads`.

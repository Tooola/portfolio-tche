# Documentation de l'API REST

URL de base locale : `http://localhost:5000/api`

Toutes les réponses suivent le format :
```json
{ "success": true, "data": { ... }, "message": "..." }
```

## Santé & SEO (hors `/api`)
| Méthode | Route | Description |
|---|---|---|
| `GET` | `/api/health` | État de l'API et de la connexion MongoDB |
| `GET` | `/sitemap.xml` | Sitemap XML dynamique généré à partir des projets publiés |
| `GET` | `/robots.txt` | Règles d'indexation (bloque `/admin` et `/api/admin`) |

## Routes publiques
| Méthode | Route | Description |
|---|---|---|
| `GET` | `/api/bootstrap` | Profil, paramètres globaux et projets mis en avant |
| `GET` | `/api/projects` | Projets publiés (query : `category`, `featured`, `search`) |
| `GET` | `/api/projects/:slug` | Détail d'un projet publié + projets similaires |
| `GET` | `/api/experiences` | Expériences publiées triées par ordre d'affichage |
| `GET` | `/api/education` | Formations et certifications publiées |
| `GET` | `/api/skills` | Catégories de compétences avec leurs compétences |
| `GET` | `/api/profile` | Profil professionnel public |
| `GET` | `/api/settings` | Paramètres globaux et métadonnées SEO |
| `POST` | `/api/contact` | Enregistrement d'un message de contact (rate limited + honeypot) |

## Authentification administrateur (`/api/admin/auth`)
| Méthode | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/setup-status` | Non | Indique si le premier compte admin reste à créer |
| `POST` | `/setup` | Non | Crée le premier admin (verrouillé dès qu'un admin existe) |
| `POST` | `/login` | Non | Authentifie l'admin et pose le cookie JWT HTTP-only |
| `POST` | `/logout` | Non | Efface le cookie de session |
| `POST` | `/forgot-password` | Non | Génère un jeton SHA-256 temporaire (30 min) |
| `POST` | `/reset-password` | Non | Met à jour le mot de passe à partir du jeton |
| `GET` | `/me` | Oui | Retourne l'administrateur connecté |
| `POST` | `/change-password` | Oui | Change le mot de passe de l'admin connecté |

## Routes CMS protégées (`/api/admin`)
Toutes les routes ci-dessous requièrent une session authentifiée (`requireAuth`).

- **Dashboard** : `GET /dashboard`
- **Projets** : `GET /projects`, `GET /projects/:id`, `POST /projects`, `PUT /projects/:id`, `PATCH /projects/:id`, `DELETE /projects/:id`
- **Expériences** : `GET /experiences`, `POST /experiences`, `PUT /experiences/:id`, `DELETE /experiences/:id`
- **Formations** : `GET /education`, `POST /education`, `PUT /education/:id`, `DELETE /education/:id`
- **Compétences** : `GET /skills`, `POST/PUT/DELETE /skill-categories(/:id)`, `POST/PUT/DELETE /skills(/:id)`
- **Profil** : `GET /profile`, `PUT /profile`
- **Messages** : `GET /messages?status=...`, `PATCH /messages/:id/status`, `DELETE /messages/:id`
- **Paramètres** : `GET /settings`, `PUT /settings`
- **Médias** : `GET /media`, `POST /media/image` (`file`), `POST /media/gallery` (`files[]`), `POST /media/cv` (`file` PDF), `DELETE /media` (`{ publicId }`)

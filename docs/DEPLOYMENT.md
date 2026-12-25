# Guide de Déploiement en Production — Render (API) + Netlify (Frontend)

Ce guide utilise **Render** pour le backend Express et **Netlify** pour le frontend React/Vite, avec un **proxy Netlify `/api/*` → Render** afin que les cookies HTTP-only du CMS restent **100 % first-party** (aucun blocage Safari / Chrome / mobile).

## 0. Préparation Git & Sécurité
1. Vérifiez que **aucun fichier `.env`** n'est commité (ils sont déjà ignorés par [.gitignore](../.gitignore)).
2. Poussez le projet sur un dépôt **GitHub** (public ou privé) :
   ```powershell
   git init
   git add .
   git commit -m "Initial portfolio CMS production build"
   git branch -M main
   git remote add origin https://github.com/<votre-compte>/<votre-depot>.git
   git push -u origin main
   ```
3. **Rotation des clés** : avant la mise en ligne, régénérez le mot de passe de votre utilisateur MongoDB Atlas et votre API Secret Cloudinary.
4. **MongoDB Atlas → Network Access** : autorisez `0.0.0.0/0` (ou les plages IP sortantes de Render) pour que Render puisse se connecter au cluster.
5. **Nom de base Atlas** : dans `MONGODB_URI`, assurez-vous d'avoir `/fayomi_portfolio` (ou gardez `/test` si vous souhaitez conserver exactement vos données déjà seedées en local).

---

## 1. Déployer le Backend API sur **Render**
Le fichier [render.yaml](../render.yaml) est prêt pour un déploiement en 1 clic (**Blueprint**) ou manuel :

### Configuration manuelle (si vous préférez ne pas passer par Blueprint)
- **Type** : Web Service
- **Runtime** : Node
- **Root Directory** : `server`
- **Build Command** : `npm install --include=dev && npm run build`
  *(le flag `--include=dev` est indispensable car `NODE_ENV=production` ignore sinon TypeScript lors du build)*
- **Start Command** : `npm start`
- **Health Check Path** : `/api/health`

### Variables d'environnement Render
| Variable | Valeur |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | `5000` |
| `MONGODB_URI` | Votre URI MongoDB Atlas (`mongodb+srv://...`) |
| `CLOUDINARY_URL` | `cloudinary://<API_KEY>:<API_SECRET>@<CLOUD_NAME>` *(API_KEY numérique en premier !)* |
| `CLOUDINARY_FOLDER` | `fayomi-portfolio` |
| `JWT_SECRET` | Chaîne aléatoire longue (générée par Render ou `openssl rand -hex 48`) |
| `ADMIN_SETUP_TOKEN` | Jeton secret unique (sert uniquement si la base n'a pas encore d'admin) |
| `CLIENT_URL` | `https://<votre-site>.netlify.app` *(ajoutez aussi votre domaine perso séparé par une virgule si vous en avez un)* |
| `PUBLIC_SITE_URL` | `https://<votre-site>.netlify.app` |
| `COOKIE_SECURE` | `true` |
| `COOKIE_SAME_SITE` | `lax` *(grâce au proxy Netlify `/api/*`)* |

Une fois déployé, notez l'URL Render (ex. `https://fayomi-portfolio-api.onrender.com`) et testez :
`https://<votre-api>.onrender.com/api/health` → doit renvoyer `"database": "connected"`.

*(Si vous utilisez une nouvelle base vide sur Atlas, exécutez une seule fois dans le Shell Render : `npm run seed` puis `npm run create-admin`.)*

---

## 2. Déployer le Frontend sur **Netlify**
1. Avant de déployer (ou juste après avoir obtenu l'URL Render), remplacez `https://fayomi-portfolio-api.onrender.com` dans [netlify.toml](../netlify.toml) par votre **vraie URL Render**, puis `git commit` + `git push`.
2. Sur Netlify → **Add new site → Import an existing project** → sélectionnez votre dépôt GitHub.
3. Netlify détecte automatiquement [netlify.toml](../netlify.toml) :
   - **Base directory** : `client`
   - **Build command** : `npm run build`
   - **Publish directory** : `dist`
4. Ajoutez la variable d'environnement Netlify :
   - `VITE_API_URL` = `/api`
   - `VITE_SITE_URL` = `https://<votre-site>.netlify.app`
5. Déployez le site !
6. Retournez dans **Render → Environment** pour mettre à jour `CLIENT_URL` et `PUBLIC_SITE_URL` avec l'URL exacte Netlify si elle diffère.

---

## 3. Vérifications après mise en ligne
- `https://<votre-site>.netlify.app/` charge le Hero (avec la bannière saisonnière active) et les 9 projets illustrés Cloudinary.
- `https://<votre-site>.netlify.app/projets/openai-analytics` fonctionne même après un rechargement complet (F5).
- `https://<votre-site>.netlify.app/sitemap.xml` et `/robots.txt` répondent correctement via le proxy Render.
- `https://<votre-site>.netlify.app/admin` permet de se connecter (cookie HTTP-only first-party), d'ajouter/modifier un projet, d'uploader une image Cloudinary et de lire un message envoyé via `/contact`.

> **Astuce Render Free Tier** : le plan gratuit met l'API en veille après 15 min d'inactivité (premier appel ~30 s au réveil). Un simple ping gratuit (ex. UptimeRobot toutes les 10–14 min sur `/api/health`) évite la mise en veille.

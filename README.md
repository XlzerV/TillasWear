# TillasWear

Boutique e-commerce streetwear algérienne bilingue (français / arabe RTL), inspirée de la culture amazighe et de l'identité algérienne.

- **Vitrine** : Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, next-intl.
- **Base de données** : Prisma (SQLite en local, PostgreSQL en production).
- **Paiement** : paiement à la livraison (COD), livraison dans les 58 wilayas.
- **Admin** : catalogue, collections, commandes, frais de livraison, newsletter, paramètres.

---

## 1. Démarrage rapide

### Prérequis

- Node.js 20 ou supérieur
- npm 10 ou supérieur

### Installation

```bash
npm install
cp .env.example .env      # Windows : copy .env.example .env
npm run db:setup          # crée la base SQLite + compte admin + 58 wilayas
npm run dev
```

Ouvrez ensuite :

- Boutique : http://localhost:3000 (redirige vers `/fr`)
- Admin : http://localhost:3000/admin/login

### Identifiants admin par défaut

```
Email    : siah@tillaswear.com
Password : AWN2959
```

> Changez `ADMIN_EMAIL` et `ADMIN_PASSWORD` dans `.env` **avant** la première installation,
> ou relancez `npm run db:seed` après modification. En production, utilisez un mot de passe fort.

---

## 2. Variables d'environnement

Copiez `.env.example` vers `.env` (ou `.env.local`) et renseignez :

| Variable | Obligatoire | Description |
| --- | --- | --- |
| `DATABASE_URL` | oui | URL PostgreSQL **poolée** (Supabase « Transaction pooler », port 6543, `?pgbouncer=true&connection_limit=1`). |
| `DIRECT_URL` | oui | URL PostgreSQL **directe / session pooler** (port 5432), utilisée par Prisma pour `db push` / migrations. |
| `AUTH_SECRET` | oui | Chaîne aléatoire longue (`openssl rand -base64 32`) signant le cookie admin. |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | oui | Compte créé/actualisé par `npm run db:seed`. |
| `NEXT_PUBLIC_SITE_URL` | oui | URL publique du site, sans slash final (utilisée pour SEO, sitemap, emails). |
| `RESEND_API_KEY` | non | Envoi des emails de commande via Resend. |
| `MAIL_FROM` | non | Expéditeur email, ex. `TillasWear <commandes@tillaswear.com>`. |
| `OWNER_EMAIL` | non | Destinataire des emails si `settings.ownerEmail` est vide. |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` | non | Notification Telegram des commandes (peut aussi être saisi dans les paramètres admin). |
| `BLOB_READ_WRITE_TOKEN` | non | Upload d'images vers Vercel Blob (non branché par défaut, voir §8). |

> `AUTH_SECRET` est **obligatoire en production** : sans lui, l'application refuse de signer les sessions.

---

## 3. Scripts

| Commande | Description |
| --- | --- |
| `npm run dev` | Serveur de développement. |
| `npm run build` | Build de production. |
| `npm start` | Serveur de production (après build). |
| `npm run db:generate` | Génère le client Prisma. |
| `npm run db:push` | Applique le schéma à la base. |
| `npm run db:seed` | Crée/actualise l'admin, les paramètres et les 58 frais de livraison. |
| `npm run db:setup` | `db:push` + `db:seed`. |
| `npm run db:studio` | Ouvre Prisma Studio. |

---

## 4. Structure du projet

```
app/
  (site)/[locale]/          # Vitrine localisée FR/AR
    page.tsx                # Accueil
    boutique/               # Boutique + filtres
    produit/[slug]/         # Fiche produit
    panier/                 # Panier
    checkout/               # Commande COD
    commande/[orderNumber]/ # Confirmation
    a-propos/               # À propos + mentions légales
  (admin)/admin/            # Back-office (hors routing i18n)
    (dashboard)/            # Pages protégées + server actions
    login/                  # Connexion
  api/                      # Checkout, newsletter, auth admin, exports CSV
components/                 # UI site, panier, admin
lib/                        # Prisma, auth, settings, store, validation, data wilayas
messages/                   # Traductions fr.json / ar.json
prisma/                     # schema.prisma + seed.ts
public/images/              # Visuels éditoriaux locaux
```

### Choix d'architecture

- **Layouts racine séparés** : `app/(site)/[locale]` et `app/(admin)`. L'admin n'est pas localisé.
- **Middleware** : uniquement le middleware next-intl ; `/admin` et `/api` sont exclus.
- **Auth admin** : cookie JWT HttpOnly (`tw_admin`), vérifié dans le layout du dashboard et dans chaque server action / route admin.
- **Prix recalculés côté serveur** au checkout : jamais de confiance aux montants envoyés par le client.

---

## 5. Première mise en ligne du catalogue

Aucun produit n'est préchargé : la boutique affiche un état « Bientôt disponible ».

1. Connectez-vous à `/admin/login`.
2. **Produits → Nouveau produit** :
   - nom FR (+ nom AR optionnel), slug (auto si vide), descriptions FR/AR ;
   - catégorie (liste proposée ou libre) ;
   - prix en DA, prix barré optionnel, stock ;
   - tailles (standard + personnalisées) et couleurs ;
   - **au moins une image** (upload local ou URL externe) ;
   - visibilité et mise en avant.
3. Enregistrez : le produit apparaît immédiatement sur `/fr/boutique`.

### Collections (accueil)

**Collections → Nouvelle collection** : titre FR/AR, description, visuel, position, visibilité et produit associé. La première collection visible (position la plus basse) est mise en avant sur la page d'accueil.

### Commandes

**Commandes** : filtres par statut (`Nouvelle`, `Confirmée`, `Expédiée`, `Livrée`, `Retournée`, `Annulée`), recherche par numéro/nom/téléphone, détail avec contact WhatsApp, articles et mise à jour du statut. Export CSV disponible.

### Livraison

**Livraison** : tarif domicile / bureau par wilaya, activation par wilaya. `0 DA` = livraison gratuite. Les wilayas sans tarif utilisent les valeurs par défaut des paramètres.

### Paramètres

**Paramètres** : bandeau d'annonce FR/AR, seuil de livraison gratuite, WhatsApp, contacts, réseaux sociaux, pixels Facebook/TikTok, Telegram, SEO, tarifs par défaut. Tout est appliqué immédiatement côté vitrine.

### Newsletter

**Newsletter** : liste des abonnés, suppression et export CSV.

---

## 6. Paiement et livraison

- Paiement **cash à la livraison uniquement** (aucun prépaiement).
- Formulaire invité : nom complet, téléphone algérien `05/06/07XXXXXXXX`, wilaya + commune dépendante (58 wilayas, 1 541 communes), adresse, type de livraison, notes.
- Frais calculés côté serveur selon la wilaya et le mode choisi.
- Livraison offerte à partir du nombre d'articles défini dans les paramètres (3 par défaut).
- Le stock est décrémenté dans une transaction ; les variantes (taille/couleur) et la commune sont revalidées côté serveur.
- Numéro de commande : `TW-YYYYMMDD-XXXXXX`.
- Rate limiting en mémoire sur le checkout et la newsletter.

---

## 7. Base de données PostgreSQL (Supabase)

Le projet utilise **PostgreSQL** (Supabase) en production. Le schéma est déjà configuré :

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

1. Dans Supabase → **Project Settings → Database → Connection string**, copiez :
   - la chaîne **Transaction pooler** (port `6543`) → `DATABASE_URL`, en ajoutant `?pgbouncer=true&connection_limit=1` ;
   - la chaîne **Session pooler** ou **Direct connection** (port `5432`) → `DIRECT_URL`.

   ```env
   DATABASE_URL="postgresql://postgres.<ref>:<motdepasse>@aws-1-<region>.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"
   DIRECT_URL="postgresql://postgres.<ref>:<motdepasse>@aws-1-<region>.pooler.supabase.com:5432/postgres"
   ```

   > Si le mot de passe contient des caractères spéciaux, encodez-le dans l'URL (`@` → `%40`, etc.).
   > Le pooler IPv4 est préférable : l'hôte `db.<ref>.supabase.co` est parfois IPv6 uniquement.

2. Créez les tables et le jeu de données de départ (une seule fois) :

   ```bash
   npx prisma db push
   npm run db:seed
   ```

3. Régénérez le client si nécessaire : `npm run db:generate`.

> `prisma db push` utilise `DIRECT_URL` ; l'application utilise `DATABASE_URL` (poolée) à l'exécution.
> Pour un historique de migrations versionné, remplacez `db push` par `prisma migrate dev` / `prisma migrate deploy`.

---

## 8. Déploiement sur Vercel

1. Poussez le dépôt sur GitHub/GitLab.
2. Sur Vercel : **Add New → Project → Import** le dépôt (framework détecté : Next.js).
3. Renseignez les variables d'environnement (Production **et** Preview) :

   | Variable | Valeur |
   | --- | --- |
   | `DATABASE_URL` | URL Transaction pooler Supabase (6543, `?pgbouncer=true&connection_limit=1`) |
   | `DIRECT_URL` | URL Session pooler / directe Supabase (5432) |
   | `AUTH_SECRET` | chaîne aléatoire longue (`openssl rand -base64 32`) |
   | `ADMIN_EMAIL` | `siah@tillaswear.com` |
   | `ADMIN_PASSWORD` | mot de passe admin |
   | `NEXT_PUBLIC_SITE_URL` | `https://votre-domaine.vercel.app` (sans slash final) |

4. Build command : `npm run build` (exécute `prisma generate && next build`). Install : `npm install`.
5. Déployez, puis ouvrez `/admin/login` avec `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
6. Après le premier déploiement, mettez `NEXT_PUBLIC_SITE_URL` à l'URL réelle et redéployez (valeur intégrée au build).

> Le seed (`npm run db:seed`) se lance une fois depuis votre machine pointée sur la base de production — il n'est pas exécuté à chaque déploiement.

### Images uploadées

L'upload admin écrit dans `public/uploads`. **Sur Vercel, le système de fichiers est éphémère** : les fichiers uploadés ne persistent pas entre les déploiements. Deux options :

- utiliser des **URLs externes** (champ prévu dans le formulaire produit/collection) ;
- brancher un stockage objet (Vercel Blob, S3, Cloudinary) dans `collectImages()` (`app/(admin)/admin/(dashboard)/actions.ts`) en utilisant `BLOB_READ_WRITE_TOKEN`.

### Rate limiting

Le rate limiting est **en mémoire** : il convient à une instance unique. Pour un déploiement multi-instances/serverless à fort trafic, remplacez `lib/rate-limit.ts` par Redis (Upstash) ou une table en base.

---

## 9. Notifications de commande

Deux canaux, indépendants et optionnels :

- **Email (Resend)** : définir `RESEND_API_KEY` et `MAIL_FROM`; le destinataire est `ownerEmail` des paramètres.
- **Telegram** : token + chat ID dans les paramètres admin ou via `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID`.

Les notifications sont envoyées en tâche de fond (`Promise.allSettled`) : un échec n'annule jamais la commande.

---

## 10. SEO & accessibilité

- `generateMetadata` localisé, canonical + alternates `fr`/`ar`.
- Open Graph / Twitter Cards avec image `public/images/og.jpg`.
- JSON-LD `ClothingStore`.
- `app/sitemap.ts` (pages statiques + produits visibles) et `app/robots.ts` (admin/API exclus).
- HTML `lang`/`dir` corrects, focus visibles, labels de formulaires, navigation clavier, `prefers-reduced-motion`.
- Polices auto-hébergées via `@fontsource` (Archivo Black, Inter, Noto Sans Arabic).

---

## 11. Sécurité

- Mots de passe admin hachés (bcrypt, 12 rounds).
- Session JWT HttpOnly, SameSite=Lax, `Secure` en production, expiration 7 jours.
- Validation Zod côté serveur (produits, collections, paramètres, checkout, newsletter).
- Recalcul serveur des prix, frais et stock ; validation de la commune et des variantes.
- Rate limiting sur les endpoints publics.
- Routes `/admin` et `/api` exclues de l'indexation (`robots.txt`) et du middleware i18n.

---

## 12. Dépannage

| Problème | Solution |
| --- | --- |
| `@prisma/client did not initialize` | `npm run db:generate` puis redémarrer. |
| La base est vide / erreur `no such table` | `npm run db:setup`. |
| Connexion admin refusée | Vérifier `.env`, relancer `npm run db:seed`. |
| Les images uploadées disparaissent sur Vercel | Utiliser des URLs externes ou un stockage objet (§8). |
| Erreur `AUTH_SECRET must be set` en production | Définir une valeur longue et aléatoire. |
| Sitemap vide pour les produits | Vérifier qu'au moins un produit est `visible`. |

---

## Licence

Projet privé TillasWear. Tous droits réservés.

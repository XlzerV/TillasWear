# TillasWear

Boutique e-commerce streetwear algérienne trilingue (français / english / العربية RTL), inspirée de la culture amazighe et de l'identité algérienne.

- **Vitrine** : Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, next-intl.
- **Base de données** : Prisma + PostgreSQL (Supabase), 69 wilayas (loi 26-06).
- **Paiement** : paiement à la livraison (COD).
- **Admin** : catalogue, collections, commandes, frais de livraison, newsletter, paramètres, 2FA TOTP, rôles et journal d'audit.

---

## 1. Démarrage rapide

### Prérequis

- Node.js 20 ou supérieur
- npm 10 ou supérieur

### Installation

```bash
npm install
cp .env.example .env.local   # Windows : copy .env.example .env.local
npm run db:setup             # crée les tables + compte admin + 69 wilayas
npm run dev
```

Ouvrez ensuite :

- Boutique : http://localhost:3000 (redirige vers `/fr`)
- Admin : http://localhost:3000/admin/login

### Identifiants admin

Le compte admin est créé/mis à jour par `npm run db:seed` à partir de `ADMIN_EMAIL` et
`ADMIN_PASSWORD` (`siah@tillaswear.com` et `AWN2959` par défaut en local).
Changez-les dans `.env` / `.env.local` **avant** le seed, ou relancez `npm run db:seed`,
puis activez la 2FA dans `/admin/securite`.

---

## 2. Variables d'environnement

Copiez `.env.example` vers `.env` (ou `.env.local`) et renseignez :

| Variable | Obligatoire | Description |
| --- | --- | --- |
| `DATABASE_URL` | oui | URL PostgreSQL **poolée** (Supabase « Transaction pooler », port 6543, `?pgbouncer=true&connection_limit=1`). |
| `DIRECT_URL` | oui | URL PostgreSQL **directe / session pooler** (port 5432), utilisée par Prisma pour `db push` / migrations. |
| `AUTH_SECRET` | oui | Chaîne aléatoire ≥ 32 caractères (`openssl rand -base64 32`) signant les challenges TOTP. |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | oui | Compte OWNER créé/actualisé par `npm run db:seed` (mot de passe Argon2id). |
| `NEXT_PUBLIC_SITE_URL` | oui | URL publique du site, sans slash final (utilisée pour SEO, sitemap, emails). |
| `TURNSTILE_SECRET_KEY` | non | Clé secrète Cloudflare Turnstile ; si vide, la vérification est désactivée proprement. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | non | Clé publique Turnstile ; rend le widget sur login, checkout, suivi et newsletter. |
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
| `npm run db:seed` | Crée/actualise l'admin, les paramètres et les 69 frais de livraison. |
| `npm run db:setup` | `db:push` + `db:seed`. |
| `npm run db:studio` | Ouvre Prisma Studio. |

---

## 4. Structure du projet

```
app/
  (site)/[locale]/          # Vitrine localisée FR/EN/AR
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
messages/                   # Traductions fr.json / en.json / ar.json
prisma/                     # schema.prisma + seed.ts
public/brand/               # Visuels de marque (background.jpg, hero-bg.jpg, hoodies)
```

### Choix d'architecture

- **Layouts racine séparés** : `app/(site)/[locale]` et `app/(admin)`. L'admin n'est pas localisé.
- **Middleware** : next-intl + CSP stricte à nonce par requête et en-têtes de sécurité ; `/admin` et `/api` sont exclus du routage i18n mais reçoivent les en-têtes.
- **Auth admin** : jeton opaque à 256 bits stocké haché (SHA-256) en base (`admin_sessions`), cookie `__Host-` HttpOnly/Secure/SameSite=Lax 12 h, CSRF double-submit, Argon2id, verrouillage après 5 échecs (15 min), 2FA TOTP optionnelle, sessions révocables.
- **Rôles** : `OWNER`, `STAFF`, `SUPPORT` (`lib/rbac.ts`), vérifiés dans le layout, les server actions et les exports.
- **Prix recalculés côté serveur** au checkout : jamais de confiance aux montants envoyés par le client.

---

## 5. Catalogue (drop DJURDJURA 01)

Le seed crée la collection `DJURDJURA 01` et deux hoodies (`Black-Green-Yellow`, `Black-Gold`) à `6 500 DA`, avec la finition DTF (`+500 DA`). Le supplément global se règle dans **Paramètres** ; chaque produit peut activer/désactiver le choix DTF et surcharger son supplément dans **Produits → Modifier**.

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

**Commandes** : filtres par statut (`Nouvelle`, `Confirmée`, `Expédiée`, `Livrée`, `Retournée`, `Annulée`), recherche par numéro/nom/téléphone, détail avec contact WhatsApp, articles et mise à jour du statut (réajustement transactionnel du stock). Export CSV réservé aux `OWNER`.

### Livraison

**Livraison** : tarif domicile / bureau par wilaya, activation par wilaya. `0 DA` = livraison gratuite. Les wilayas sans tarif utilisent les valeurs par défaut des paramètres.

### Paramètres

**Paramètres** : bandeau d'annonce FR/AR, seuil de livraison gratuite, WhatsApp, contacts, réseaux sociaux, pixels Facebook/TikTok, Telegram, SEO, tarifs par défaut. Tout est appliqué immédiatement côté vitrine.

### Newsletter

**Newsletter** : liste des abonnés, suppression et export CSV.

---

## 6. Paiement et livraison

- Paiement **cash à la livraison uniquement** (aucun prépaiement).
- Formulaire invité : nom complet, téléphone algérien `05/06/07XXXXXXXX`, wilaya + commune dépendante (69 wilayas), adresse, type de livraison, notes.
- Frais calculés côté serveur selon la wilaya (avec `parentWilayaCode` pour les wilayas 59–69) et le mode choisi.
- Livraison offerte à partir du nombre d'articles défini dans les paramètres (3 par défaut).
- Le stock est décrémenté dans une transaction ; les variantes (taille/couleur) et la commune sont revalidées côté serveur.
- Numéro de commande : `TW-YYYYMMDD-XXXXXX`.
- Rate limiting en base de données + Turnstile (si configuré) sur checkout, newsletter, suivi et login admin.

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
   | `ADMIN_EMAIL` | admin |
   | `ADMIN_PASSWORD` | mot de passe admin |
   | `NEXT_PUBLIC_SITE_URL` | `https://votre-domaine.vercel.app` (sans slash final) |
   | `TURNSTILE_SECRET_KEY` / `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Clés Cloudflare Turnstile (recommandé en production) |

4. Build command : `npm run build` (exécute `prisma generate && next build`). Install : `npm install`.
5. Déployez, puis ouvrez `/admin/login` avec `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
6. Après le premier déploiement, mettez `NEXT_PUBLIC_SITE_URL` à l'URL réelle et redéployez (valeur intégrée au build).

> Le seed (`npm run db:seed`) se lance une fois depuis votre machine pointée sur la base de production — il n'est pas exécuté à chaque déploiement.

### Images uploadées

En local, l'upload admin écrit dans `public/uploads`. **Sur Vercel, le système de fichiers est éphémère** : `collectImages()` utilise donc automatiquement **Vercel Blob** dès que `BLOB_READ_WRITE_TOKEN` est défini.

Pour activer l'upload en production :

1. Vercel → **Storage → Create Database/Store → Blob → Create Store** (ou `vercel blob`).
2. Vercel ajoute automatiquement `BLOB_READ_WRITE_TOKEN` au projet ; vérifiez-le dans **Settings → Environment Variables** (Production + Preview).
3. Redéployez. Les images uploadées sont alors persistées et servies via `*.public.blob.vercel-storage.com` (domaine autorisé dans `next.config.ts`).

Sans ce token, l'admin affiche une erreur explicite et vous pouvez toujours coller des **URLs d'images externes** dans le champ prévu du formulaire produit/collection.

### Rate limiting

Le rate limiting est **stocké en base** (`rate_limits`, fenêtre fixe atomique) : il est partagé entre toutes les instances serverless. Si la base est momentanément indisponible, il dégrade en fail-open pour préserver la disponibilité.

---

## 9. Notifications de commande

Deux canaux, indépendants et optionnels :

- **Email (Resend)** : définir `RESEND_API_KEY` et `MAIL_FROM`; le destinataire est `ownerEmail` des paramètres.
- **Telegram** : token + chat ID dans les paramètres admin ou via `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID`.

Les notifications sont envoyées en tâche de fond (`Promise.allSettled`) : un échec n'annule jamais la commande.

---

## 10. SEO & accessibilité

- `generateMetadata` localisé, canonical + alternates `fr`/`en`/`ar`.
- Open Graph / Twitter Cards avec image `public/brand/hero-bg.jpg`.
- JSON-LD `Product` (devise `DZD`) et `ClothingStore`.
- `app/sitemap.ts` (pages statiques + produits visibles) et `app/robots.ts` (admin/API exclus).
- HTML `lang`/`dir` corrects, focus visibles, labels de formulaires, navigation clavier, `prefers-reduced-motion`.
- Polices auto-hébergées via `@fontsource` (Archivo Variable `wdth` 125, Inter, Noto Sans Arabic).

---

## 11. Sécurité

- Mots de passe admin hachés en **Argon2id** (`@node-rs/argon2`, paramètres OWASP) avec verrouillage après 5 échecs (15 min) et hachage factice en temps constant.
- Sessions opaques en base (`admin_sessions`, jeton SHA-256), cookie `__Host-` HttpOnly/Secure/SameSite=Lax 12 h, CSRF double-submit, révocation globale via `sessionVersion`.
- **2FA TOTP** (RFC 6238, fenêtre ±1 pas) configurable dans `/admin/securite` et exigée à la connexion si activée.
- **RBAC** (`OWNER`, `STAFF`, `SUPPORT`) contrôlé dans le layout admin, les server actions et les exports CSV.
- Validation Zod centralisée (`lib/validation.ts`) et requêtes Prisma-only.
- **CSP stricte à nonce par requête** + en-têtes de durcissement (`middleware.ts`, `next.config.ts`), nonce transmis aux scripts inline et au widget Turnstile.
- **Rate limiting persistant** en base (`rate_limits`) + Cloudflare Turnstile sur login, checkout, suivi et newsletter.
- Journal d'audit (`audit_logs`) consultable dans `/admin/journal`.
- Recalcul serveur des prix (produit + supplément DTF), frais et stock ; validation de la commune et des variantes.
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

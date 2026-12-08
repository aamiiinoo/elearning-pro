# Guide de présentation — E-Learning

La présentation est une **démonstration du site** : le professeur regarde l'application fonctionner, il ne pose pas de questions sur le code. Ce guide contient donc d'abord tout ce qu'il faut pour une démo sans accroc :

1. la préparation (la veille et 15 minutes avant) ;
2. le scénario de démo, clic par clic, avec les phrases à dire ;
3. les questions probables sur le **fonctionnement** du site ;
4. que faire si quelque chose ne marche pas pendant la démo.

Les explications techniques (dossiers, trajet d'une requête, questions sur le code) sont à la fin, en **annexe**, pour la culture générale.

---

## 1. Préparation

### La veille

- [ ] Faire une répétition complète du scénario ci-dessous, chronomètre en main (objectif : 10 minutes).
- [ ] Vérifier que le dépôt est à jour : `git pull`.
- [ ] Décider qui parle à quel moment si vous êtes plusieurs (par exemple : une personne par rôle).

### 15 minutes avant

1. Démarrer **MySQL** dans le panneau XAMPP.
2. Terminal 1 (API) :
   ```
   cd C:\dev\FullStack\elearning-pro\backend
   php artisan migrate:fresh --seed
   php artisan serve
   ```
   `migrate:fresh --seed` remet les données de démo à neuf : tout ce qui a été modifié pendant les répétitions disparaît.
3. Terminal 2 (site) :
   ```
   cd C:\dev\FullStack\elearning-pro\frontend
   npm run dev
   ```
4. Ouvrir http://localhost:5173 dans le navigateur, **plus une fenêtre de navigation privée** (Ctrl + Maj + N) pour l'étape « compte désactivé ».
5. Si un compte était resté connecté avant la remise à zéro : se déconnecter et se reconnecter.
6. Zoom du navigateur à 100 % ou 110 % pour que le projecteur soit lisible. Fermer les onglets et notifications inutiles.

### Les comptes (mot de passe : `password` pour tous)

Sur la page **Connexion**, la boîte **« Comptes de démo »** remplit le formulaire en un clic. Elle n'existe qu'en mode développement.

| Rôle | E-mail | Nom affiché | Ce qu'il a déjà |
|---|---|---|---|
| Étudiante | `etudiant@elearning.test` | Sara Idrissi | HTML/CSS **terminée**, JavaScript à **50 %**, Python à 17 % |
| Formateur | `formateur@elearning.test` | Youssef El Amrani | 3 formations publiées + React **en attente** de validation |
| Admin | `admin@elearning.test` | Administrateur | Tout le site |
| Étudiant (à désactiver) | `omar.tazi@elearning.test` | Omar Tazi | Quelques inscriptions |

---

## 2. Scénario de démonstration (10 minutes)

Chaque étape : **ce qu'on clique**, puis **ce qu'on dit** (en italique).

### Étape 1 — Le visiteur (1 min 30)

1. Page d'**Accueil** : faire défiler (chiffres clés, catégories qui défilent, formations populaires, « Comment ça marche », avis, formateurs, FAQ).
   *« E-Learning est une plateforme de formation en ligne avec trois rôles : étudiant, formateur et administrateur. Tous les chiffres et avis de l'accueil viennent de la base de données. »*
2. Cliquer **« Toutes les formations »** → **Catalogue**. Taper « java » dans la recherche puis Entrée, puis filtrer la catégorie **Développement web** et le niveau **Débutant**.
   *« Le catalogue n'affiche que les formations validées par l'administrateur. On peut chercher, filtrer et trier. »*
3. Ouvrir **« Les bases du HTML et du CSS »**.
   *« Sans compte, on voit la description, le programme, le formateur et les avis, mais les leçons sont verrouillées : il faut s'inscrire. »*

### Étape 2 — L'étudiante Sara (3 min)

1. **Connexion** → boîte « Comptes de démo » → **Étudiant**.
2. **Tableau de bord** : montrer les chiffres, puis cliquer **« Reprendre l'apprentissage »**.
   *« Le site se souvient de la dernière leçon ouverte : l'étudiante reprend exactement où elle s'était arrêtée. »*
3. Barre latérale → **Mes formations**.
   *« HTML/CSS est terminée à 100 %, JavaScript est en cours à 50 %. »*
4. Ouvrir **JavaScript moderne pour débutants** → leçon 1 **« Variables et types de données »** → carte **Support PDF** → **« Lire ici »**, puis **« Télécharger »**.
   *« Une leçon peut contenir du texte, une vidéo YouTube et un fichier PDF. Le PDF n'est accessible qu'aux étudiants inscrits. »*
5. Aller à la leçon 4 (**« Tableaux et objets »**) avec la barre latérale « Programme » → **« Marquer comme terminée »**.
   *« La progression passe de 50 % à 67 % et la leçon est cochée dans le programme. À 100 %, la formation devient "Terminée". »*
6. Barre latérale → **Catalogue** → ouvrir **« Les fondamentaux du design d'interface »** → **« S'inscrire »**.
   *« L'inscription est immédiate et la formation apparaît dans "Mes formations". »*
7. Revenir sur **JavaScript** (page de la formation) → laisser un avis **4 étoiles** avec un commentaire → **« Publier mon avis »**.
   *« Un seul avis par étudiant et par formation, modifiable ensuite. La note moyenne est mise à jour partout. »*

### Étape 3 — Le formateur Youssef (3 min)

1. Se déconnecter → **Connexion** → **Formateur**.
2. **Tableau de bord** : chiffres et graphique des inscriptions.
   *« Le formateur suit ses inscrits et ses notes. »*
3. **Mes formations** → **Nouvelle formation** :
   - titre « Introduction à Git » ;
   - catégorie Développement web, niveau Débutant ;
   - description d'au moins 20 caractères, par exemple « Apprendre à versionner son code avec Git. ».

   Cliquer **« Créer la formation »**.
   *« Une nouvelle formation commence en brouillon, invisible dans le catalogue. Sans image, elle affiche un dégradé avec son initiale. »*
4. **« Ajouter une leçon »** :
   - titre et contenu de quelques mots ;
   - section **Supports de la leçon** : laisser **Lien YouTube** vide, sauf si vous avez un vrai lien YouTube à coller ;
   - **Fichier PDF** → « Choisir un PDF » → `C:\dev\FullStack\elearning-pro\backend\database\seeders\assets\pdfs\aide-memoire-html-css.pdf`.

   Cliquer **« Enregistrer »**.
   *« Pour chaque leçon, le formateur peut mettre un lien YouTube, un PDF, ou les deux. »*
5. Cliquer **« Envoyer en validation »**.
   *« La formation passe "en attente" : c'est l'administrateur qui décide si elle est publiée. »*
6. **Mes formations** → sur une formation publiée (HTML/CSS) → **Inscrits**.
   *« Le formateur voit la progression de chaque étudiant et les avis reçus. Il ne voit et ne modifie que ses propres formations. »*

### Étape 4 — L'administrateur (2 min)

1. Se déconnecter → **Connexion** → **Administrateur**.
2. **Tableau de bord** : chiffres clés, graphiques, **activité récente** (on y voit l'inscription et l'avis de Sara faits il y a quelques minutes).
3. **Validation des formations** :
   - **React** → **« Examiner »** (aperçu du contenu) → **« Publier »** ;
   - **Introduction à Git** → **« Refuser »** avec le motif « Ajoutez au moins trois leçons avec des exemples. ».

   *« Rien n'est publié sans validation. Un refus est toujours expliqué au formateur. »*
4. **Utilisateurs** → filtrer **Étudiant** → icône œil sur **Omar Tazi** (fiche détaillée), fermer la fiche → **« Désactiver »** sur sa ligne → confirmer.
5. Dans la **fenêtre privée** : essayer de se connecter avec `omar.tazi@elearning.test` / `password`.
   *« Un compte désactivé ne peut plus se connecter et reçoit un message clair. »*

### Étape 5 — La fin (30 s)

1. Se reconnecter en **formateur** → **Mes formations** : « Introduction à Git » est **Refusée**, avec le motif affiché.
   *« Le formateur corrige et renvoie la formation. »*
2. Ouvrir le **Catalogue** : **React** y apparaît maintenant.
3. Bonus responsive : F12 → icône téléphone (Ctrl + Maj + M) → choisir un iPhone. Le menu devient un tiroir.
   *« Le site s'adapte au téléphone, à la tablette et à l'ordinateur. »*

---

## 3. Questions probables sur le fonctionnement

**Un visiteur peut-il lire une leçon sans s'inscrire ?**
Non. Il voit le programme (les titres des leçons) mais le contenu, la vidéo et le PDF sont réservés aux étudiants inscrits, au formateur de la formation et à l'admin.

**Peut-on s'inscrire comme administrateur ?**
Non. À l'inscription, on choisit seulement « étudiant » ou « formateur ». Le compte admin est créé à l'installation.

**Que se passe-t-il si le formateur modifie une formation déjà publiée ?**
Si le contenu change (titre, description, catégorie, niveau, leçons, PDF), elle repasse « en attente » et sort du catalogue jusqu'à la nouvelle validation. Les étudiants déjà inscrits gardent l'accès à leurs leçons.

**Un formateur peut-il modifier la formation d'un collègue ?**
Non : il ne voit que ses formations, et le serveur refuse toute modification d'une formation qui n'est pas à lui.

**Comment est calculée la progression ?**
Leçons terminées ÷ nombre de leçons de la formation. À 100 %, la formation s'affiche « Terminée ». Si le formateur ajoute une leçon, la progression est recalculée.

**Que se passe-t-il quand on clique sur une page interdite (ex. un étudiant tape `/admin` dans l'adresse) ?**
Une page « Accès refusé » (403) s'affiche. À montrer si on vous le demande : connecté en étudiante, taper http://localhost:5173/admin.

**Quels fichiers peut-on mettre dans une leçon ?**
Un lien YouTube et/ou un PDF de 10 Mo maximum. Un faux PDF (par exemple une image renommée en `.pdf`) est refusé.

**Et sur téléphone ?**
Tout le site est utilisable. Seule différence : le PDF se télécharge au lieu de s'afficher dans la page, car les navigateurs mobiles affichent mal un PDF intégré.

**Peut-on payer une formation, obtenir un certificat ?**
Non, c'est volontairement hors du projet : pas de paiement, d'abonnement, de certificat, de chat. Il n'y a pas non plus de « mot de passe oublié » par e-mail.

**Un étudiant peut-il laisser plusieurs avis ?**
Non : un seul avis par formation, qu'il peut modifier. Il faut être inscrit pour donner un avis.

**L'admin peut-il se supprimer lui-même ?**
Non. Le site garde toujours au moins un administrateur actif.

---

## 4. Si quelque chose ne marche pas pendant la démo

| Ce que vous voyez | Cause | Que faire |
|---|---|---|
| Message « Impossible de contacter le serveur » | L'API n'est pas lancée | Terminal 1 : `php artisan serve` |
| Erreur de connexion à la base au lancement | MySQL arrêté | Démarrer MySQL dans XAMPP |
| Renvoyé sur la page Connexion | Session expirée (par exemple après `migrate:fresh`) | Se reconnecter |
| « Trop de tentatives. Réessayez dans une minute. » | Plus de 10 essais en 1 minute avec le même e-mail | Attendre 1 minute ou utiliser un autre compte |
| Les données ne correspondent plus au scénario | Modifications faites pendant la répétition | `php artisan migrate:fresh --seed`, puis se reconnecter |
| Le site ne s'ouvre pas sur localhost:5173 | `npm run dev` non lancé | Terminal 2 : `npm run dev` |
| Les images des formations ne s'affichent pas | Lien `storage` manquant | `php artisan storage:link` dans `backend`, puis recharger la page |

---

# Annexe — Comment l'application fonctionne (technique)

Cette partie n'est pas nécessaire pour la démo. Elle explique le code pour la culture générale ou un oral technique.

## A1. L'idée générale : deux programmes qui se parlent

L'application est composée de **deux projets séparés** qui communiquent en JSON :

| | Backend (`backend/`) | Frontend (`frontend/`) |
|---|---|---|
| Technologie | Laravel 13 (PHP) | React (JavaScript) + Vite |
| Rôle | Stocker les données, vérifier les droits, appliquer les règles métier | Afficher les pages et réagir aux clics |
| Lancement | `php artisan serve` → http://127.0.0.1:8000 | `npm run dev` → http://localhost:5173 |
| Ce qu'il renvoie | Du **JSON** uniquement (aucune page HTML) | Des pages HTML construites dans le navigateur |

Le frontend ne touche **jamais** directement la base de données : il envoie des requêtes HTTP à l'API (`GET /api/courses`, `POST /api/login`...) et affiche les réponses.

```
Navigateur (React)  ──── requête HTTP + token ────▶  API Laravel  ────▶  MySQL
                    ◀─────────── JSON ─────────────               ◀────
```

### Comment l'API sait qui est connecté ?

1. À la connexion (`POST /api/login`), Laravel vérifie l'e-mail et le mot de passe puis crée un **token** (une longue chaîne aléatoire) grâce à **Sanctum**. Le token est enregistré dans la table `personal_access_tokens`.
2. React range ce token dans le `localStorage` du navigateur.
3. À chaque requête suivante, axios ajoute l'en-tête `Authorization: Bearer <token>`.
4. Le middleware `auth:sanctum` retrouve l'utilisateur à partir du token. Sans token valide, l'API répond **401**.

---

## A2. Rôle de chaque dossier et des fichiers importants

### Backend (`backend/`)

| Fichier / dossier | Rôle |
|---|---|
| `routes/api.php` | **La carte de l'API** : chaque URL, la méthode HTTP, le controller appelé et les middlewares (connexion, rôle). C'est le premier fichier à ouvrir. |
| `app/Http/Middleware/EnsureUserHasRole.php` | Middleware `role:admin` / `role:instructor` / `role:student` : refuse (403) si l'utilisateur n'a pas le bon rôle. |
| `app/Http/Middleware/EnsureUserIsActive.php` | Middleware `active` : bloque (403) un compte désactivé, même s'il avait un token. |
| `app/Http/Controllers/Api/` | Les **controllers** : ils reçoivent la requête, appellent la validation et les policies, lisent/écrivent les données et renvoient la réponse. Sous-dossiers `Instructor/` et `Admin/` pour chaque espace. |
| `app/Http/Requests/` | Les **Form Requests** : les règles de validation (ex. un titre de 5 à 255 caractères). En cas d'erreur, Laravel renvoie automatiquement un 422 avec les messages en français. |
| `app/Policies/` | Les **Policies** : « qui a le droit de faire quoi » (ex. `CoursePolicy::update` : seul le formateur propriétaire, ou l'admin, peut modifier la formation). |
| `app/Models/` | Les **models Eloquent** : une classe par table (`User`, `Course`, `Lesson`...) avec leurs **relations** (`$course->lessons`, `$user->enrollments`...). |
| `app/Http/Resources/` | Les **API Resources** : la forme exacte du JSON renvoyé (on choisit les champs, on ne renvoie jamais le mot de passe). |
| `app/Services/ProgressService.php` | Le calcul de la progression (leçons terminées / total) et la mise à jour de `completed_at`. |
| `app/Services/StatsService.php` | Les statistiques par mois des tableaux de bord. |
| `database/migrations/` | La structure des tables (colonnes, clés étrangères, contraintes `unique`). |
| `database/seeders/` | Les données de démonstration (comptes, catégories, 8 formations avec leur contenu dans `data/courses.php`, inscriptions, avis). |
| `database/factories/` | Des « fabriques » de fausses données utilisées par les tests. |
| `bootstrap/app.php` | Configuration : middlewares, et transformation des erreurs (401, 403, 404, 429) en JSON français. |
| `app/Providers/AppServiceProvider.php` | Rate limiting (10 essais de connexion par minute) et protection contre les requêtes N+1. |
| `app/Models/Course.php` → `sendBackToReviewIfPublished()` | La règle de **re-validation** : une formation publiée dont le contenu change repasse « en attente ». |
| `app/Http/Controllers/Api/Admin/StatsController.php` | Statistiques globales et **activité récente** (5 derniers événements) du tableau de bord admin. |
| `tests/Feature/` | 92 tests automatiques de l'API. |
| `database/seeders/assets/` | Les images de couverture et les PDF de démonstration, copiés sur les disques par `CourseSeeder`. |

### Frontend (`frontend/src/`)

| Fichier / dossier | Rôle |
|---|---|
| `main.jsx` | Point d'entrée : branche le router, le contexte d'authentification et les notifications toast. |
| `App.jsx` | **La carte des pages** : chaque URL et la page affichée, avec les routes protégées par rôle. |
| `api/axios.js` | L'instance axios : URL de l'API, **interceptor** qui ajoute le token, et gestion des 401 (session expirée). |
| `context/AuthProvider.jsx` | L'utilisateur connecté, partagé dans toute l'application (Context API) + fonctions `login`, `register`, `logout`. |
| `context/useAuth.js` | Le hook pour lire ce contexte : `const { user, logout } = useAuth()`. |
| `hooks/useApi.js` | Hook qui charge des données : `const { data, loading, error } = useApi('/courses')`. |
| `routes/ProtectedRoute.jsx` | Redirige vers la connexion si on n'est pas connecté, et affiche la **page 403** si on n'a pas le bon rôle. |
| `routes/GuestRoute.jsx` | Empêche un utilisateur déjà connecté de revoir les pages connexion / inscription. |
| `layouts/MainLayout.jsx` | Mise en page des pages publiques : `Navbar` en haut + pied de page. |
| `layouts/DashboardLayout.jsx` | Mise en page des espaces connectés : **barre latérale** (`Sidebar`) fixe sur ordinateur, tiroir sur mobile. |
| `components/Navbar.jsx` | Barre de navigation des pages publiques (Accueil, Catalogue, recherche, bouton « Mon espace »). |
| `components/Sidebar.jsx` | Menu latéral dont les liens changent **selon le rôle** (étudiant, formateur, admin). |
| `components/Icon.jsx` | Toutes les icônes (bibliothèque `lucide-react`) derrière un seul component : `<Icon name="book-open" />`. |
| `components/` (autres) | Éléments réutilisables : `CourseCard`, `CourseCover` (dégradé + initiale si pas d'image), `ProgressBar`, `Modal`, `Pagination`, `Charts`... |
| `pages/public/` | Accueil, catalogue, détail d'une formation, 404 et 403. |
| `pages/auth/` | Connexion et inscription. |
| `pages/student/` | Tableau de bord étudiant (« Reprendre l'apprentissage »), mes formations, lecteur de leçon, profil. |
| `pages/instructor/` | Tableau de bord, mes formations, éditeur (dossier `editor/`), inscrits. |
| `pages/admin/` | Tableau de bord, validation, utilisateurs, catégories. |
| `utils/format.js` | Traductions des valeurs (`beginner` → « Débutant »), dates, durées, lecture des erreurs de l'API. |
| `index.css` | Tailwind CSS et le **design system** : couleurs, police, classes `.btn`, `.input`, `.card`. |

---

## A3. Le trajet d'une requête, étape par étape

Exemple : **l'étudiante Sara clique sur « Marquer comme terminée »** dans une leçon.

### Étape 1 — React (le clic)

`frontend/src/pages/student/LessonPage.jsx`, fonction `toggleComplete` :

```js
const response = await api.post(`/lessons/${lesson.id}/complete`)
```

### Étape 2 — axios (ajout du token)

`frontend/src/api/axios.js` : l'interceptor de requête ajoute automatiquement l'en-tête :

```
POST http://127.0.0.1:8000/api/lessons/10/complete
Authorization: Bearer 12|kD8s...
Accept: application/json
```

### Étape 3 — La route (et ses middlewares)

`backend/routes/api.php` :

```php
Route::middleware(['auth:sanctum', 'active'])->group(function () {
    Route::middleware('role:student')->group(function () {
        Route::post('/lessons/{lesson}/complete', [LessonController::class, 'complete']);
    });
});
```

Dans l'ordre :
- `auth:sanctum` retrouve Sara grâce au token (sinon **401**) ;
- `active` vérifie que son compte n'est pas désactivé (sinon **403**) ;
- `role:student` vérifie qu'elle est étudiante (sinon **403**) ;
- `{lesson}` : Laravel charge automatiquement la leçon n° 10 depuis la base (**route model binding**), ou répond **404**.

### Étape 4 — Le controller

`backend/app/Http/Controllers/Api/LessonController.php`, méthode `complete` :

```php
Gate::authorize('complete', $lesson);            // étape 5 : la policy

LessonCompletion::firstOrCreate([                 // étape 6 : le model
    'user_id' => $request->user()->id,
    'lesson_id' => $lesson->id,
]);
```

### Étape 5 — La policy (les droits)

`backend/app/Policies/LessonPolicy.php`, méthode `complete` : Sara doit être **inscrite** à cette formation (une étudiante inscrite garde l'accès même si la formation repasse temporairement en validation). Sinon : 403 avec le message « Inscrivez-vous à cette formation… ».

### Étape 6 — Le model et MySQL

`LessonCompletion::firstOrCreate(...)` exécute en SQL :

```sql
SELECT * FROM lesson_completions WHERE user_id = 5 AND lesson_id = 10;
INSERT INTO lesson_completions (user_id, lesson_id, ...) VALUES (5, 10, ...);  -- seulement si absent
```

La contrainte `unique(user_id, lesson_id)` de la migration garantit qu'il n'y aura jamais de doublon.

### Étape 7 — La règle métier (progression)

`ProgressService::syncEnrollment()` compte les leçons terminées. Si elles le sont **toutes** (100 %), il remplit `enrollments.completed_at` : la formation devient « Terminée ».

### Étape 8 — La réponse JSON

```json
{
  "message": "Leçon marquée comme terminée.",
  "data": {
    "lesson_id": 10,
    "is_completed": true,
    "progress": { "completed_lessons": 4, "total_lessons": 6, "percent": 67 },
    "course_completed": false
  }
}
```

### Étape 9 — Retour dans React

`LessonPage.jsx` met à jour l'affichage **sans recharger la page** (`setData`) : la barre passe à 67 %, la leçon est cochée dans le programme, et un toast affiche le message.

> **À retenir** : la sécurité est **toujours** vérifiée côté API (middleware + policy). Le frontend cache seulement les boutons inutiles (`ProtectedRoute`, `can_complete`) pour le confort ; même en appelant l'API « à la main », un utilisateur non autorisé reçoit un 403.

### Autre exemple : le catalogue (lecture)

`GET /api/courses?category=data-science` → `CourseController@index` :

```php
Course::published()                                   // seulement les formations publiées
    ->with(['instructor:id,name', 'category'])        // eager loading : 2 requêtes au lieu de 1 par formation
    ->withCount(['lessons', 'enrollments', 'reviews'])// compteurs calculés en SQL
    ->withAvg('reviews', 'rating')                    // note moyenne calculée en SQL
    ->paginate(9);
```

Puis `CourseResource` transforme chaque formation en JSON (`title`, `slug`, `average_rating`, `instructor`...) et React affiche une `CourseCard` par formation.

---

## A4. Les notions clés en une phrase

| Notion | Explication simple | Où la voir |
|---|---|---|
| **API REST** | Des URL qui représentent des ressources (`/courses`, `/lessons/10`) et des méthodes HTTP qui disent quoi faire (GET lire, POST créer, PUT modifier, DELETE supprimer). | `routes/api.php` |
| **Sanctum** | Le système de tokens qui identifie l'utilisateur à chaque requête. | `AuthController`, `api/axios.js` |
| **Middleware** | Un filtre exécuté **avant** le controller (connecté ? actif ? bon rôle ?). | `app/Http/Middleware/` |
| **Form Request** | Les règles de validation d'un formulaire, séparées du controller. | `app/Http/Requests/` |
| **Policy** | Les règles de droits sur une ressource précise (« cette formation est-elle à moi ? »). | `app/Policies/` |
| **Relation Eloquent** | `$course->lessons` au lieu d'écrire une jointure SQL. | `app/Models/Course.php` |
| **Eager loading / N+1** | Charger les relations en une requête (`with()`) au lieu d'une requête par ligne. `Model::preventLazyLoading()` fait échouer les tests en cas d'oubli. | Controllers, `AppServiceProvider` |
| **API Resource** | Le « moule » du JSON renvoyé. | `app/Http/Resources/` |
| **Component React** | Une fonction qui renvoie du JSX (un morceau d'interface réutilisable). | `frontend/src/components/` |
| **State / useState** | Une valeur qui, quand elle change, redessine le component. | Partout dans les pages |
| **useEffect** | Du code lancé après l'affichage (ex. appeler l'API). | `hooks/useApi.js` |
| **Context API** | Partager une valeur (l'utilisateur connecté) avec toute l'application. | `context/AuthProvider.jsx` |
| **React Router** | Afficher une page différente selon l'URL, sans recharger le navigateur. | `App.jsx` |

---

## A5. Questions techniques (si on vous interroge sur le code)

**Pourquoi séparer le backend et le frontend ?**
Chacun a un rôle clair : l'API peut servir d'autres clients (application mobile...) et React offre une interface fluide sans rechargement. Ils communiquent uniquement en JSON.

**Comment évitez-vous les requêtes N+1 ?**
Avec l'eager loading (`with`, `withCount`, `withAvg`) dans les controllers. En plus, `Model::preventLazyLoading()` est activé hors production : un oubli provoque une erreur et fait échouer les tests.

**Que se passe-t-il si un étudiant appelle une route formateur avec Postman ?**
Le middleware `role:instructor` répond 403. Et si un formateur essaie de modifier la formation d'un autre, la `CoursePolicy` répond 403 « Cette formation ne vous appartient pas ». Les tests `PermissionsTest` le vérifient.

**Pourquoi une formation non publiée renvoie 404 et pas 403 ?**
Pour ne pas révéler qu'elle existe. Son formateur et l'admin, eux, peuvent la prévisualiser.

**Comment est protégée la connexion ?**
Mot de passe haché (bcrypt), rate limiting à 10 essais par minute (réponse 429), même message d'erreur que l'e-mail existe ou non.

**Comment est gérée la progression quand le formateur ajoute une leçon ?**
`ProgressService::syncCourse()` recalcule toutes les inscriptions : un étudiant qui avait 100 % repasse « En cours ».

**Comment l'upload d'image est-il sécurisé ?**
Validation par `CoverRequest` (image JPG/PNG/WebP, 2 Mo max), stockage sur le disque `public` avec un nom aléatoire, suppression de l'ancienne image, et seul le propriétaire peut envoyer (policy).

**Comment les PDF des leçons sont-ils protégés ?**
Ils sont rangés sur le disque **privé** de Laravel (`storage/app/private`), qui n'a pas d'URL publique. Le seul moyen de les lire est `GET /api/lessons/{id}/pdf`, qui applique la même `LessonPolicy` que le contenu (inscrit, formateur propriétaire ou admin). Comme un simple lien `<a href>` n'enverrait pas le token, React télécharge le fichier avec axios (`responseType: 'blob'`) puis crée une adresse temporaire (`URL.createObjectURL`) pour l'afficher ou le télécharger. À l'upload, `mimes:pdf` lit le vrai type du fichier : une image renommée en `.pdf` est refusée.

**Une leçon peut-elle avoir une vidéo et un PDF ?**
Oui : les deux sont facultatifs et indépendants. Le formulaire d'une leçon propose une section « Supports de la leçon » avec un lien YouTube et un fichier PDF. La leçon est enregistrée d'abord (JSON), puis le PDF est envoyé (FormData), car il faut l'identifiant de la leçon.

**Comment le frontend sait-il quels boutons afficher ?**
L'API renvoie un champ `viewer` sur la page d'une formation (`is_enrolled`, `can_enroll`, `can_review`, `progress`...). React l'utilise pour afficher « S'inscrire », « Continuer » ou « Aperçu ».

**Que se passe-t-il si le formateur modifie une formation déjà publiée ?**
Si le titre, la description, la catégorie, le niveau ou les leçons changent réellement (vérifié avec `isDirty()`), `Course::sendBackToReviewIfPublished()` la repasse en « en attente » : elle sort du catalogue jusqu'à la nouvelle validation. Les étudiants déjà inscrits gardent l'accès à leurs leçons. Une formation en attente reste modifiable par son formateur.

**Qu'est-ce qu'une faille IDOR et comment l'évitez-vous ?**
IDOR = changer un identifiant dans l'URL (`/instructor/courses/3`) pour accéder aux données d'un autre. Ici chaque action passe par une **policy** qui compare `instructor_id` avec l'utilisateur connecté : un formateur qui essaie la formation d'un collègue reçoit 403.

**Et les failles XSS ?**
React échappe automatiquement tout le texte affiché (`{lesson.content}`) : un `<script>` écrit dans une leçon s'affiche comme du texte, il n'est jamais exécuté. Le projet n'utilise pas `dangerouslySetInnerHTML`. Les liens vidéo sont limités aux URL YouTube valides (expression régulière dans `LessonRequest`).

**Où est stocké le token et quels sont les risques ?**
Dans le `localStorage`. C'est simple et adapté à une API Bearer, mais un script malveillant (XSS) pourrait le lire. C'est pour cela qu'on évite tout HTML non échappé. En production, il faudrait du **HTTPS**, `APP_DEBUG=false`, et éventuellement des cookies `httpOnly` (mode SPA de Sanctum).

**Peut-on supprimer tous les administrateurs ?**
Non : l'API refuse (422) de rétrograder, désactiver ou supprimer le **dernier admin actif**, sinon plus personne ne pourrait gérer la plateforme.

**Les comptes de démo sont-ils dangereux ?**
Ils servent uniquement en local : la boîte « comptes de démo » n'apparaît qu'en mode développement (`import.meta.env.DEV`). Avant une mise en ligne, il faut lancer les seeders sans ces comptes ou changer leurs mots de passe.

**Quelles sont les limites ?**
Pas de paiement, d'abonnement, de certificat, de chat ni de temps réel (hors périmètre). Pas de récupération de mot de passe par e-mail, vidéos uniquement via YouTube, token dans le `localStorage` (un cookie `httpOnly` serait plus robuste en production).

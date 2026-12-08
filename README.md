# E-Learning

Plateforme de formation en ligne complète : des **formateurs** créent des formations découpées en leçons, un **administrateur** les valide avant publication, et des **étudiants** s'inscrivent, suivent les leçons, voient leur progression et laissent des avis.

Projet universitaire full-stack : une **API REST Laravel 13** et une **application React** (Vite + Tailwind CSS v4), dans un seul dépôt Git.

![Page d'accueil](docs/screenshots/accueil.png)

---

## Sommaire

1. [Présentation et objectifs](#1-présentation-et-objectifs)
2. [Fonctionnalités des trois rôles](#2-fonctionnalités-des-trois-rôles)
3. [Technologies utilisées](#3-technologies-utilisées)
4. [Architecture du projet](#4-architecture-du-projet)
5. [Dossiers et fichiers importants](#5-dossiers-et-fichiers-importants)
6. [Base de données](#6-base-de-données)
7. [Installation sur Windows (XAMPP)](#7-installation-sur-windows-xampp)
8. [Configuration des fichiers .env](#8-configuration-des-fichiers-env)
9. [Comptes de démonstration](#9-comptes-de-démonstration)
10. [Endpoints de l'API](#10-endpoints-de-lapi)
11. [Fonctionnement de l'authentification](#11-fonctionnement-de-lauthentification)
12. [Le trajet d'une requête](#12-le-trajet-dune-requête)
13. [Sécurité](#13-sécurité)
14. [Tests](#14-tests)
15. [Captures d'écran](#15-captures-décran)
16. [Design de l'interface](#16-design-de-linterface)
17. [Documentation complémentaire et limites](#17-documentation-complémentaire-et-limites)

---

## 1. Présentation et objectifs

E-Learning répond à un besoin simple : **apprendre en ligne à son rythme, avec un contenu vérifié**.

Objectifs de l'application :

- permettre à un formateur de **publier une formation structurée** (leçons ordonnées, vidéo YouTube et/ou support PDF facultatifs, durée estimée) ;
- garantir la **qualité du catalogue** grâce à une validation par un administrateur avant publication ;
- permettre à un étudiant de **suivre sa progression** leçon après leçon, enregistrée en base de données ;
- donner à chaque rôle **son propre espace** (tableau de bord, menu, permissions), avec une sécurité vérifiée côté serveur.

Le périmètre est volontairement limité à un projet de classe : pas de paiement, pas de messagerie, pas de certificats.

---

## 2. Fonctionnalités des trois rôles

### Visiteur (non connecté)
- Accueil : hero avec recherche et mosaïque de photos, bandeau de catégories qui défile, chiffres clés réels (apprenants, formations publiées, note moyenne, formations terminées), formations populaires, « Comment ça marche », vrais avis d'étudiants, formateurs, FAQ, appel à l'action.
- Catalogue : recherche, filtres (catégorie, niveau), tri (récentes, populaires, mieux notées, titre), pagination, note et nombre de leçons sur chaque carte.
- Détail d'une formation : image, description, formateur, niveau, durée estimée, programme (titres des leçons seulement), notes et avis.
- Inscription (en tant qu'**étudiant** ou **formateur**) et connexion. Un compte administrateur ne peut **jamais** être créé depuis le formulaire public.

### Étudiant
- **Tableau de bord** : formations en cours et terminées, progression globale, **dernière formation consultée** avec le bouton « Reprendre l'apprentissage ».
- **Mes formations** : cartes avec image, titre, formateur, barre de progression, statut et bouton pour continuer.
- **Lecteur de leçon** : programme dans une barre latérale (leçons terminées cochées), vidéo YouTube intégrée si disponible, support PDF à lire dans la page ou à télécharger, contenu, bouton « Marquer comme terminée », leçon précédente / suivante, indicateur de progression.
- Progression = leçons terminées / nombre de leçons. À 100 %, la formation est marquée **« Terminée »** (date enregistrée).
- Un avis par formation suivie (note de 1 à 5 + commentaire), modifiable et supprimable.
- Profil : nom, e-mail et changement du mot de passe (le mot de passe actuel est demandé).

### Formateur
- **Tableau de bord** : formations créées, formations publiées, étudiants inscrits, note moyenne, graphique des inscriptions par mois.
- **Mes formations** avec leur statut (brouillon, en attente, publiée, refusée) et suppression avec confirmation.
- **Éditeur de formation** : titre, description, catégorie, niveau, image de couverture avec aperçu, leçons (ajout, modification, suppression, ordre avec des flèches), supports facultatifs (lien YouTube et/ou fichier PDF de 10 Mo max), durée estimée, envoi en validation, affichage du motif de refus.
- **Inscrits et progression** de chaque formation (pourcentage, formations terminées) et **avis** des étudiants.
- Le formateur n'agit que sur **ses** formations (sinon 403).

### Administrateur
- **Tableau de bord** : nombre d'étudiants, de formateurs, de formations, d'inscriptions, formations en attente, graphique des inscriptions, **activité récente**, formations par catégorie et formations les plus suivies.
- **Validation des formations** : filtre par statut, examen du contenu et du programme, publication ou refus avec un motif obligatoire.
- **Utilisateurs** : recherche, filtre par rôle et par statut, fiche détaillée, changement de rôle, activation / désactivation, suppression avec confirmation. Le **dernier administrateur actif** ne peut être ni désactivé, ni rétrogradé, ni supprimé.
- **Catégories** : ajout, modification, suppression (impossible si la catégorie contient des formations).
- Modération : suppression de n'importe quel avis.

### Cycle de vie d'une formation

```mermaid
stateDiagram-v2
    [*] --> draft : le formateur crée
    draft --> pending : envoi en validation (≥ 1 leçon)
    pending --> published : l'admin publie
    pending --> rejected : l'admin refuse (motif)
    rejected --> pending : corrigée puis renvoyée
    published --> pending : contenu modifié par le formateur
```

- Seules les formations **publiées** apparaissent dans le catalogue.
- Une formation publiée dont le **contenu change** (titre, description, catégorie, niveau, ajout / modification / suppression d'une leçon) **repasse automatiquement en validation**. Les étudiants déjà inscrits gardent l'accès à leurs leçons. Changer l'image ou l'ordre des leçons ne la renvoie pas en validation.
- Une formation en attente reste modifiable par son formateur : l'administrateur examine toujours la dernière version.

### Diagramme de cas d'utilisation

```mermaid
flowchart LR
    V([Visiteur])
    E([Étudiant])
    F([Formateur])
    A([Administrateur])

    subgraph P["Plateforme E-Learning"]
        UC1[Parcourir le catalogue]
        UC2[Voir le détail d'une formation]
        UC3[Créer un compte / se connecter]
        UC4[S'inscrire à une formation]
        UC5[Suivre les leçons et marquer comme terminée]
        UC6[Laisser / modifier un avis]
        UC7[Gérer son profil et son mot de passe]
        UC8[Créer et modifier ses formations et leçons]
        UC9[Envoyer une formation en validation]
        UC10[Voir ses inscrits, leur progression et les avis]
        UC11[Publier ou refuser une formation]
        UC12[Gérer les utilisateurs]
        UC13[Gérer les catégories]
        UC14[Consulter les statistiques]
    end

    V --> UC1 & UC2 & UC3
    E --> UC1 & UC2 & UC4 & UC5 & UC6 & UC7
    F --> UC7 & UC8 & UC9 & UC10 & UC14
    A --> UC7 & UC11 & UC12 & UC13 & UC14
```

---

## 3. Technologies utilisées

| Technologie | À quoi elle sert dans le projet |
|---|---|
| **Laravel 13** (PHP 8.5) | Framework du backend : routes, controllers, validation, accès à la base |
| **Laravel Sanctum** | Crée et vérifie les **tokens** de connexion (`Authorization: Bearer ...`) |
| **Eloquent ORM** | Manipule les tables comme des objets PHP (`Course::published()->get()`) |
| **MySQL / MariaDB** (XAMPP) | Stocke toutes les données (utilisateurs, formations, progression…) |
| **PHPUnit** | Tests automatiques du backend (base SQLite en mémoire) |
| **React 19** (JavaScript) | Construit l'interface en components réutilisables |
| **Vite** | Lance le serveur de développement et produit la version finale (`npm run build`) |
| **Tailwind CSS v4** | Styles écrits avec des classes utilitaires, design system dans `index.css` |
| **React Router** | Associe chaque URL à une page (`/courses`, `/admin`…) et protège les routes |
| **axios** | Envoie les requêtes HTTP à l'API, ajoute le token automatiquement |
| **Context API** | Partage l'utilisateur connecté avec toute l'application (`useAuth()`) |
| **lucide-react** | Icônes SVG cohérentes |
| **recharts** | Graphiques des tableaux de bord |
| **react-hot-toast** | Notifications de succès et d'erreur |
| **oxlint** | Analyse du code JavaScript (`npm run lint`) |

---

## 4. Architecture du projet

Le frontend et le backend sont **deux programmes séparés** qui communiquent en JSON :

```mermaid
flowchart LR
    subgraph Navigateur["Navigateur (http://localhost:5173)"]
        R[React + React Router] --> AX[axios<br/>+ token Bearer]
    end
    AX -- "HTTP JSON<br/>/api/..." --> RT[routes/api.php]
    subgraph Laravel["API Laravel (http://127.0.0.1:8000)"]
        RT --> MW[Middlewares<br/>auth:sanctum · active · role]
        MW --> FR[Form Request<br/>validation]
        FR --> C[Controller]
        C --> P[Policy<br/>droits]
        C --> M[Models Eloquent]
        C --> RS[API Resource<br/>format JSON]
    end
    M --> DB[(MySQL<br/>elearning_pro_db)]
    C --> S[(storage/app/public<br/>images de couverture)]
```

```
elearning-pro/
├── backend/                          API Laravel
│   ├── app/
│   │   ├── Http/Controllers/Api/     Controllers (publics, Instructor/, Admin/)
│   │   ├── Http/Middleware/          Vérification du rôle et du compte actif
│   │   ├── Http/Requests/            Validation des données (Form Requests)
│   │   ├── Http/Resources/           Format des réponses JSON (API Resources)
│   │   ├── Models/                   User, Category, Course, Lesson, Enrollment, LessonCompletion, Review
│   │   ├── Policies/                 Qui a le droit de faire quoi (propriété des ressources)
│   │   └── Services/                 Calcul de la progression et des statistiques
│   ├── database/                     Migrations, factories, seeders (données de démo)
│   ├── routes/api.php                Toutes les routes de l'API
│   └── tests/Feature/                Tests PHPUnit
├── frontend/                         Application React
│   └── src/
│       ├── api/axios.js              Instance axios + interceptors (token, 401)
│       ├── components/               Components réutilisables (Navbar, Sidebar, CourseCard…)
│       ├── context/                  AuthContext (utilisateur connecté)
│       ├── hooks/                    useApi (chargement des données), useDocumentTitle
│       ├── layouts/                  MainLayout (site public), DashboardLayout (sidebar des espaces)
│       ├── pages/                    public/, auth/, student/, instructor/, admin/
│       ├── routes/                   ProtectedRoute (rôles) et GuestRoute
│       └── utils/format.js           Libellés français, dates, erreurs
└── docs/                             Guide de présentation, décisions, avancement, captures
```

---

## 5. Dossiers et fichiers importants

| Fichier | Rôle |
|---|---|
| `backend/routes/api.php` | Liste des URL de l'API et des middlewares qui les protègent |
| `backend/bootstrap/app.php` | Déclare les middlewares `role` et `active`, et les réponses JSON d'erreur (401, 403, 404, 429) |
| `backend/app/Http/Controllers/Api/AuthController.php` | Inscription, connexion, déconnexion, profil |
| `backend/app/Http/Controllers/Api/Instructor/CourseController.php` | CRUD des formations du formateur, upload, envoi en validation, inscrits |
| `backend/app/Http/Controllers/Api/LessonController.php` | Lecteur de leçon, marquer comme terminée |
| `backend/app/Policies/CoursePolicy.php` | Le formateur n'agit que sur ses formations |
| `backend/app/Policies/LessonPolicy.php` | Contenu d'une leçon réservé aux inscrits, au propriétaire et à l'admin |
| `backend/app/Services/ProgressService.php` | Calcul du pourcentage et de `completed_at` |
| `backend/database/seeders/` | Comptes de démo, formations, inscriptions, avis |
| `frontend/src/App.jsx` | Table des routes et protection par rôle |
| `frontend/src/api/axios.js` | Ajoute le token à chaque requête et gère les 401 |
| `frontend/src/context/AuthProvider.jsx` | Connexion, inscription, déconnexion, utilisateur courant |
| `frontend/src/layouts/DashboardLayout.jsx` | Sidebar responsive des espaces étudiant, formateur et admin |
| `frontend/src/hooks/useApi.js` | Charge des données de l'API avec états de chargement et d'erreur |
| `frontend/src/index.css` | Design system : couleurs, polices, boutons, champs, cartes |

---

## 6. Base de données

### Les tables

| Table | Contenu | Points importants |
|---|---|---|
| `users` | Comptes | `role` (admin, instructor, student), `is_active`, e-mail unique, mot de passe haché, `avatar_path` (photo facultative, disque public) |
| `categories` | Catégories | `slug` unique |
| `courses` | Formations | `instructor_id`, `category_id`, `slug` unique, `level`, `status` (index), `rejection_reason`, `cover_image` |
| `lessons` | Leçons | `course_id`, `position` (ordre), `video_url`, `pdf_path` et `pdf_name` (support PDF privé), `duration_minutes` |
| `enrollments` | Inscriptions | unique(`user_id`, `course_id`), `completed_at`, `last_lesson_id`, `last_accessed_at` |
| `lesson_completions` | Leçons terminées | unique(`user_id`, `lesson_id`) |
| `reviews` | Avis | unique(`user_id`, `course_id`), `rating` de 1 à 5 |

**Suppressions en cascade** : supprimer une formation supprime ses leçons, inscriptions et avis ; supprimer un utilisateur supprime ses formations, inscriptions, leçons terminées et avis. Une catégorie qui contient des formations ne peut pas être supprimée (`restrictOnDelete`). Si une leçon est supprimée, `last_lesson_id` repasse à `NULL`.

### Schéma (relations)

```mermaid
erDiagram
    users ||--o{ courses : "crée (instructor_id)"
    categories ||--o{ courses : classe
    courses ||--o{ lessons : contient
    users ||--o{ enrollments : "s'inscrit"
    courses ||--o{ enrollments : reçoit
    lessons |o--o{ enrollments : "dernière leçon ouverte"
    users ||--o{ lesson_completions : termine
    lessons ||--o{ lesson_completions : "est terminée"
    users ||--o{ reviews : écrit
    courses ||--o{ reviews : reçoit

    users {
        bigint id PK
        string name
        string email UK
        string password
        enum role
        boolean is_active
    }
    categories {
        bigint id PK
        string name
        string slug UK
    }
    courses {
        bigint id PK
        bigint instructor_id FK
        bigint category_id FK
        string title
        string slug UK
        text description
        enum level
        string cover_image
        enum status
        text rejection_reason
    }
    lessons {
        bigint id PK
        bigint course_id FK
        string title
        text content
        string video_url
        string pdf_path
        string pdf_name
        int position
        int duration_minutes
    }
    enrollments {
        bigint id PK
        bigint user_id FK
        bigint course_id FK
        bigint last_lesson_id FK
        timestamp completed_at
        timestamp last_accessed_at
    }
    lesson_completions {
        bigint id PK
        bigint user_id FK
        bigint lesson_id FK
    }
    reviews {
        bigint id PK
        bigint user_id FK
        bigint course_id FK
        tinyint rating
        text comment
    }
```

### Diagramme de classes (models Eloquent)

```mermaid
classDiagram
    class User {
        +string name
        +string email
        +string role
        +bool is_active
        +courses() HasMany
        +enrollments() HasMany
        +reviews() HasMany
        +isAdmin() bool
        +isInstructor() bool
        +isStudent() bool
        +isEnrolledIn(Course) bool
    }
    class Category {
        +string name
        +string slug
        +courses() HasMany
    }
    class Course {
        +string title
        +string slug
        +string level
        +string status
        +instructor() BelongsTo
        +category() BelongsTo
        +lessons() HasMany
        +enrollments() HasMany
        +reviews() HasMany
        +isPublished() bool
        +sendBackToReviewIfPublished() bool
        +coverUrl() string
    }
    class Lesson {
        +string title
        +string content
        +string video_url
        +string pdf_path
        +int position
        +course() BelongsTo
    }
    class Enrollment {
        +datetime completed_at
        +datetime last_accessed_at
        +user() BelongsTo
        +course() BelongsTo
    }
    class LessonCompletion
    class Review {
        +int rating
        +string comment
    }

    User "1" --> "*" Course : crée
    Category "1" --> "*" Course
    Course "1" --> "*" Lesson
    User "1" --> "*" Enrollment
    Course "1" --> "*" Enrollment
    User "1" --> "*" LessonCompletion
    Lesson "1" --> "*" LessonCompletion
    User "1" --> "*" Review
    Course "1" --> "*" Review
```

---

## 7. Installation sur Windows (XAMPP)

### Prérequis

| Outil | Version testée | Vérifier avec |
|---|---|---|
| XAMPP (PHP + MySQL/MariaDB) | PHP 8.5 | `php -v` |
| Composer | 2.x | `composer -V` |
| Node.js et npm | Node 26 / npm 11 (Node 22 minimum) | `node -v` et `npm -v` |
| Git | 2.x | `git --version` |

Laravel 13 demande **PHP 8.3 ou plus**. Les extensions PHP nécessaires (`pdo_mysql`, `mbstring`, `openssl`, `fileinfo`) sont activées par défaut dans XAMPP.

### 1. Récupérer le projet

```powershell
git clone https://github.com/aamiiinoo/elearning-pro.git
cd elearning-pro
```

### 2. Créer la base de données

Démarrez **MySQL** dans le panneau de contrôle XAMPP, puis :

```powershell
C:\xampp\mysql\bin\mysql.exe -u root -e "CREATE DATABASE elearning_pro_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### 3. Installer et lancer le backend

```powershell
cd backend
composer install                   # installe les dépendances PHP (dossier vendor/)
Copy-Item .env.example .env        # configuration (voir section 8)
php artisan key:generate           # clé de chiffrement de l'application
php artisan migrate --seed         # crée les tables + données de démonstration
php artisan storage:link           # rend les images de couverture accessibles
php artisan serve                  # API sur http://127.0.0.1:8000
```

### 4. Installer et lancer le frontend

Dans un **deuxième terminal** :

```powershell
cd frontend
npm install                        # installe les dépendances JavaScript (dossier node_modules/)
Copy-Item .env.example .env        # VITE_API_URL=http://127.0.0.1:8000/api
npm run dev                        # application sur http://localhost:5173
```

Ouvrez **http://localhost:5173** dans le navigateur.

### Remettre les données de démo à zéro

```powershell
cd backend
php artisan migrate:fresh --seed
```

---

## 8. Configuration des fichiers .env

Les fichiers `.env` contiennent la configuration locale et **ne sont jamais commités** (ils sont dans `.gitignore`). On part toujours des modèles `.env.example`.

**`backend/.env`** (variables principales) :

| Variable | Valeur locale | Rôle |
|---|---|---|
| `APP_KEY` | générée par `php artisan key:generate` | Clé secrète de chiffrement |
| `APP_ENV` / `APP_DEBUG` | `local` / `true` | En production : `production` / `false` (voir section 13) |
| `APP_URL` | `http://127.0.0.1:8000` | Adresse de l'API (sert aux URL des images) |
| `APP_LOCALE` | `fr` | Messages de validation en français |
| `DB_HOST`, `DB_PORT` | `127.0.0.1`, `3306` | MySQL de XAMPP |
| `DB_DATABASE` | `elearning_pro_db` | Nom de la base |
| `DB_USERNAME`, `DB_PASSWORD` | `root`, vide | Identifiants MySQL locaux (à changer si votre MySQL a un mot de passe) |
| `FILESYSTEM_DISK` | `public` | Les images de couverture vont dans `storage/app/public` |
| `FRONTEND_URL` | `http://localhost:5173` | Seule origine autorisée par CORS |

**`frontend/.env`** :

| Variable | Valeur | Rôle |
|---|---|---|
| `VITE_API_URL` | `http://127.0.0.1:8000/api` | Adresse de l'API utilisée par axios |

---

## 9. Comptes de démonstration

Mot de passe pour **tous** les comptes : `password`. En développement (`npm run dev`), la page de connexion propose un clic pour remplir le formulaire ; ce raccourci n'existe pas dans la version de production (`npm run build`).

> Ces comptes sont réservés à l'environnement local ou à une démonstration isolée : ne les créez jamais sur un serveur public.

| Rôle | E-mail | Ce qu'il y a à voir |
|---|---|---|
| Administrateur | `admin@elearning.test` | 1 formation en attente de validation, statistiques, activité récente |
| Formateur | `formateur@elearning.test` | 4 formations (3 publiées, 1 en attente), inscrits, avis et statistiques |
| Étudiant | `etudiant@elearning.test` | 3 formations suivies : 1 terminée, 2 en cours, dernière formation consultée |

Autres comptes : formatrices `sophie.martin@elearning.test` et `nadia.bennani@elearning.test` (une formation en brouillon), et 8 étudiants (`omar.tazi@`, `lina.haddad@`, `hamza.ouali@`, `chloe.dubois@`, `mehdi.alaoui@`, `imane.berrada@`, `lucas.bernard@`, `salma.kettani@` + `elearning.test`). Soit **3 formateurs et 9 étudiants**.

Les données comprennent 5 catégories, 8 formations en français (6 publiées, 1 en attente, 1 brouillon) de 5 à 6 leçons au vrai contenu pédagogique, 29 inscriptions avec des progressions variées et 14 avis. Chaque formation a une **image de couverture originale** et deux leçons ont un **aide-mémoire PDF** (HTML/CSS et JavaScript) : ces fichiers sont rangés dans `backend/database/seeders/assets/` et copiés sur les disques par le seeder. Aucun lien YouTube n'est inventé : les leçons de démo n'ont pas de vidéo.

---

## 10. Endpoints de l'API

Préfixe : `http://127.0.0.1:8000/api`. Les routes protégées attendent l'en-tête `Authorization: Bearer <token>`.

Format des réponses : `{ "data": ... }` pour les ressources, `{ "message": "...", "data": ... }` pour les actions, `{ "message": "...", "errors": { "champ": ["..."] } }` pour les erreurs de validation (422, en français). Codes utilisés : **401** non connecté, **403** interdit, **404** introuvable, **422** données invalides, **429** trop de tentatives.

### Authentification

| Méthode | URL | Accès | Description |
|---|---|---|---|
| POST | `/register` | public (10/min) | Créer un compte étudiant ou formateur, renvoie un token |
| POST | `/login` | public (10/min) | Connexion, renvoie un token (403 si compte désactivé) |
| POST | `/logout` | connecté | Supprime le token |
| GET | `/me` | connecté | Utilisateur connecté |
| PUT | `/me` | connecté | Modifier nom, e-mail, mot de passe (mot de passe actuel requis) |

### Catalogue public

| Méthode | URL | Description |
|---|---|---|
| GET | `/categories` | Catégories avec leur nombre de formations publiées |
| GET | `/courses` | Formations publiées. Paramètres : `q`, `category` (slug), `level`, `sort` (`recent`, `popular`, `rating`, `title`), `page`, `per_page` |
| GET | `/courses/{slug}` | Détail + programme + avis. Avec un token : champ `viewer` (inscription, progression, prochaine leçon, mon avis) |
| GET | `/stats` | Chiffres clés de l'accueil : apprenants, formations publiées, formateurs, inscriptions, formations terminées, nombre d'avis, note moyenne |
| GET | `/instructors` | Formateurs actifs ayant au moins une formation publiée (photo, catégorie principale, nombre de formations, d'inscrits, note moyenne). Jamais d'e-mail |
| GET | `/reviews/featured` | Jusqu'à 9 avis récents (note ≥ 4 avec un commentaire) sur des formations publiées |

### Étudiant

| Méthode | URL | Description |
|---|---|---|
| POST | `/courses/{id}/enroll` | S'inscrire à une formation publiée |
| GET | `/my/enrollments` | Mes formations avec progression et dernière leçon ouverte |
| GET | `/lessons/{id}` | Contenu d'une leçon (inscrit, formateur propriétaire ou admin) + programme + navigation |
| GET | `/lessons/{id}/pdf` | Fichier PDF de la leçon (mêmes droits que le contenu) |
| POST | `/lessons/{id}/complete` | Marquer la leçon comme terminée |
| DELETE | `/lessons/{id}/complete` | Annuler |
| POST | `/courses/{id}/reviews` | Laisser un avis (un seul par formation) |
| PUT | `/reviews/{id}` | Modifier son avis |
| DELETE | `/reviews/{id}` | Supprimer son avis (ou n'importe quel avis pour l'admin) |

### Formateur (préfixe `/instructor`)

| Méthode | URL | Description |
|---|---|---|
| GET, POST | `/instructor/courses` | Mes formations (filtre `status`) / créer (brouillon) |
| GET, PUT, DELETE | `/instructor/courses/{id}` | Voir / modifier / supprimer une de mes formations |
| POST | `/instructor/courses/{id}/cover` | Upload de l'image (`cover` : JPG, PNG ou WebP, 2 Mo max) |
| POST | `/instructor/courses/{id}/submit` | Envoyer en validation |
| GET | `/instructor/courses/{id}/students` | Inscrits, progression et avis |
| GET, POST | `/instructor/courses/{id}/lessons` | Leçons / ajouter une leçon |
| PUT, DELETE | `/instructor/courses/{id}/lessons/{lessonId}` | Modifier / supprimer une leçon |
| PUT | `/instructor/courses/{id}/lessons/reorder` | Nouvel ordre : `{ "lessons": [ids] }` |
| POST, DELETE | `/instructor/courses/{id}/lessons/{lessonId}/pdf` | Ajouter ou remplacer (`pdf` : PDF, 10 Mo max) / retirer le support PDF |
| GET | `/instructor/stats` | Statistiques du formateur |

### Administrateur (préfixe `/admin`)

| Méthode | URL | Description |
|---|---|---|
| GET | `/admin/stats` | Statistiques globales et activité récente |
| GET | `/admin/users` | Utilisateurs (filtres `role`, `status`, `q`) |
| GET, PUT, DELETE | `/admin/users/{id}` | Voir / changer rôle ou statut / supprimer |
| GET, POST | `/admin/categories` | Catégories / créer |
| GET, PUT, DELETE | `/admin/categories/{id}` | Voir / renommer / supprimer |
| GET | `/admin/courses` | Formations (filtres `status`, `q`) |
| POST | `/admin/courses/{id}/approve` | Publier une formation en attente |
| POST | `/admin/courses/{id}/reject` | Refuser : `{ "reason": "..." }` |

### Exemple avec PowerShell

```powershell
$login = Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8000/api/login `
  -ContentType 'application/json' -Body '{"email":"etudiant@elearning.test","password":"password"}'
$headers = @{ Authorization = "Bearer $($login.data.token)"; Accept = 'application/json' }
(Invoke-RestMethod -Uri http://127.0.0.1:8000/api/my/enrollments -Headers $headers).data |
  ForEach-Object { "$($_.course.title) : $($_.progress.percent) %" }
```

---

## 11. Fonctionnement de l'authentification

1. **Connexion** : React envoie `POST /api/login` avec l'e-mail et le mot de passe. Laravel compare le mot de passe avec sa version hachée (`Hash::check`). Si le compte est désactivé, la réponse est **403**.
2. **Token** : Sanctum crée un token aléatoire, enregistre sa version hachée dans la table `personal_access_tokens` et renvoie le token en clair une seule fois.
3. **Stockage** : React garde le token dans le `localStorage` (clé `elearning_token`) et l'utilisateur dans le **AuthContext**.
4. **Chaque requête** : l'interceptor axios ajoute `Authorization: Bearer <token>`. Le middleware `auth:sanctum` retrouve l'utilisateur, `active` vérifie que le compte n'est pas désactivé, `role:...` vérifie le rôle.
5. **Redirection** : après la connexion, chaque rôle arrive dans son espace (`/student`, `/instructor`, `/admin`).
6. **Fin de session** : `POST /api/logout` supprime le token en base. Si l'API répond **401** (token supprimé, compte désactivé), axios efface le token et l'application revient à l'état « visiteur » avec un message.

Côté React, `ProtectedRoute` affiche la page de connexion si personne n'est connecté et une **page 403** si le rôle ne correspond pas. Ce n'est qu'un confort : **la vraie sécurité est dans l'API**.

---

## 12. Le trajet d'une requête

Exemple : l'étudiant clique sur **« Marquer comme terminée »** dans le lecteur de leçon.

```mermaid
sequenceDiagram
    participant R as React (LessonPage)
    participant X as axios
    participant L as Laravel (route + middlewares)
    participant C as LessonController
    participant P as LessonPolicy
    participant M as Models Eloquent
    participant D as MySQL

    R->>X: api.post('/lessons/10/complete')
    X->>L: POST /api/lessons/10/complete + Bearer token
    L->>L: auth:sanctum → active → role:student
    L->>C: complete(Request, Lesson 10)
    C->>P: Gate::authorize('complete', lesson)
    P-->>C: autorisé (étudiant inscrit)
    C->>M: LessonCompletion::firstOrCreate(...)
    M->>D: INSERT INTO lesson_completions ...
    C->>M: ProgressService : % et completed_at
    M->>D: SELECT / UPDATE enrollments
    C-->>X: 200 JSON { message, data: { progress } }
    X-->>R: response.data
    R->>R: met à jour la coche, la barre et affiche un toast
```

**React → axios → API Laravel → Middleware → Controller → (Policy) → Model → MySQL → réponse JSON → React.** Le guide de présentation détaille chaque étape avec le code correspondant.

---

## 13. Sécurité

La sécurité est vérifiée **côté serveur** ; le frontend ne fait que guider l'utilisateur. L'API ne fait jamais confiance à un identifiant, un rôle ou un propriétaire envoyé par le navigateur : l'utilisateur est toujours celui du token.

| Risque | Protection mise en place |
|---|---|
| Accès sans connexion | Middleware `auth:sanctum` → **401** |
| Mauvais rôle | Middleware `role:admin` / `role:instructor` / `role:student` → **403** |
| Compte désactivé | Connexion refusée (**403**), tokens supprimés immédiatement, middleware `active` sur toutes les routes connectées |
| Accès aux ressources d'un autre (IDOR) | **Policies** : un formateur ne peut voir ou modifier que ses formations ; leçon d'une autre formation dans l'URL → 404 (`scopeBindings`) ; formation non publiée → 404 pour les autres |
| Contenu des leçons | Réservé aux étudiants inscrits, au formateur propriétaire et à l'admin (`LessonPolicy`) |
| Création d'un compte admin | La validation de l'inscription n'accepte que `student` ou `instructor` |
| Suppression du dernier admin | Un admin ne peut pas se modifier ni se supprimer ; le dernier admin actif est protégé |
| Données invalides | **Form Requests** (422 avec messages en français) |
| Injection SQL | Eloquent et le Query Builder utilisent des requêtes préparées ; aucune requête SQL construite avec du texte saisi |
| XSS | React échappe tout le texte affiché ; aucun HTML saisi n'est injecté dans la page (`dangerouslySetInnerHTML` n'est jamais utilisé) |
| Force brute | **Rate limiting** : 10 tentatives par minute sur `login` et `register` (429), 120 requêtes par minute sur le reste de l'API |
| Appels depuis un autre site | **CORS** restreint à `FRONTEND_URL` (http://localhost:5173) |
| Fichiers dangereux | Upload : vrai fichier image (`image`), types `jpg, png, webp` vérifiés, 2 Mo maximum, nom de fichier généré par Laravel. PDF : type lu dans le contenu du fichier (une image renommée en `.pdf` est refusée), 10 Mo maximum |
| Accès aux PDF | Rangés sur le disque **privé** (`storage/app/private`), jamais accessibles par une URL directe : ils passent par `GET /api/lessons/{id}/pdf`, qui applique la `LessonPolicy` |
| Liens vidéo | Validation stricte : HTTPS, domaine YouTube et identifiant de vidéo de 11 caractères ; lecture via `youtube-nocookie.com` |
| Mots de passe | Hachés (bcrypt) par le cast `hashed`, 8 caractères minimum, mot de passe actuel exigé pour le changer |
| Secrets | Aucun secret dans le code : tout est dans `.env` (non commité) |
| Erreurs techniques | Réponses JSON génériques en français ; le frontend n'affiche jamais de trace technique |

### Stockage du token : choix et risques

Le token est stocké dans le **`localStorage`** du navigateur. C'est simple, adapté à une API à tokens Bearer et facile à expliquer. Le risque : si une faille XSS existait, un script malveillant pourrait lire le token. Ce risque est réduit parce que React échappe tout le contenu affiché et que l'application n'injecte jamais de HTML. Pour une application publique, l'alternative plus robuste serait l'authentification de Sanctum par **cookie `httpOnly`** (illisible par JavaScript), au prix d'une configuration CSRF supplémentaire.

### Avant un déploiement public

- Servir le site et l'API **uniquement en HTTPS** (sinon le token circule en clair).
- Mettre `APP_ENV=production` et **`APP_DEBUG=false`** (sinon Laravel peut afficher des détails techniques).
- Générer une nouvelle `APP_KEY`, utiliser un utilisateur MySQL dédié avec un mot de passe fort.
- Mettre l'URL réelle du frontend dans `FRONTEND_URL` (CORS).
- Ne pas lancer les seeders de démonstration (comptes au mot de passe connu).

---

## 14. Tests

```powershell
# Backend : 92 tests Feature (base SQLite en mémoire, la base MySQL n'est pas touchée)
cd backend
php artisan test

# Frontend : analyse du code et build de production
cd frontend
npm run lint
npm run build
```

Les tests couvrent : inscription et connexion, compte désactivé, permissions des trois rôles (401 / 403), accès interdit aux ressources d'un autre formateur, cycle de validation d'une formation et retour en validation après modification, accès conservé par les inscrits, inscription à une formation, progression, `completed_at` et dernière leçon ouverte, règles des avis, upload de couverture (`Storage::fake`), support PDF des leçons (upload, remplacement, type et taille, droits de lecture, suppression des fichiers), validation stricte des liens YouTube, statistiques, activité récente et gestion des utilisateurs.

---

## 15. Captures d'écran

| Tableau de bord étudiant | Lecteur de leçon |
|---|---|
| ![Tableau de bord étudiant](docs/screenshots/dashboard-etudiant.png) | ![Lecteur de leçon](docs/screenshots/lecteur-lecon.png) |

| Catalogue | Détail d'une formation |
|---|---|
| ![Catalogue](docs/screenshots/catalogue.png) | ![Détail](docs/screenshots/detail-formation.png) |

| Mes formations (étudiant) | Éditeur de formation (formateur) |
|---|---|
| ![Mes formations](docs/screenshots/mes-formations.png) | ![Éditeur](docs/screenshots/editeur-formation.png) |

| Formulaire d'une leçon (lien YouTube et/ou PDF) | Tableau de bord (admin) |
|---|---|
| ![Formulaire d'une leçon](docs/screenshots/formulaire-lecon.png) | ![Tableau de bord admin](docs/screenshots/dashboard-admin.png) |

| Connexion |
|---|
| ![Connexion](docs/screenshots/connexion.png) |

---

## 16. Design de l'interface

- **Couleurs** : vert sapin (`#1f4d3c`), orange brûlé (`#ad4a17`) et fond crème (`#f6f2ea`), définis une seule fois dans `frontend/src/index.css` (`@theme` de Tailwind). Les contrastes texte/fond respectent le niveau WCAG AA (détail dans [docs/REDESIGN.md](docs/REDESIGN.md)).
- **Typographie** : titres en serif (Fraunces), texte en Plus Jakarta Sans. Dans chaque titre de section, un mot en italique orange est souligné ou entouré par un trait dessiné à la main (component `Highlight`).
- **Boutons « pilule »** : le bouton principal est orange avec une flèche dans un cercle (`ArrowDot`).
- **Logo** : une plume d'écriture avec une goutte d'encre, sans fond (verte sur fond clair, crème sur le footer vert) ; l'onglet du navigateur garde un carré vert. Fichiers PNG transparents 512 × 512 dans [docs/logo/](docs/logo/).
- **Pages** : navbar en pilule verte, footer vert foncé avec le nom en très grand, connexion et inscription à côté d'une photo, pages 404 et 403 plein écran sur une photo en noir et blanc.
- **Photos** : photos Unsplash libres de droits, compressées en WebP, créditées dans [docs/PHOTOS.md](docs/PHOTOS.md). Les formateurs de démo ont une photo (`InstructorAvatarSeeder`).
- **Animations légères** sans bibliothèque : bandeau de catégories qui défile, apparition des sections au défilement (`IntersectionObserver`), survol des cartes. Toutes désactivées si le système demande de réduire les animations (`prefers-reduced-motion`).
- **Données réelles uniquement** : les chiffres, avis et formateurs de l'accueil viennent de l'API (`/stats`, `/reviews/featured`, `/instructors`).

---

## 17. Documentation complémentaire et limites

- [docs/GUIDE-PRESENTATION.md](docs/GUIDE-PRESENTATION.md) : préparation de la soutenance, scénario de démonstration de 10 minutes clic par clic, questions probables sur le fonctionnement, dépannage pendant la démo ; en annexe, le fonctionnement technique de bout en bout.
- [docs/DECISIONS.md](docs/DECISIONS.md) : choix techniques et leurs raisons.
- [docs/REDESIGN.md](docs/REDESIGN.md) : étapes de la refonte visuelle, palette et contrastes. [docs/PHOTOS.md](docs/PHOTOS.md) : crédits des photos.
- [docs/PROGRESS.md](docs/PROGRESS.md) : avancement du projet par phase.

### Limites connues (choix de périmètre)

- Pas de paiement, d'abonnement, de messagerie, de certificats ni de notifications en temps réel.
- Pas de récupération de mot de passe par e-mail (aucun serveur d'e-mail configuré).
- Les vidéos sont des liens YouTube intégrés : pas d'hébergement de vidéos. Les données de démo n'ont pas de vidéo (aucun lien inventé).
- Le PDF se lit dans la page sur ordinateur et tablette ; sur mobile, il se télécharge (la plupart des navigateurs mobiles n'affichent pas un PDF intégré).
- Si un admin supprime un formateur, ses formations partent en cascade dans la base mais leurs fichiers (images, PDF) restent sur le disque.
- L'ordre des leçons se change avec des flèches (accessibles au clavier), pas par glisser-déposer.
- Le token est stocké dans le `localStorage` (voir [Sécurité](#stockage-du-token--choix-et-risques)).

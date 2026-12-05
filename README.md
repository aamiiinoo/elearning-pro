# E-Learning Pro

Plateforme de formation en ligne complète : des **formateurs** créent des formations découpées en leçons, un **administrateur** les valide avant publication, et des **étudiants** s'inscrivent, suivent les leçons, voient leur progression et laissent des avis.

Projet full-stack réalisé avec une **API REST Laravel 13** et une **application React** (Vite + Tailwind CSS v4).

![Page d'accueil](docs/screenshots/accueil.png)

---

## Sommaire

1. [Fonctionnalités](#fonctionnalités)
2. [Stack technique](#stack-technique)
3. [Architecture](#architecture)
4. [Installation sur Windows (XAMPP)](#installation-sur-windows-xampp)
5. [Comptes de démonstration](#comptes-de-démonstration)
6. [Endpoints de l'API](#endpoints-de-lapi)
7. [Tests et qualité](#tests-et-qualité)
8. [Captures d'écran](#captures-décran)
9. [Documentation complémentaire](#documentation-complémentaire)

---

## Fonctionnalités

### Visiteur
- Page d'accueil avec les formations populaires et récentes, et les catégories.
- Catalogue avec recherche, filtres (catégorie, niveau), tri (récentes, populaires, mieux notées, titre) et pagination.
- Détail d'une formation : description, programme (titres des leçons), formateur, note moyenne et avis.
- Inscription (en tant qu'étudiant ou formateur) et connexion.

### Étudiant
- Inscription gratuite à une formation publiée.
- **Mes formations** : cartes avec barre de progression, filtres « En cours » / « Terminées ».
- **Lecteur de leçon** : vidéo YouTube intégrée (si la leçon en a une), contenu, bouton « Marquer comme terminée », leçon précédente / suivante, programme en barre latérale avec les leçons terminées cochées.
- Progression = leçons terminées / nombre de leçons. À 100 %, la formation est marquée **« Terminée »** (date enregistrée).
- Un avis (note de 1 à 5 + commentaire) par formation suivie, modifiable et supprimable.
- Profil : nom, e-mail, mot de passe.

### Formateur
- **Tableau de bord** : formations, étudiants, taux de complétion, note moyenne et graphique des inscriptions par mois.
- **Mes formations** avec leur statut (brouillon, en attente, publiée, refusée).
- **Éditeur de formation** : informations, catégorie, niveau, image de couverture (avec aperçu), gestion des leçons (ajout, modification, suppression, ordre), envoi en validation, affichage du motif de refus.
- **Inscrits** d'une formation avec la progression de chacun.
- Le formateur n'agit que sur **ses** formations (sinon 403).

### Administrateur
- **Tableau de bord** global : utilisateurs, formations par statut, inscriptions, avis, 4 graphiques.
- **Validation des formations** : publier ou refuser avec un motif obligatoire.
- **Utilisateurs** : filtre par rôle et statut, recherche, changement de rôle, activation / désactivation, suppression.
- **Catégories** : ajout, renommage, suppression (impossible si la catégorie contient des formations).
- Modération : suppression de n'importe quel avis.

### Cycle de vie d'une formation

```mermaid
stateDiagram-v2
    [*] --> draft : le formateur crée
    draft --> pending : envoi en validation (≥ 1 leçon)
    pending --> published : l'admin publie
    pending --> rejected : l'admin refuse (motif)
    rejected --> pending : corrigée puis renvoyée
    published --> [*]
```

Seules les formations **publiées** apparaissent dans le catalogue. Un compte **désactivé** ne peut plus se connecter (403 avec un message clair) et ses sessions sont fermées immédiatement.

---

## Stack technique

| Partie | Technologies |
|---|---|
| Backend | Laravel 13 (API REST uniquement), PHP 8.5, Laravel Sanctum (tokens Bearer), MySQL / MariaDB (XAMPP) |
| Bonnes pratiques backend | Relations Eloquent, Form Requests, API Resources, Policies, middleware de rôle, pagination, eager loading (pas de N+1), rate limiting, CORS, messages de validation en français |
| Frontend | React 19 (JavaScript), Vite, Tailwind CSS v4 (plugin Vite), React Router, axios, Context API |
| Bibliothèques front | recharts (graphiques), react-hot-toast (notifications) |
| Tests | PHPUnit (72 tests Feature, base SQLite en mémoire), oxlint, build Vite |

---

## Architecture

```mermaid
flowchart LR
    subgraph Navigateur
        R[React + React Router] --> A[axios<br/>+ token Bearer]
    end
    A -- "HTTP JSON<br/>/api/..." --> RT[routes/api.php]
    subgraph Laravel["API Laravel (php artisan serve)"]
        RT --> MW[Middleware<br/>auth:sanctum · active · role]
        MW --> C[Controller]
        C --> FR[Form Request<br/>validation]
        C --> P[Policy<br/>droits]
        C --> M[Models Eloquent]
        C --> RS[API Resource<br/>format JSON]
    end
    M --> DB[(MySQL<br/>elearning_pro_db)]
    C --> S[(storage/app/public<br/>images de couverture)]
```

```
elearning-pro/
├── backend/                  API Laravel
│   ├── app/
│   │   ├── Http/Controllers/Api/   Controllers (public, Instructor/, Admin/)
│   │   ├── Http/Middleware/        Vérification du rôle et du compte actif
│   │   ├── Http/Requests/          Validation des formulaires (Form Requests)
│   │   ├── Http/Resources/         Format des réponses JSON (API Resources)
│   │   ├── Models/                 User, Course, Lesson, Enrollment, Review…
│   │   ├── Policies/               Qui a le droit de faire quoi
│   │   └── Services/               Calcul de la progression et des statistiques
│   ├── database/                   Migrations, factories, seeders (données de démo)
│   ├── routes/api.php              Toutes les routes de l'API
│   └── tests/Feature/              Tests PHPUnit
├── frontend/                 Application React
│   └── src/
│       ├── api/axios.js            Instance axios + interceptors (token, 401)
│       ├── context/                AuthContext (utilisateur connecté)
│       ├── components/             Composants réutilisables (Navbar, CourseCard…)
│       ├── hooks/                  useApi (chargement des données), useDocumentTitle
│       ├── pages/                  Une page par écran : public/, student/, instructor/, admin/
│       └── utils/format.js         Libellés français, dates, erreurs
└── docs/                     Guide de présentation, décisions, avancement
```

### Modèle de données

```mermaid
erDiagram
    users ||--o{ courses : "crée (instructor_id)"
    categories ||--o{ courses : classe
    courses ||--o{ lessons : contient
    users ||--o{ enrollments : "s'inscrit"
    courses ||--o{ enrollments : reçoit
    users ||--o{ lesson_completions : termine
    lessons ||--o{ lesson_completions : "est terminée"
    users ||--o{ reviews : écrit
    courses ||--o{ reviews : reçoit
```

---

## Installation sur Windows (XAMPP)

### 1. Prérequis

| Outil | Version testée | Vérifier avec |
|---|---|---|
| XAMPP (PHP + MySQL/MariaDB) | PHP 8.5 | `php -v` |
| Composer | 2.x | `composer -V` |
| Node.js et npm | Node 26 / npm 11 (Node 22 minimum) | `node -v` et `npm -v` |
| Git | 2.x | `git --version` |

Laravel 13 demande **PHP 8.3 ou plus**. Les extensions PHP nécessaires (`pdo_mysql`, `mbstring`, `openssl`, `fileinfo`) sont activées par défaut dans XAMPP.

### 2. Récupérer le projet

```powershell
git clone https://github.com/aamiiinoo/elearning-pro.git
cd elearning-pro
```

### 3. Créer la base de données

Démarrez **MySQL** dans le panneau de contrôle XAMPP, puis :

```powershell
C:\xampp\mysql\bin\mysql.exe -u root -e "CREATE DATABASE elearning_pro_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### 4. Installer et lancer le backend

```powershell
cd backend
composer install
Copy-Item .env.example .env        # configuration (MySQL root sans mot de passe par défaut)
php artisan key:generate           # clé de chiffrement de l'application
php artisan migrate --seed         # tables + données de démonstration
php artisan storage:link           # rend les images de couverture accessibles
php artisan serve                  # API sur http://127.0.0.1:8000
```

Si votre MySQL a un mot de passe, modifiez `DB_PASSWORD` dans `backend/.env`.

### 5. Installer et lancer le frontend

Dans un **deuxième terminal** :

```powershell
cd frontend
npm install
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

## Comptes de démonstration

Mot de passe pour **tous** les comptes : `password`. Sur la page de connexion, un clic sur « Administrateur », « Formateur » ou « Étudiant » remplit le formulaire.

| Rôle | E-mail | Ce qu'il y a à voir |
|---|---|---|
| Administrateur | `admin@elearning.test` | 1 formation en attente de validation, statistiques globales |
| Formateur | `formateur@elearning.test` | 4 formations (3 publiées, 1 en attente), inscrits et statistiques |
| Étudiant | `etudiant@elearning.test` | 3 formations suivies : 1 terminée, 2 en cours |

Autres comptes : formatrices `sophie.martin@elearning.test` et `nadia.bennani@elearning.test` (une formation en brouillon), et 8 étudiants (`omar.tazi@`, `lina.haddad@`, `hamza.ouali@`, `chloe.dubois@`, `mehdi.alaoui@`, `imane.berrada@`, `lucas.bernard@`, `salma.kettani@` + `elearning.test`).

Les données comprennent 5 catégories, 8 formations en français (6 publiées, 1 en attente, 1 brouillon) de 5 à 6 leçons chacune, 29 inscriptions et 14 avis.

---

## Endpoints de l'API

Préfixe : `http://127.0.0.1:8000/api`. Les routes protégées attendent l'en-tête `Authorization: Bearer <token>` (token reçu à la connexion).

Format des réponses : `{ "data": ... }` pour les ressources, `{ "message": "...", "data": ... }` pour les actions, `{ "message": "...", "errors": { "champ": ["..."] } }` pour les erreurs de validation (422, en français).

### Authentification

| Méthode | URL | Accès | Description |
|---|---|---|---|
| POST | `/register` | public (10/min) | Créer un compte étudiant ou formateur, renvoie un token |
| POST | `/login` | public (10/min) | Connexion, renvoie un token (403 si compte désactivé) |
| POST | `/logout` | connecté | Supprime le token |
| GET | `/me` | connecté | Utilisateur connecté |
| PUT | `/me` | connecté | Modifier nom, e-mail, mot de passe |

### Catalogue public

| Méthode | URL | Description |
|---|---|---|
| GET | `/categories` | Catégories avec leur nombre de formations publiées |
| GET | `/courses` | Formations publiées. Paramètres : `q`, `category` (slug), `level`, `sort` (`recent`, `popular`, `rating`, `title`), `page`, `per_page` |
| GET | `/courses/{slug}` | Détail + programme + avis. Avec un token : champ `viewer` (inscription, progression, prochaine leçon, mon avis) |

### Étudiant

| Méthode | URL | Description |
|---|---|---|
| POST | `/courses/{id}/enroll` | S'inscrire à une formation publiée |
| GET | `/my/enrollments` | Mes formations avec leur progression |
| GET | `/lessons/{id}` | Contenu d'une leçon (inscrit, formateur propriétaire ou admin) + programme + navigation |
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
| GET | `/instructor/courses/{id}/students` | Inscrits et progression |
| GET, POST | `/instructor/courses/{id}/lessons` | Leçons / ajouter une leçon |
| PUT, DELETE | `/instructor/courses/{id}/lessons/{lessonId}` | Modifier / supprimer une leçon |
| PUT | `/instructor/courses/{id}/lessons/reorder` | Nouvel ordre : `{ "lessons": [ids] }` |
| GET | `/instructor/stats` | Statistiques du formateur |

### Administrateur (préfixe `/admin`)

| Méthode | URL | Description |
|---|---|---|
| GET | `/admin/stats` | Statistiques globales |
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

## Tests et qualité

```powershell
# Backend : 72 tests Feature (base SQLite en mémoire, la base MySQL n'est pas touchée)
cd backend
php artisan test

# Frontend : analyse du code et build de production
cd frontend
npm run lint
npm run build
```

Les tests couvrent : inscription et connexion, compte désactivé, permissions par rôle (403), cycle de validation d'une formation, inscription à une formation, progression et date de fin, règles des avis, upload de couverture (`Storage::fake`), statistiques et gestion des utilisateurs.

---

## Captures d'écran

| Catalogue | Détail d'une formation |
|---|---|
| ![Catalogue](docs/screenshots/catalogue.png) | ![Détail](docs/screenshots/detail-formation.png) |

| Lecteur de leçon | Mes formations (étudiant) |
|---|---|
| ![Lecteur de leçon](docs/screenshots/lecteur-lecon.png) | ![Mes formations](docs/screenshots/mes-formations.png) |

| Éditeur de formation (formateur) | Tableau de bord (admin) |
|---|---|
| ![Éditeur](docs/screenshots/editeur-formation.png) | ![Tableau de bord admin](docs/screenshots/dashboard-admin.png) |

---

## Documentation complémentaire

- [docs/GUIDE-PRESENTATION.md](docs/GUIDE-PRESENTATION.md) : fonctionnement de bout en bout, rôle de chaque dossier, trajet d'une requête et scénario de démonstration de 10 minutes.
- [docs/DECISIONS.md](docs/DECISIONS.md) : choix techniques et leurs raisons.
- [docs/PROGRESS.md](docs/PROGRESS.md) : avancement du projet par phase.

### Limites connues

- Pas de paiement : toutes les formations sont gratuites.
- Pas de récupération de mot de passe par e-mail (aucun serveur d'e-mail configuré).
- Les vidéos sont des liens YouTube intégrés : pas d'hébergement de vidéos. Les données de démo n'ont pas de vidéo (aucun lien inventé).
- Le token est stocké dans le `localStorage` du navigateur : simple et adapté à une API à tokens, mais un cookie `httpOnly` serait plus robuste face aux failles XSS en production.

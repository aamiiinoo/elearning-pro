# Projet : E-Learning Pro (Laravel + React) — cahier des charges

## Mission
Tu es un développeur full-stack senior. Tu construis SEUL, de A à Z, une plateforme e-learning complète,
professionnelle et fonctionnelle. Le propriétaire est un étudiant qui va la publier sur GitHub comme
projet portfolio et peut-être la présenter à son professeur.

## Autonomie (OBLIGATOIRE)
- Ne me pose AUCUNE question. Quand une décision n'est pas précisée ici, prends l'option la plus
  standard et professionnelle, puis note-la dans docs/DECISIONS.md (décision + raison en une ligne).
- Ne t'arrête pas avant la « Définition de terminé » en bas de ce fichier.
- Tiens docs/PROGRESS.md à jour : une case à cocher par phase. Si la session s'interrompt, une nouvelle
  session reprend à partir de ce fichier.
- Après chaque phase : vérifie que ça marche (tests, build), commit, puis push.
- Si une commande échoue, lis l'erreur, corrige la cause et réessaie. Ne contourne jamais un test qui échoue.

## Environnement (Windows)
- PHP 8.5 (XAMPP dans C:\xampp), Composer 2, Node.js 26, npm 11, Git.
- MySQL de XAMPP : 127.0.0.1:3306, utilisateur root, mot de passe vide. Client : C:\xampp\mysql\bin\mysql.exe
- Base de données : elearning_pro_db (crée-la toi-même avec le client mysql, utf8mb4_unicode_ci).
- Ne touche à RIEN en dehors de C:\dev\FullStack\elearning-pro (en particulier pas à C:\dev\FullStack\elearning).

## Stack
- backend/ : Laravel 13 (API REST uniquement), Sanctum (tokens Bearer), MySQL, PHPUnit.
  Bonnes pratiques : Eloquent relationships, Form Requests, API Resources, Policies, middleware de rôle,
  pagination, eager loading (pas de N+1), rate limiting sur login/register, CORS pour http://localhost:5173.
  Upload des images de couverture sur le disque public (php artisan storage:link).
- frontend/ : React (Vite), JavaScript (pas TypeScript), Tailwind CSS v4 (plugin Vite), React Router,
  axios (instance avec intercepteur qui ajoute le token et gère les 401), Context API pour l'authentification.
  Bibliothèques en plus autorisées si utiles : recharts (graphiques), react-hot-toast (notifications).
- Interface 100 % en français. Code, tables, colonnes, routes et variables en anglais.
- URL de l'API côté front dans frontend/.env : VITE_API_URL=http://127.0.0.1:8000/api

## Rôles
- admin : gère les utilisateurs (liste, filtre par rôle, changer le rôle, activer/désactiver, supprimer),
  gère les catégories, valide ou refuse les formations (avec un motif de refus), voit les statistiques globales.
- instructor (formateur) : crée, modifie et supprime SES formations et leurs leçons, envoie une formation en
  validation, voit ses inscrits et leur progression, voit ses statistiques.
- student (étudiant) : parcourt le catalogue, s'inscrit, suit les leçons, marque une leçon comme terminée,
  voit sa progression, laisse un avis.
- À l'inscription, l'utilisateur choisit étudiant ou formateur. L'admin vient uniquement des seeders.
- Un compte désactivé ne peut plus se connecter (403 avec un message clair).

## Modèle de données
- users : id, name, email (unique), password, role (admin|instructor|student, défaut student),
  is_active (bool, défaut true), timestamps
- categories : id, name, slug (unique), timestamps
- courses : id, instructor_id (FK users), category_id (FK categories), title, slug (unique), description,
  level (beginner|intermediate|advanced), cover_image (nullable),
  status (draft|pending|published|rejected, défaut draft), rejection_reason (nullable), timestamps
- lessons : id, course_id (FK), title, content (text), video_url (nullable, lien YouTube), position (int),
  duration_minutes (nullable), timestamps
- enrollments : id, user_id, course_id, completed_at (nullable), timestamps — unique(user_id, course_id)
- lesson_completions : id, user_id, lesson_id, timestamps — unique(user_id, lesson_id)
- reviews : id, user_id, course_id, rating (1 à 5), comment (nullable), timestamps — unique(user_id, course_id)
Clés étrangères avec cascadeOnDelete là où c'est logique.

## Règles métier
- Cycle d'une formation : draft → (le formateur l'envoie) pending → (l'admin) published ou rejected.
  Une formation rejected peut être corrigée et renvoyée. Seules les formations published sont visibles
  dans le catalogue public.
- Le contenu d'une leçon n'est accessible qu'aux étudiants inscrits, au formateur propriétaire et à l'admin.
  Les visiteurs voient seulement le programme (titres des leçons).
- Progression = leçons terminées / nombre total de leçons de la formation, en %. À 100 %,
  enrollments.completed_at est rempli et la formation s'affiche « Terminée ».
- Avis : uniquement par un étudiant inscrit, un seul par formation (modifiable). Note moyenne affichée partout.
- Le formateur ne peut agir que sur ses propres formations (Policies). Sinon 403.

## API (préfixe /api) — à compléter si nécessaire
- Auth : POST register, POST login, POST logout, GET me
- Public : GET categories, GET courses (recherche q, filtre category et level, tri, pagination),
  GET courses/{slug} (détail + programme + note moyenne + avis)
- Étudiant : POST courses/{course}/enroll, GET my/enrollments (avec progression),
  GET lessons/{lesson}, POST lessons/{lesson}/complete, DELETE lessons/{lesson}/complete,
  POST courses/{course}/reviews, PUT reviews/{review}, DELETE reviews/{review}
- Formateur : CRUD instructor/courses, POST instructor/courses/{course}/cover (upload),
  POST instructor/courses/{course}/submit, CRUD instructor/courses/{course}/lessons,
  PUT instructor/courses/{course}/lessons/reorder, GET instructor/courses/{course}/students,
  GET instructor/stats
- Admin : GET/PUT/DELETE admin/users, CRUD admin/categories, GET admin/courses?status=pending,
  POST admin/courses/{course}/approve, POST admin/courses/{course}/reject, GET admin/stats
- Réponses JSON homogènes. Erreurs de validation en 422 avec les messages en français
  (installe/configure la langue fr pour la validation).

## Pages du front
- Public : Accueil (présentation + formations récentes/populaires), Catalogue (recherche, filtres,
  pagination), Détail d'une formation (description, programme, formateur, avis, bouton S'inscrire),
  Connexion, Inscription, page 404.
- Étudiant : Mes formations (cartes + barres de progression), Lecteur de leçon (vidéo YouTube intégrée
  si video_url, contenu, bouton « Marquer comme terminée », leçon précédente/suivante, programme dans
  une barre latérale avec les leçons terminées cochées), Profil.
- Formateur : Tableau de bord (statistiques + graphique), Mes formations (avec statut), Éditeur de
  formation (infos, catégorie, niveau, upload de couverture avec aperçu, gestion des leçons et de leur
  ordre, bouton « Envoyer en validation », affichage du motif de refus), Inscrits et progression.
- Admin : Tableau de bord (statistiques globales + graphiques), Utilisateurs, Validation des formations,
  Catégories.
- Routes protégées par rôle. Navbar qui change selon le rôle. Design moderne, propre et responsive
  (mobile → desktop), états de chargement, états vides, messages d'erreur, notifications toast.
- Formation sans image : afficher un dégradé de couleur avec l'initiale du titre.

## Données de démo (seeders)
- Comptes (mot de passe « password » pour tous) :
  admin@elearning.test, formateur@elearning.test, etudiant@elearning.test
  + 2 autres formateurs et 8 autres étudiants.
- 5 catégories, 8 formations réalistes en français (6 published, 1 pending, 1 draft),
  5 à 8 leçons chacune avec un vrai contenu pédagogique de quelques paragraphes.
- N'invente PAS d'URL YouTube : laisse video_url à null dans les seeders.
- Des inscriptions, des leçons terminées et des avis variés, pour que les tableaux de bord aient des données.

## Tests
- Tests Feature PHPUnit (base de test SQLite en mémoire) : inscription/connexion, compte désactivé,
  permissions par rôle (403), cycle de validation d'une formation, inscription à une formation,
  progression et completed_at, règles des avis, upload de couverture (Storage::fake).
- Le front doit passer : npm run build et npm run lint sans erreur.

## Git et GitHub
- Un seul dépôt Git à la racine (elearning-pro/), avec backend/ et frontend/.
- .gitignore : jamais de .env, vendor/, node_modules/, storage/*.key, fichiers de build.
  Fournis backend/.env.example et frontend/.env.example.
- Remote origin = l'URL GitHub donnée dans le premier message. Push sur la branche main.
- Un commit à la fin de chaque phase, message clair en anglais (ex. « feat(api): courses CRUD with policies »).
- Jamais de git push --force.

## Documentation à produire
- README.md (en français) : présentation, fonctionnalités, stack, schéma d'architecture, installation
  pas à pas sur Windows avec XAMPP, comptes de démo, liste des endpoints de l'API, commandes de test.
- docs/GUIDE-PRESENTATION.md (en français, pour un débutant) : comment l'application fonctionne de bout
  en bout, le rôle de chaque dossier et des fichiers importants, le trajet d'une requête (React → axios →
  route → controller → policy → model → MySQL → resource JSON → React), et un scénario de démo de
  10 minutes (qui se connecte, quoi cliquer, quoi dire).
- docs/DECISIONS.md et docs/PROGRESS.md.

## Ordre des phases
0. Vérifier l'environnement (php -v, composer -V, node -v, npm -v, git --version, connexion MySQL),
   créer la base, git init, premier commit, ajouter le remote, premier push.
1. backend : projet Laravel, configuration .env MySQL, install:api, CORS, langue fr.
2. Migrations, models, relations, factories, seeders.
3. Authentification + rôles + middleware + compte désactivé.
4. Catégories, formations, leçons, upload, policies, cycle de validation.
5. Inscriptions, progression, avis.
6. Statistiques formateur et admin, gestion des utilisateurs.
7. Tests backend (tous verts).
8. frontend : Vite + React + Tailwind + Router + axios + AuthContext + layout.
9. Pages publiques.
10. Pages étudiant.
11. Pages formateur.
12. Pages admin.
13. Finitions : responsive, accessibilité de base, états vides et erreurs, cohérence visuelle.
14. Documentation.
15. Vérification finale (voir ci-dessous) puis dernier commit et push.

## Définition de terminé
- php artisan migrate:fresh --seed fonctionne sans erreur.
- php artisan test : tous les tests passent.
- npm run build et npm run lint : sans erreur.
- Les deux serveurs démarrent (php artisan serve et npm run dev) et un test des endpoints principaux
  avec curl ou Invoke-RestMethod (login des 3 comptes, catalogue, inscription, complétion) répond correctement.
- Tous les parcours des 3 rôles décrits ci-dessus sont réalisables dans l'interface.
- README et GUIDE-PRESENTATION écrits. Tout est commité et poussé sur GitHub.
- Termine par un résumé en français : ce qui a été construit, comment lancer le projet, les comptes de démo,
  et les limites connues.

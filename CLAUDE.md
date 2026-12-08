# Projet : E-Learning (Laravel + React) — cahier des charges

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
  Bibliothèques en plus autorisées si utiles : recharts (graphiques), react-hot-toast (notifications),
  lucide-react (icônes).
  Organisation : src/api, src/context, src/hooks, src/layouts (MainLayout public, DashboardLayout avec
  barre latérale), src/routes (ProtectedRoute, GuestRoute), src/components, src/pages/{public,auth,student,
  instructor,admin}, src/utils.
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
- La plateforme garde toujours au moins un admin actif (impossible de rétrograder, désactiver ou
  supprimer le dernier : 422).

## Modèle de données
- users : id, name, email (unique), password, role (admin|instructor|student, défaut student),
  avatar_path (nullable, disque public), is_active (bool, défaut true), timestamps
- categories : id, name, slug (unique), timestamps
- courses : id, instructor_id (FK users), category_id (FK categories), title, slug (unique), description,
  level (beginner|intermediate|advanced), cover_image (nullable),
  status (draft|pending|published|rejected, défaut draft), rejection_reason (nullable), timestamps
- lessons : id, course_id (FK), title, content (text), video_url (nullable, lien YouTube),
  pdf_path (nullable, disque privé), pdf_name (nullable), position (int), duration_minutes (nullable), timestamps
- enrollments : id, user_id, course_id, last_lesson_id (nullable, FK lessons nullOnDelete), completed_at
  (nullable), last_accessed_at (nullable), timestamps — unique(user_id, course_id)
- lesson_completions : id, user_id, lesson_id, timestamps — unique(user_id, lesson_id)
- reviews : id, user_id, course_id, rating (1 à 5), comment (nullable), timestamps — unique(user_id, course_id)
Clés étrangères avec cascadeOnDelete là où c'est logique.

## Règles métier
- Cycle d'une formation : draft → (le formateur l'envoie) pending → (l'admin) published ou rejected.
  Une formation rejected peut être corrigée et renvoyée. Seules les formations published sont visibles
  dans le catalogue public. Une formation pending reste modifiable par son formateur.
- Re-validation : si le formateur modifie réellement une formation published (titre, description,
  catégorie, niveau, ou ajout/modification/suppression d'une leçon), elle repasse en pending.
- Le contenu d'une leçon n'est accessible qu'aux étudiants inscrits, au formateur propriétaire et à l'admin.
  Les visiteurs voient seulement le programme (titres des leçons). Un étudiant inscrit garde l'accès même
  si la formation repasse en validation.
- Ouvrir une leçon enregistre la dernière leçon consultée (bouton « Reprendre l'apprentissage »).
- video_url : uniquement un lien YouTube valide (watch, embed, shorts, youtu.be).
- Supports d'une leçon : lien YouTube et/ou fichier PDF (10 Mo max), tous deux facultatifs. Le PDF est
  rangé sur le disque privé et lu via l'API avec les mêmes droits que le contenu. Ajouter, remplacer ou
  retirer un PDF compte comme une modification (re-validation d'une formation publiée).
- Progression = leçons terminées / nombre total de leçons de la formation, en %. À 100 %,
  enrollments.completed_at est rempli et la formation s'affiche « Terminée ».
- Avis : uniquement par un étudiant inscrit, un seul par formation (modifiable). Note moyenne affichée partout.
- Le formateur ne peut agir que sur ses propres formations (Policies). Sinon 403.

## API (préfixe /api) — à compléter si nécessaire
- Auth : POST register, POST login, POST logout, GET me
- Public : GET categories, GET courses (recherche q, filtre category et level, tri, pagination),
  GET courses/{slug} (détail + programme + note moyenne + avis),
  GET stats, GET instructors, GET reviews/featured (données réelles de la page d'accueil, sans e-mail)
- Étudiant : POST courses/{course}/enroll, GET my/enrollments (avec progression),
  GET lessons/{lesson}, GET lessons/{lesson}/pdf, POST lessons/{lesson}/complete, DELETE lessons/{lesson}/complete,
  POST courses/{course}/reviews, PUT reviews/{review}, DELETE reviews/{review}
- Formateur : CRUD instructor/courses, POST instructor/courses/{course}/cover (upload),
  POST instructor/courses/{course}/submit, CRUD instructor/courses/{course}/lessons,
  PUT instructor/courses/{course}/lessons/reorder, POST/DELETE instructor/courses/{course}/lessons/{lesson}/pdf,
  GET instructor/courses/{course}/students,
  GET instructor/stats
- Admin : GET/PUT/DELETE admin/users, CRUD admin/categories, GET admin/courses?status=pending,
  POST admin/courses/{course}/approve, POST admin/courses/{course}/reject, GET admin/stats
  (avec recent_activity : les 5 derniers événements)
- GET instructor/courses/{course}/students renvoie aussi les avis de la formation.
- Réponses JSON homogènes. Erreurs de validation en 422 avec les messages en français
  (installe/configure la langue fr pour la validation).

## Pages du front
- Public : Accueil (présentation + formations récentes/populaires), Catalogue (recherche, filtres,
  pagination), Détail d'une formation (description, programme, formateur, avis, bouton S'inscrire),
  Connexion, Inscription, page 404, page 403 (rôle non autorisé).
- Étudiant : Tableau de bord (statistiques + « Reprendre l'apprentissage »),
  Mes formations (cartes + barres de progression, badge En cours / Terminée), Lecteur de leçon (vidéo YouTube intégrée
  si video_url, contenu, bouton « Marquer comme terminée », leçon précédente/suivante, programme dans
  une barre latérale avec les leçons terminées cochées), Profil.
- Formateur : Tableau de bord (statistiques + graphique), Mes formations (avec statut), Éditeur de
  formation (infos, catégorie, niveau, upload de couverture avec aperçu, gestion des leçons et de leur
  ordre, bouton « Envoyer en validation », affichage du motif de refus), Inscrits et progression + avis reçus.
- Admin : Tableau de bord (statistiques globales + graphiques + activité récente), Utilisateurs (avec
  fiche détaillée), Validation des formations, Catégories.
- Routes protégées par rôle. Navbar pour les pages publiques ; barre latérale propre à chaque rôle dans
  les espaces connectés (tiroir sur mobile). Design moderne, propre et responsive
  (mobile → desktop), états de chargement, états vides, messages d'erreur, notifications toast.
- Formation sans image : afficher un dégradé de couleur avec l'initiale du titre.
- Référence visuelle (capture fournie par un collègue) : s'en inspirer sans copier la marque —
  fond clair chaleureux, grands titres serif, accents orange/jaune, boutons arrondis « pilule »,
  illustration originale dans le hero, sections catégories / formations populaires / avantages / étapes.
- Boîte « comptes de démo » sur la page de connexion visible uniquement en développement.

## Sécurité
- Policies sur chaque ressource (pas d'IDOR), texte toujours échappé par React (pas de
  dangerouslySetInnerHTML), mots de passe hachés, rate limiting, CORS restreint.
- Documenter le stockage du token (localStorage) et ses risques. Pour un déploiement public :
  HTTPS obligatoire, APP_DEBUG=false, comptes de démo supprimés ou mots de passe changés.

## Hors périmètre
- Pas de paiement, d'abonnement, de certificat, de chat, de gamification ni de temps réel.

## Données de démo (seeders)
- Comptes (mot de passe « password » pour tous) :
  admin@elearning.test, formateur@elearning.test, etudiant@elearning.test
  + 2 autres formateurs et 8 autres étudiants.
- 5 catégories, 8 formations réalistes en français (6 published, 1 pending, 1 draft),
  5 à 8 leçons chacune avec un vrai contenu pédagogique de quelques paragraphes.
- N'invente PAS d'URL YouTube : laisse video_url à null dans les seeders.
- Chaque formation de démo a une image de couverture originale (pas de logo officiel ni de photo sous droits)
  et deux leçons ont un aide-mémoire PDF ; fichiers dans backend/database/seeders/assets, copiés par CourseSeeder.
- Les 3 formateurs de démo ont une photo Unsplash (assets/avatars, copiées par InstructorAvatarSeeder).
  Photos du site dans frontend/src/assets/photos, créditées dans docs/PHOTOS.md.
- Nom affiché de la plateforme : « E-Learning ». Les noms techniques (dossier elearning-pro, dépôt GitHub,
  base elearning_pro_db) ne changent pas.
- Des inscriptions, des leçons terminées et des avis variés, pour que les tableaux de bord aient des données.

## Tests
- Tests Feature PHPUnit (base de test SQLite en mémoire) : inscription/connexion, compte désactivé,
  permissions par rôle (403), cycle de validation d'une formation, inscription à une formation,
  progression et completed_at, règles des avis, upload de couverture (Storage::fake),
  re-validation d'une formation publiée modifiée, dernière leçon consultée, dernier admin protégé,
  support PDF des leçons (upload, type et taille, droits de lecture, suppression des fichiers).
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
  En plus : objectifs, rôles, technologies et leur utilité, diagrammes Mermaid (cas d'utilisation,
  cycle de vie d'une formation, modèle entité-association, classes, séquence d'une requête),
  sécurité et risques du token, checklist de déploiement, captures d'écran, limites.
- docs/GUIDE-PRESENTATION.md (en français, pour un débutant). La soutenance est une démonstration du site
  (le professeur ne questionne pas sur le code), donc le guide commence par : la préparation, un scénario
  de démo de 10 minutes clic par clic (qui se connecte, quoi cliquer, quoi dire, en mots simples), les
  questions probables sur le fonctionnement du site et un tableau « si quelque chose ne marche pas ».
  En annexe : comment l'application fonctionne de bout en bout, le rôle de chaque dossier, le trajet d'une
  requête (React → axios → route → controller → policy → model → MySQL → resource JSON → React) et les
  questions techniques (N+1, 403, IDOR, XSS, token, re-validation...).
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
16-19. Évolutions issues du cahier des charges du collègue (backend, frontend, documentation,
   vérification) : voir docs/PROGRESS.md.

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

# Décisions techniques

Chaque ligne : la décision, puis la raison.

- **Extension PHP `gd` absente** : les tests d'upload utilisent `UploadedFile::fake()->create()` au lieu de `->image()`, car `->image()` a besoin de GD et on ne modifie pas l'installation XAMPP.
- **Suppression de backend/CLAUDE.md et backend/AGENTS.md** générés par Laravel 13 : ils demandent d'installer Laravel Boost, un outil d'agent hors de la stack demandée.
- **Traductions fr via laravel-lang/common (dev)** : messages de validation complets et maintenus, plutôt qu'un fichier écrit à la main.
- **FILESYSTEM_DISK=public** : les images de couverture doivent être servies publiquement via /storage.
- **CORS limité à localhost:5173 et 127.0.0.1:5173** (variable FRONTEND_URL) : seul le front React appelle l'API.
- **Slug d'une formation figé à la création** (suffixe -2, -3 si doublon) : les liens partagés restent valides même si le titre change.
- **category_id en restrictOnDelete** : on ne peut pas supprimer une catégorie qui contient des formations (l'API renvoie un message clair) ; les autres FK sont en cascade.
- **Contenu des formations de démo dans database/seeders/data/courses.php** : sépare le texte pédagogique de la logique du seeder.
- **Seeder d'inscriptions avec graine fixe (mt_srand)** : données identiques à chaque migrate:fresh --seed, donc démo reproductible.
- **Backend API pur** : suppression de la vue welcome, de Vite et de package.json côté Laravel ; GET / renvoie un JSON. Le seul frontend est le projet React.
- **Format JSON homogène** : ressources dans { data }, actions dans { message, data? }, erreurs dans { message, errors? } (401/403/404/405/429 traduits en français dans bootstrap/app.php).
- **Middleware active en plus du refus au login** : un compte désactivé pendant qu'il est connecté est bloqué (403) dès sa requête suivante et son token est supprimé.
- **Rate limit auth : 10 essais/minute par e-mail + IP** ; limite générale API : 120 requêtes/minute.
- **Model::preventLazyLoading() hors production** : tout oubli d'eager loading (N+1) fait échouer les tests.
- **PUT /api/me ajouté** pour la page Profil (nom, e-mail, mot de passe avec mot de passe actuel).
- **Formation non publiée = 404 pour les visiteurs** (pas 403) : on ne révèle pas l'existence d'un brouillon ; le propriétaire et l'admin peuvent la prévisualiser.
- ~~Modification interdite pendant la validation~~ → remplacée (voir « Évolutions » plus bas) : une formation en attente reste modifiable, et une formation publiée modifiée repasse en validation.
- **Envoi en validation impossible sans au moins une leçon** (422).
- **Deux resources de leçon** : LessonSummaryResource (programme, sans contenu) pour le public, LessonResource (complète) pour les personnes autorisées.
- **ProgressService** : calcul de progression et de completed_at centralisé ; recalculé aussi quand le formateur ajoute ou supprime une leçon.
- **Couverture : JPG/PNG/WebP, 2 Mo max**, ancienne image supprimée du disque au remplacement et à la suppression de la formation.
- **Champ viewer dans GET /courses/{slug}** (token facultatif) : inscription, progression, prochaine leçon et avis de l'utilisateur, pour éviter des appels supplémentaires côté front.
- **Décocher une leçon (DELETE lessons/{id}/complete) remet completed_at à null** si la formation n'est plus à 100 %.
- **Double inscription ou deuxième avis = 422** avec un message explicite (l'avis existant se modifie avec PUT).
- **Inscription/avis réservés au rôle student** ; l'admin peut supprimer n'importe quel avis (modération).
- **Statistiques groupées par mois en PHP** (StatsService) : même code pour MySQL et SQLite (tests).
- **L'admin ne peut ni se désactiver, ni changer son rôle, ni se supprimer** (422) ; un formateur qui possède des formations doit rester formateur.
- **Désactivation d'un compte = suppression immédiate de ses tokens.**
- **Design system (ui-ux-pro-max, style Flat)** ajusté : primary #0F766E au lieu de #0D9488 et accent #C2410C au lieu de #D97706 (contraste ≥ 4,5:1 avec du texte blanc), police Plus Jakarta Sans au lieu de Baloo 2/Comic Neue (destinées aux enfants), bordures grises #E2E8F0.
- ~~Icônes SVG écrites à la main~~ → remplacées par lucide-react (voir « Évolutions »).
- **Lint du front avec oxlint** : c'est l'outil fourni par le template Vite actuel (`npm run lint`).
- **Token Sanctum dans le localStorage** : simple à comprendre et suffisant pour une API à tokens Bearer ; un 401 vide le token et renvoie vers la connexion.
- **React Router en mode « déclaratif » (`<BrowserRouter>` + `<Routes>`)** : la forme la plus proche du cours, sans loaders ni data router.
- **Custom hook useApi** pour tous les chargements (data / loading / error / reload) : évite de répéter le même useEffect dans chaque page ; `loading` est calculé pendant le rendu (pas de setState synchrone dans l'effet).
- **Filtres du catalogue dans l'URL** (useSearchParams) : lien partageable et bouton « retour » du navigateur fonctionnel.
- **Ordre des leçons avec des flèches ↑/↓** plutôt qu'un glisser-déposer : utilisable au clavier, sans bibliothèque supplémentaire.
- **Fenêtres de confirmation avec l'élément natif `<dialog>`** : Échap, focus et fond grisé gérés par le navigateur.
- **Pages formateur et admin chargées avec React.lazy** : recharts n'est téléchargé que sur les tableaux de bord (bundle principal ~408 Ko au lieu de ~848 Ko).
- **Titre d'onglet par page (useDocumentTitle)** : repère pour l'utilisateur et les lecteurs d'écran.
- **Comptes de démonstration cliquables sur la page de connexion, en développement seulement** (`import.meta.env.DEV`) : facilite la présentation sans exposer les identifiants dans un build de production.
- **E-mail Git « noreply » de GitHub, configuré seulement pour ce dépôt** : GitHub refusait le push (GH007, protection de l'e-mail privé) ; les commits non encore poussés ont été réécrits avec cette adresse, sans force push.

## Évolutions (fusion avec le cahier des charges du collègue)

- **Re-validation** : une formation publiée dont le titre, la description, la catégorie, le niveau changent, ou dont une leçon est ajoutée, modifiée ou supprimée, repasse en `pending` (`Course::sendBackToReviewIfPublished()`) ; changer la couverture ou l'ordre des leçons ne déclenche rien. Raison : l'admin valide toujours le contenu visible des étudiants.
- **Détection des vrais changements avec `fill()` + `isDirty()`** : enregistrer un formulaire sans modification ne renvoie pas la formation en validation.
- **Formation en attente modifiable par son formateur** : il peut corriger une erreur sans attendre la décision de l'admin, qui voit toujours la dernière version.
- **Un étudiant inscrit garde l'accès aux leçons** même si la formation repasse en validation : on ne retire pas un contenu auquel il s'est inscrit.
- **Dernière leçon consultée (`enrollments.last_lesson_id`, `last_accessed_at`)** mise à jour à l'ouverture d'une leçon : alimente le bouton « Reprendre l'apprentissage ».
- **Tableau de bord étudiant (/student)** comme page d'accueil de l'espace étudiant, en plus de « Mes formations ».
- **Barre latérale par rôle (DashboardLayout + Sidebar)** pour les espaces connectés ; la Navbar reste pour les pages publiques. Raison : navigation claire et standard pour un back-office.
- **Page 403 dédiée** quand un utilisateur connecté ouvre une page d'un autre rôle (au lieu d'une redirection silencieuse).
- **Dossiers `routes/` (ProtectedRoute, GuestRoute) et `pages/auth/` (connexion, inscription)** : organisation demandée par le nouveau cahier des charges.
- **lucide-react pour les icônes**, derrière le component `Icon` (une seule bibliothèque d'icônes, cohérente) ; autorisée par le nouveau cahier des charges.
- **Design inspiré de la référence visuelle, sans copier la marque** : titres en Fraunces (serif), fond crème #FAF8F4, accents orange et jaune, boutons « pilule », illustration SVG originale. Nom, logo et textes restent ceux d'E-Learning.
- **Graphique des inscriptions d'utilisateurs retiré du tableau de bord admin** au profit de l'activité récente : moins de graphiques redondants.
- **Activité récente limitée à 5 événements** (nouveaux comptes, inscriptions, avis, soumissions) : la carte garde la hauteur du graphique voisin.
- **Le seeder ne crée jamais de dates futures** (`notInFuture()`) : sinon l'activité affichait « dans 24 heures ».
- **Validation stricte des liens YouTube** (watch, embed, shorts, youtu.be + identifiant de 11 caractères) : seule une vidéo YouTube réelle peut être intégrée.
- **Protection du dernier admin actif** : impossible de le rétrograder, le désactiver ou le supprimer (422).
- **Avis visibles par le formateur** sur la page « Inscrits » de sa formation.
- **Hors périmètre volontaire** : paiements, abonnements, certificats, chat, gamification, temps réel.

## Évolutions demandées après les tests du propriétaire

- **Nom affiché « E-Learning » (sans « Pro »)** : seulement le nom visible (logo, titres, textes, documentation). Le dossier `elearning-pro`, le dépôt GitHub et la base `elearning_pro_db` gardent leur nom pour ne pas casser l'installation.
- **Support PDF par leçon, en plus du lien YouTube** (l'un, l'autre ou les deux) : colonnes `pdf_path` et `pdf_name` sur `lessons`, 10 Mo maximum, type vérifié dans le contenu (`mimes:pdf`).
- **PDF sur le disque privé `local`** et lus via `GET /api/lessons/{id}/pdf` : même protection que le contenu des leçons (`LessonPolicy`), alors qu'un fichier du disque `public` serait lisible par tout le monde.
- **Lecture du PDF côté React avec axios en `blob` + `URL.createObjectURL`** : un lien `<a href>` n'enverrait pas le token Bearer. « Lire ici » seulement à partir de la tablette (peu de navigateurs mobiles affichent un PDF intégré), « Télécharger » partout.
- **Envoi du PDF après l'enregistrement de la leçon** (deux requêtes : JSON puis FormData) : le PDF a besoin de l'identifiant de la leçon, et le reste de l'API des leçons reste en JSON simple.
- **Ajouter, remplacer ou retirer un PDF compte comme une modification du contenu** : une formation publiée repasse en validation.
- **Fichiers supprimés du disque** quand on remplace ou retire un PDF, supprime une leçon ou une formation.
- **Images de couverture des 8 formations de démo créées en HTML/CSS puis converties en JPG 1280 × 720** (Edge sans interface) : créations originales aux couleurs du site, sans logo officiel ni photo soumise à des droits.
- **Deux aide-mémoires PDF de démonstration** (HTML/CSS et JavaScript) écrits pour le projet et attachés à la première leçon de ces formations : la fonctionnalité est visible dès `migrate:fresh --seed`.
- **Fichiers de démo dans `database/seeders/assets/`** (versionnés) et copiés sur les disques par `CourseSeeder` : `storage/` n'est pas versionné.
- **GUIDE-PRESENTATION centré sur la démonstration** : la soutenance est une démo du site sans questions sur le code ; préparation, scénario clic par clic, questions sur le fonctionnement et dépannage passent en premier, la partie technique devient une annexe.
- **Prop `size="lg"` sur le component Modal** pour le formulaire de leçon, plus large, sans changer les autres fenêtres.

## Refonte visuelle (branche `redesign`)

- **Travail sur une branche `redesign`** : `main` reste intact, on compare avec `git switch main` / `git switch redesign`.
- **Maquettes d'inspiration ignorées par Git** (`docs/inspiration/`) : elles appartiennent à un autre designer ; on reprend l'ambiance, jamais les noms, logos ni textes.
- **Palette vert sapin / orange brûlé / crème choisie à la main** : la proposition du skill ui-ux-pro-max (indigo, polices enfantines) ne correspondait pas à la maquette. Chaque couleur de texte a été vérifiée à 4,5:1 minimum (WCAG AA) ; l'orange vif `#d9762f` sert seulement à la décoration.
- **Fraunces (serif) pour les titres + Plus Jakarta Sans pour le texte**, via Google Fonts comme avant : pas de nouvelle dépendance npm.
- **Tableaux de bord : couleurs seulement**, même mise en page, pour ne rien casser dans les parcours de démonstration.
- **Photos Unsplash téléchargées dans le dépôt** (WebP, 1600 px et 250 Ko maximum) plutôt que chargées depuis Unsplash : le site marche hors ligne pendant la démo. Crédits dans `docs/PHOTOS.md`.
- **Colonne `users.avatar_path` facultative** + `InstructorAvatarSeeder` (idempotent) : les 3 formateurs de démo ont une photo ; sans photo, on affiche les initiales.
- **Trois endpoints publics en lecture seule** (`GET /stats`, `/instructors`, `/reviews/featured`) avec API Resources sans e-mail et eager loading : l'accueil n'affiche que de vraies données, jamais de chiffres inventés.
- **Animations en CSS + IntersectionObserver, sans bibliothèque**, toutes coupées par `prefers-reduced-motion`.
- **Carrousel d'avis en défilement natif (scroll-snap)** plutôt qu'en JavaScript : il marche aussi au doigt et au clavier. La bande est `position: relative` pour que les textes `sr-only` des cartes hors écran ne débordent pas de la page.
- **Pages 404/403 partagées dans un component `ErrorScreen`** ; la 403 s'affiche dans l'espace connecté, à côté de la barre latérale.
- **Logo plume** (choix du propriétaire parmi 3 propositions) : une plume crème avec une goutte d'encre orange, plus lisible en petit qu'un livre ouvert ; le nom « E-Learning » ne change pas.
- **Logo plume sans fond** (choix du propriétaire) : plume verte sur fond clair, crème sur le footer ; trous faits avec un `<mask>` SVG (vraie transparence) et `useId` pour un id de masque unique par logo. Le favicon garde un carré vert pour rester visible sur un onglet sombre. PNG transparents exportés dans docs/logo/.

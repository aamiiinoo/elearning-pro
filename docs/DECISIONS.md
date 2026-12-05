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
- **Modification interdite pendant la validation (pending)** : l'admin examine exactement ce qui a été soumis ; une formation publiée reste modifiable sans repasser en validation.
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
- **Icônes SVG écrites dans components/Icon.jsx** (tracés Lucide, licence ISC) plutôt que la bibliothèque lucide-react : le cahier des charges n'autorise que recharts et react-hot-toast en plus.
- **Lint du front avec oxlint** : c'est l'outil fourni par le template Vite actuel (`npm run lint`).
- **Token Sanctum dans le localStorage** : simple à comprendre et suffisant pour une API à tokens Bearer ; un 401 vide le token et renvoie vers la connexion.
- **React Router en mode « déclaratif » (`<BrowserRouter>` + `<Routes>`)** : la forme la plus proche du cours, sans loaders ni data router.
- **E-mail Git « noreply » de GitHub, configuré seulement pour ce dépôt** : GitHub refusait le push (GH007, protection de l'e-mail privé) ; les commits non encore poussés ont été réécrits avec cette adresse, sans force push.

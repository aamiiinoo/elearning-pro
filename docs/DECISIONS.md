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

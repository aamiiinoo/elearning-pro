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

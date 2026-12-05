# Décisions techniques

Chaque ligne : la décision, puis la raison.

- **Extension PHP `gd` absente** : les tests d'upload utilisent `UploadedFile::fake()->create()` au lieu de `->image()`, car `->image()` a besoin de GD et on ne modifie pas l'installation XAMPP.
- **Suppression de backend/CLAUDE.md et backend/AGENTS.md** générés par Laravel 13 : ils demandent d'installer Laravel Boost, un outil d'agent hors de la stack demandée.
- **Traductions fr via laravel-lang/common (dev)** : messages de validation complets et maintenus, plutôt qu'un fichier écrit à la main.
- **FILESYSTEM_DISK=public** : les images de couverture doivent être servies publiquement via /storage.
- **CORS limité à localhost:5173 et 127.0.0.1:5173** (variable FRONTEND_URL) : seul le front React appelle l'API.

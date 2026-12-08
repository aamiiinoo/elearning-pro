# Refonte visuelle (branche `redesign`)

Refonte du frontend inspirée de deux maquettes (non publiées, dans `docs/inspiration/`, ignoré par Git).
La branche `main` garde l'ancienne version : `git switch main` pour y revenir, `git switch redesign` pour voir la nouvelle.

Une case cochée = étape terminée, vérifiée (lint, build, tests), commitée et poussée sur `redesign`.

- [x] 0. Branche `redesign`, `docs/inspiration/` ignoré par Git, maquettes étudiées, design system choisi (skill ui-ux-pro-max)
- [x] 1. Design system : couleurs vert sapin / orange brûlé / crème, typographie, component `Highlight`, boutons pilule, nouveau logo
- [x] 2. Navbar (pilule verte) et footer vert avec le nom en très grand
- [x] 3. Page d'accueil : hero en mosaïque, bandeau de catégories, chiffres clés, formations populaires, étapes, avis, formateurs, FAQ, appel à l'action
- [x] 4. Autres pages publiques : catalogue, détail, connexion, inscription, 404, 403
- [x] 5. Photos Unsplash (docs/PHOTOS.md) et photos des formateurs de démo
- [x] 6. Données réelles : endpoints publics (chiffres, formateurs, avis mis en avant) + tests
- [x] 7. Animations légères (défilement, apparition, survol), désactivées avec prefers-reduced-motion
- [x] 8. Écrans : cible ordinateur 1280 px, responsive existant conservé
- [x] 9. Vérification finale : lint, build, tests, parcours dans le navigateur, captures, README, DECISIONS

## Design system retenu

| Rôle | Couleur | Contraste vérifié (WCAG) |
|---|---|---|
| Principal : vert sapin (`primary`) | `#1F4D3C` | 9,6:1 avec du blanc, 8,6:1 sur crème |
| Vert profond (`forest`) : footer, sections sombres | `#173D30` | 10,8:1 avec le texte crème |
| Action : orange brûlé (`accent`) | `#AD4A17` | 5,6:1 avec du blanc, 5,0:1 sur crème (AA, petit texte compris) |
| Orange vif (`accent-bright`) : décor seulement (traits, formes) | `#D9762F` | jamais pour du texte (2,9:1) |
| Orange clair sur vert (`accent-light`) : mot mis en avant dans un titre sur fond vert | `#E8955A` | 4,1:1 sur `primary` (AA grand texte) |
| Fond des pages : crème (`background`) | `#F6F2EA` | — |
| Cartes | `#FFFFFF` | — |
| Texte principal (`foreground`) | `#15271F` | 14:1 sur crème |
| Texte secondaire (`muted`) | `#55605A` | 5,9:1 sur crème, 6,6:1 sur blanc |

- Titres : **Fraunces** (serif), mot mis en avant en italique orange avec un trait dessiné à la main (`<Highlight>`).
- Texte : **Plus Jakarta Sans**.
- Boutons « pilule » ; bouton principal orange avec une petite flèche dans un rond.
- La skill ui-ux-pro-max proposait une palette indigo et des polices pour enfants (catégorie « éducation ») : écartées, car la direction (vert, orange, crème, serif) était imposée ; ses règles d'accessibilité (contraste AA, focus visible, reduced-motion, alt) sont appliquées.

## Tester la refonte

```powershell
git switch redesign
cd backend
php artisan migrate:fresh --seed   # nouvelle colonne avatar_path + photos des formateurs
php artisan serve
# dans un autre terminal
cd frontend
npm run dev
```

Revenir à l'ancienne version : `git switch main` (puis `php artisan migrate:fresh --seed`).

<?php

/*
|--------------------------------------------------------------------------
| Contenu des formations de démonstration
|--------------------------------------------------------------------------
| Chaque formation contient : titre, catégorie (slug), formateur (email),
| niveau, statut, description, image de couverture (cover) et une liste de leçons.
| Chaque leçon : titre, durée en minutes, paragraphes du contenu et, parfois, un PDF (pdf).
| Les images et les PDF sont des créations originales rangées dans database/seeders/assets.
| Les paragraphes sont joints par une ligne vide dans le seeder.
*/

return [

    // ------------------------------------------------------------------
    [
        'title' => 'Les bases du HTML et du CSS',
        'cover' => 'html-css.jpg', // image de couverture (database/seeders/assets/covers)
        'category' => 'developpement-web',
        'instructor' => 'formateur@elearning.test',
        'level' => 'beginner',
        'status' => 'published',
        'description' => 'Apprenez à construire vos premières pages web. Vous découvrirez la structure d’un document HTML, les balises essentielles, puis la mise en forme avec CSS : couleurs, typographie, modèle de boîte et mise en page avec Flexbox. À la fin, vous saurez créer une page simple, propre et responsive.',
        'lessons' => [
            [
                'title' => 'Comment fonctionne une page web',
                'pdf' => 'aide-memoire-html-css.pdf', // support PDF (database/seeders/assets/pdfs)
                'duration' => 10,
                'paragraphs' => [
                    'Quand vous tapez une adresse dans votre navigateur, celui-ci envoie une requête HTTP à un serveur. Le serveur répond avec un fichier texte écrit en HTML. Le navigateur lit ce fichier de haut en bas et construit ce qu’on appelle le DOM (Document Object Model) : une représentation en arbre de tous les éléments de la page.',
                    'Une page web repose sur trois langages complémentaires. Le HTML décrit la structure et le sens du contenu (un titre, un paragraphe, une image). Le CSS décrit l’apparence (couleurs, tailles, positions). Le JavaScript ajoute du comportement (réagir à un clic, charger des données). Garder ces trois rôles séparés rend le code plus facile à maintenir.',
                    'Pour suivre cette formation, il vous suffit d’un éditeur de code comme Visual Studio Code et d’un navigateur récent. Créez un dossier de travail, ajoutez un fichier index.html, puis ouvrez-le dans le navigateur : vous venez de créer votre premier site, même s’il est encore vide.',
                ],
            ],
            [
                'title' => 'La structure d’un document HTML',
                'duration' => 15,
                'paragraphs' => [
                    'Tout document HTML commence par la déclaration <!DOCTYPE html>, qui indique au navigateur d’utiliser la norme HTML5. Vient ensuite la balise <html lang="fr">, qui englobe toute la page. L’attribut lang aide les lecteurs d’écran à prononcer correctement le texte et les moteurs de recherche à comprendre la langue utilisée.',
                    'À l’intérieur, on trouve deux parties. La balise <head> contient les informations sur la page qui ne s’affichent pas directement : le titre de l’onglet avec <title>, l’encodage des caractères avec <meta charset="UTF-8"> et la balise viewport, indispensable pour un affichage correct sur mobile. La balise <body> contient tout ce qui est visible.',
                    'Les balises HTML s’ouvrent et se ferment, et elles s’imbriquent comme des boîtes : un paragraphe <p> peut contenir un lien <a>, mais un lien ne doit pas contenir un paragraphe. Prenez l’habitude d’indenter votre code : chaque niveau d’imbrication est décalé vers la droite, ce qui rend la structure visible d’un coup d’œil.',
                ],
            ],
            [
                'title' => 'Les balises essentielles et le HTML sémantique',
                'duration' => 20,
                'paragraphs' => [
                    'Les titres vont de <h1> à <h6>. Une page ne devrait avoir qu’un seul <h1>, qui résume son sujet, puis des <h2> pour les grandes sections, des <h3> pour les sous-sections, et ainsi de suite, sans sauter de niveau. Les paragraphes utilisent <p>, les listes <ul> (non ordonnée) ou <ol> (ordonnée) avec des éléments <li>.',
                    'Les liens se créent avec <a href="...">, et les images avec <img src="..." alt="...">. L’attribut alt est obligatoire : il décrit l’image pour les personnes malvoyantes et s’affiche si l’image ne charge pas. Une image purement décorative reçoit un alt vide, ce qui indique aux lecteurs d’écran de l’ignorer.',
                    'Le HTML sémantique consiste à choisir la balise qui décrit le sens du contenu, et pas seulement son apparence. On utilise <header> pour l’en-tête, <nav> pour la navigation, <main> pour le contenu principal, <article> pour un contenu autonome et <footer> pour le pied de page. Votre page devient plus accessible et mieux référencée, sans effort supplémentaire.',
                ],
            ],
            [
                'title' => 'Premiers pas avec CSS',
                'duration' => 20,
                'paragraphs' => [
                    'Le CSS s’écrit sous forme de règles. Une règle contient un sélecteur, qui désigne les éléments à styliser, puis un bloc de déclarations entre accolades. Par exemple, la règle h1 { color: navy; font-size: 2rem; } colore tous les titres principaux en bleu marine et fixe leur taille. On relie une feuille de style au HTML avec <link rel="stylesheet" href="style.css"> dans le <head>.',
                    'Il existe trois sélecteurs de base. Le sélecteur de type (p) vise toutes les balises p. Le sélecteur de classe (.carte) vise les éléments qui portent class="carte". Le sélecteur d’identifiant (#menu) vise l’unique élément qui porte id="menu". En pratique, on privilégie les classes, car elles sont réutilisables et faciles à combiner.',
                    'Quand plusieurs règles s’appliquent au même élément, le navigateur choisit selon la spécificité : un identifiant l’emporte sur une classe, qui l’emporte sur une balise. À spécificité égale, la dernière règle écrite gagne. C’est ce qu’on appelle la cascade, et c’est ce qui donne son nom au CSS (Cascading Style Sheets).',
                ],
            ],
            [
                'title' => 'Le modèle de boîte',
                'duration' => 15,
                'paragraphs' => [
                    'En CSS, chaque élément est une boîte rectangulaire composée de quatre couches. Au centre se trouve le contenu. Autour, le padding (marge intérieure) crée de l’espace entre le contenu et la bordure. Puis vient la bordure (border). Enfin, la margin (marge extérieure) écarte la boîte de ses voisines.',
                    'Par défaut, la largeur définie avec width ne concerne que le contenu : le padding et la bordure s’ajoutent par-dessus, ce qui rend les calculs pénibles. La règle * { box-sizing: border-box; } corrige ce comportement : la largeur inclut alors le padding et la bordure. Presque tous les projets modernes commencent par cette ligne.',
                    'Les outils de développement du navigateur (touche F12) affichent le modèle de boîte de n’importe quel élément. Cliquez sur un élément, puis regardez le schéma coloré dans l’onglet des styles : vous verrez exactement d’où vient chaque espace. C’est le meilleur réflexe pour comprendre un problème de mise en page.',
                ],
            ],
            [
                'title' => 'Mise en page avec Flexbox et responsive design',
                'duration' => 25,
                'paragraphs' => [
                    'Flexbox permet d’aligner des éléments sur une ligne ou une colonne. On l’active sur le conteneur avec display: flex. La propriété justify-content répartit les éléments sur l’axe principal (début, centre, espace entre eux), align-items les aligne sur l’axe secondaire, et gap ajoute un espacement régulier entre eux sans utiliser de marges.',
                    'Le responsive design consiste à adapter la page à toutes les tailles d’écran. On écrit d’abord les styles pour mobile, puis on ajoute des media queries pour les écrans plus larges : @media (min-width: 768px) { ... } s’applique seulement à partir de 768 pixels de large. Cette approche, appelée mobile first, produit un code plus simple.',
                    'Pour finir, évitez les largeurs fixes en pixels pour les conteneurs. Préférez max-width: 1200px avec margin: 0 auto pour centrer le contenu, et des unités relatives comme rem pour les tailles de texte. Testez toujours votre page en réduisant la fenêtre du navigateur : aucun défilement horizontal ne doit apparaître.',
                ],
            ],
        ],
    ],

    // ------------------------------------------------------------------
    [
        'title' => 'JavaScript moderne pour débutants',
        'cover' => 'javascript.jpg', // image de couverture (database/seeders/assets/covers)
        'category' => 'developpement-web',
        'instructor' => 'formateur@elearning.test',
        'level' => 'beginner',
        'status' => 'published',
        'description' => 'Découvrez le langage qui rend les pages web interactives. Variables, conditions, boucles, fonctions, tableaux et objets, puis manipulation du DOM et appels à une API avec fetch. Chaque notion est expliquée avec des exemples concrets en JavaScript moderne (ES6+).',
        'lessons' => [
            [
                'title' => 'Variables et types de données',
                'pdf' => 'aide-memoire-javascript.pdf', // support PDF (database/seeders/assets/pdfs)
                'duration' => 15,
                'paragraphs' => [
                    'Une variable est une boîte nommée qui contient une valeur. En JavaScript moderne, on déclare une variable avec const quand sa valeur ne sera pas réassignée, et avec let dans le cas contraire. L’ancien mot-clé var est à éviter, car sa portée est source de bugs difficiles à trouver.',
                    'Les types de base sont les nombres (42, 3.14), les chaînes de caractères ("Bonjour"), les booléens (true ou false), ainsi que null et undefined, qui représentent l’absence de valeur. L’opérateur typeof permet de connaître le type d’une valeur : typeof "abc" renvoie "string".',
                    'Pour construire une chaîne avec des variables, utilisez les template literals, écrits entre accents graves : `Bonjour ${prenom}` insère la valeur de prenom dans le texte. C’est beaucoup plus lisible que les concaténations avec le signe +, surtout quand le texte est long.',
                ],
            ],
            [
                'title' => 'Conditions et boucles',
                'duration' => 20,
                'paragraphs' => [
                    'La structure if exécute un bloc de code seulement si une condition est vraie, et else prévoit l’alternative. Pour comparer deux valeurs, utilisez toujours === (égalité stricte) plutôt que ==, car ce dernier convertit les types et donne des résultats surprenants : 0 == "" vaut true, alors que 0 === "" vaut false.',
                    'Les opérateurs logiques permettent de combiner les conditions : && (et), || (ou) et ! (non). L’opérateur ternaire condition ? a : b est un raccourci pratique pour choisir entre deux valeurs en une seule ligne, par exemple pour afficher « Terminé » ou « En cours ».',
                    'Pour répéter une action, la boucle for classique utilise un compteur, tandis que for...of parcourt directement les éléments d’un tableau : for (const note of notes) { ... }. Faites attention à toujours prévoir une condition d’arrêt, sinon la boucle tourne à l’infini et bloque le navigateur.',
                ],
            ],
            [
                'title' => 'Les fonctions',
                'duration' => 20,
                'paragraphs' => [
                    'Une fonction regroupe des instructions réutilisables. Elle reçoit des paramètres et peut renvoyer un résultat avec return. Par exemple, function moyenne(a, b) { return (a + b) / 2; } peut être appelée autant de fois que nécessaire avec des valeurs différentes. Une bonne fonction fait une seule chose et porte un nom qui décrit cette chose.',
                    'Les fonctions fléchées offrent une syntaxe plus courte : const moyenne = (a, b) => (a + b) / 2;. Quand le corps tient en une expression, le return est implicite. Elles sont très utilisées avec les méthodes de tableaux et dans les frameworks comme React.',
                    'Les paramètres peuvent avoir une valeur par défaut, utilisée quand l’argument n’est pas fourni : const saluer = (nom = "invité") => `Bonjour ${nom}`;. Cette technique évite de nombreux tests de type « si la valeur est vide alors… » au début des fonctions.',
                ],
            ],
            [
                'title' => 'Tableaux et objets',
                'duration' => 25,
                'paragraphs' => [
                    'Un tableau stocke une liste ordonnée de valeurs : const notes = [12, 15, 9];. On accède à un élément par son indice, qui commence à 0 : notes[0] vaut 12. La propriété length donne le nombre d’éléments, et la méthode push ajoute un élément à la fin.',
                    'Les méthodes map, filter et reduce sont au cœur du JavaScript moderne. map transforme chaque élément et renvoie un nouveau tableau, filter garde uniquement les éléments qui respectent une condition, et reduce combine tous les éléments en une seule valeur, comme une somme. Elles ne modifient pas le tableau d’origine, ce qui limite les effets de bord.',
                    'Un objet regroupe des données nommées : const etudiant = { nom: "Sara", age: 21 };. On lit une propriété avec etudiant.nom. La déstructuration permet d’extraire plusieurs propriétés d’un coup : const { nom, age } = etudiant;. Et l’opérateur spread (...) copie un objet ou un tableau pour en créer une version modifiée.',
                ],
            ],
            [
                'title' => 'Manipuler le DOM',
                'duration' => 20,
                'paragraphs' => [
                    'Le DOM est l’arbre des éléments de la page, accessible depuis JavaScript. La méthode document.querySelector(".titre") renvoie le premier élément correspondant au sélecteur CSS donné, et querySelectorAll renvoie tous les éléments correspondants.',
                    'Une fois l’élément récupéré, on peut modifier son texte avec textContent, ses classes avec classList.add ou classList.toggle, et ses attributs avec setAttribute. Pour créer un nouvel élément, on utilise document.createElement, puis on l’insère dans la page avec append.',
                    'Les événements rendent la page interactive : bouton.addEventListener("click", () => { ... }) exécute la fonction à chaque clic. Les événements les plus courants sont click, input (saisie dans un champ), submit (envoi d’un formulaire) et keydown (touche du clavier). Pour un formulaire, pensez à appeler event.preventDefault() afin d’éviter le rechargement de la page.',
                ],
            ],
            [
                'title' => 'Appeler une API avec fetch et async/await',
                'duration' => 25,
                'paragraphs' => [
                    'Une API est un service qui renvoie des données, le plus souvent au format JSON. La fonction fetch envoie une requête HTTP et renvoie une promesse : une valeur qui sera disponible plus tard, quand le serveur aura répondu. Le code continue de s’exécuter pendant l’attente, ce qui évite de bloquer la page.',
                    'Les mots-clés async et await rendent ce code asynchrone facile à lire. Dans une fonction marquée async, on peut écrire const reponse = await fetch(url); puis const donnees = await reponse.json();. Le code se lit de haut en bas, comme du code classique.',
                    'Une requête peut échouer : réseau coupé, serveur en erreur, ressource introuvable. Entourez vos appels d’un bloc try...catch et vérifiez reponse.ok avant de lire les données. Affichez toujours un message clair à l’utilisateur en cas d’erreur, plutôt que de laisser la page vide sans explication.',
                ],
            ],
        ],
    ],

    // ------------------------------------------------------------------
    [
        'title' => 'Créer une API REST avec Laravel',
        'cover' => 'laravel-api.jpg', // image de couverture (database/seeders/assets/covers)
        'category' => 'developpement-web',
        'instructor' => 'formateur@elearning.test',
        'level' => 'intermediate',
        'status' => 'published',
        'description' => 'Construisez une API REST professionnelle avec Laravel : routes, controllers, Eloquent, validation avec les Form Requests, transformation des réponses avec les API Resources et authentification par token avec Sanctum. Une formation pratique pour passer du PHP classique à un backend moderne.',
        'lessons' => [
            [
                'title' => 'Qu’est-ce qu’une API REST ?',
                'duration' => 15,
                'paragraphs' => [
                    'Une API REST expose des ressources (des formations, des utilisateurs, des commandes) à travers des URL. Chaque URL représente une ressource, et la méthode HTTP indique l’action : GET pour lire, POST pour créer, PUT ou PATCH pour modifier, DELETE pour supprimer. Par exemple, GET /api/courses renvoie la liste des formations.',
                    'Le serveur répond avec un code de statut qui résume le résultat : 200 pour un succès, 201 pour une création, 401 quand l’utilisateur n’est pas authentifié, 403 quand il n’a pas le droit, 404 quand la ressource n’existe pas et 422 quand les données envoyées sont invalides. Un client bien conçu se base sur ces codes pour réagir.',
                    'REST est sans état : chaque requête contient tout ce qu’il faut pour être traitée, notamment le token d’authentification. Le serveur ne garde pas de session en mémoire entre deux requêtes. C’est ce qui permet à une même API de servir à la fois un site React, une application mobile et d’autres services.',
                ],
            ],
            [
                'title' => 'Routes et controllers',
                'duration' => 20,
                'paragraphs' => [
                    'Dans Laravel, les routes de l’API se déclarent dans le fichier routes/api.php, et elles reçoivent automatiquement le préfixe /api. Une route associe une méthode HTTP et une URL à une action : Route::get("/courses", [CourseController::class, "index"]);.',
                    'Le controller regroupe les actions liées à une même ressource. La commande php artisan make:controller CourseController --api crée un controller avec les cinq méthodes classiques : index (liste), store (création), show (détail), update (modification) et destroy (suppression). Route::apiResource déclare ces cinq routes en une seule ligne.',
                    'Grâce au route model binding, Laravel peut charger automatiquement un model à partir de l’URL. Si la route est /courses/{course} et que la méthode reçoit Course $course, Laravel cherche la formation correspondante en base, et renvoie une erreur 404 si elle n’existe pas. Votre controller reste ainsi court et lisible.',
                ],
            ],
            [
                'title' => 'Eloquent et les relations',
                'duration' => 25,
                'paragraphs' => [
                    'Eloquent est l’ORM de Laravel : chaque table est représentée par une classe model, et chaque ligne par un objet. Course::all() récupère toutes les formations, Course::where("status", "published")->get() filtre la liste, et Course::create([...]) insère une nouvelle ligne.',
                    'Les relations décrivent les liens entre les tables. Une formation appartient à un formateur (belongsTo) et possède plusieurs leçons (hasMany). Une fois la relation définie dans le model, on y accède comme à une propriété : $course->lessons renvoie la collection des leçons.',
                    'Attention au problème N+1 : si vous affichez 20 formations avec le nom de leur formateur, Laravel peut exécuter 1 requête pour les formations, puis 20 requêtes pour les formateurs. La solution est l’eager loading : Course::with("instructor")->get() charge tout en deux requêtes seulement. Sur une vraie application, la différence de performance est énorme.',
                ],
            ],
            [
                'title' => 'Valider les données avec les Form Requests',
                'duration' => 20,
                'paragraphs' => [
                    'Il ne faut jamais faire confiance aux données envoyées par le client. Laravel propose les Form Requests, des classes dédiées à la validation, créées avec php artisan make:request StoreCourseRequest. La méthode rules() renvoie la liste des règles : "title" => ["required", "string", "max:255"].',
                    'Quand on type le paramètre d’une méthode de controller avec cette classe, Laravel valide la requête avant même d’entrer dans le controller. Si une règle n’est pas respectée, il renvoie automatiquement une réponse 422 avec un message d’erreur par champ. Le controller ne reçoit que des données valides, récupérées avec $request->validated().',
                    'Les messages peuvent être traduits en français en installant les fichiers de langue et en réglant APP_LOCALE=fr. La méthode authorize() de la Form Request peut aussi vérifier que l’utilisateur a le droit d’effectuer l’action, mais on préfère souvent confier ce rôle aux Policies.',
                ],
            ],
            [
                'title' => 'Transformer les réponses avec les API Resources',
                'duration' => 15,
                'paragraphs' => [
                    'Renvoyer directement un model en JSON expose toutes ses colonnes, y compris celles qu’on ne veut pas montrer. Une API Resource, créée avec php artisan make:resource CourseResource, définit précisément la forme de la réponse dans sa méthode toArray().',
                    'Les resources permettent d’ajouter des champs calculés, comme l’URL complète d’une image ou la note moyenne, et d’inclure des relations seulement si elles ont été chargées, grâce à whenLoaded("instructor"). On évite ainsi les requêtes cachées et les réponses incohérentes.',
                    'Pour une liste paginée, CourseResource::collection($courses) renvoie automatiquement les données dans une clé data, accompagnée des informations de pagination dans links et meta. Le frontend sait alors combien de pages existent et peut afficher une pagination propre.',
                ],
            ],
            [
                'title' => 'Authentification avec Sanctum',
                'duration' => 25,
                'paragraphs' => [
                    'Sanctum est le système d’authentification léger de Laravel pour les API. La commande php artisan install:api l’installe et crée la table personal_access_tokens. Le model User reçoit le trait HasApiTokens, qui ajoute la méthode createToken().',
                    'À la connexion, on vérifie l’e-mail et le mot de passe, puis on crée un token : $user->createToken("api")->plainTextToken. Ce token est renvoyé au client, qui l’envoie ensuite dans l’en-tête Authorization: Bearer <token> de chaque requête. Pour se déconnecter, on supprime simplement le token courant.',
                    'Les routes protégées utilisent le middleware auth:sanctum. Si le token est absent ou invalide, Laravel renvoie une erreur 401. Côté frontend, on intercepte cette erreur pour rediriger l’utilisateur vers la page de connexion. Pensez aussi à limiter le nombre de tentatives de connexion avec le middleware throttle, pour bloquer les attaques par force brute.',
                ],
            ],
        ],
    ],

    // ------------------------------------------------------------------
    [
        'title' => 'React : construire des interfaces dynamiques',
        'cover' => 'react.jpg', // image de couverture (database/seeders/assets/covers)
        'category' => 'developpement-web',
        'instructor' => 'formateur@elearning.test',
        'level' => 'intermediate',
        'status' => 'pending',
        'description' => 'Maîtrisez les bases de React pour créer des interfaces modernes : components, props, state, hooks useState et useEffect, gestion des formulaires et navigation avec React Router. Idéal après une première formation JavaScript.',
        'lessons' => [
            [
                'title' => 'Pourquoi React ?',
                'duration' => 10,
                'paragraphs' => [
                    'Quand une interface devient riche, mettre à jour le DOM à la main devient vite complexe : il faut penser à modifier chaque élément concerné à chaque changement. React inverse la logique : vous décrivez à quoi l’interface doit ressembler pour un état donné, et React se charge de mettre la page à jour quand cet état change.',
                    'Une application React est découpée en components, des fonctions qui renvoient du JSX, une syntaxe proche du HTML. Chaque component gère une petite partie de l’interface : un bouton, une carte, une barre de navigation. On assemble ensuite ces briques pour construire des pages complètes.',
                    'Pour démarrer un projet, on utilise Vite : npm create vite@latest mon-app -- --template react. Vite fournit un serveur de développement très rapide qui recharge la page instantanément à chaque modification du code.',
                ],
            ],
            [
                'title' => 'Components et props',
                'duration' => 20,
                'paragraphs' => [
                    'Un component est une fonction dont le nom commence par une majuscule et qui renvoie du JSX. En JSX, on écrit className à la place de class, et on insère une expression JavaScript entre accolades : <h2>{titre}</h2>.',
                    'Les props sont les paramètres d’un component. Le parent les transmet comme des attributs : <CourseCard title="Laravel" level="Débutant" />, et l’enfant les reçoit dans un objet, souvent déstructuré directement : function CourseCard({ title, level }) { ... }. Les props sont en lecture seule : un component ne modifie jamais ses props.',
                    'Pour afficher une liste, on utilise la méthode map sur un tableau et on renvoie un component par élément. Chaque élément doit recevoir une prop key unique, comme un identifiant venant de la base de données, afin que React sache quel élément a changé.',
                ],
            ],
            [
                'title' => 'Le state avec useState',
                'duration' => 20,
                'paragraphs' => [
                    'Le state est la mémoire d’un component : une donnée qui peut changer et qui doit provoquer un nouvel affichage. Le hook useState renvoie la valeur actuelle et une fonction pour la modifier : const [count, setCount] = useState(0);.',
                    'On ne modifie jamais le state directement. On appelle toujours la fonction setter, qui déclenche un nouveau rendu. Pour un tableau ou un objet, on crée une nouvelle copie : setItems([...items, nouvelItem]). React compare l’ancienne et la nouvelle valeur pour savoir s’il doit mettre à jour l’affichage.',
                    'Pour un formulaire, on utilise des champs contrôlés : la valeur de l’input vient du state, et l’événement onChange met ce state à jour. Le state devient ainsi la seule source de vérité, et on peut facilement valider ou réinitialiser le formulaire.',
                ],
            ],
            [
                'title' => 'Les effets avec useEffect',
                'duration' => 20,
                'paragraphs' => [
                    'Le hook useEffect exécute du code après l’affichage du component. On l’utilise pour tout ce qui sort du rendu pur : charger des données depuis une API, s’abonner à un événement ou modifier le titre de la page.',
                    'Le second argument de useEffect est le tableau de dépendances. Un tableau vide signifie que l’effet ne s’exécute qu’une fois, au premier affichage. Si on y place une variable, l’effet se relance chaque fois que cette variable change, par exemple quand l’utilisateur modifie un filtre de recherche.',
                    'Pendant le chargement des données, prévoyez trois états : chargement en cours, erreur et succès. Afficher un indicateur de chargement puis un message clair en cas d’échec améliore beaucoup l’expérience de l’utilisateur.',
                ],
            ],
            [
                'title' => 'Naviguer avec React Router',
                'duration' => 20,
                'paragraphs' => [
                    'Une application React est une Single Page Application : le navigateur charge une seule page HTML, et JavaScript change le contenu affiché selon l’URL. React Router associe chaque URL à un component grâce aux composants Routes et Route.',
                    'Pour créer des liens, on utilise <Link to="/catalogue"> à la place de <a href>. Le changement de page se fait alors sans rechargement complet. Le hook useNavigate permet de rediriger depuis le code, par exemple après une connexion réussie.',
                    'Les paramètres d’URL se déclarent avec deux-points : path="/courses/:slug". Dans le component, useParams() renvoie un objet contenant slug, qu’on utilise pour charger la bonne formation depuis l’API. On peut aussi protéger certaines routes en vérifiant que l’utilisateur est connecté avant d’afficher la page.',
                ],
            ],
        ],
    ],

    // ------------------------------------------------------------------
    [
        'title' => 'Introduction à l’analyse de données avec Python',
        'cover' => 'python-data.jpg', // image de couverture (database/seeders/assets/covers)
        'category' => 'data-science',
        'instructor' => 'sophie.martin@elearning.test',
        'level' => 'beginner',
        'status' => 'published',
        'description' => 'Faites vos premiers pas en analyse de données : bases de Python, bibliothèque pandas pour manipuler des tableaux, nettoyage des données, statistiques descriptives et visualisation avec Matplotlib. Aucun prérequis en programmation n’est nécessaire.',
        'lessons' => [
            [
                'title' => 'Pourquoi Python pour la data ?',
                'duration' => 10,
                'paragraphs' => [
                    'Python est devenu le langage de référence pour l’analyse de données grâce à sa syntaxe simple et à son écosystème de bibliothèques : pandas pour manipuler des tableaux, NumPy pour le calcul numérique, Matplotlib pour les graphiques et scikit-learn pour l’apprentissage automatique.',
                    'Le travail d’un analyste suit généralement les mêmes étapes : collecter les données, les nettoyer, les explorer, puis communiquer les résultats. Le nettoyage prend souvent la majorité du temps, car les données réelles contiennent des erreurs, des doublons et des valeurs manquantes.',
                    'Pour commencer, installez la distribution Anaconda ou utilisez un notebook en ligne comme Google Colab. Les notebooks Jupyter permettent d’exécuter le code cellule par cellule et d’afficher les résultats juste en dessous, ce qui est idéal pour explorer des données.',
                ],
            ],
            [
                'title' => 'Les bases de Python',
                'duration' => 20,
                'paragraphs' => [
                    'En Python, on crée une variable simplement en lui donnant une valeur : age = 21. Les types principaux sont les entiers, les nombres décimaux, les chaînes de caractères et les booléens True et False. L’indentation n’est pas décorative : elle délimite les blocs de code, à la place des accolades d’autres langages.',
                    'Les listes stockent plusieurs valeurs dans un ordre précis : notes = [12, 15, 9]. Les dictionnaires associent des clés à des valeurs : etudiant = {"nom": "Sara", "ville": "Agadir"}. Ces deux structures sont omniprésentes dans le travail sur les données.',
                    'Les fonctions se définissent avec le mot-clé def, et les boucles avec for. Par exemple, for note in notes: print(note) affiche chaque note de la liste. Les compréhensions de liste, comme [n * 2 for n in notes], permettent de transformer une liste en une seule ligne lisible.',
                ],
            ],
            [
                'title' => 'Découvrir pandas',
                'duration' => 25,
                'paragraphs' => [
                    'pandas fournit le DataFrame, un tableau à deux dimensions avec des lignes et des colonnes nommées, comparable à une feuille Excel. On l’importe avec import pandas as pd, puis on charge un fichier CSV avec df = pd.read_csv("ventes.csv").',
                    'Les premières commandes à connaître permettent de découvrir un jeu de données : df.head() affiche les cinq premières lignes, df.shape donne le nombre de lignes et de colonnes, df.info() liste les colonnes avec leur type et le nombre de valeurs non vides, et df.describe() calcule les statistiques principales des colonnes numériques.',
                    'Pour sélectionner une colonne, on écrit df["prix"]. Pour filtrer les lignes, on utilise une condition : df[df["prix"] > 100] garde uniquement les ventes de plus de 100. On peut combiner plusieurs conditions avec & (et) et | (ou), en entourant chaque condition de parenthèses.',
                ],
            ],
            [
                'title' => 'Nettoyer les données',
                'duration' => 25,
                'paragraphs' => [
                    'Les valeurs manquantes apparaissent sous la forme NaN. La méthode df.isna().sum() compte les valeurs manquantes par colonne. On peut ensuite supprimer les lignes concernées avec dropna(), ou remplacer les valeurs manquantes par une valeur raisonnable, comme la moyenne de la colonne, avec fillna().',
                    'Les doublons faussent les analyses : une vente comptée deux fois gonfle le chiffre d’affaires. La méthode df.duplicated().sum() les compte et df.drop_duplicates() les supprime. Vérifiez aussi les types : une colonne de dates lue comme du texte doit être convertie avec pd.to_datetime().',
                    'Enfin, harmonisez les valeurs textuelles. « Agadir », « agadir » et « AGADIR » représentent la même ville, mais pandas les considère comme trois valeurs différentes. La méthode str.strip().str.lower() supprime les espaces superflus et met tout en minuscules. Un jeu de données propre est la base de toute analyse fiable.',
                ],
            ],
            [
                'title' => 'Statistiques descriptives et regroupements',
                'duration' => 20,
                'paragraphs' => [
                    'Les statistiques descriptives résument un jeu de données. La moyenne donne une valeur centrale, mais elle est sensible aux valeurs extrêmes : un seul très gros client peut la tirer vers le haut. La médiane, qui coupe les données en deux moitiés, est souvent plus représentative.',
                    'L’écart-type mesure la dispersion des valeurs autour de la moyenne. Un écart-type faible signifie que les valeurs sont proches les unes des autres, un écart-type élevé qu’elles sont très variées. pandas les calcule avec mean(), median() et std().',
                    'La méthode groupby permet de répondre à des questions par catégorie. Par exemple, df.groupby("ville")["prix"].sum() calcule le chiffre d’affaires par ville. On peut trier le résultat avec sort_values(ascending=False) pour voir immédiatement les villes les plus performantes.',
                ],
            ],
            [
                'title' => 'Visualiser avec Matplotlib',
                'duration' => 20,
                'paragraphs' => [
                    'Un bon graphique vaut mieux qu’un long tableau. Matplotlib, importé avec import matplotlib.pyplot as plt, permet de créer tous les graphiques classiques. pandas l’intègre directement : df["prix"].plot(kind="hist") affiche un histogramme en une ligne.',
                    'Choisissez le graphique selon la question posée. Une courbe montre une évolution dans le temps, un diagramme en barres compare des catégories, un histogramme montre la répartition d’une variable et un nuage de points révèle une relation entre deux variables.',
                    'Un graphique doit toujours avoir un titre, des axes nommés avec leurs unités et une légende si plusieurs séries sont affichées. Évitez les effets 3D et les couleurs trop nombreuses : le but est de transmettre une information clairement, pas de décorer.',
                ],
            ],
        ],
    ],

    // ------------------------------------------------------------------
    [
        'title' => 'Gestion de projet agile avec Scrum',
        'cover' => 'scrum.jpg', // image de couverture (database/seeders/assets/covers)
        'category' => 'gestion-de-projet',
        'instructor' => 'sophie.martin@elearning.test',
        'level' => 'intermediate',
        'status' => 'published',
        'description' => 'Comprenez la méthode agile la plus utilisée dans les équipes de développement. Rôles, événements, artefacts, user stories et estimation : vous saurez organiser un projet en sprints et livrer de la valeur régulièrement.',
        'lessons' => [
            [
                'title' => 'Les principes de l’agilité',
                'duration' => 15,
                'paragraphs' => [
                    'Les méthodes traditionnelles, dites en cascade, planifient tout le projet au départ, puis enchaînent les phases : analyse, conception, développement, tests. Le problème est que le client ne voit le résultat qu’à la fin, alors que ses besoins ont souvent changé entre-temps.',
                    'Le Manifeste agile, publié en 2001, propose une autre approche fondée sur quatre valeurs : les individus et leurs interactions plutôt que les processus et les outils, un logiciel qui fonctionne plutôt qu’une documentation exhaustive, la collaboration avec le client plutôt que la négociation de contrat, et l’adaptation au changement plutôt que le suivi d’un plan.',
                    'Concrètement, une équipe agile livre le produit par petits morceaux, à intervalles courts et réguliers. Chaque livraison permet de recueillir des retours et d’ajuster la suite. Le risque d’un projet qui part dans la mauvaise direction pendant des mois est ainsi fortement réduit.',
                ],
            ],
            [
                'title' => 'Les rôles dans Scrum',
                'duration' => 15,
                'paragraphs' => [
                    'Scrum définit trois responsabilités. Le Product Owner représente les utilisateurs et le client : il décide de ce qui doit être construit et dans quel ordre, en maximisant la valeur du produit. Il est le seul à gérer le Product Backlog.',
                    'Le Scrum Master aide l’équipe à appliquer Scrum et à s’améliorer. Ce n’est pas un chef de projet : il anime les événements, protège l’équipe des interruptions et aide à lever les obstacles qui ralentissent le travail.',
                    'Les Developers sont les personnes qui réalisent le produit : développeurs, mais aussi designers ou testeurs. L’équipe est auto-organisée : c’est elle qui décide comment réaliser le travail, et elle est collectivement responsable de la qualité de ce qu’elle livre.',
                ],
            ],
            [
                'title' => 'Le sprint et ses événements',
                'duration' => 20,
                'paragraphs' => [
                    'Le sprint est un cycle de durée fixe, généralement deux semaines, au cours duquel l’équipe produit un incrément utilisable du produit. Les sprints s’enchaînent sans interruption, ce qui donne au projet un rythme régulier et prévisible.',
                    'Le sprint commence par le Sprint Planning, où l’équipe choisit les éléments du backlog qu’elle s’engage à réaliser et définit l’objectif du sprint. Chaque jour, le Daily Scrum, une réunion de quinze minutes maximum, permet de synchroniser l’équipe et de repérer les blocages.',
                    'À la fin du sprint, la Sprint Review présente l’incrément aux parties prenantes pour recueillir leurs retours. Puis la Sprint Retrospective permet à l’équipe de réfléchir à sa façon de travailler : qu’est-ce qui a bien fonctionné, qu’est-ce qu’on améliore au prochain sprint ?',
                ],
            ],
            [
                'title' => 'Le backlog et les user stories',
                'duration' => 20,
                'paragraphs' => [
                    'Le Product Backlog est la liste ordonnée de tout ce qui pourrait être fait sur le produit. Les éléments en haut de la liste sont les plus prioritaires et les plus détaillés ; ceux du bas sont plus vagues et seront précisés plus tard.',
                    'Les besoins sont souvent écrits sous forme de user stories : « En tant que [type d’utilisateur], je veux [action] afin de [bénéfice] ». Par exemple : « En tant qu’étudiant, je veux marquer une leçon comme terminée afin de suivre ma progression ». Cette formulation recentre l’équipe sur la valeur pour l’utilisateur.',
                    'Chaque user story est accompagnée de critères d’acceptation, qui décrivent précisément quand elle est considérée comme terminée. Ils servent de base aux tests et évitent les malentendus entre le Product Owner et les développeurs.',
                ],
            ],
            [
                'title' => 'Estimer et suivre l’avancement',
                'duration' => 15,
                'paragraphs' => [
                    'Plutôt que d’estimer en heures, beaucoup d’équipes utilisent des points d’effort, souvent selon la suite de Fibonacci : 1, 2, 3, 5, 8, 13. Ces points expriment la complexité relative d’une story par rapport aux autres, ce qui est plus facile à évaluer qu’une durée précise.',
                    'Le Planning Poker est une technique d’estimation collective : chaque membre choisit une carte en secret, puis tout le monde la révèle en même temps. En cas d’écart important, ceux qui ont donné les valeurs extrêmes expliquent leur raisonnement, et l’équipe vote à nouveau.',
                    'La vélocité, c’est-à-dire le nombre de points réalisés par sprint, aide à prévoir ce que l’équipe pourra livrer. Le burndown chart montre chaque jour le travail restant : si la courbe ne descend pas, c’est le signe qu’un obstacle doit être traité rapidement.',
                ],
            ],
        ],
    ],

    // ------------------------------------------------------------------
    [
        'title' => 'Les fondamentaux du design d’interface',
        'cover' => 'ui-design.jpg', // image de couverture (database/seeders/assets/covers)
        'category' => 'design-et-ux',
        'instructor' => 'nadia.bennani@elearning.test',
        'level' => 'beginner',
        'status' => 'published',
        'description' => 'Apprenez les principes qui rendent une interface claire et agréable : hiérarchie visuelle, typographie, couleurs, espacements, accessibilité et prototypage. Une formation pour les développeurs qui veulent créer des écrans plus professionnels.',
        'lessons' => [
            [
                'title' => 'UI et UX : quelle différence ?',
                'duration' => 10,
                'paragraphs' => [
                    'L’UX (User Experience) concerne l’expérience globale de l’utilisateur : est-ce qu’il comprend comment utiliser le produit, est-ce qu’il atteint son objectif rapidement, est-ce qu’il se sent en confiance ? L’UX se travaille avec des entretiens, des parcours utilisateurs et des tests.',
                    'L’UI (User Interface) concerne l’apparence et le comportement des écrans : couleurs, typographie, boutons, icônes, animations. Une belle interface ne suffit pas si le parcours est confus, et un bon parcours perd de sa valeur si l’interface est difficile à lire.',
                    'Dans les deux cas, le point de départ est l’utilisateur. Avant de dessiner un écran, posez-vous trois questions : qui va l’utiliser, que cherche-t-il à faire, et dans quel contexte (sur mobile dans le bus, sur un grand écran au bureau) ?',
                ],
            ],
            [
                'title' => 'La hiérarchie visuelle',
                'duration' => 20,
                'paragraphs' => [
                    'La hiérarchie visuelle guide l’œil vers les éléments les plus importants en premier. Elle se construit avec la taille (un titre plus grand attire l’attention), le poids de la police (le gras ressort), la couleur et le contraste, et la position (en haut à gauche dans les cultures qui lisent de gauche à droite).',
                    'Chaque écran devrait avoir une seule action principale clairement mise en avant, par exemple un bouton « S’inscrire » coloré. Les actions secondaires utilisent un style plus discret, comme un bouton avec seulement une bordure. Si tout est mis en avant, plus rien ne l’est.',
                    'Un test simple : plissez les yeux devant votre écran jusqu’à ce qu’il devienne flou. Les éléments qui restent visibles sont ceux qui dominent la hiérarchie. Si ce ne sont pas les plus importants, ajustez les tailles, les couleurs ou les espacements.',
                ],
            ],
            [
                'title' => 'Typographie et couleurs',
                'duration' => 20,
                'paragraphs' => [
                    'Limitez-vous à une ou deux polices dans une interface. Une police sans empattement comme Inter ou Plus Jakarta Sans est très lisible à l’écran. Utilisez une échelle de tailles cohérente (par exemple 14, 16, 20, 24, 32 pixels) et une hauteur de ligne d’environ 1,5 pour le texte courant.',
                    'Pour les couleurs, définissez une couleur principale pour les actions, une couleur d’accent pour les éléments à souligner, des gris pour le texte et les bordures, et des couleurs sémantiques : rouge pour les erreurs, vert pour les succès. La règle 60-30-10 aide à équilibrer : 60 % de couleur neutre, 30 % de secondaire et 10 % d’accent.',
                    'Le contraste entre le texte et le fond doit être suffisant pour être lu par tous. Les règles d’accessibilité WCAG demandent un ratio d’au moins 4,5 pour 1 pour le texte normal. Des outils gratuits permettent de vérifier ce ratio en quelques secondes : faites-le systématiquement pour vos couleurs principales.',
                ],
            ],
            [
                'title' => 'Espacements et grilles',
                'duration' => 15,
                'paragraphs' => [
                    'L’espace vide n’est pas de l’espace perdu : il regroupe les éléments liés et sépare ceux qui ne le sont pas. Selon le principe de proximité, l’œil considère comme un groupe des éléments proches les uns des autres. Un libellé doit donc être plus proche de son champ que du champ précédent.',
                    'Utilisez une échelle d’espacement basée sur un multiple de 4 ou 8 pixels : 4, 8, 16, 24, 32, 48. Ce système crée un rythme régulier et évite les valeurs arbitraires qui donnent une impression de désordre, même quand on ne sait pas l’expliquer.',
                    'Une grille aligne les éléments sur des colonnes communes. Sur ordinateur, une grille de 12 colonnes est courante, car elle se divise facilement en 2, 3, 4 ou 6. Sur mobile, on passe généralement à une seule colonne. Des alignements cohérents donnent immédiatement un aspect plus professionnel.',
                ],
            ],
            [
                'title' => 'Accessibilité et prototypage',
                'duration' => 20,
                'paragraphs' => [
                    'Une interface accessible peut être utilisée par tous, y compris par les personnes malvoyantes, daltoniennes ou qui naviguent uniquement au clavier. Quelques règles de base : ne jamais transmettre une information uniquement par la couleur, garder un indicateur de focus visible, donner un texte alternatif aux images et un libellé à chaque champ de formulaire.',
                    'Les zones cliquables doivent être assez grandes, au moins 44 pixels de côté sur mobile, et suffisamment espacées pour éviter les erreurs de clic. Les messages d’erreur doivent expliquer le problème et la manière de le corriger, juste à côté du champ concerné.',
                    'Avant de coder, réalisez un prototype avec un outil comme Figma. Commencez par des maquettes simples en noir et blanc (wireframes) pour valider la structure, puis ajoutez le style. Faites tester le prototype par quelques utilisateurs : cinq personnes suffisent souvent pour découvrir la plupart des problèmes.',
                ],
            ],
        ],
    ],

    // ------------------------------------------------------------------
    [
        'title' => 'Stratégie de contenu sur les réseaux sociaux',
        'cover' => 'social-media.jpg', // image de couverture (database/seeders/assets/covers)
        'category' => 'marketing-digital',
        'instructor' => 'nadia.bennani@elearning.test',
        'level' => 'beginner',
        'status' => 'draft',
        'description' => 'Construisez une présence efficace sur les réseaux sociaux : définir ses objectifs et sa cible, choisir les bonnes plateformes, planifier un calendrier éditorial et mesurer les résultats avec les bons indicateurs.',
        'lessons' => [
            [
                'title' => 'Définir ses objectifs et sa cible',
                'duration' => 15,
                'paragraphs' => [
                    'Avant de publier, il faut savoir pourquoi. Les objectifs les plus courants sont la notoriété (se faire connaître), l’engagement (créer une communauté active), la génération de trafic vers un site et la conversion (ventes, inscriptions). Chaque objectif implique des contenus et des indicateurs différents.',
                    'Formulez vos objectifs selon la méthode SMART : spécifiques, mesurables, atteignables, réalistes et temporellement définis. « Avoir plus d’abonnés » est trop vague ; « atteindre 1 000 abonnés Instagram d’ici trois mois » est un objectif SMART.',
                    'Décrivez ensuite votre cible sous forme de persona : un portrait fictif mais réaliste de votre client idéal, avec son âge, ses habitudes, ses problèmes et les réseaux qu’il utilise. Toutes vos décisions de contenu doivent pouvoir se justifier par rapport à ce persona.',
                ],
            ],
            [
                'title' => 'Choisir les bonnes plateformes',
                'duration' => 15,
                'paragraphs' => [
                    'Il est inutile d’être présent partout. Chaque réseau a son public et ses codes : LinkedIn pour le contenu professionnel et le recrutement, Instagram pour le visuel et le lifestyle, TikTok pour la vidéo courte et un public jeune, YouTube pour les vidéos longues et les tutoriels.',
                    'Mieux vaut animer deux plateformes régulièrement que cinq de façon irrégulière. Choisissez celles où se trouve votre persona et qui correspondent aux formats que vous êtes capable de produire avec vos moyens.',
                    'Adaptez chaque contenu à la plateforme plutôt que de publier exactement la même chose partout. Une même idée peut devenir un carrousel sur Instagram, un article sur LinkedIn et une vidéo de trente secondes sur TikTok.',
                ],
            ],
            [
                'title' => 'Construire un calendrier éditorial',
                'duration' => 20,
                'paragraphs' => [
                    'Le calendrier éditorial planifie vos publications sur plusieurs semaines. Il indique pour chaque publication la date, la plateforme, le format, le sujet et la personne responsable. Il évite de publier dans l’urgence et garantit une régularité appréciée par les algorithmes comme par les abonnés.',
                    'Définissez quelques piliers de contenu, c’est-à-dire des thèmes récurrents : par exemple des conseils pratiques, les coulisses de l’entreprise, des témoignages clients et des actualités du secteur. Alterner ces piliers donne de la variété tout en restant cohérent.',
                    'Une règle souvent citée est celle des 80/20 : 80 % de contenus utiles ou divertissants pour votre audience, et seulement 20 % de contenus promotionnels. Une communauté qui ne reçoit que des publicités se désengage rapidement.',
                ],
            ],
            [
                'title' => 'Créer des contenus engageants',
                'duration' => 20,
                'paragraphs' => [
                    'Les premières secondes sont décisives : sur un fil d’actualité, l’utilisateur décide presque instantanément s’il s’arrête ou continue de défiler. Commencez par une accroche forte : une question, un chiffre surprenant ou une promesse claire de ce qu’il va apprendre.',
                    'Les visuels doivent être lisibles sur un petit écran : peu de texte, une police grande et contrastée, et une identité visuelle reconnaissable grâce à des couleurs et un style constants. Pour les vidéos, ajoutez des sous-titres, car beaucoup de personnes les regardent sans le son.',
                    'Terminez par un appel à l’action : poser une question en commentaire, enregistrer la publication, visiter un lien. Et répondez aux commentaires : l’engagement est une conversation, pas une diffusion à sens unique.',
                ],
            ],
            [
                'title' => 'Mesurer et améliorer les résultats',
                'duration' => 15,
                'paragraphs' => [
                    'Chaque plateforme propose des statistiques. Les indicateurs principaux sont la portée (nombre de personnes qui ont vu le contenu), le taux d’engagement (réactions, commentaires et partages rapportés à la portée), le taux de clic et le nombre de conversions.',
                    'Méfiez-vous des indicateurs de vanité, comme le nombre total d’abonnés : ils flattent mais ne disent pas si vos objectifs sont atteints. Mille abonnés engagés valent mieux que dix mille abonnés qui ne réagissent jamais.',
                    'Analysez vos résultats chaque mois : quels formats et quels sujets fonctionnent le mieux, à quelles heures votre audience est-elle active ? Testez une seule variable à la fois, comme l’horaire ou le type de visuel, pour savoir précisément ce qui fait la différence.',
                ],
            ],
        ],
    ],
];

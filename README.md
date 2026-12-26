# Yvone Bijouterie

Site vitrine statique en français pour Yvone Bijouterie, à Butembo (RDC). Le site utilise HTML, CSS et JavaScript natifs : aucun serveur ni étape de compilation n’est nécessaire. Firebase Authentication gère les connexions Google et e-mail/mot de passe.

## Structure du projet

```text
ivone/
├── index.html             # Connexion et page vitrine
├── 404.html               # Page d’erreur GitHub Pages
├── styles.css             # Style responsive
├── app.js                 # Catalogue, WhatsApp et authentification
├── products.js            # Liste des produits
├── firebase-config.js     # Paramètres publics Firebase
├── favicon.svg            # Icône du site
├── .nojekyll              # Publication statique GitHub Pages
├── .gitignore             # Exclusion de fichiers locaux/secrets
├── README.md              # Ce guide
└── assets/                # Photos locales des bijoux
```

## 1. Ajouter ou modifier les bijoux

Ouvrez `products.js`. Chaque produit utilise les propriétés suivantes :

- `name` : nom du bijou ;
- `category` : catégorie affichée dans les filtres ;
- `description` : courte présentation ;
- `price` : prix ou « Prix sur demande » ;
- `image` : chemin de la photo ou URL ;
- `imageAlt` : description accessible de l’image ;
- `tag` : étiquette facultative, ou chaîne vide.

Dupliquez un objet de la liste pour ajouter un article. Les demandes WhatsApp sont automatiquement personnalisées avec son nom et ouvrent `https://wa.me/243830427470`.

## 2. Remplacer les photos

Les photos déjà placées dans `assets/` sont reliées au catalogue. Pour en ajouter, copiez les fichiers optimisés (JPG, WebP ou AVIF) dans ce dossier, puis indiquez leur chemin dans la valeur `image` du produit, par exemple :

```js
image: "assets/boucles-dorees.webp",
```

Pour personnaliser aussi les grandes images de la page, remplacez les URL Unsplash dans les règles `.auth-story`, `.hero-image` et `.about-image` de `styles.css`.

## 3. Configurer la connexion Google et Firebase

1. Créez un projet dans la [console Firebase](https://console.firebase.google.com/).
2. Dans **Authentication → Sign-in method**, activez **Google** et **E-mail/Mot de passe**.
3. Dans les paramètres du projet, ajoutez une **application Web** et copiez son objet de configuration.
4. La configuration Web du projet `ma-boutique-bijoux` est déjà renseignée dans `firebase-config.js`. Si vous utilisez un autre projet Firebase, remplacez les valeurs par celles de son application Web.
5. Dans **Authentication → Settings → Authorized domains**, ajoutez `localhost` pour les tests et `VOTRE-NOM-UTILISATEUR.github.io` pour GitHub Pages. Ajoutez aussi un domaine personnalisé si vous en utilisez un.
6. Pour les demandes de réinitialisation, vérifiez aussi le modèle e-mail **Password reset** de Firebase Authentication.
7. Les clés de configuration Firebase côté navigateur ne sont pas des secrets. Ne publiez jamais de clé de compte de service. Protégez vos données avec les règles Firebase et surveillez les quotas et les domaines autorisés.

Si vous remplacez la configuration par des valeurs `VOTRE_…`, le site affiche la page de connexion et explique que Firebase doit être configuré ; aucun catalogue n’est affiché.

> **Limite d’un site statique :** cette connexion contrôle l’accès à l’interface, mais GitHub Pages distribue publiquement les fichiers du site. Le catalogue et les images ne constituent donc pas des données privées et peuvent être consultés par une personne qui inspecte les fichiers. Ne placez aucune donnée confidentielle dans ce dépôt.

### Tester en local

Les modules JavaScript et Firebase ne fonctionnent pas correctement en ouvrant simplement `index.html` avec `file://`. Dans VS Code, installez l’extension **Live Server**, faites un clic droit sur `index.html`, puis choisissez **Open with Live Server**. Ajoutez le domaine `localhost` aux domaines autorisés Firebase. Sans la configuration Firebase, le catalogue reste intentionnellement inaccessible depuis l’écran de connexion.

## 4. Publier sur GitHub Pages

1. Créez un dépôt GitHub et envoyez-y tous les fichiers du projet, y compris `assets/` si vous l’avez créé.
2. Dans le dépôt, ouvrez **Settings → Pages**.
3. Sous **Build and deployment**, sélectionnez **Deploy from a branch**, choisissez `main` (ou votre branche) et le dossier `/(root)`, puis enregistrez.
4. Attendez la fin du déploiement. Le site sera disponible à l’adresse `https://VOTRE-NOM-UTILISATEUR.github.io/NOM-DU-DEPOT/`.
5. Ajoutez le domaine `VOTRE-NOM-UTILISATEUR.github.io` aux domaines autorisés Firebase comme décrit plus haut. Le chemin du dépôt n’est pas inclus dans le domaine.

Le site est statique, sans processus de build, Node.js ou dépendance npm à installer. Les polices Google Fonts et les photos décoratives encore chargées depuis Unsplash nécessitent une connexion Internet. Les photos des produits dans `assets/` sont hébergées directement avec le site.

## Dépannage rapide

- **Page blanche ou erreur d’import JavaScript :** vérifiez que le site est servi avec Live Server ou GitHub Pages, et non ouvert par `file://`. Vérifiez aussi la console du navigateur (F12 → Console).
- **La connexion indique que Firebase n’est pas configuré :** vérifiez que `firebase-config.js` contient la configuration complète de votre application Web Firebase, sans valeurs `VOTRE_…`.
- **Google répond que le domaine n’est pas autorisé :** ajoutez exactement le domaine affiché par le navigateur dans **Firebase → Authentication → Settings → Authorized domains** (par exemple `nom.github.io`, sans `https://` ni chemin de dépôt).
- **La fenêtre Google ne s’ouvre pas :** autorisez les fenêtres pop-up dans le navigateur, utilisez HTTPS ou `localhost`, et vérifiez que le fournisseur Google est activé dans Firebase Authentication.
- **La connexion e-mail échoue :** activez le fournisseur **E-mail/Mot de passe** dans Firebase. Le mot de passe doit contenir au moins 6 caractères.
- **Une photo ne s’affiche pas après publication :** contrôlez le chemin défini dans `products.js`, l’extension et les majuscules/minuscules. Le nom du fichier doit être identique dans Git et dans le code.
- **Une mise à jour n’apparaît pas :** attendez la fin de l’action **Pages** dans GitHub, puis rechargez sans cache (Ctrl+F5).
- **Le catalogue doit rester confidentiel :** GitHub Pages sert les fichiers publiquement. Un écran de connexion côté navigateur ne protège pas les photos ou le code. Un backend avec contrôle d’accès est nécessaire pour des données privées.
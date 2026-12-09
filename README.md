# API du port de plaisance de Russell

Application web de gestion des réservations de catways pour la capitainerie
du port de plaisance de Russell : API REST privée et interface de gestion.

## Liens

- **Application en ligne** : https://russell-api-by-rls.onrender.com
- **Documentation de l'API** : https://russell-api-by-rls.onrender.com/docs
- **Documentation du code (JSDoc)** : https://russell-api-by-rls.onrender.com/jsdoc/index.html

> Hébergement gratuit Render : après 15 minutes sans visite, le site se met en veille.
> Le premier chargement peut alors prendre 30 à 60 secondes.

Les identifiants de connexion sont fournis avec le rendu du devoir.

## Fonctionnalités

- Connexion / déconnexion sécurisées (jeton JWT dans un cookie `httpOnly`)
- Tableau de bord : utilisateur connecté, date du jour, réservations en cours
- Gestion complète (CRUD) des **catways**, des **réservations** et des **utilisateurs**
- API REST protégée, documentée sur la page `/docs`

## Technologies

- **Node.js** et **Express** (serveur et API REST)
- **MongoDB Atlas** et **Mongoose** (base de données)
- **EJS** (moteur de modèles pour les pages)
- **bcryptjs** (hachage des mots de passe), **jsonwebtoken** (authentification)
- **JSDoc** (documentation du code)

## Installation en local

1. Cloner le dépôt et installer les dépendances :
   ```
   git clone https://github.com/AstuRoby/Russell-api-by-RLS.git
   cd Russell-api-by-RLS
   npm install
   ```
2. Créer un fichier `.env` à la racine avec les variables suivantes :
   ```
   MONGODB_URI=adresse_de_connexion_mongodb
   JWT_SECRET=une_longue_cle_secrete_aleatoire
   PORT=3000
   ADMIN_USERNAME=nom_de_l_administrateur
   ADMIN_EMAIL=email_de_l_administrateur
   ADMIN_PASSWORD=mot_de_passe_de_8_caracteres_minimum
   ```
3. Importer les données de départ et créer le compte administrateur :
   ```
   npm run seed
   npm run create-admin
   ```
4. Lancer le serveur, puis ouvrir http://localhost:3000 :
   ```
   npm run dev
   ```

## Commandes

| Commande | Rôle |
|---|---|
| `npm start` | lance le serveur (production) |
| `npm run dev` | lance le serveur et le redémarre à chaque modification |
| `npm run seed` | importe les catways et réservations de `data/` (remplace les données existantes) |
| `npm run create-admin` | crée ou met à jour le compte administrateur défini dans `.env` |
| `npm run doc` | génère la documentation JSDoc dans `public/jsdoc` |

## Structure du projet

```
├── config/        connexion à MongoDB
├── data/          données de départ (catways.json, reservations.json)
├── middleware/    vérification de la connexion (JWT)
├── models/        modèles Mongoose : Catway, Reservation, User
├── public/        CSS et documentation JSDoc générée
├── routes/        routes de l'API (catways, réservations, users, auth) et des pages
├── scripts/       scripts d'import et de création de l'administrateur
├── views/         pages EJS
└── server.js      point d'entrée de l'application
```
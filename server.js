/**
 * Point d'entrée de l'application : configuration d'Express, des pages et des routes de l'API.
 * @module server
 */

require('dotenv').config();            // nouveau : charge les variables du fichier .env
const express = require('express');
const connectDB = require('./config/db'); // nouveau
const catwaysRoutes = require('./routes/catways');
const reservationsRoutes = require('./routes/reservations');
const usersRoutes = require('./routes/users');
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/auth');
const { verifierConnexion } = require('./middleware/auth');
const path = require('path');
const pagesRoutes = require('./routes/pages');

const app = express();
const PORT = process.env.PORT || 3000;

// Moteur de modèles : les pages sont dans le dossier "views"
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 1. Outils qui préparent chaque requête (toujours en premier)
app.use(express.urlencoded({ extended: false })); // lit les formulaires HTML -> req.body
app.use(express.static(path.join(__dirname, 'public'))); // fichiers publics (CSS, images)
app.use(express.json());   // lit le JSON du corps de la requête -> req.body
app.use(cookieParser());   // lit les cookies -> req.cookies



// Page d'accueil : présentation, formulaire de connexion, lien vers la documentation
app.get('/', (req, res) => {
  res.render('index', { titre: 'Accueil', erreur: null });
});;

// Connexion / déconnexion : accessibles sans être connecté
app.use(authRoutes);

// Pages du site (chacune vérifie elle-même la connexion)
app.use(pagesRoutes);

// 3. Routes protégées : verifierConnexion passe toujours avant les routes
app.use('/catways/:id/reservations', verifierConnexion, reservationsRoutes);
app.use('/catways', verifierConnexion, catwaysRoutes);
app.use('/users', verifierConnexion, usersRoutes);

// On se connecte d'abord à la base, puis on démarre le serveur
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Serveur démarré sur http://localhost:${PORT}`);
  });
});
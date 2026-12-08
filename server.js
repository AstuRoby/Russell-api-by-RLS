require('dotenv').config();            // nouveau : charge les variables du fichier .env
const express = require('express');
const connectDB = require('./config/db'); // nouveau
const catwaysRoutes = require('./routes/catways');
const reservationsRoutes = require('./routes/reservations');
const usersRoutes = require('./routes/users');
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/auth');
const verifierConnexion = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Outils qui préparent chaque requête (toujours en premier)
app.use(express.json());   // lit le JSON du corps de la requête -> req.body
app.use(cookieParser());   // lit les cookies -> req.cookies

// 2. Routes publiques
app.get('/', (req, res) => {
  res.send('Bonjour, port de plaisance de Russell !');
});

// Connexion / déconnexion : accessibles sans être connecté
app.use(authRoutes);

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
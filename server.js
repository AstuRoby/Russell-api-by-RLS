require('dotenv').config();            // nouveau : charge les variables du fichier .env
const express = require('express');
const connectDB = require('./config/db'); // nouveau
const catwaysRoutes = require('./routes/catways');
const reservationsRoutes = require('./routes/reservations');
const usersRoutes = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 3000;

// Permet à Express de lire le JSON envoyé dans le corps des requêtes
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Bonjour, port de plaisance de Russell !');
});

// Toutes les routes qui commencent par /catways sont gérées dans routes/catways.js
app.use('/catways', catwaysRoutes);

// Toutes les routes qui commencent par /catways/:id/reservations sont gérées dans routes/reservations.js
app.use('/catways/:id/reservations', reservationsRoutes);

// Toutes les routes qui commencent par /users sont gérées dans routes/users.js
app.use('/users', usersRoutes);

// On se connecte d'abord à la base, puis on démarre le serveur
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Serveur démarré sur http://localhost:${PORT}`);
  });
});
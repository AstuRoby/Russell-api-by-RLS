const express = require('express');

const app = express();
const PORT = 3000;

// Route d'accueil : répond du texte
app.get('/', (req, res) => {
  res.send('Bonjour, port de plaisance de Russell !');
});

// Route de test : répond du JSON
app.get('/ping', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
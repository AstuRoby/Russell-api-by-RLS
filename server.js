const express = require('express');

const app = express();
const PORT = 3000;

// Permet à Express de lire le JSON envoyé dans le corps des requêtes
app.use(express.json());

// Nos "données" : un simple tableau en mémoire
let catways = [
  { catwayNumber: 1, catwayType: 'short', catwayState: 'bon état' },
  { catwayNumber: 2, catwayType: 'long', catwayState: 'bon état' }
];

app.get('/', (req, res) => {
  res.send('Bonjour, port de plaisance de Russell !');
});

// GET /catways : liste
app.get('/catways', (req, res) => {
  res.json(catways);
});

// GET /catways/:id : détail
app.get('/catways/:id', (req, res) => {
  const catway = catways.find((c) => c.catwayNumber === Number(req.params.id));
  if (!catway) return res.status(404).json({ message: 'Catway introuvable' });
  res.json(catway);
});

// POST /catways : création
app.post('/catways', (req, res) => {
  const { catwayNumber, catwayType, catwayState } = req.body;

  if (!catwayNumber || !catwayType || !catwayState) {
    return res.status(400).json({ message: 'Tous les champs sont obligatoires' });
  }
  if (catwayType !== 'long' && catwayType !== 'short') {
    return res.status(400).json({ message: 'Le type doit être "long" ou "short"' });
  }
  if (catways.some((c) => c.catwayNumber === catwayNumber)) {
    return res.status(409).json({ message: 'Ce numéro de catway existe déjà' });
  }

  const nouveau = { catwayNumber, catwayType, catwayState };
  catways.push(nouveau);
  res.status(201).json(nouveau);
});

// PUT /catways/:id : modifie seulement l'état
app.put('/catways/:id', (req, res) => {
  const catway = catways.find((c) => c.catwayNumber === Number(req.params.id));
  if (!catway) return res.status(404).json({ message: 'Catway introuvable' });

  if (req.body.catwayNumber !== undefined || req.body.catwayType !== undefined) {
    return res.status(400).json({ message: 'Le numéro et le type ne sont pas modifiables' });
  }
  if (!req.body.catwayState) {
    return res.status(400).json({ message: "La description de l'état est obligatoire" });
  }

  catway.catwayState = req.body.catwayState;
  res.json(catway);
});

// DELETE /catways/:id : suppression
app.delete('/catways/:id', (req, res) => {
  const index = catways.findIndex((c) => c.catwayNumber === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: 'Catway introuvable' });

  catways.splice(index, 1);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
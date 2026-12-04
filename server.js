require('dotenv').config();            // nouveau : charge les variables du fichier .env
const express = require('express');
const connectDB = require('./config/db'); // nouveau

const app = express();
const PORT = process.env.PORT || 3000;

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

// ---------------------------------------------------------------
// RÉSERVATIONS : sous-ressource d'un catway
// ---------------------------------------------------------------

// Données en mémoire. Chaque réservation a un "id" unique (plus tard, MongoDB fournira _id)
let reservations = [
  { id: 1, catwayNumber: 1, clientName: 'Thomas Martin', boatName: 'Carolina', startDate: '2024-05-21T06:00:00Z', endDate: '2024-10-27T06:00:00Z' },
  { id: 2, catwayNumber: 2, clientName: 'John Doe', boatName: 'Groeland', startDate: '2024-05-18T06:00:00Z', endDate: '2024-11-30T06:00:00Z' }
];
let prochainId = 3;

// Vérifie les champs d'une réservation. Renvoie un message d'erreur, ou null si tout est valide.
function verifierReservation({ clientName, boatName, startDate, endDate }) {
  if (!clientName || !boatName || !startDate || !endDate) {
    return 'Tous les champs sont obligatoires';
  }
  const debut = new Date(startDate);
  const fin = new Date(endDate);
  if (isNaN(debut) || isNaN(fin)) {
    return 'Les dates ne sont pas valides';
  }
  if (fin <= debut) {
    return 'La date de fin doit être après la date de début';
  }
  return null;
}

// Middleware : vérifie que le catway de l'URL existe avant toute route de réservation
function catwayExiste(req, res, next) {
  const catway = catways.find((c) => c.catwayNumber === Number(req.params.id));
  if (!catway) return res.status(404).json({ message: 'Catway introuvable' });
  next();
}

// Cherche une réservation précise d'un catway précis
function trouverReservation(req) {
  return reservations.find(
    (r) => r.id === Number(req.params.idReservation) && r.catwayNumber === Number(req.params.id)
  );
}

// GET /catways/:id/reservations : liste des réservations du catway
app.get('/catways/:id/reservations', catwayExiste, (req, res) => {
  res.json(reservations.filter((r) => r.catwayNumber === Number(req.params.id)));
});

// GET /catways/:id/reservations/:idReservation : détail
app.get('/catways/:id/reservations/:idReservation', catwayExiste, (req, res) => {
  const reservation = trouverReservation(req);
  if (!reservation) return res.status(404).json({ message: 'Réservation introuvable' });
  res.json(reservation);
});

// POST /catways/:id/reservations : création
app.post('/catways/:id/reservations', catwayExiste, (req, res) => {
  const erreur = verifierReservation(req.body);
  if (erreur) return res.status(400).json({ message: erreur });

  const { clientName, boatName, startDate, endDate } = req.body;
  const nouvelle = {
    id: prochainId++,
    catwayNumber: Number(req.params.id), // le numéro vient de l'URL, pas du corps
    clientName,
    boatName,
    startDate,
    endDate
  };
  reservations.push(nouvelle);
  res.status(201).json(nouvelle);
});

// PUT /catways/:id/reservations/:idReservation : modification
app.put('/catways/:id/reservations/:idReservation', catwayExiste, (req, res) => {
  const reservation = trouverReservation(req);
  if (!reservation) return res.status(404).json({ message: 'Réservation introuvable' });

  const erreur = verifierReservation(req.body);
  if (erreur) return res.status(400).json({ message: erreur });

  const { clientName, boatName, startDate, endDate } = req.body;
  Object.assign(reservation, { clientName, boatName, startDate, endDate });
  res.json(reservation);
});

// DELETE /catways/:id/reservations/:idReservation : suppression
app.delete('/catways/:id/reservations/:idReservation', catwayExiste, (req, res) => {
  const reservation = trouverReservation(req);
  if (!reservation) return res.status(404).json({ message: 'Réservation introuvable' });

  reservations = reservations.filter((r) => r !== reservation);
  res.status(204).send();
});

// On se connecte d'abord à la base, puis on démarre le serveur
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Serveur démarré sur http://localhost:${PORT}`);
  });
});
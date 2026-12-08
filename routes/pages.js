/**
 * Pages du site (accueil, tableau de bord, gestion, documentation).
 * @module routes/pages
 */
const express = require('express');
const { verifierConnexionPage } = require('../middleware/auth');
const Reservation = require('../models/reservation');
const Catway = require('../models/catway');
const mongoose = require('mongoose');
const User = require('../models/user');

const router = express.Router();

/**
 * Transforme une erreur Mongoose en message lisible pour l'utilisateur.
 * @param {Error} error - Erreur levée par Mongoose
 * @returns {string} Le message à afficher
 */
function messageErreur(error) {
  if (error.name === 'ValidationError') {
    return Object.values(error.errors)
      .map((e) => (e.name === 'CastError' ? `Valeur invalide pour ${e.path}` : e.message))
      .join(', ');
  }
  if (error.code === 11000) return 'Cette valeur existe déjà';
  return 'Erreur serveur';
}

/**
 * Redirige vers une page avec un message de réussite ou d'erreur dans l'adresse.
 * @param {Object} res - Réponse Express
 * @param {string} page - Adresse de la page
 * @param {'succes'|'erreur'} type - Type de message
 * @param {string} message - Texte du message
 */
function retour(res, page, type, message) {
  res.redirect(`${page}?${type}=${encodeURIComponent(message)}`);
}

/**
 * GET /dashboard : tableau de bord de l'utilisateur connecté
 * (infos de l'utilisateur, date du jour, réservations en cours)
 */
router.get('/dashboard', verifierConnexionPage, async (req, res) => {
  const maintenant = new Date();

  const dateDuJour = maintenant.toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  try {
    // En cours = a déjà commencé ET n'est pas encore terminée
    const reservationsEnCours = await Reservation.find({
      startDate: { $lte: maintenant },
      endDate: { $gte: maintenant }
    }).sort({ catwayNumber: 1 });

    res.render('dashboard', {
      titre: 'Tableau de bord',
      user: req.user,
      dateDuJour,
      reservationsEnCours
    });
  } catch (error) {
    res.status(500).send('Erreur serveur');
  }
});
/**
 * GET /dashboard/catways : page de gestion des catways
 */
router.get('/dashboard/catways', verifierConnexionPage, async (req, res) => {
  try {
    const catways = await Catway.find().sort({ catwayNumber: 1 });
    res.render('catways', {
      titre: 'Catways',
      catways,
      succes: req.query.succes,
      erreur: req.query.erreur
    });
  } catch (error) {
    res.status(500).send('Erreur serveur');
  }
});

/**
 * POST /dashboard/catways : création d'un catway depuis le formulaire
 */
router.post('/dashboard/catways', verifierConnexionPage, async (req, res) => {
  const { catwayNumber, catwayType, catwayState } = req.body;
  try {
    await Catway.create({ catwayNumber, catwayType, catwayState });
    retour(res, '/dashboard/catways', 'succes', `Catway n°${catwayNumber} créé`);
  } catch (error) {
    retour(res, '/dashboard/catways', 'erreur', messageErreur(error));
  }
});

/**
 * POST /dashboard/catways/:id/modifier : modification de l'état d'un catway
 */
router.post('/dashboard/catways/:id/modifier', verifierConnexionPage, async (req, res) => {
  try {
    const catway = await Catway.findOne({ catwayNumber: Number(req.params.id) });
    if (!catway) return retour(res, '/dashboard/catways', 'erreur', 'Catway introuvable');

    catway.catwayState = req.body.catwayState; // seul l'état est modifiable
    await catway.save();
    retour(res, '/dashboard/catways', 'succes', `État du catway n°${catway.catwayNumber} modifié`);
  } catch (error) {
    retour(res, '/dashboard/catways', 'erreur', messageErreur(error));
  }
});

/**
 * POST /dashboard/catways/:id/supprimer : suppression d'un catway
 */
router.post('/dashboard/catways/:id/supprimer', verifierConnexionPage, async (req, res) => {
  try {
    const catway = await Catway.findOneAndDelete({ catwayNumber: Number(req.params.id) });
    if (!catway) return retour(res, '/dashboard/catways', 'erreur', 'Catway introuvable');
    retour(res, '/dashboard/catways', 'succes', `Catway n°${catway.catwayNumber} supprimé`);
  } catch (error) {
    retour(res, '/dashboard/catways', 'erreur', messageErreur(error));
  }
});
/**
 * GET /dashboard/reservations : liste des réservations et formulaire de création
 */
router.get('/dashboard/reservations', verifierConnexionPage, async (req, res) => {
  try {
    // Les deux recherches sont lancées en même temps
    const [reservations, catways] = await Promise.all([
      Reservation.find().sort({ startDate: -1 }),
      Catway.find().sort({ catwayNumber: 1 })
    ]);
    res.render('reservations', {
      titre: 'Réservations',
      reservations,
      catways,
      succes: req.query.succes,
      erreur: req.query.erreur
    });
  } catch (error) {
    res.status(500).send('Erreur serveur');
  }
});

/**
 * POST /dashboard/reservations : création d'une réservation
 */
router.post('/dashboard/reservations', verifierConnexionPage, async (req, res) => {
  const { catwayNumber, clientName, boatName, startDate, endDate } = req.body;
  try {
    if (!(await Catway.exists({ catwayNumber: Number(catwayNumber) }))) {
      return retour(res, '/dashboard/reservations', 'erreur', 'Catway introuvable');
    }
    await Reservation.create({ catwayNumber, clientName, boatName, startDate, endDate });
    retour(res, '/dashboard/reservations', 'succes', `Réservation de ${clientName} créée`);
  } catch (error) {
    retour(res, '/dashboard/reservations', 'erreur', messageErreur(error));
  }
});

/**
 * GET /dashboard/reservations/:id : détail d'une réservation et formulaire de modification
 */
router.get('/dashboard/reservations/:id', verifierConnexionPage, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return retour(res, '/dashboard/reservations', 'erreur', 'Réservation introuvable');
  }
  try {
    const [reservation, catways] = await Promise.all([
      Reservation.findById(req.params.id),
      Catway.find().sort({ catwayNumber: 1 })
    ]);
    if (!reservation) return retour(res, '/dashboard/reservations', 'erreur', 'Réservation introuvable');

    res.render('reservation', {
      titre: 'Détail de la réservation',
      reservation,
      catways,
      erreur: req.query.erreur
    });
  } catch (error) {
    res.status(500).send('Erreur serveur');
  }
});

/**
 * POST /dashboard/reservations/:id/modifier : modification d'une réservation
 */
router.post('/dashboard/reservations/:id/modifier', verifierConnexionPage, async (req, res) => {
  const page = `/dashboard/reservations/${req.params.id}`;
  if (!mongoose.isValidObjectId(req.params.id)) {
    return retour(res, '/dashboard/reservations', 'erreur', 'Réservation introuvable');
  }
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) return retour(res, '/dashboard/reservations', 'erreur', 'Réservation introuvable');

    const { catwayNumber, clientName, boatName, startDate, endDate } = req.body;
    if (!(await Catway.exists({ catwayNumber: Number(catwayNumber) }))) {
      return retour(res, page, 'erreur', 'Catway introuvable');
    }

    Object.assign(reservation, { catwayNumber, clientName, boatName, startDate, endDate });
    await reservation.save(); // revérifie toutes les règles, dont fin > début
    retour(res, '/dashboard/reservations', 'succes', `Réservation de ${reservation.clientName} modifiée`);
  } catch (error) {
    retour(res, page, 'erreur', messageErreur(error));
  }
});

/**
 * POST /dashboard/reservations/:id/supprimer : suppression d'une réservation
 */
router.post('/dashboard/reservations/:id/supprimer', verifierConnexionPage, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return retour(res, '/dashboard/reservations', 'erreur', 'Réservation introuvable');
  }
  try {
    const reservation = await Reservation.findByIdAndDelete(req.params.id);
    if (!reservation) return retour(res, '/dashboard/reservations', 'erreur', 'Réservation introuvable');
    retour(res, '/dashboard/reservations', 'succes', `Réservation de ${reservation.clientName} supprimée`);
  } catch (error) {
    retour(res, '/dashboard/reservations', 'erreur', messageErreur(error));
  }
});
/**
 * GET /dashboard/users : liste des utilisateurs et formulaire de création
 */
router.get('/dashboard/users', verifierConnexionPage, async (req, res) => {
  try {
    const users = await User.find().sort({ username: 1 });
    res.render('users', {
      titre: 'Utilisateurs',
      users,
      moi: req.user,
      succes: req.query.succes,
      erreur: req.query.erreur
    });
  } catch (error) {
    res.status(500).send('Erreur serveur');
  }
});

/**
 * POST /dashboard/users : création d'un utilisateur
 */
router.post('/dashboard/users', verifierConnexionPage, async (req, res) => {
  const { username, email, password } = req.body;
  try {
    await User.create({ username, email, password });
    retour(res, '/dashboard/users', 'succes', `Utilisateur ${username} créé`);
  } catch (error) {
    retour(res, '/dashboard/users', 'erreur', messageErreur(error));
  }
});

/**
 * GET /dashboard/users/:email : détail d'un utilisateur et formulaire de modification
 */
router.get('/dashboard/users/:email', verifierConnexionPage, async (req, res) => {
  try {
    const user = await User.findOne({ email: String(req.params.email).toLowerCase() });
    if (!user) return retour(res, '/dashboard/users', 'erreur', 'Utilisateur introuvable');

    res.render('user', {
      titre: "Détail de l'utilisateur",
      user,
      erreur: req.query.erreur
    });
  } catch (error) {
    res.status(500).send('Erreur serveur');
  }
});

/**
 * POST /dashboard/users/:email/modifier : modification d'un utilisateur
 * (mot de passe inchangé si le champ est laissé vide)
 */
router.post('/dashboard/users/:email/modifier', verifierConnexionPage, async (req, res) => {
  const page = `/dashboard/users/${encodeURIComponent(req.params.email)}`;
  try {
    const user = await User.findOne({ email: String(req.params.email).toLowerCase() });
    if (!user) return retour(res, '/dashboard/users', 'erreur', 'Utilisateur introuvable');

    const { username, email, password } = req.body;
    user.username = username;
    user.email = email;
    if (password) user.password = password; // haché par le hook pre('save')

    await user.save();
    retour(res, '/dashboard/users', 'succes', `Utilisateur ${user.username} modifié`);
  } catch (error) {
    retour(res, page, 'erreur', messageErreur(error));
  }
});

/**
 * POST /dashboard/users/:email/supprimer : suppression d'un utilisateur
 * (impossible de supprimer son propre compte)
 */
router.post('/dashboard/users/:email/supprimer', verifierConnexionPage, async (req, res) => {
  const email = String(req.params.email).toLowerCase();

  if (email === req.user.email) {
    return retour(res, '/dashboard/users', 'erreur', 'Vous ne pouvez pas supprimer votre propre compte');
  }

  try {
    const user = await User.findOneAndDelete({ email });
    if (!user) return retour(res, '/dashboard/users', 'erreur', 'Utilisateur introuvable');
    retour(res, '/dashboard/users', 'succes', `Utilisateur ${user.username} supprimé`);
  } catch (error) {
    retour(res, '/dashboard/users', 'erreur', messageErreur(error));
  }
});
/**
 * GET /docs : documentation de l'API (page publique)
 */
router.get('/docs', (req, res) => {
  res.render('docs', { titre: "Documentation de l'API" });
});

module.exports = router;
const express = require('express');
const { verifierConnexionPage } = require('../middleware/auth');
const Reservation = require('../models/reservation');
const Catway = require('../models/catway');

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
 * @param {import('express').Response} res - Réponse Express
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

module.exports = router;
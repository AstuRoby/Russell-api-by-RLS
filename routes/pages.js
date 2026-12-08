const express = require('express');
const { verifierConnexionPage } = require('../middleware/auth');
const Reservation = require('../models/reservation');

const router = express.Router();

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

module.exports = router;
const express = require('express');
const { verifierConnexionPage } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /dashboard : tableau de bord de l'utilisateur connecté
 */
router.get('/dashboard', verifierConnexionPage, (req, res) => {
  const dateDuJour = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  res.render('dashboard', {
    titre: 'Tableau de bord',
    user: req.user,
    dateDuJour
  });
});

module.exports = router;
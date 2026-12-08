/**
 * Routes de connexion et de déconnexion.
 * @module routes/auth
 */
const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/user');

const router = express.Router();

/**
 * POST /login : vérifie l'e-mail et le mot de passe, puis dépose le jeton dans un cookie.
 * Depuis le formulaire : redirige vers /dashboard (ou réaffiche l'accueil avec l'erreur).
 * Depuis un client API (JSON) : répond en JSON.
 */
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const depuisFormulaire = !req.is('application/json');

  // Répond par une erreur, au bon format selon l'origine de la requête
  const refuser = (statut, message) => {
    if (depuisFormulaire) {
      return res.status(statut).render('index', { titre: 'Accueil', erreur: message });
    }
    return res.status(statut).json({ message });
  };

  if (!email || !password) {
    return refuser(400, 'E-mail et mot de passe obligatoires');
  }

  try {
    // String() empêche d'envoyer un objet à la place d'un texte (injection NoSQL)
    const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');

    if (!user || !(await user.verifierMotDePasse(String(password)))) {
      return refuser(401, 'E-mail ou mot de passe incorrect');
    }

    const token = jwt.sign(
      { id: user._id, username: user.username, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000
    });

    if (depuisFormulaire) return res.redirect('/dashboard');
    res.json({ message: 'Connexion réussie', user: { username: user.username, email: user.email } });
  } catch (error) {
    refuser(500, 'Erreur serveur');
  }
});

/**
 * GET /logout : supprime le cookie et renvoie vers la page d'accueil.
 */
router.get('/logout', (req, res) => {
  res.clearCookie('token');
  res.redirect('/');
});
module.exports = router;
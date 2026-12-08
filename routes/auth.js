const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/user');

const router = express.Router();

/**
 * POST /login : vérifie l'e-mail et le mot de passe, puis dépose le jeton dans un cookie.
 */
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'E-mail et mot de passe obligatoires' });
  }

  try {
    // String() empêche d'envoyer un objet à la place d'un texte (injection NoSQL)
    const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');

    if (!user || !(await user.verifierMotDePasse(String(password)))) {
      return res.status(401).json({ message: 'E-mail ou mot de passe incorrect' });
    }

    const token = jwt.sign(
      { id: user._id, username: user.username, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.cookie('token', token, {
      httpOnly: true, // le JavaScript de la page ne peut pas lire le cookie
      sameSite: 'lax', // le cookie n'est pas envoyé par des sites étrangers
      secure: process.env.NODE_ENV === 'production', // HTTPS obligatoire une fois en ligne
      maxAge: 24 * 60 * 60 * 1000 // 24 heures, en millisecondes
    });

    res.json({ message: 'Connexion réussie', user: { username: user.username, email: user.email } });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

/**
 * GET /logout : supprime le cookie, l'utilisateur est déconnecté.
 */
router.get('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Déconnexion réussie' });
});

module.exports = router;
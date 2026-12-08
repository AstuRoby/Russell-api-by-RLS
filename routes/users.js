/**
 * Routes de l'API pour les utilisateurs.
 * @module routes/users
 */
const express = require('express');
const User = require('../models/user');

const router = express.Router();

/**
 * Transforme les erreurs de validation Mongoose en un message lisible.
 * @param {Error} error - Erreur levée par Mongoose
 * @returns {string} Les messages d'erreur séparés par des virgules
 */
function messageValidation(error) {
  return Object.values(error.errors).map((e) => e.message).join(', ');
}

/**
 * GET /users : liste des utilisateurs (sans les mots de passe)
 */
router.get('/', async (req, res) => {
  try {
    const users = await User.find().sort({ username: 1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

/**
 * GET /users/:email : détail d'un utilisateur
 */
router.get('/:email', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.params.email.toLowerCase() });
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

/**
 * POST /users : création d'un utilisateur (le mot de passe est haché par le modèle)
 */
router.post('/', async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const user = await User.create({ username, email, password });
    res.status(201).json(user);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: messageValidation(error) });
    }
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Cette adresse e-mail est déjà utilisée' });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

/**
 * PUT /users/:email : modification d'un utilisateur (seuls les champs envoyés changent)
 */
router.put('/:email', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.params.email.toLowerCase() });
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });

    const { username, email, password } = req.body;
    if (username !== undefined) user.username = username;
    if (email !== undefined) user.email = email;
    if (password !== undefined) user.password = password; // sera haché par le hook pre('save')

    await user.save();
    res.json(user);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: messageValidation(error) });
    }
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Cette adresse e-mail est déjà utilisée' });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

/**
 * DELETE /users/:email : suppression d'un utilisateur
 */
router.delete('/:email', async (req, res) => {
  try {
    const user = await User.findOneAndDelete({ email: req.params.email.toLowerCase() });
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;
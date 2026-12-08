/**
 * Routes de l'API pour les catways.
 * @module routes/catways
 */
const express = require('express');
const Catway = require('../models/catway');

const router = express.Router();

/**
 * Transforme le :id de l'URL en numéro de catway.
 * @param {string} id - Valeur reçue dans l'URL
 * @returns {number|null} Le numéro, ou null s'il n'est pas un entier positif
 */
function lireNumero(id) {
  const numero = Number(id);
  return Number.isInteger(numero) && numero > 0 ? numero : null;
}

/**
 * GET /catways : liste de tous les catways, triés par numéro
 */
router.get('/', async (req, res) => {
  try {
    const catways = await Catway.find().sort({ catwayNumber: 1 });
    res.json(catways);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

/**
 * GET /catways/:id : détail d'un catway
 */
router.get('/:id', async (req, res) => {
  const numero = lireNumero(req.params.id);
  if (!numero) return res.status(400).json({ message: 'Numéro de catway invalide' });

  try {
    const catway = await Catway.findOne({ catwayNumber: numero });
    if (!catway) return res.status(404).json({ message: 'Catway introuvable' });
    res.json(catway);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

/**
 * POST /catways : création d'un catway
 */
router.post('/', async (req, res) => {
  const { catwayNumber, catwayType, catwayState } = req.body;

  try {
    const catway = await Catway.create({ catwayNumber, catwayType, catwayState });
    res.status(201).json(catway);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Ce numéro de catway existe déjà' });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

/**
 * PUT /catways/:id : modifie uniquement l'état du catway
 */
router.put('/:id', async (req, res) => {
  const numero = lireNumero(req.params.id);
  if (!numero) return res.status(400).json({ message: 'Numéro de catway invalide' });

  if (req.body.catwayNumber !== undefined || req.body.catwayType !== undefined) {
    return res.status(400).json({ message: 'Le numéro et le type ne sont pas modifiables' });
  }

  try {
    const catway = await Catway.findOne({ catwayNumber: numero });
    if (!catway) return res.status(404).json({ message: 'Catway introuvable' });

    catway.catwayState = req.body.catwayState;
    await catway.save(); // save() applique les règles du modèle (état obligatoire)
    res.json(catway);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: "La description de l'état est obligatoire" });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

/**
 * DELETE /catways/:id : suppression d'un catway
 */
router.delete('/:id', async (req, res) => {
  const numero = lireNumero(req.params.id);
  if (!numero) return res.status(400).json({ message: 'Numéro de catway invalide' });

  try {
    const catway = await Catway.findOneAndDelete({ catwayNumber: numero });
    if (!catway) return res.status(404).json({ message: 'Catway introuvable' });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;
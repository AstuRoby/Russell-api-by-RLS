/**
 * Modèle Mongoose des catways.
 * @module models/catway
 */
const mongoose = require('mongoose');

/**
 * Schéma d'un catway (petit appontement pour amarrer un bateau)
 * @typedef {Object} Catway
 * @property {number} catwayNumber - Numéro unique du catway
 * @property {string} catwayType - Type : "long" ou "short"
 * @property {string} catwayState - Description de l'état du catway
 */
const catwaySchema = new mongoose.Schema({
  catwayNumber: {
    type: Number,
    required: [true, 'Le numéro est obligatoire'],
    unique: true,
    min: [1, 'Le numéro doit être positif']
  },
  catwayType: {
    type: String,
    required: [true, 'Le type est obligatoire'],
    enum: { values: ['long', 'short'], message: 'Le type doit être "long" ou "short"' }
  },
  catwayState: {
    type: String,
    required: [true, "L'état est obligatoire"],
    trim: true
  }
});

module.exports = mongoose.model('Catway', catwaySchema);
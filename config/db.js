/**
 * Connexion à la base de données MongoDB.
 * @module config/db
 */

const mongoose = require('mongoose');

/**
 * Connecte l'application à la base MongoDB dont l'adresse est dans .env
 * @returns {Promise<void>}
 */
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connecté à MongoDB');
  } catch (error) {
    console.error('Erreur de connexion à MongoDB :', error.message);
    process.exit(1); // inutile de lancer le serveur sans base de données
  }
}

module.exports = connectDB;
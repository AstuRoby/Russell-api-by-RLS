/**
 * Script de création du compte administrateur.
 * @module scripts/create-admin
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/user');

/**
 * Crée le compte administrateur à partir des variables ADMIN_* du fichier .env.
 * S'il existe déjà, son nom et son mot de passe sont mis à jour.
 * @returns {Promise<void>}
 */
async function createAdmin() {
  const { ADMIN_USERNAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!ADMIN_USERNAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error('Il manque ADMIN_USERNAME, ADMIN_EMAIL ou ADMIN_PASSWORD dans .env');
    return;
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);

    let admin = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
    if (!admin) {
      admin = new User({ email: ADMIN_EMAIL });
    }
    admin.username = ADMIN_USERNAME;
    admin.password = ADMIN_PASSWORD; // haché automatiquement par le modèle
    await admin.save();

    console.log(`Compte administrateur prêt : ${admin.email}`);
  } catch (error) {
    console.error('Erreur pendant la création du compte :', error.message);
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();
/**
 * Script d'import des données de départ (catways et réservations).
 * @module scripts/seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Catway = require('../models/catway');
const Reservation = require('../models/reservation');
const catways = require('../data/catways.json');
const reservations = require('../data/reservations.json');

/**
 * Vide les collections catways et reservations,
 * puis les remplit avec les données des fichiers JSON.
 * @returns {Promise<void>}
 */
async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connecté à MongoDB');

    await Catway.deleteMany({});
    await Reservation.deleteMany({});

    await Catway.insertMany(catways);
    await Reservation.insertMany(reservations);

    console.log(`${catways.length} catways et ${reservations.length} réservations importés`);
  } catch (error) {
    console.error("Erreur pendant l'import :", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seed();
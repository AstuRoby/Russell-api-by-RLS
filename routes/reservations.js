/**
 * Routes de l'API pour les réservations (sous-ressource des catways).
 * @module routes/reservations
 */
const express = require('express');
const mongoose = require('mongoose');
const Catway = require('../models/catway');
const Reservation = require('../models/reservation');

// mergeParams : permet de lire le :id du catway, défini dans server.js
const router = express.Router({ mergeParams: true });

/**
 * Transforme les erreurs de validation Mongoose en un message lisible.
 * @param {Error} error - Erreur levée par Mongoose
 * @returns {string} Les messages d'erreur séparés par des virgules
 */
function messageValidation(error) {
  return Object.values(error.errors)
    .map((e) => (e.name === 'CastError' ? `Valeur invalide pour ${e.path}` : e.message))
    .join(', ');
}

/**
 * Middleware : vérifie que le catway de l'URL existe.
 * Si oui, range son numéro dans req.catwayNumber pour les routes suivantes.
 */
async function catwayExiste(req, res, next) {
  const numero = Number(req.params.id);
  if (!Number.isInteger(numero) || numero <= 0) {
    return res.status(400).json({ message: 'Numéro de catway invalide' });
  }
  try {
    const existe = await Catway.exists({ catwayNumber: numero });
    if (!existe) return res.status(404).json({ message: 'Catway introuvable' });
    req.catwayNumber = numero;
    next();
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

/**
 * Middleware : vérifie que :idReservation a le format d'un identifiant MongoDB.
 */
function idValide(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.idReservation)) {
    return res.status(400).json({ message: 'Identifiant de réservation invalide' });
  }
  next();
}

// catwayExiste s'applique à toutes les routes de ce fichier
router.use(catwayExiste);

/**
 * GET /catways/:id/reservations : réservations du catway, par date de début
 */
router.get('/', async (req, res) => {
  try {
    const reservations = await Reservation.find({ catwayNumber: req.catwayNumber }).sort({ startDate: 1 });
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

/**
 * GET /catways/:id/reservations/:idReservation : détail d'une réservation
 */
router.get('/:idReservation', idValide, async (req, res) => {
  try {
    const reservation = await Reservation.findOne({
      _id: req.params.idReservation,
      catwayNumber: req.catwayNumber
    });
    if (!reservation) return res.status(404).json({ message: 'Réservation introuvable' });
    res.json(reservation);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

/**
 * POST /catways/:id/reservations : création d'une réservation
 */
router.post('/', async (req, res) => {
  const { clientName, boatName, startDate, endDate } = req.body;
  try {
    const reservation = await Reservation.create({
      catwayNumber: req.catwayNumber, // le numéro vient de l'URL, pas du corps
      clientName,
      boatName,
      startDate,
      endDate
    });
    res.status(201).json(reservation);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: messageValidation(error) });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

/**
 * PUT /catways/:id/reservations/:idReservation : modification d'une réservation
 */
router.put('/:idReservation', idValide, async (req, res) => {
  try {
    const reservation = await Reservation.findOne({
      _id: req.params.idReservation,
      catwayNumber: req.catwayNumber
    });
    if (!reservation) return res.status(404).json({ message: 'Réservation introuvable' });

    const { clientName, boatName, startDate, endDate } = req.body;
    // On ne modifie que les champs envoyés
    if (clientName !== undefined) reservation.clientName = clientName;
    if (boatName !== undefined) reservation.boatName = boatName;
    if (startDate !== undefined) reservation.startDate = startDate;
    if (endDate !== undefined) reservation.endDate = endDate;

    await reservation.save(); // vérifie à nouveau toutes les règles du modèle
    res.json(reservation);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: messageValidation(error) });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

/**
 * DELETE /catways/:id/reservations/:idReservation : suppression d'une réservation
 */
router.delete('/:idReservation', idValide, async (req, res) => {
  try {
    const reservation = await Reservation.findOneAndDelete({
      _id: req.params.idReservation,
      catwayNumber: req.catwayNumber
    });
    if (!reservation) return res.status(404).json({ message: 'Réservation introuvable' });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;
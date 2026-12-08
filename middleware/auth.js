/**
 * Middlewares de vérification de la connexion (jeton JWT).
 * @module middleware/auth
 */

const jwt = require('jsonwebtoken');

/**
 * Lit et vérifie le jeton de connexion de la requête
 * (cookie "token" ou en-tête "Authorization: Bearer <jeton>").
 * @param {Object} req - Requête reçue
 * @returns {Object|null} Les infos de l'utilisateur ({ id, username, email }), ou null si non connecté
 */
function lireUtilisateur(req) {
  let token = req.cookies.token;

  const entete = req.headers.authorization;
  if (!token && entete && entete.startsWith('Bearer ')) {
    token = entete.slice(7);
  }
  if (!token) return null;

  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return null; // jeton faux ou expiré
  }
}

/**
 * Middleware pour l'API : refuse avec une erreur 401 (JSON) si l'utilisateur n'est pas connecté.
 */
function verifierConnexion(req, res, next) {
  const user = lireUtilisateur(req);
  if (!user) return res.status(401).json({ message: 'Vous devez être connecté' });
  req.user = user;
  next();
}

/**
 * Middleware pour les pages : renvoie vers l'accueil si l'utilisateur n'est pas connecté.
 */
function verifierConnexionPage(req, res, next) {
  const user = lireUtilisateur(req);
  if (!user) return res.redirect('/');
  req.user = user;
  next();
}

module.exports = { verifierConnexion, verifierConnexionPage };
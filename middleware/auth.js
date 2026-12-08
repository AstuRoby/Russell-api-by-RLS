const jwt = require('jsonwebtoken');

/**
 * Middleware : laisse passer uniquement les utilisateurs connectés.
 * Le jeton est lu dans le cookie "token", ou dans l'en-tête "Authorization: Bearer <jeton>".
 * Si le jeton est valide, les infos de l'utilisateur sont rangées dans req.user.
 */
function verifierConnexion(req, res, next) {
  let token = req.cookies.token;

  const entete = req.headers.authorization;
  if (!token && entete && entete.startsWith('Bearer ')) {
    token = entete.slice(7); // retire "Bearer "
  }

  if (!token) {
    return res.status(401).json({ message: 'Vous devez être connecté' });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    res.status(401).json({ message: 'Session invalide ou expirée, reconnectez-vous' });
  }
}

module.exports = verifierConnexion;
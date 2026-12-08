/**
 * Modèle Mongoose des utilisateurs (mot de passe haché).
 * @module models/user
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * Schéma d'un utilisateur de la capitainerie
 * @typedef {Object} User
 * @property {string} username - Nom de l'utilisateur
 * @property {string} email - Adresse e-mail, unique, sert d'identifiant
 * @property {string} password - Mot de passe, stocké uniquement sous forme de hash
 */
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, "Le nom d'utilisateur est obligatoire"],
    trim: true,
    minlength: [2, "Le nom d'utilisateur doit faire au moins 2 caractères"]
  },
  email: {
    type: String,
    required: [true, "L'adresse e-mail est obligatoire"],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "L'adresse e-mail n'est pas valide"]
  },
  password: {
    type: String,
    required: [true, 'Le mot de passe est obligatoire'],
    minlength: [8, 'Le mot de passe doit faire au moins 8 caractères'],
    select: false // jamais renvoyé par find(), sauf si on le demande explicitement
  }
}, {
  // Quand un utilisateur est transformé en JSON (réponse de l'API), on retire le mot de passe
  toJSON: {
    transform: (doc, ret) => {
      delete ret.password;
      return ret;
    }
  }
});

/**
 * Avant chaque enregistrement : si le mot de passe a été modifié,
 * on le remplace par son hash.
 */
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

/**
 * Compare un mot de passe tapé avec le hash enregistré.
 * @param {string} motDePasse - Mot de passe en clair
 * @returns {Promise<boolean>} true si le mot de passe est correct
 */
userSchema.methods.verifierMotDePasse = function (motDePasse) {
  return bcrypt.compare(motDePasse, this.password);
};

module.exports = mongoose.model('User', userSchema);
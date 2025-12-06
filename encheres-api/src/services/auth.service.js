// src/services/auth.service.js

const db = require('../config/database');
const jwt = require('jsonwebtoken');
const { comparePassword } = require('../utils/hash');

// --- Fonctions utilitaires (peuvent rester ici ou aller dans un utils/auth.js) ---

// Helper pour générer l'Access Token (court)
function generateAccessToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_LIFE || '15m' }
  );
}

// Helper pour générer le Refresh Token (long)
function generateRefreshToken(user) {
  return jwt.sign(
    { id: user.id },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_LIFE || '7d' }
  );
}

// --- Logique Métier (Les "Services") ---

/**
 * Logique de connexion et génération de tokens
 * @param {string} email
 * @param {string} password
 * @returns {object} { user, accessToken, refreshToken }
 */
async function authenticateUser(email, password) {
  
  // 1. Récupérer l'utilisateur
  const user = await db.getAsync('SELECT * FROM users WHERE email = ?', [email]);
  if (!user) {
    throw new Error('Email ou mot de passe incorrect');
  }

  // 2. Vérifier le mot de passe
  const isPasswordValid = await comparePassword(password, user.password);
  if (!isPasswordValid) {
    throw new Error('Email ou mot de passe incorrect');
  }

  // 3. Générer les tokens
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  // 4. Stocker le Refresh Token en BDD (pour la révocation)
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await db.runAsync(
    'INSERT INTO refresh_tokens (token, user_id, expires_at) VALUES (?, ?, ?)',
    [refreshToken, user.id, expiresAt.toISOString()]
  );
  
  return {
    accessToken,
    refreshToken,
    user: { id: user.id, username: user.username, email: user.email }
  };
}


/**
 * Logique de renouvellement de token
 * @param {string} token - Le refresh token
 * @returns {string} Le nouvel Access Token
 */
async function refreshAuthToken(token) {
  // 1. Vérifier la présence en DB (révocation)
  const storedToken = await db.getAsync('SELECT * FROM refresh_tokens WHERE token = ?', [token]);
  if (!storedToken) {
    throw new Error('Refresh Token invalide ou révoqué');
  }

  // 2. Vérifier la validité cryptographique et l'expiration (longue)
  return new Promise((resolve, reject) => {
    jwt.verify(token, process.env.REFRESH_TOKEN_SECRET, (err, userPayload) => {
      if (err) {
        return reject(new Error('Refresh Token expiré ou invalide'));
      }
      
      // 3. Générer et renvoyer un NOUVEAU Access Token
      const newAccessToken = generateAccessToken({ 
        id: userPayload.id, 
        // Note: idéalement, on ferait un SELECT pour avoir les infos user à jour ici
        // Pour l'instant, on se base juste sur l'ID du payload
      });
      
      resolve(newAccessToken);
    });
  });
}


/**
 * Logique de déconnexion (révocation du refresh token)
 * @param {string} token - Le refresh token à supprimer
 */
async function revokeRefreshToken(token) {
  if (token) {
    await db.runAsync('DELETE FROM refresh_tokens WHERE token = ?', [token]);
  }
}


/**
 * Récupérer le profil utilisateur depuis la base de données
 * @param {number} userId - ID de l'utilisateur
 * @returns {object} Les informations de l'utilisateur
 */
async function getUserProfile(userId) {
    const user = await db.getAsync(
        'SELECT id, username, email, created_at FROM users WHERE id = ?',
        [userId]
    );

    if (!user) {
        throw new Error('Utilisateur non trouvé');
    }
    return user;
}


module.exports = {
  authenticateUser,
  refreshAuthToken,
  revokeRefreshToken,
  getUserProfile
};
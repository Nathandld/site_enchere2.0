// src/controllers/auth.controller.js
const db = require('../config/database');
const jwt = require('jsonwebtoken');
const { comparePassword } = require('../utils/hash');

// Fonction utilitaire pour générer l'Access Token (court, ex: 15 min)
function generateAccessToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_LIFE || '15m' }
  );
}

/**
 * Connexion utilisateur
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email et mot de passe requis' });
    }

    const user = await db.getAsync('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) return res.status(401).json({ error: 'Email ou mot de passe incorrect' });

    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) return res.status(401).json({ error: 'Email ou mot de passe incorrect' });

    // 1. Générer l'Access Token (Court)
    const accessToken = generateAccessToken(user);

    // 2. Générer le Refresh Token (Long)
    const refreshToken = jwt.sign(
      { id: user.id },
      process.env.REFRESH_TOKEN_SECRET, // Assure-toi d'avoir cette variable dans .env
      { expiresIn: process.env.REFRESH_TOKEN_LIFE || '7d' }
    );

    // 3. Stocker le Refresh Token en BDD
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // +7 jours

    await db.runAsync(
      'INSERT INTO refresh_tokens (token, user_id, expires_at) VALUES (?, ?, ?)',
      [refreshToken, user.id, expiresAt.toISOString()]
    );

    res.json({
      message: 'Connexion réussie',
      accessToken,
      refreshToken,
      user: { id: user.id, username: user.username, email: user.email }
    });

  } catch (error) {
    next(error);
  }
}

/**
 * Rafraîchir le token (Appelé quand l'access token est périmé)
 */
async function refreshToken(req, res, next) {
  try {
    const { token } = req.body; // Le client envoie le refresh token

    if (!token) return res.status(401).json({ error: 'Refresh Token requis' });

    // 1. Vérifier si le token existe en base (Whitelist)
    const storedToken = await db.getAsync('SELECT * FROM refresh_tokens WHERE token = ?', [token]);
    if (!storedToken) {
      return res.status(403).json({ error: 'Refresh Token invalide ou révoqué' });
    }

    // 2. Vérifier la validité cryptographique (Date + Signature)
    jwt.verify(token, process.env.REFRESH_TOKEN_SECRET, (err, userPayload) => {
      if (err) return res.status(403).json({ error: 'Refresh Token expiré' });

      // 3. Générer un NOUVEAU Access Token
      // On utilise les infos stockées ou on peut refaire un appel BDD pour être sûr des rôles
      const newAccessToken = generateAccessToken({ 
        id: userPayload.id, 
        username: 'Utilisateur', // Idéalement, refaire un SELECT user ici pour avoir le username à jour
        email: 'email@test.com' 
      });

      res.json({ accessToken: newAccessToken });
    });

  } catch (error) {
    next(error);
  }
}

/**
 * Déconnexion (Supprime le refresh token de la base)
 */
async function logout(req, res, next) {
  try {
    const { token } = req.body; // On a besoin du refresh token pour savoir quoi supprimer
    
    if (token) {
      await db.runAsync('DELETE FROM refresh_tokens WHERE token = ?', [token]);
    }
    
    res.json({ message: 'Déconnexion réussie' });
  } catch (error) {
    next(error);
  }
}

/**
 * Récupérer les infos de l'utilisateur connecté
 */
async function getProfile(req, res, next) {
  try {
    const user = await db.getAsync(
      'SELECT id, username, email, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé' });
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  login,
  logout,
  refreshToken, // N'oublie pas de l'exporter !
  getProfile
};
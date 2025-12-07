// src/controllers/auth.controller.js

const authService = require('../services/auth.service');
const { isValidEmail } = require('../utils/validators');

/**
 * Connexion utilisateur : Appelle le service pour l'authentification et la génération de tokens
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    // 1. Validation de base (Reste dans le contrôleur ou middleware de validation)
    if (!email || !password || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Email ou mot de passe invalide' });
    }

    // 2. Appel au service (Toute la logique métier est là)
    const result = await authService.authenticateUser(email, password);

    // 3. Réponse HTTP
    res.json({
      message: 'Connexion réussie',
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      user: result.user
    });

  } catch (error) {
    // Gestion des erreurs spécifiques du service
    if (error.message.includes('incorrect')) {
      return res.status(401).json({ error: error.message });
    }
    next(error); // Passe les autres erreurs au middleware d'erreur global
  }
}

/**
 * Déconnexion : Appelle le service pour révoquer le refresh token
 */
async function logout(req, res, next) {
  try {
    const { token } = req.body;
    await authService.revokeRefreshToken(token);
    res.json({ message: 'Déconnexion réussie' });
  } catch (error) {
    next(error);
  }
}

/**
 * Rafraîchissement de token
 */
async function refreshToken(req, res, next) {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(401).json({ error: 'Refresh Token manquant' });
    }

    // Appel au service pour générer le nouveau token
    const newAccessToken = await authService.refreshAuthToken(token);

    res.json({ accessToken: newAccessToken });

  } catch (error) {
    if (error.message.includes('invalide') || error.message.includes('expiré')) {
      return res.status(403).json({ error: error.message });
    }
    next(error);
  }
}

/**
 * Profil utilisateur
 */
async function getProfile(req, res, next) {
    try {
      // Le middleware d'authentification a mis l'ID dans req.user.id
      const user = await authService.getUserProfile(req.user.id);
      res.json({ user });
    } catch (error) {
      if (error.message.includes('non trouvé')) {
        return res.status(404).json({ error: error.message });
      }
      next(error);
    }
}

module.exports = {
  login,
  logout,
  refreshToken,
  getProfile
};
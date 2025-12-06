const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const authenticateToken = require('../middlewares/auth');

// POST /api/auth/login - Connexion
router.post('/login', authController.login);

// POST /api/auth/refresh - Rafraîchir le token (CELLE-CI EST CRUCIALE)
router.post('/refresh', authController.refreshToken);

// POST /api/auth/logout - Déconnexion
router.post('/logout', authController.logout);

// GET /api/auth/profile - Profil utilisateur (Protégé)
router.get('/profile', authenticateToken, authController.getProfile);

module.exports = router;
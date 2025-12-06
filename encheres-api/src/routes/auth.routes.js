// src/routes/auth.routes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const authenticateToken = require('../middlewares/auth');

// POST /api/auth/login - Connexion
router.post('/login', authController.login);

// AJOUTE CECI : POST /api/auth/refresh - Rafraîchir le token
router.post('/refresh', authController.refreshToken);

// POST /api/auth/logout - Déconnexion
router.post('/logout', authenticateToken, authController.logout);

// GET /api/auth/profile - Profil utilisateur
router.get('/profile', authenticateToken, authController.getProfile);

module.exports = router;
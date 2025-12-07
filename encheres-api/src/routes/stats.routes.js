// src/routes/stats.routes.js
const express = require('express');
const router = express.Router();
const statsController = require('../controllers/stats.controller');
const authenticateToken = require('../middlewares/auth');

// Route protégée pour les statistiques consolidées
router.get('/summary', authenticateToken, statsController.getStatsSummary);

module.exports = router;
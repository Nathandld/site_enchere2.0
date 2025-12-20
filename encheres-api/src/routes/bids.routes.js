// Fichier : encheres-api/src/routes/bids.routes.js (NOUVEAU FICHIER)

const express = require('express');
const router = express.Router();
const bidsController = require('../controllers/bids.controller');
const authenticateToken = require('../middlewares/auth');

// POST /api/bids - Placer une enchère (protégé)
router.post('/', authenticateToken, bidsController.placeBid);

// GET /api/bids/article/:articleId - Récupérer les enchères d'un article (public)
router.get('/article/:articleId', bidsController.getArticleBids);

// GET /api/bids/my - Mes enchères (protégé)
router.get('/my', authenticateToken, bidsController.getMyBids);

module.exports = router;
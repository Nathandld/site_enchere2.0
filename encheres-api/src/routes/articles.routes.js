const express = require('express');
const router = express.Router();
const articlesController = require('../controllers/articles.controller');
const authenticateToken = require('../middlewares/auth');

// ==============================================
// 1. ROUTES PROTÉGÉES SPÉCIFIQUES
// ==============================================

// GET /api/articles/my - Vos articles (DOIT ÊTRE PROTÉGÉE)
router.get('/my', authenticateToken, articlesController.getMyArticles);


// ==============================================
// 2. ROUTES PUBLIQUES (Lecture pour tous)
// ==============================================

// GET /api/articles - Tous les articles (Retrait de authenticateToken)
router.get('/', articlesController.getAllArticles);

// GET /api/articles/:id - Détail d'un article (Retrait de authenticateToken)
router.get('/:id', articlesController.getArticleById);


// ==============================================
// 3. ROUTES PROTÉGÉES (Écriture)
// ==============================================

// POST /api/articles - Créer
router.post('/', authenticateToken, articlesController.createArticle);

// DELETE /api/articles/:id - Supprimer
router.delete('/:id', authenticateToken, articlesController.deleteArticle);

module.exports = router;
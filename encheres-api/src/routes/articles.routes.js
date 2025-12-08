const express = require('express');
const router = express.Router();
const articlesController = require('../controllers/articles.controller');
const authenticateToken = require('../middlewares/auth');

// ==============================================
// ROUTES PUBLIQUES (Accessibles aux invités)
// ==============================================

// GET /api/articles - Voir tous les articles
router.get('/', articlesController.getAllArticles);

// GET /api/articles/:id - Voir le détail d'un article
router.get('/:id', articlesController.getArticleById);

// ==============================================
// ROUTES PROTÉGÉES (Nécessitent une connexion)
// ==============================================

// GET /api/articles/my - Mes propres articles
router.get('/my', authenticateToken, articlesController.getMyArticles);

// POST /api/articles - Créer un article (Vendeurs seulement)
router.post('/', authenticateToken, articlesController.createArticle);

// DELETE /api/articles/:id - Supprimer un article (Vendeurs seulement)
router.delete('/:id', authenticateToken, articlesController.deleteArticle);

module.exports = router;
// src/controllers/articles.controller.js
const articlesService = require('../services/articles.service');

async function createArticle(req, res, next) {
  try {
    const article = await articlesService.createArticle(req.body, req.user.id);
    res.status(201).json({
      message: 'Article créé avec succès',
      article
    });
  } catch (error) {
    if (error.message.includes('invalides')) {
      return res.status(400).json({ error: error.message });
    }
    next(error);
  }
}

async function getAllArticles(req, res, next) {
  try {
    const articles = await articlesService.getAllArticles();
    res.json({ articles });
  } catch (error) {
    next(error);
  }
}

async function getArticleById(req, res, next) {
  try {
    const article = await articlesService.getArticleById(req.params.id);
    res.json({ article });
  } catch (error) {
    if (error.message.includes('non trouvé')) {
      return res.status(404).json({ error: error.message });
    }
    next(error);
  }
}

async function getMyArticles(req, res, next) {
  try {
    const articles = await articlesService.getMyArticles(req.user.id);
    res.json({ articles });
  } catch (error) {
    next(error);
  }
}

async function deleteArticle(req, res, next) {
  try {
    await articlesService.deleteArticle(req.params.id, req.user.id);
    res.json({ message: 'Article supprimé avec succès' });
  } catch (error) {
    if (error.message.includes('non trouvé')) {
      return res.status(404).json({ error: error.message });
    }
    if (error.message.includes('Non autorisé')) {
      return res.status(403).json({ error: error.message });
    }
    next(error);
  }
}

module.exports = {
  createArticle,
  getAllArticles,
  getArticleById,
  getMyArticles,
  deleteArticle
};
// src/services/articles.service.js
const db = require('../config/database');
const { validateArticle, escapeHtml } = require('../utils/validators');

/**
 * Créer un nouvel article
 */
async function createArticle(data, userId) {
  // 1. Validation
  const validation = validateArticle(data);
  if (!validation.isValid) {
    throw new Error('Données invalides: ' + validation.errors.join(', '));
  }

  // 2. Nettoyage XSS (Sécurité)
  const cleanTitle = escapeHtml(data.title.trim());
  const cleanDescription = escapeHtml(data.description.trim());

  // 3. Insertion en base (mode enchère activé par défaut)
  const result = await db.runAsync(
    'INSERT INTO articles (title, description, prix_depart, user_id, auction_mode) VALUES (?, ?, ?, ?, 1)',
    [cleanTitle, cleanDescription, data.prix_depart, userId]
  );

  return {
    id: result.lastID,
    title: cleanTitle,
    description: cleanDescription,
    prix_depart: data.prix_depart,
    auction_mode: 1,
    user_id: userId
  };
}

function detectCategory(title, description) {
  const text = (title + ' ' + description).toLowerCase();
  
  if (text.includes('iphone') || text.includes('macbook') || text.includes('console') || 
      text.includes('phone') || text.includes('ordinateur') || text.includes('ps5') ||
      text.includes('électronique') || text.includes('tech') || text.includes('smartphone')) {
    return 'electronique';
  }
  
  if (text.includes('manteau') || text.includes('zara') || text.includes('veste') ||
      text.includes('basket') || text.includes('nike') || text.includes('vêtement') ||
      text.includes('mode') || text.includes('chaussure')) {
    return 'mode';
  }
  
  if (text.includes('table') || text.includes('meuble') || text.includes('chaise') ||
      text.includes('maison') || text.includes('décoration')) {
    return 'maison';
  }
  
  if (text.includes('vélo') || text.includes('bike') || text.includes('sport') ||
      text.includes('fitness') || text.includes('ballon')) {
    return 'sport';
  }
  
  return 'autre';
}
/**
 * Récupérer tous les articles (avec le nom de l'auteur)
 */
async function getAllArticles() {
  return await db.allAsync(`
    SELECT 
      a.id, a.title, a.description, a.prix_depart, a.prix_actuel, a.created_at, a.user_id,
      u.username as author
    FROM articles a
    JOIN users u ON a.user_id = u.id
    ORDER BY a.created_at DESC
  `);
}

/**
 * Récupérer un article par son ID
 */
async function getArticleById(id) {
  const article = await db.getAsync(`
    SELECT a.*, u.username as author
    FROM articles a
    JOIN users u ON a.user_id = u.id
    WHERE a.id = ?
  `, [id]);

  if (!article) {
    throw new Error('Article non trouvé');
  }
  return article;
}

/**
 * Récupérer les articles d'un utilisateur spécifique
 */
async function getMyArticles(userId) {
  return await db.allAsync(
    'SELECT * FROM articles WHERE user_id = ? ORDER BY created_at DESC',
    [userId]
  );
}

/**
 * Supprimer un article (si on est le propriétaire)
 */
async function deleteArticle(id, userId) {
  // Vérifier l'existence et la propriété
  const article = await db.getAsync('SELECT * FROM articles WHERE id = ?', [id]);

  if (!article) {
    throw new Error('Article non trouvé');
  }
  
  if (article.user_id !== userId) {
    throw new Error('Non autorisé : vous n\'êtes pas le propriétaire');
  }

  await db.runAsync('DELETE FROM articles WHERE id = ?', [id]);
}

module.exports = {
  createArticle,
  getAllArticles,
  getArticleById,
  getMyArticles,
  deleteArticle
};
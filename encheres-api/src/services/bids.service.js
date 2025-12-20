// Fichier : encheres-api/src/services/bids.service.js (NOUVEAU FICHIER)

const db = require('../config/database');

/**
 * Placer une enchère sur un article
 */
async function placeBid(articleId, userId, amount) {
  // 1. Vérifier que l'article existe
  const article = await db.getAsync(
    'SELECT * FROM articles WHERE id = ?',
    [articleId]
  );
  
  if (!article) {
    throw new Error('Article non trouvé');
  }
  
  // 2. Vérifier qu'on n'enchérit pas sur son propre article
  if (article.user_id === userId) {
    throw new Error('Non autorisé : vous ne pouvez pas enchérir sur votre propre article');
  }
  
  // 3. Vérifier que le montant est supérieur au prix actuel
  if (amount <= article.prix_actuel) {
    throw new Error(`Le montant doit être supérieur au prix actuel (${article.prix_actuel}€)`);
  }
  
  // 4. Insérer l'enchère
  const result = await db.runAsync(
    'INSERT INTO bids (article_id, user_id, amount) VALUES (?, ?, ?)',
    [articleId, userId, amount]
  );
  
  // 5. Mettre à jour le prix actuel de l'article
  await db.runAsync(
    'UPDATE articles SET prix_actuel = ? WHERE id = ?',
    [amount, articleId]
  );
  
  return {
    id: result.lastID,
    article_id: articleId,
    user_id: userId,
    amount: amount
  };
}

/**
 * Récupérer toutes les enchères d'un article (avec nom utilisateur)
 */
async function getArticleBids(articleId) {
  return await db.allAsync(`
    SELECT 
      b.id, b.amount, b.created_at,
      u.username as user
    FROM bids b
    JOIN users u ON b.user_id = u.id
    WHERE b.article_id = ?
    ORDER BY b.created_at DESC
  `, [articleId]);
}

/**
 * Récupérer toutes mes enchères
 */
async function getMyBids(userId) {
  return await db.allAsync(`
    SELECT 
      b.id, b.amount, b.created_at,
      a.title as article_title,
      a.id as article_id,
      a.prix_actuel
    FROM bids b
    JOIN articles a ON b.article_id = a.id
    WHERE b.user_id = ?
    ORDER BY b.created_at DESC
  `, [userId]);
}

module.exports = {
  placeBid,
  getArticleBids,
  getMyBids
};
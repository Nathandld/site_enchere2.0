// src/services/images.service.js
const db = require('../config/database');
const fs = require('fs');

async function uploadImage(file, articleId, userId) {
  // 1. Vérifier si l'article existe et appartient à l'user
  const article = await db.getAsync('SELECT * FROM articles WHERE id = ?', [articleId]);

  if (!article) {
    // Nettoyage du fichier si erreur logique
    fs.unlinkSync(file.path);
    throw new Error('Article non trouvé');
  }

  if (article.user_id !== userId) {
    fs.unlinkSync(file.path);
    throw new Error('Non autorisé');
  }

  // 2. Sauvegarder en BDD
  const result = await db.runAsync(
    'INSERT INTO images (article_id, filename, filepath) VALUES (?, ?, ?)',
    [articleId, file.filename, file.path]
  );

  return {
    id: result.lastID,
    filename: file.filename,
    url: `/uploads/${file.filename}`
  };
}

async function getImagesByArticle(articleId) {
  // Vérifier l'article
  const article = await db.getAsync('SELECT id FROM articles WHERE id = ?', [articleId]);
  if (!article) {
    throw new Error('Article non trouvé');
  }

  const images = await db.allAsync(
    'SELECT id, filename, uploaded_at FROM images WHERE article_id = ? ORDER BY uploaded_at DESC',
    [articleId]
  );

  return images.map(img => ({
    ...img,
    url: `/uploads/${img.filename}`
  }));
}

module.exports = {
  uploadImage,
  getImagesByArticle
};
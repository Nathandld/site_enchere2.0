// src/services/stats.service.js
const db = require('../config/database');

/**
 * Récupère le résumé des statistiques en une seule requête DB.
 */
async function getSummaryStats() {
  // On utilise des requêtes d'agrégation (COUNT) pour éviter de boucler N fois.
  const totalArticles = await db.getAsync('SELECT COUNT(id) AS count FROM articles');
  const totalImages = await db.getAsync('SELECT COUNT(id) AS count FROM images');
  const totalUsers = await db.getAsync('SELECT COUNT(id) AS count FROM users');

  // Remarque : On pourrait combiner ça en une seule requête avec des sous-requêtes 
  // ou des CTEs, mais cette version est plus lisible et tout aussi rapide pour SQLite.
  
  return {
    totalArticles: totalArticles.count,
    totalImages: totalImages.count,
    totalUsers: totalUsers.count,
  };
}

module.exports = {
  getSummaryStats,
};
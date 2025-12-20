// Script de migration: activer auction_mode pour tous les articles existants
require('dotenv').config();
const db = require('./src/config/database');

async function migrateAuctionMode() {
  console.log('🔄 Migration: activation du mode enchère pour tous les articles...');

  try {
    // Mettre à jour tous les articles pour activer le mode enchère
    await db.runAsync('UPDATE articles SET auction_mode = 1 WHERE auction_mode = 0 OR auction_mode IS NULL');
    
    console.log('✅ Mode enchère activé pour tous les articles');
    
    // Vérification
    const articles = await db.allAsync('SELECT id, title, auction_mode FROM articles');
    console.log(`\n📋 Vérification: ${articles.length} articles trouvés`);
    articles.forEach(article => {
      console.log(`   - ${article.title}: auction_mode = ${article.auction_mode}`);
    });

    process.exit(0);

  } catch (error) {
    console.error('❌ Erreur lors de la migration:', error);
    process.exit(1);
  }
}

migrateAuctionMode();

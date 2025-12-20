// Fichier : encheres-api/src/config/database.js
// REMPLACE TOUT LE CONTENU DU FICHIER

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = process.env.DB_PATH || './database.db';
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Erreur connexion DB:', err);
  } else {
    console.log('✅ Connecté à la base de données SQLite');
  }
});

// Activer les foreign keys
db.run('PRAGMA foreign_keys = ON');

/**
 * Initialiser la base de données
 */
function initDatabase() {
  // Table utilisateurs
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Erreur création table users:', err);
  });

  // Table articles (avec mode enchère, catégorie et prix actuel)
  db.run(`
    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      prix_depart REAL NOT NULL,
      prix_actuel REAL NOT NULL,
      auction_mode INTEGER DEFAULT 0,
      category TEXT DEFAULT 'autre',
      user_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) console.error('Erreur création table articles:', err);
  });

  // Table images
  db.run(`
    CREATE TABLE IF NOT EXISTS images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      article_id INTEGER NOT NULL,
      filename TEXT NOT NULL,
      filepath TEXT NOT NULL,
      uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) console.error('Erreur création table images:', err);
  });

  // Table refresh_tokens
  db.run(`
    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      token TEXT NOT NULL,
      user_id INTEGER NOT NULL,
      expires_at DATETIME NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) console.error('Erreur création table refresh_tokens:', err);
  });

  // Table enchères (NOUVEAU)
  db.run(`
    CREATE TABLE IF NOT EXISTS bids (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      article_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) console.error('Erreur création table bids:', err);
    else console.log('✅ Table bids créée');
  });

  console.log('✅ Tables créées ou déjà existantes');
  
  // Migration : Ajouter les colonnes manquantes si elles n'existent pas
  migrateTables();
}

/**
 * Migration pour ajouter les nouvelles colonnes aux anciennes tables
 */
function migrateTables() {
  // Ajouter prix_actuel si elle n'existe pas
  db.run(`ALTER TABLE articles ADD COLUMN prix_actuel REAL DEFAULT 0`, (err) => {
    if (err && !err.message.includes('duplicate column')) {
      console.error('Erreur ajout prix_actuel:', err.message);
    } else if (!err) {
      console.log('✅ Colonne prix_actuel ajoutée');
      // Mettre à jour les anciens articles
      db.run(`UPDATE articles SET prix_actuel = prix_depart WHERE prix_actuel = 0`);
    }
  });

  // Ajouter auction_mode si elle n'existe pas
  db.run(`ALTER TABLE articles ADD COLUMN auction_mode INTEGER DEFAULT 0`, (err) => {
    if (err && !err.message.includes('duplicate column')) {
      console.error('Erreur ajout auction_mode:', err.message);
    } else if (!err) {
      console.log('✅ Colonne auction_mode ajoutée');
    }
  });

  // Ajouter category si elle n'existe pas
  db.run(`ALTER TABLE articles ADD COLUMN category TEXT DEFAULT 'autre'`, (err) => {
    if (err && !err.message.includes('duplicate column')) {
      console.error('Erreur ajout category:', err.message);
    } else if (!err) {
      console.log('✅ Colonne category ajoutée');
    }
  });
}

initDatabase();

// Wrapper pour promisifier les requêtes
db.getAsync = function(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

db.allAsync = function(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

db.runAsync = function(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

module.exports = db;
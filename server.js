const express = require('express');
const session = require('express-session');
const app = express();
const PORT = 3000;

// --- SIMULATION DE LA BASE DE DONNÉES EN MÉMOIRE ---
const USERS = [
    { id: 1, username: 'bob', password: '123456' }, // Mots de passe en clair pour le test !
    { id: 2, username: 'alice', password: '123456' }
];
let ARTICLES = []; // Les articles créés seront stockés ici temporairement
let articleIdCounter = 1;

// --- CONFIGURATION EXPRESS ---
app.use(express.json()); 

// Configuration des sessions (pour le suivi de l'utilisateur)
app.use(session({
    secret: 'une_phrase_secrete_tres_longue_pour_le_prof',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 }
}));

// ---------------------------------------------------------------------
// VOS MIDDLEWARES DE SÉCURITÉ VIENNENT ICI
// ---------------------------------------------------------------------

// Middleware de sécurité : Vérifie si l'utilisateur est connecté
function isAuthenticated(req, res, next) {
    if (req.session && req.session.userId) {
        return next();
    }
    // Si non connecté, renvoie une erreur 401 (Non autorisé)
    res.status(401).json({ error: "Accès non autorisé. Veuillez vous connecter." });
}

// ---------------------------------------------------------------------
// VOS ROUTES D'API VIENNENT ICI
// ---------------------------------------------------------------------

// Route 1 : CONNEXION (/api/login)
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    // Simulation de la recherche utilisateur et de la vérification de mot de passe
    const user = USERS.find(u => u.username === username && u.password === password);
    
    if (user) {
        req.session.userId = user.id;
        return res.json({ message: "Connexion réussie", user: user.username });
    } else {
        // En cas d'échec, on renvoie 401 (Non autorisé)
        return res.status(401).json({ error: "Identifiants incorrects." });
    }
});

// Route 2 : CRÉER UN ARTICLE (/api/articles)
// Exigence du Client: Seul un utilisateur connecté peut créer un article.
app.post('/api/articles', isAuthenticated, (req, res) => {
    const { title, description } = req.body;
    
    if (!title) {
        return res.status(400).json({ error: "Le titre est requis." });
    }

    // Création de l'article en mémoire
    const newArticle = {
        id: articleIdCounter++,
        title: title,
        description: description,
        owner_id: req.session.userId
    };

    ARTICLES.push(newArticle);
    
    res.status(201).json({ 
        message: "Article créé avec succès (en mémoire)", 
        article: newArticle 
    });
});

// Route de test (pour vérifier la session)
app.get('/api/me', isAuthenticated, (req, res) => {
    const user = USERS.find(u => u.id === req.session.userId);
    res.json({ 
        message: "Vous êtes connecté", 
        userId: req.session.userId, 
        username: user ? user.username : 'Inconnu'
    });
});


// Démarrage du serveur
app.listen(PORT, () => {
    console.log(`Serveur Express démarré sur http://localhost:${PORT}`);
});
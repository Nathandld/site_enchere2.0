const express = require('express');
const session = require('express-session');
const multer = require('multer');

// Configuration du stockage des images
// Nous allons stocker les fichiers dans un dossier 'uploads'
const upload = multer({ dest: 'uploads/' });
const app = express();
const PORT = 3000;

// --- SIMULATION DE LA BASE DE DONNÉES EN MÉMOIRE ---
const USERS = [
    { id: 1, username: 'bob', password: '123456' }, // Mots de passe en clair pour le test !
    { id: 2, username: 'alice', password: '123456' }
];
let ARTICLES = []; // Les articles créés seront stockés ici temporairement
let articleIdCounter = 1;


// Configuration des sessions (pour le suivi de l'utilisateur)
app.use(session({
    secret: 'une_phrase_secrete_tres_longue_pour_le_prof',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        httpOnly: true, 
        secure: false, // ⬅️ CECI EST LA CLÉ : Autorise l'envoi du cookie sur HTTP (localhost)
        maxAge: 1000 * 60 * 60 
    }
}));

// --- CONFIGURATION EXPRESS ---
app.use(express.json()); 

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

// Middleware de sécurité : Vérifie si l'utilisateur est le propriétaire de l'article
function isArticleOwner(req, res, next) {
    const articleId = parseInt(req.params.id);
    const userId = req.session.userId;

    // Simulation de la recherche de l'article en BDD
    const article = ARTICLES.find(a => a.id === articleId);

    if (!article) {
        return res.status(404).json({ error: "Article introuvable pour la vérification de propriété." });
    }
    
    if (article.owner_id === userId) {
        return next(); // L'utilisateur est le propriétaire, accès autorisé
    } else {
        // En cas d'échec, renvoie 403 (Interdit)
        res.status(403).json({ error: "Interdit. Vous n'êtes pas le propriétaire de cet article." });
    }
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

// Route 3 : LIRE UN ARTICLE SPÉCIFIQUE
// Nécessite d'être connecté (isAuthenticated)
app.get('/api/articles/:id', isAuthenticated, (req, res) => {
    const articleId = parseInt(req.params.id);

    // Recherche de l'article dans notre tableau de simulation
    const article = ARTICLES.find(a => a.id === articleId);

    if (article) {
        res.json(article);
    } else {
        res.status(404).json({ error: "Article non trouvé." });
    }
});

// Route 4 : UPLOAD D'IMAGE SÉCURISÉ
// Contrainte Client : Seul le propriétaire peut uploader
app.post('/api/articles/:id/images', 
    isAuthenticated,       // Étape 1 : Est-il connecté ?
    isArticleOwner,        // Étape 2 : Est-il le propriétaire de l'article {id} ?
    upload.single('image'), // Étape 3 : Si oui, gère l'upload
    (req, res) => {
        // Le fichier est dans req.file
        // En BDD, il faudrait maintenant stocker le nom du fichier (req.file.filename)
        
        if (!req.file) {
            return res.status(400).json({ error: "Aucun fichier image n'a été fourni." });
        }

        res.status(200).json({ 
            message: "Image uploadée avec succès (simulée)",
            filename: req.file.filename,
            destination: req.file.destination
        });
});


// Démarrage du serveur
app.listen(PORT, () => {
    console.log(`Serveur Express démarré sur http://localhost:${PORT}`);
});
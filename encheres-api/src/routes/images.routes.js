const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const imagesController = require('../controllers/images.controller');
const authenticateToken = require('../middlewares/auth');

// Configuration de multer pour l'upload (inchangée)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Seules les images sont autorisées (jpeg, jpg, png, gif, webp)'));
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

// POST /api/images/article/:articleId - Upload une image (RESTE PROTÉGÉ)
router.post('/article/:articleId', authenticateToken, upload.single('image'), imagesController.uploadImage);

// GET /api/images/article/:articleId - Récupérer les images d'un article
// 🔓 CORRECTION : On enlève authenticateToken pour les invités
router.get('/article/:articleId', imagesController.getArticleImages);

module.exports = router;
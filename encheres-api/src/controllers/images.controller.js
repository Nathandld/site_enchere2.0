// src/controllers/images.controller.js
const imagesService = require('../services/images.service');
const fs = require('fs');

async function uploadImage(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Aucune image fournie' });
    }

    const image = await imagesService.uploadImage(
      req.file, 
      req.params.articleId, 
      req.user.id
    );

    res.status(201).json({
      message: 'Image uploadée avec succès',
      image
    });

  } catch (error) {
    // Si l'erreur vient du service, on gère les codes HTTP
    if (error.message === 'Article non trouvé') return res.status(404).json({ error: error.message });
    if (error.message === 'Non autorisé') return res.status(403).json({ error: error.message });
    
    // Si erreur inattendue, on supprime le fichier uploadé par précaution
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    next(error);
  }
}

async function getArticleImages(req, res, next) {
  try {
    const images = await imagesService.getImagesByArticle(req.params.articleId);
    res.json({ images });
  } catch (error) {
    if (error.message === 'Article non trouvé') {
      return res.status(404).json({ error: error.message });
    }
    next(error);
  }
}

module.exports = {
  uploadImage,
  getArticleImages
};
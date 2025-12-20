// Fichier : encheres-api/src/controllers/bids.controller.js (NOUVEAU FICHIER)

const bidsService = require('../services/bids.service');

async function placeBid(req, res, next) {
  try {
    const { articleId, amount } = req.body;
    const userId = req.user.id;
    
    if (!articleId || !amount) {
      return res.status(400).json({ error: 'Article et montant requis' });
    }
    
    const bid = await bidsService.placeBid(articleId, userId, amount);
    
    res.status(201).json({
      message: 'Enchère placée avec succès',
      bid
    });
  } catch (error) {
    if (error.message.includes('non trouvé')) {
      return res.status(404).json({ error: error.message });
    }
    if (error.message.includes('Non autorisé') || error.message.includes('supérieur') || error.message.includes('désactivé')) {
      return res.status(400).json({ error: error.message });
    }
    next(error);
  }
}

async function getArticleBids(req, res, next) {
  try {
    const bids = await bidsService.getArticleBids(req.params.articleId);
    res.json({ bids });
  } catch (error) {
    next(error);
  }
}

async function getMyBids(req, res, next) {
  try {
    const bids = await bidsService.getMyBids(req.user.id);
    res.json({ bids });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  placeBid,
  getArticleBids,
  getMyBids
};
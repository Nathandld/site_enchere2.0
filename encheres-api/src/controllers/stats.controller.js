// src/controllers/stats.controller.js
const statsService = require('../services/stats.service');

async function getStatsSummary(req, res, next) {
  try {
    const stats = await statsService.getSummaryStats();
    res.json({ stats });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getStatsSummary,
};
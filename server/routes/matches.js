const express = require('express');
const router = express.Router();
const {
  getMatches,
  getLiveMatches,
  getUpcomingMatches,
  getFinishedMatches,
  getMatchById
} = require('../controllers/matchesController');

router.get('/', getMatches);
router.get('/live', getLiveMatches);
router.get('/upcoming', getUpcomingMatches);
router.get('/finished', getFinishedMatches);
router.get('/:id', getMatchById);

module.exports = router;
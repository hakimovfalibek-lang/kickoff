const matchService = require('../services/matchService');
const { success, error } = require('../utils/response');

const getMatches = async (req, res, next) => {
  try {
    const { date, league, team, status } = req.query;

    // API-Football requires a season when a league is supplied.
    // For a date in Aug-Dec, the football season starts in that calendar year;
    // for Jan-Jul, it belongs to the season that started the previous year.
    const seasonDate = date ? new Date(`${date}T12:00:00Z`) : new Date();
    const year = seasonDate.getUTCFullYear();
    const month = seasonDate.getUTCMonth() + 1;
    const season = month >= 8 ? year : year - 1;

    // `favorites` is a frontend-only filter, never send it to Football API.
    const apiTeam = team && team !== 'favorites' ? team : undefined;
    let matches = await matchService.getMatches({ date, league, season: league ? season : undefined, team: apiTeam });

    if (status && status !== 'all') {
      matches = matches.filter(m => m.status.toLowerCase() === status.toLowerCase());
    }

    res.json(success(matches));
  } catch (err) {
    next(err);
  }
};

const getLiveMatches = async (req, res, next) => {
  try {
    const matches = await matchService.getLiveMatches();
    res.json(success(matches));
  } catch (err) {
    next(err);
  }
};

const getUpcomingMatches = async (req, res, next) => {
  try {
    let matches = await matchService.getMatches({});
    matches = matches.filter(m => m.status === 'UPCOMING');
    res.json(success(matches));
  } catch (err) {
    next(err);
  }
};

const getFinishedMatches = async (req, res, next) => {
  try {
    let matches = await matchService.getMatches({});
    matches = matches.filter(m => m.status === 'FINISHED');
    res.json(success(matches));
  } catch (err) {
    next(err);
  }
};

const getMatchById = async (req, res, next) => {
  try {
    const match = await matchService.getMatchDetails(req.params.id);
    if (!match) {
      return res.status(404).json(error('NOT_FOUND', 'Match not found', 404));
    }
    res.json(success(match));
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getMatches,
  getLiveMatches,
  getUpcomingMatches,
  getFinishedMatches,
  getMatchById
};
const footballApi = require('../services/footballApi');
const { success, error } = require('../utils/response');

const getLeagues = async (req, res, next) => {
  try {
    const leagues = await footballApi.getLeagues();
    const normalized = leagues.map(l => ({
      id: l.league.id,
      name: l.league.name,
      logo: l.league.logo,
      country: l.country?.name || ''
    }));
    res.json(success(normalized));
  } catch (err) {
    next(err);
  }
};

const getLeagueById = async (req, res, next) => {
  try {
    const league = await footballApi.getLeague(req.params.id);
    if (!league) {
      return res.status(404).json(error('NOT_FOUND', 'League not found', 404));
    }
    res.json(success({
      id: league.league.id,
      name: league.league.name,
      logo: league.league.logo,
      country: league.country?.name || ''
    }));
  } catch (err) {
    next(err);
  }
};

module.exports = { getLeagues, getLeagueById };
const footballApi = require('../services/footballApi');
const { success, error } = require('../utils/response');

const getTeams = async (req, res, next) => {
  try {
    const teams = await footballApi.getTeams();
    const normalized = teams.map(t => ({
      id: t.team.id,
      name: t.team.name,
      logo: t.team.logo,
      country: t.team.country
    }));
    res.json(success(normalized));
  } catch (err) {
    next(err);
  }
};

const getTeamById = async (req, res, next) => {
  try {
    const team = await footballApi.getTeam(req.params.id);
    if (!team) {
      return res.status(404).json(error('NOT_FOUND', 'Team not found', 404));
    }
    res.json(success({
      id: team.team.id,
      name: team.team.name,
      logo: team.team.logo,
      country: team.team.country
    }));
  } catch (err) {
    next(err);
  }
};

module.exports = { getTeams, getTeamById };
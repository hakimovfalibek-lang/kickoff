const fetch = require('node-fetch');

class FootballProvider {
  constructor() {
    this.baseUrl = process.env.FOOTBALL_API_URL || 'https://v3.football.api-sports.io';
    this.apiKey = process.env.FOOTBALL_API_KEY;
  }

  async request(endpoint, params = {}) {
    if (!this.apiKey) {
      throw Object.assign(new Error('FOOTBALL_API_KEY not configured'), { statusCode: 503, code: 'API_KEY_MISSING' });
    }

    const url = new URL(endpoint, this.baseUrl);
    Object.entries(params).forEach(([k, v]) => url.searchParams.append(k, v));

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'x-apisports-key': this.apiKey,
        'Content-Type': 'application/json'
      }
    });

    if (response.status === 429) {
      throw Object.assign(new Error('Rate limit exceeded'), { statusCode: 429, code: 'RATE_LIMIT' });
    }

    if (response.status === 401 || response.status === 403) {
      throw Object.assign(new Error('Invalid API key'), { statusCode: 401, code: 'AUTH_ERROR' });
    }

    if (!response.ok) {
      throw Object.assign(new Error(`Football API error: ${response.status}`), { statusCode: 502, code: 'FOOTBALL_API_ERROR' });
    }

    const data = await response.json();

console.log('FOOTBALL API REQUEST:', url.toString());
console.log('FOOTBALL API RESULTS:', data.results);
console.log('FOOTBALL API ERRORS:', data.errors);

return data;
  }

  async getMatches(date, league, season, team) {
    // API-Football's free plan currently restricts league+season queries
    // to older seasons. For current dates, fetch the day's fixtures first
    // (which is available on the free plan) and let MatchService filter the
    // requested league/team locally.
    const params = {};
    if (date) params.date = date;

    // Only use league/team/season as API filters when no date was supplied.
    // Current-date requests must not send season=2026 on the free plan.
    if (!date) {
      if (league) params.league = league;
      if (season) params.season = season;
      if (team) params.team = team;
    }

    const data = await this.request('/fixtures', params);
    return data.response || [];
  }

  async getLiveMatches() {
    const data = await this.request('/fixtures', { live: 'all' });
    return data.response || [];
  }

  async getMatchDetails(id) {
    const [fixtureData, eventsData, lineupsData, statsData] = await Promise.all([
      this.request('/fixtures', { id }),
      this.request('/fixtures/events', { fixture: id }).catch(() => ({ response: [] })),
      this.request('/fixtures/lineups', { fixture: id }).catch(() => ({ response: [] })),
      this.request('/fixtures/statistics', { fixture: id }).catch(() => ({ response: [] }))
    ]);

    return {
      fixture: fixtureData.response?.[0],
      events: eventsData.response || [],
      lineups: lineupsData.response || [],
      statistics: statsData.response || []
    };
  }

  async getTeams() {
    const data = await this.request('/teams', { league: 39, season: 2024 });
    return data.response || [];
  }

  async getTeam(id) {
    const data = await this.request('/teams', { id });
    return data.response?.[0] || null;
  }

  async getLeagues() {
    const data = await this.request('/leagues');
    return data.response || [];
  }

  async getLeague(id) {
    const data = await this.request('/leagues', { id });
    return data.response?.[0] || null;
  }
}

module.exports = new FootballProvider();
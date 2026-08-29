const footballApi = require('./footballApi');
const { cache, TTL } = require('./cacheService');

class MatchService {
  normalizeMatch(raw) {
    const f = raw.fixture;
    const l = raw.league;
    const t = raw.teams;
    const g = raw.goals;
    const v = raw.fixture?.venue;

    return {
      id: f.id,
      date: f.date,
      status: this.normalizeStatus(f.status?.short),
      minute: f.status?.elapsed || null,
      league: {
        id: l.id,
        name: l.name,
        logo: l.logo,
        country: l.country
      },
      homeTeam: {
        id: t.home.id,
        name: t.home.name,
        logo: t.home.logo
      },
      awayTeam: {
        id: t.away.id,
        name: t.away.name,
        logo: t.away.logo
      },
      score: {
        home: g.home,
        away: g.away
      },
      venue: {
        name: v?.name || 'TBA',
        city: v?.city || ''
      },
      referee: f.referee || 'TBA'
    };
  }

  normalizeStatus(apiStatus) {
    const map = {
      'TBD': 'UPCOMING',
      'NS': 'UPCOMING',
      '1H': 'LIVE',
      'HT': 'LIVE',
      '2H': 'LIVE',
      'ET': 'LIVE',
      'BT': 'LIVE',
      'P': 'LIVE',
      'SUSP': 'POSTPONED',
      'INT': 'LIVE',
      'FT': 'FINISHED',
      'AET': 'FINISHED',
      'PEN': 'FINISHED',
      'PST': 'POSTPONED',
      'CANC': 'CANCELLED',
      'ABD': 'CANCELLED',
      'AWD': 'FINISHED',
      'WO': 'FINISHED'
    };
    return map[apiStatus] || 'UPCOMING';
  }

  normalizeEvents(rawEvents) {
    return rawEvents.map(e => ({
      minute: e.time?.elapsed || 0,
      type: e.type,
      detail: e.detail,
      team: e.team?.name,
      player: e.player?.name || 'Unknown'
    }));
  }

  normalizeLineups(rawLineups) {
    if (!rawLineups || rawLineups.length < 2) return null;

    const mapSide = (side) => {
      const data = rawLineups.find(l => l.team?.id === side.id);
      if (!data) return null;
      return {
        team: { id: data.team.id, name: data.team.name, logo: data.team.logo },
        formation: data.formation || 'Unknown',
        coach: data.coach?.name || 'TBA',
        startingXI: (data.startXI || []).map(p => ({
          number: p.player?.number || 0,
          name: p.player?.name || 'Unknown',
          pos: p.player?.pos || ''
        })),
        substitutes: (data.substitutes || []).map(p => ({
          number: p.player?.number || 0,
          name: p.player?.name || 'Unknown',
          pos: p.player?.pos || ''
        }))
      };
    };

    return {
      home: mapSide(rawLineups[0].team),
      away: mapSide(rawLineups[1].team)
    };
  }

  normalizeStatistics(rawStats) {
    if (!rawStats || rawStats.length < 2) return null;

    const home = rawStats.find(s => s.team?.id === rawStats[0].team?.id)?.statistics || [];
    const away = rawStats.find(s => s.team?.id === rawStats[1].team?.id)?.statistics || [];

    const labels = {
      'Ball Possession': 'Possession',
      'Total Shots': 'Shots',
      'Shots on Goal': 'Shots on Target',
      'Corner Kicks': 'Corners',
      'Fouls': 'Fouls',
      'Yellow Cards': 'Yellow Cards',
      'Passes %': 'Pass Accuracy'
    };

    return Object.entries(labels).map(([apiKey, label]) => {
      const h = home.find(s => s.type === apiKey);
      const a = away.find(s => s.type === apiKey);
      return {
        label,
        home: parseInt(h?.value) || 0,
        away: parseInt(a?.value) || 0
      };
    }).filter(s => s.home !== 0 || s.away !== 0);
  }

  async getMatches(filters = {}) {
    const cacheKey = `matches:${JSON.stringify(filters)}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    const raw = await footballApi.getMatches(
      filters.date,
      filters.league,
      filters.season,
      filters.team
    );

    // When a date is supplied, FootballProvider intentionally fetches all
    // fixtures for that date so the free API plan can be used. Apply the
    // league/team filters locally instead of sending restricted season
    // parameters to API-Football.
    let filteredRaw = raw;
    if (filters.date && filters.league && filters.league !== 'all') {
      filteredRaw = filteredRaw.filter(m => String(m.league?.id) === String(filters.league));
    }
    if (filters.date && filters.team && filters.team !== 'all' && filters.team !== 'favorites') {
      filteredRaw = filteredRaw.filter(m =>
        String(m.teams?.home?.id) === String(filters.team) ||
        String(m.teams?.away?.id) === String(filters.team)
      );
    }

    const normalized = filteredRaw.map(m => this.normalizeMatch(m));
    
    const ttl = normalized.some(m => m.status === 'LIVE') ? TTL.LIVE : TTL.UPCOMING;
    cache.set(cacheKey, normalized, ttl);
    
    return normalized;
  }

  async getLiveMatches() {
    const cacheKey = 'matches:live';
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    const raw = await footballApi.getLiveMatches();
    const normalized = raw.map(m => this.normalizeMatch(m));
    
    cache.set(cacheKey, normalized, TTL.LIVE);
    return normalized;
  }

  async getMatchDetails(id) {
    const cacheKey = `match:${id}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    const raw = await footballApi.getMatchDetails(id);
    const fixture = raw.fixture;
    
    const match = this.normalizeMatch(fixture);
    match.events = this.normalizeEvents(raw.events);
    match.lineups = this.normalizeLineups(raw.lineups);
    match.statistics = this.normalizeStatistics(raw.statistics);

    cache.set(cacheKey, match, TTL.LIVE);
    return match;
  }
}

module.exports = new MatchService();
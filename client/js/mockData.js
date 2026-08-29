const MockData = {
    leagues: [
        { id: 2, name: 'UEFA Champions League', logo: 'https://media.api-sports.io/football/leagues/2.png', country: 'World' },
        { id: 39, name: 'Premier League', logo: 'https://media.api-sports.io/football/leagues/39.png', country: 'England' },
        { id: 140, name: 'La Liga', logo: 'https://media.api-sports.io/football/leagues/140.png', country: 'Spain' },
        { id: 135, name: 'Serie A', logo: 'https://media.api-sports.io/football/leagues/135.png', country: 'Italy' },
        { id: 78, name: 'Bundesliga', logo: 'https://media.api-sports.io/football/leagues/78.png', country: 'Germany' },
        { id: 61, name: 'Ligue 1', logo: 'https://media.api-sports.io/football/leagues/61.png', country: 'France' }
    ],

    teams: {
        541: { id: 541, name: 'Real Madrid', logo: 'https://media.api-sports.io/football/teams/541.png', country: 'Spain' },
        529: { id: 529, name: 'Barcelona', logo: 'https://media.api-sports.io/football/teams/529.png', country: 'Spain' },
        50: { id: 50, name: 'Manchester City', logo: 'https://media.api-sports.io/football/teams/50.png', country: 'England' },
        33: { id: 33, name: 'Manchester United', logo: 'https://media.api-sports.io/football/teams/33.png', country: 'England' },
        40: { id: 40, name: 'Liverpool', logo: 'https://media.api-sports.io/football/teams/40.png', country: 'England' },
        49: { id: 49, name: 'Chelsea', logo: 'https://media.api-sports.io/football/teams/49.png', country: 'England' },
        42: { id: 42, name: 'Arsenal', logo: 'https://media.api-sports.io/football/teams/42.png', country: 'England' },
        47: { id: 47, name: 'Tottenham', logo: 'https://media.api-sports.io/football/teams/47.png', country: 'England' },
        157: { id: 157, name: 'Bayern Munich', logo: 'https://media.api-sports.io/football/teams/157.png', country: 'Germany' },
        165: { id: 165, name: 'Borussia Dortmund', logo: 'https://media.api-sports.io/football/teams/165.png', country: 'Germany' },
        489: { id: 489, name: 'AC Milan', logo: 'https://media.api-sports.io/football/teams/489.png', country: 'Italy' },
        497: { id: 497, name: 'AS Roma', logo: 'https://media.api-sports.io/football/teams/497.png', country: 'Italy' },
        85: { id: 85, name: 'Paris Saint-Germain', logo: 'https://media.api-sports.io/football/teams/85.png', country: 'France' },
        81: { id: 81, name: 'Barcelona', logo: 'https://media.api-sports.io/football/teams/529.png', country: 'Spain' },
        530: { id: 530, name: 'Atletico Madrid', logo: 'https://media.api-sports.io/football/teams/530.png', country: 'Spain' },
        548: { id: 548, name: 'Real Sociedad', logo: 'https://media.api-sports.io/football/teams/548.png', country: 'Spain' }
    },

    generateMatches() {
        const now = new Date();
        const today = Utils.getTashkentDateStr(0);
        const yesterday = Utils.getTashkentDateStr(-1);
        const tomorrow = Utils.getTashkentDateStr(1);

        const matches = [];
        let id = 1000;

        // Live matches
        const liveMatches = [
            { league: 2, home: 541, away: 50, homeScore: 2, awayScore: 1, minute: 67, stadium: 'Santiago Bernabéu', referee: 'Daniele Orsato' },
            { league: 39, home: 40, away: 49, homeScore: 3, awayScore: 1, minute: 82, stadium: 'Anfield', referee: 'Michael Oliver' },
            { league: 140, home: 529, away: 530, homeScore: 1, awayScore: 1, minute: 54, stadium: 'Camp Nou', referee: 'Jesús Gil Manzano' }
        ];

        liveMatches.forEach(m => {
            const kickoff = new Date(now.getTime() - m.minute * 60000);
            matches.push({
                id: id++,
                date: kickoff.toISOString(),
                status: 'LIVE',
                minute: m.minute,
                league: this.leagues.find(l => l.id === m.league),
                homeTeam: this.teams[m.home],
                awayTeam: this.teams[m.away],
                score: { home: m.homeScore, away: m.awayScore },
                venue: { name: m.stadium, city: '' },
                referee: m.referee,
                events: this.generateEvents(m.home, m.away, m.homeScore, m.awayScore, m.minute),
                lineups: this.generateLineups(m.home, m.away),
                statistics: this.generateStatistics(m.homeScore, m.awayScore)
            });
        });

        // Upcoming matches
        const upcomingMatches = [
            { league: 2, home: 33, away: 157, hour: 20, min: 0, stadium: 'Old Trafford' },
            { league: 39, home: 42, away: 47, hour: 22, min: 30, stadium: 'Emirates Stadium' },
            { league: 140, home: 541, away: 529, hour: 23, min: 0, stadium: 'Santiago Bernabéu' },
            { league: 135, home: 489, away: 497, hour: 21, min: 45, stadium: 'San Siro' },
            { league: 78, home: 157, away: 165, hour: 20, min: 30, stadium: 'Allianz Arena' },
            { league: 61, home: 85, away: 548, hour: 21, min: 0, stadium: 'Parc des Princes' }
        ];

        upcomingMatches.forEach((m) => {
    const kickoff = new Date();

    // Tashkent local time
    kickoff.setHours(m.hour, m.min, 0, 0);

    // Agar vaqt o'tib ketgan bo'lsa, ertangi kunga o'tkazamiz
    if (kickoff < now) {
        kickoff.setDate(kickoff.getDate() + 1);
    }

    matches.push({
        id: id++,
        date: kickoff.toISOString(),
        status: 'UPCOMING',
        minute: null,
        league: this.leagues.find(l => l.id === m.league),
        homeTeam: this.teams[m.home],
        awayTeam: this.teams[m.away],
        score: { home: null, away: null },
        venue: { name: m.stadium, city: '' },
        referee: 'TBA',
        events: [],
        lineups: null,
        statistics: null
    });
});

        // Finished matches (yesterday)
        const finishedMatches = [
            { league: 39, home: 50, away: 42, homeScore: 2, awayScore: 2, stadium: 'Etihad Stadium' },
            { league: 140, home: 530, away: 548, homeScore: 3, awayScore: 0, stadium: 'Wanda Metropolitano' },
            { league: 135, home: 497, away: 489, homeScore: 1, awayScore: 2, stadium: 'Stadio Olimpico' },
            { league: 78, home: 165, away: 157, homeScore: 1, awayScore: 3, stadium: 'Signal Iduna Park' }
        ];

        finishedMatches.forEach(m => {
            const kickoff = new Date();
            kickoff.setUTCDate(kickoff.getUTCDate() - 1);
            kickoff.setUTCHours(18, 0, 0, 0);
            matches.push({
                id: id++,
                date: kickoff.toISOString(),
                status: 'FINISHED',
                minute: null,
                league: this.leagues.find(l => l.id === m.league),
                homeTeam: this.teams[m.home],
                awayTeam: this.teams[m.away],
                score: { home: m.homeScore, away: m.awayScore },
                venue: { name: m.stadium, city: '' },
                referee: 'Anthony Taylor',
                events: this.generateEvents(m.home, m.away, m.homeScore, m.awayScore, 90, true),
                lineups: this.generateLineups(m.home, m.away),
                statistics: this.generateStatistics(m.homeScore, m.awayScore)
            });
        });

        return matches;
    },

    generateEvents(homeId, awayId, homeScore, awayScore, maxMinute, finished = false) {
        const events = [];
        const homeTeam = this.teams[homeId].name;
        const awayTeam = this.teams[awayId].name;

        // Goals
        let h = 0, a = 0;
        while (h < homeScore) {
            events.push({
                minute: Math.floor(Math.random() * (finished ? 90 : maxMinute)) + 1,
                type: 'Goal',
                team: 'home',
                player: `Player ${h + 1}`,
                detail: 'Goal'
            });
            h++;
        }
        while (a < awayScore) {
            events.push({
                minute: Math.floor(Math.random() * (finished ? 90 : maxMinute)) + 1,
                type: 'Goal',
                team: 'away',
                player: `Player ${a + 1}`,
                detail: 'Goal'
            });
            a++;
        }

        // Cards
        for (let i = 0; i < 3; i++) {
            events.push({
                minute: Math.floor(Math.random() * (finished ? 90 : maxMinute)) + 1,
                type: 'Card',
                team: Math.random() > 0.5 ? 'home' : 'away',
                player: `Player ${i + 5}`,
                detail: Math.random() > 0.7 ? 'Red Card' : 'Yellow Card'
            });
        }

        // Substitutions
        for (let i = 0; i < 4; i++) {
            events.push({
                minute: Math.floor(Math.random() * (finished ? 90 : maxMinute)) + 1,
                type: 'Subst',
                team: Math.random() > 0.5 ? 'home' : 'away',
                player: `Player ${i + 10}`,
                detail: 'Substitution'
            });
        }

        return events.sort((a, b) => a.minute - b.minute);
    },

    generateLineups(team1Id, team2Id) {
        const positions = ['GK', 'DF', 'DF', 'DF', 'DF', 'MF', 'MF', 'MF', 'FW', 'FW', 'FW'];
        const makePlayers = (teamId) => {
            return positions.map((pos, i) => ({
                number: i + 1,
                name: `${this.teams[teamId].name.split(' ')[0]} Player ${i + 1}`,
                pos: pos
            }));
        };

        return {
            home: {
                team: this.teams[team1Id],
                formation: '4-3-3',
                coach: 'Coach Name',
                startingXI: makePlayers(team1Id),
                substitutes: [
                    { number: 12, name: 'Sub 1', pos: 'GK' },
                    { number: 13, name: 'Sub 2', pos: 'DF' },
                    { number: 14, name: 'Sub 3', pos: 'MF' },
                    { number: 15, name: 'Sub 4', pos: 'FW' },
                    { number: 16, name: 'Sub 5', pos: 'MF' }
                ]
            },
            away: {
                team: this.teams[team2Id],
                formation: '4-3-3',
                coach: 'Coach Name',
                startingXI: makePlayers(team2Id),
                substitutes: [
                    { number: 12, name: 'Sub 1', pos: 'GK' },
                    { number: 13, name: 'Sub 2', pos: 'DF' },
                    { number: 14, name: 'Sub 3', pos: 'MF' },
                    { number: 15, name: 'Sub 4', pos: 'FW' },
                    { number: 16, name: 'Sub 5', pos: 'MF' }
                ]
            }
        };
    },

    generateStatistics(homeScore, awayScore) {
        const total = homeScore + awayScore || 1;
        const homePct = homeScore / total;
        const awayPct = awayScore / total;

        return [
            { label: 'Possession', home: Math.round(homePct * 100), away: Math.round(awayPct * 100) },
            { label: 'Shots', home: Math.round(8 + homePct * 12), away: Math.round(8 + awayPct * 12) },
            { label: 'Shots on Target', home: Math.round(3 + homePct * 6), away: Math.round(3 + awayPct * 6) },
            { label: 'Corners', home: Math.round(2 + homePct * 8), away: Math.round(2 + awayPct * 8) },
            { label: 'Fouls', home: Math.round(5 + Math.random() * 10), away: Math.round(5 + Math.random() * 10) },
            { label: 'Yellow Cards', home: Math.round(Math.random() * 3), away: Math.round(Math.random() * 3) },
            { label: 'Pass Accuracy', home: Math.round(75 + Math.random() * 15), away: Math.round(75 + Math.random() * 15) }
        ];
    }
};

// Fix the duplicate Barcelona entry
MockData.teams[81] = { id: 81, name: 'Barcelona B', logo: 'https://media.api-sports.io/football/teams/529.png', country: 'Spain' };
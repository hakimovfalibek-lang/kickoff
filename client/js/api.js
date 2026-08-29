const API = {
    baseUrl: '', // Will use relative paths
    useMock: false, // Set to false when backend is ready

    async request(endpoint, options = {}) {
        if (this.useMock) {
            return this.mockRequest(endpoint, options);
        }
        
        const url = `${this.baseUrl}${endpoint}`;
        try {
            const response = await fetch(url, {
                headers: { 'Content-Type': 'application/json' },
                ...options
            });
            
            if (!response.ok) {
                const error = await response.json().catch(() => ({}));
                throw new Error(error.message || `HTTP ${response.status}`);
            }
            
            return await response.json();
        } catch (err) {
            console.error('API Error:', err);
            throw err;
        }
    },

    async mockRequest(endpoint) {
        // Simulate network delay
        await new Promise(r => setTimeout(r, 300 + Math.random() * 400));

        const matches = MockData.generateMatches();
        const url = new URL(endpoint, 'http://localhost');
        const path = url.pathname;
        const params = url.searchParams;

        // GET /api/health
        if (path === '/api/health') {
            return { success: true, message: 'Kickoff API is running' };
        }

        // GET /api/matches
        if (path === '/api/matches') {
            let result = [...matches];
            
            const date = params.get('date');
            if (date) {
                result = result.filter(m => m.date.startsWith(date));
            }
            
            const league = params.get('league');
            if (league && league !== 'all') {
                result = result.filter(m => m.league.id === parseInt(league));
            }
            
            const team = params.get('team');
            if (team && team !== 'all') {
                result = result.filter(m => m.homeTeam.id === parseInt(team) || m.awayTeam.id === parseInt(team));
            }
            
            const status = params.get('status');
            if (status && status !== 'all') {
                result = result.filter(m => m.status.toLowerCase() === status.toLowerCase());
            }

            return { success: true, data: result };
        }

        // GET /api/matches/live
        if (path === '/api/matches/live') {
            return { success: true, data: matches.filter(m => m.status === 'LIVE') };
        }

        // GET /api/matches/upcoming
        if (path === '/api/matches/upcoming') {
            return { success: true, data: matches.filter(m => m.status === 'UPCOMING') };
        }

        // GET /api/matches/finished
        if (path === '/api/matches/finished') {
            return { success: true, data: matches.filter(m => m.status === 'FINISHED') };
        }

        // GET /api/matches/:id
        const matchDetailMatch = path.match(/^\/api\/matches\/(\d+)$/);
        if (matchDetailMatch) {
            const id = parseInt(matchDetailMatch[1]);
            const match = matches.find(m => m.id === id);
            if (match) return { success: true, data: match };
            return { success: false, error: { code: 'NOT_FOUND', message: 'Match not found' } };
        }

        // GET /api/teams
        if (path === '/api/teams') {
            return { success: true, data: Object.values(MockData.teams) };
        }

        // GET /api/teams/:id
        const teamDetailMatch = path.match(/^\/api\/teams\/(\d+)$/);
        if (teamDetailMatch) {
            const id = parseInt(teamDetailMatch[1]);
            const team = MockData.teams[id];
            if (team) return { success: true, data: team };
            return { success: false, error: { code: 'NOT_FOUND', message: 'Team not found' } };
        }

        // GET /api/leagues
        if (path === '/api/leagues') {
            return { success: true, data: MockData.leagues };
        }

        // GET /api/leagues/:id
        const leagueDetailMatch = path.match(/^\/api\/leagues\/(\d+)$/);
        if (leagueDetailMatch) {
            const id = parseInt(leagueDetailMatch[1]);
            const league = MockData.leagues.find(l => l.id === id);
            if (league) return { success: true, data: league };
            return { success: false, error: { code: 'NOT_FOUND', message: 'League not found' } };
        }

        return { success: false, error: { code: 'NOT_FOUND', message: 'Endpoint not found' } };
    },

    // Public methods
    async getHealth() {
        return this.request('/api/health');
    },

    async getMatches(filters = {}) {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v); });
        const query = params.toString();
        return this.request(`/api/matches${query ? '?' + query : ''}`);
    },

    async getLiveMatches() {
        return this.request('/api/matches/live');
    },

    async getUpcomingMatches() {
        return this.request('/api/matches/upcoming');
    },

    async getFinishedMatches() {
        return this.request('/api/matches/finished');
    },

    async getMatch(id) {
        return this.request(`/api/matches/${id}`);
    },

    async getTeams() {
        return this.request('/api/teams');
    },

    async getTeam(id) {
        return this.request(`/api/teams/${id}`);
    },

    async getLeagues() {
        return this.request('/api/leagues');
    },

    async getLeague(id) {
        return this.request(`/api/leagues/${id}`);
    }
};





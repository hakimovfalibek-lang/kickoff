const UI = {
    currentView: 'matches',

    init() {
        // Mobile menu
        const mobileMenuBtn = document.getElementById('mobile-menu-btn');
        const mobileDrawer = document.getElementById('mobile-drawer');
        const mobileOverlay = document.getElementById('mobile-overlay');
        const drawerClose = document.getElementById('drawer-close');

        const openDrawer = () => {
            mobileDrawer.classList.add('open');
            mobileOverlay.classList.add('open');
        };

        const closeDrawer = () => {
            mobileDrawer.classList.remove('open');
            mobileOverlay.classList.remove('open');
        };

        mobileMenuBtn.addEventListener('click', openDrawer);
        drawerClose.addEventListener('click', closeDrawer);
        mobileOverlay.addEventListener('click', closeDrawer);

        // Desktop + mobile navigation
        document.querySelectorAll('.nav-link, .drawer-link').forEach(link => {
            link.addEventListener('click', async (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                await this.navigate(section);
                closeDrawer();
            });
        });

        // Retry button
        document.getElementById('retry-btn').addEventListener('click', () => {
            App.refreshView();
        });
    },

    async navigate(section) {
        this.currentView = section;
        document.querySelectorAll('.nav-link, .drawer-link').forEach(link => {
            link.classList.toggle('active', link.dataset.section === section);
        });

        const leaguesView = document.getElementById('leagues-view');
        const matchesElements = [
            document.getElementById('hero'),
            document.querySelector('.mobile-filters-bar'),
            document.getElementById('loading-state'),
            document.getElementById('error-state'),
            document.getElementById('empty-state'),
            document.getElementById('search-results-section'),
            document.getElementById('live-section'),
            document.getElementById('upcoming-section'),
            document.getElementById('finished-section')
        ];

        if (section === 'leagues') {
            matchesElements.forEach(el => { if (el) el.style.display = 'none'; });
            if (leaguesView) leaguesView.style.display = '';
            await this.loadLeagues();
            return;
        }

        if (leaguesView) leaguesView.style.display = 'none';
        matchesElements.forEach(el => {
            if (el) el.style.display = '';
        });

        if (section === 'my-teams') {
            Filters.state.team = 'favorites';
        } else {
            Filters.state.team = 'all';
        }

        this.syncTeamFilter(Filters.state.team);
        await App.refreshView();
    },

    syncTeamFilter(value) {
        document.querySelectorAll('#team-filters input').forEach(inp => {
            inp.checked = inp.value === value;
            inp.closest('.filter-option')?.classList.toggle('active', inp.value === value);
        });
    },

    async loadLeagues() {
        const grid = document.getElementById('leagues-grid');
        const count = document.getElementById('leagues-count');
        if (!grid) return;
        grid.innerHTML = '<div class="loading-inline">Loading leagues...</div>';
        try {
            const response = await API.getLeagues();
            if (!response.success) throw new Error(response.error?.message || 'Unable to load leagues');
            const leagues = response.data || [];
            count.textContent = leagues.length;
            grid.innerHTML = leagues.map(league => `
                <button class="league-card" data-league-id="${league.id}">
                    <img src="${league.logo || ''}" alt="" class="league-card-logo" onerror="this.style.display='none'">
                    <span class="league-card-name">${Utils.escapeHtml(league.name)}</span>
                    <span class="league-card-country">${Utils.escapeHtml(league.country || '')}</span>
                </button>
            `).join('');
            grid.querySelectorAll('.league-card').forEach(card => {
                card.addEventListener('click', async () => {
                    const id = card.dataset.leagueId;
                    const input = document.querySelector(`#league-filters input[value="${id}"]`);
                    if (input) {
                        Filters.state.league = id;
                        document.querySelectorAll('#league-filters .filter-option').forEach(label => {
                            label.classList.toggle('active', label.querySelector('input')?.value === id);
                        });
                    } else {
                        Filters.state.league = id;
                    }
                    await this.navigate('matches');
                });
            });
        } catch (err) {
            console.error('Failed to load leagues:', err);
            grid.innerHTML = `<div class="empty-state active"><h3>Unable to load leagues</h3><p>${Utils.escapeHtml(err.message || 'Please try again.')}</p></div>`;
        }
    },

    renderMatchCard(match) {
        const isLive = match.status === 'LIVE';
        const isUpcoming = match.status === 'UPCOMING';
        const isFav = Favorites.isMatchFavorite(match);
        const tashkentTime = Utils.formatTashkentTime(match.date);

        let statusHtml = '';
        if (isLive) {
            statusHtml = `<span class="match-status live"><span class="live-dot"></span> LIVE ${match.minute ? match.minute + "'" : ''}</span>`;
        } else if (isUpcoming) {
            statusHtml = `<span class="match-status upcoming">${tashkentTime}</span>`;
        } else {
            statusHtml = `<span class="match-status finished">Full Time</span>`;
        }

        const countdownId = `countdown-${match.id}`;
        const countdownHtml = isUpcoming ? `<span class="match-countdown" id="${countdownId}"></span>` : '';
        const stadiumHtml = match.venue?.name ? `
            <span class="match-stadium">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                ${Utils.escapeHtml(match.venue.name)}
            </span>
        ` : '';

        return `
            <div class="match-card ${match.status.toLowerCase()}" data-match-id="${match.id}">
                <div class="match-card-header">
                    <div class="match-league">
                        <img src="${match.league.logo}" alt="" class="match-league-logo" onerror="this.style.display='none'">
                        ${Utils.escapeHtml(match.league.name)}
                    </div>
                    <button class="match-favorite-btn ${isFav ? 'active' : ''}" data-team-id="${match.homeTeam.id}" aria-label="Toggle favorite">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                    </button>
                </div>
                <div class="match-teams">
                    <div class="match-team">
                        <img src="${match.homeTeam.logo}" alt="" class="match-team-logo" onerror="this.style.display='none'">
                        <span class="match-team-name">${Utils.escapeHtml(match.homeTeam.name)}</span>
                        <span class="match-team-score ${isLive ? 'live' : ''}">${match.score.home !== null ? match.score.home : ''}</span>
                    </div>
                    <div class="match-divider"><div class="match-divider-line"></div><span class="match-vs">VS</span></div>
                    <div class="match-team">
                        <img src="${match.awayTeam.logo}" alt="" class="match-team-logo" onerror="this.style.display='none'">
                        <span class="match-team-name">${Utils.escapeHtml(match.awayTeam.name)}</span>
                        <span class="match-team-score ${isLive ? 'live' : ''}">${match.score.away !== null ? match.score.away : ''}</span>
                    </div>
                </div>
                <div class="match-footer">${statusHtml}${countdownHtml}${stadiumHtml}</div>
            </div>
        `;
    },

    attachCardListeners(container) {
        container.querySelectorAll('.match-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('.match-favorite-btn')) return;
                Details.open(parseInt(card.dataset.matchId));
            });
        });
        container.querySelectorAll('.match-favorite-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const teamId = parseInt(btn.dataset.teamId);
                const isActive = Favorites.toggle(teamId);
                document.querySelectorAll(`.match-favorite-btn[data-team-id="${teamId}"]`).forEach(b => b.classList.toggle('active', isActive));
            });
        });
    },

    renderSection(sectionId, gridId, countId, matches) {
        const section = document.getElementById(sectionId);
        const grid = document.getElementById(gridId);
        const count = document.getElementById(countId);
        if (matches.length === 0) { section.style.display = 'none'; return; }
        section.style.display = '';
        count.textContent = matches.length;
        grid.innerHTML = matches.map(m => this.renderMatchCard(m)).join('');
        this.attachCardListeners(grid);
        matches.forEach(m => { if (m.status === 'UPCOMING') Countdown.start(`countdown-${m.id}`, m.date); });
    },

    toast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        container.appendChild(toast);
        requestAnimationFrame(() => toast.classList.add('show'));
        setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 2500);
    }
};

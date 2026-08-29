const Details = {
    currentMatch: null,
    currentTab: 'overview',

    init() {
        const overlay = document.getElementById('modal-overlay');
        const closeBtn = document.getElementById('modal-close');

        closeBtn.addEventListener('click', () => this.close());
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) this.close();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.close();
        });
    },

    async open(matchId) {
        try {
            const response = await API.getMatch(matchId);
            if (!response.success) throw new Error(response.error?.message);
            
            this.currentMatch = response.data;
            this.currentTab = 'overview';
            this.render();
            document.getElementById('modal-overlay').classList.add('open');
            document.body.style.overflow = 'hidden';
        } catch (err) {
            UI.toast('Failed to load match details', 'error');
        }
    },

    close() {
        document.getElementById('modal-overlay').classList.remove('open');
        document.body.style.overflow = '';
        this.currentMatch = null;
    },

    render() {
        const match = this.currentMatch;
        if (!match) return;

        const modalBody = document.getElementById('modal-body');
        const tashkentTime = Utils.formatTashkentTime(match.date);
        const tashkentDate = Utils.formatTashkentDate(match.date);

        modalBody.innerHTML = `
            <div class="detail-header">
                <div class="detail-league">
                    <img src="${match.league.logo}" alt="" class="match-league-logo" onerror="this.style.display='none'">
                    ${Utils.escapeHtml(match.league.name)}
                </div>
                <div class="detail-teams">
                    <div class="detail-team">
                        <img src="${match.homeTeam.logo}" alt="" class="detail-team-logo" onerror="this.style.display='none'">
                        <span class="detail-team-name">${Utils.escapeHtml(match.homeTeam.name)}</span>
                    </div>
                    <div class="detail-score">
                        <span class="detail-score-value ${match.status === 'LIVE' ? 'live' : ''}">
                            ${match.score.home !== null ? match.score.home : '-'} : ${match.score.away !== null ? match.score.away : '-'}
                        </span>
                        <span class="detail-status ${match.status.toLowerCase()}">${Utils.getStatusLabel(match.status)} ${match.minute ? match.minute + "'" : ''}</span>
                    </div>
                    <div class="detail-team">
                        <img src="${match.awayTeam.logo}" alt="" class="detail-team-logo" onerror="this.style.display='none'">
                        <span class="detail-team-name">${Utils.escapeHtml(match.awayTeam.name)}</span>
                    </div>
                </div>
                <div class="detail-meta">
                    <span class="detail-meta-item">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                        ${tashkentDate}
                    </span>
                    <span class="detail-meta-item">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                        ${tashkentTime} Tashkent
                    </span>
                    <span class="detail-meta-item">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                        ${Utils.escapeHtml(match.venue?.name || 'TBA')}
                    </span>
                    <span class="detail-meta-item">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                        Ref: ${Utils.escapeHtml(match.referee || 'TBA')}
                    </span>
                </div>
            </div>

            <div class="detail-tabs">
                <button class="detail-tab active" data-tab="overview">Overview</button>
                <button class="detail-tab" data-tab="events">Events</button>
                <button class="detail-tab" data-tab="lineups">Lineups</button>
                <button class="detail-tab" data-tab="statistics">Statistics</button>
            </div>

            <div class="detail-content" id="detail-content">
                ${this.renderTabContent('overview')}
            </div>
        `;

        modalBody.querySelectorAll('.detail-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                modalBody.querySelectorAll('.detail-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.currentTab = tab.dataset.tab;
                document.getElementById('detail-content').innerHTML = this.renderTabContent(this.currentTab);
            });
        });
    },

    renderTabContent(tab) {
        const match = this.currentMatch;
        if (!match) return '';

        switch (tab) {
            case 'overview':
                return this.renderOverview(match);
            case 'events':
                return this.renderEvents(match);
            case 'lineups':
                return this.renderLineups(match);
            case 'statistics':
                return this.renderStatistics(match);
            default:
                return '';
        }
    },

    renderOverview(match) {
        const events = match.events || [];
        const goals = events.filter(e => e.type === 'Goal');
        const cards = events.filter(e => e.type === 'Card');

        return `
            <div style="display: flex; flex-direction: column; gap: var(--space-6);">
                <div>
                    <h4 style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); margin-bottom: var(--space-3); font-weight: 600;">Goals</h4>
                    ${goals.length > 0 ? `
                        <div class="events-list">
                            ${goals.map(e => `
                                <div class="event-item">
                                    <span class="event-minute">${e.minute}'</span>
                                    <span class="event-icon">⚽</span>
                                    <span class="event-text"><strong>${Utils.escapeHtml(e.player)}</strong> (${e.team === 'home' ? Utils.escapeHtml(match.homeTeam.name) : Utils.escapeHtml(match.awayTeam.name)})</span>
                                </div>
                            `).join('')}
                        </div>
                    ` : '<p style="color: var(--text-muted); font-size: 0.875rem;">No goals yet</p>'}
                </div>
                <div>
                    <h4 style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); margin-bottom: var(--space-3); font-weight: 600;">Cards</h4>
                    ${cards.length > 0 ? `
                        <div class="events-list">
                            ${cards.map(e => `
                                <div class="event-item">
                                    <span class="event-minute">${e.minute}'</span>
                                    <span class="event-icon">${e.detail === 'Red Card' ? '🟥' : '🟨'}</span>
                                    <span class="event-text"><strong>${Utils.escapeHtml(e.player)}</strong> (${e.team === 'home' ? Utils.escapeHtml(match.homeTeam.name) : Utils.escapeHtml(match.awayTeam.name)})</span>
                                </div>
                            `).join('')}
                        </div>
                    ` : '<p style="color: var(--text-muted); font-size: 0.875rem;">No cards</p>'}
                </div>
            </div>
        `;
    },

    renderEvents(match) {
        const events = match.events || [];
        if (events.length === 0) {
            return '<p style="color: var(--text-muted); text-align: center; padding: var(--space-8);">No events available</p>';
        }

        const icons = {
            'Goal': '⚽',
            'Card': '🟨',
            'Subst': '🔄'
        };

        return `
            <div class="events-list">
                ${events.map(e => `
                    <div class="event-item">
                        <span class="event-minute">${e.minute}'</span>
                        <span class="event-icon">${e.detail === 'Red Card' ? '🟥' : (icons[e.type] || '•')}</span>
                        <span class="event-text"><strong>${Utils.escapeHtml(e.player)}</strong> — ${e.detail} (${e.team === 'home' ? Utils.escapeHtml(match.homeTeam.name) : Utils.escapeHtml(match.awayTeam.name)})</span>
                    </div>
                `).join('')}
            </div>
        `;
    },

    renderLineups(match) {
        if (!match.lineups) {
            return '<p style="color: var(--text-muted); text-align: center; padding: var(--space-8);">Lineups not available</p>';
        }

        const renderTeam = (side) => {
            const data = match.lineups[side];
            if (!data) return '';
            return `
                <div class="lineup-team">
                    <div class="lineup-team-header">
                        <img src="${data.team.logo}" alt="" class="lineup-team-logo" onerror="this.style.display='none'">
                        <span class="lineup-team-name">${Utils.escapeHtml(data.team.name)}</span>
                        <span class="lineup-formation">${data.formation}</span>
                    </div>
                    <div class="lineup-list">
                        ${data.startingXI.map(p => `
                            <div class="lineup-player">
                                <span class="lineup-player-number">${p.number}</span>
                                <span class="lineup-player-name">${Utils.escapeHtml(p.name)}</span>
                                <span class="lineup-player-pos">${p.pos}</span>
                            </div>
                        `).join('')}
                    </div>
                    <div style="margin-top: var(--space-4); padding-top: var(--space-3); border-top: 1px dashed var(--border);">
                        <span style="font-size: 0.6875rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.06em; font-weight: 600;">Substitutes</span>
                        <div class="lineup-list" style="margin-top: var(--space-2);">
                            ${data.substitutes.map(p => `
                                <div class="lineup-player">
                                    <span class="lineup-player-number">${p.number}</span>
                                    <span class="lineup-player-name" style="color: var(--text-secondary);">${Utils.escapeHtml(p.name)}</span>
                                    <span class="lineup-player-pos">${p.pos}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            `;
        };

        return `
            <div class="lineups-grid">
                ${renderTeam('home')}
                ${renderTeam('away')}
            </div>
        `;
    },

    renderStatistics(match) {
        if (!match.statistics) {
            return '<p style="color: var(--text-muted); text-align: center; padding: var(--space-8);">Statistics unavailable</p>';
        }

        return `
            <div class="stats-grid">
                ${match.statistics.map(s => {
                    const total = s.home + s.away || 1;
                    const homePct = (s.home / total) * 100;
                    const awayPct = (s.away / total) * 100;
                    return `
                        <div class="stat-row">
                            <div class="stat-bar-wrapper home">
                                <span class="stat-bar-value">${s.home}</span>
                                <div class="stat-bar"><div class="stat-bar-fill home" style="width: ${homePct}%"></div></div>
                            </div>
                            <div class="stat-row-label">${s.label}</div>
                            <div class="stat-bar-wrapper away">
                                <div class="stat-bar"><div class="stat-bar-fill away" style="width: ${awayPct}%"></div></div>
                                <span class="stat-bar-value">${s.away}</span>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }
};
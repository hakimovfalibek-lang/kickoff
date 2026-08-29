
const App = {
    state: {
        matches: [],
        live: [],
        upcoming: [],
        finished: [],
        loading: false,
        error: false,
        errorMessage: ''
    },

    init() {
        Theme.init();
        UI.init();
        Search.init();
        Filters.init();
        Details.init();
        
        this.refreshView();
        
        // Auto-refresh live matches every 30 seconds
        setInterval(() => {
            if (this.state.live.length > 0) {
                this.refreshView();
            }
        }, 30000);
    },

    async refreshView() {
        await Matches.load();
    },

    updateStats() {
        const all = this.state.matches;
        document.getElementById('stat-matches').textContent = all.length;
        document.getElementById('stat-live').textContent = this.state.live.length;
        document.getElementById('stat-upcoming').textContent = this.state.upcoming.length;
        document.getElementById('stat-finished').textContent = this.state.finished.length;

        const activeCount = Filters.getActiveCount();
        const activeFiltersCount = document.getElementById('active-filters-count');
        if (activeFiltersCount) {
            activeFiltersCount.textContent = activeCount > 0 ? `${activeCount} active` : '';
        }
    },

    renderMatches() {
        const { live, upcoming, finished } = this.state;
        const hasMatches = live.length + upcoming.length + finished.length > 0;

        // Hide all sections first
        ['live-section', 'upcoming-section', 'finished-section'].forEach(id => {
            document.getElementById(id).style.display = 'none';
        });

        if (!hasMatches) {
            document.getElementById('empty-state').classList.add('active');
            document.getElementById('empty-title').textContent = 'No matches found';
            document.getElementById('empty-message').textContent = 'Try adjusting your filters or search query.';
            return;
        }

        document.getElementById('empty-state').classList.remove('active');

        UI.renderSection('live-section', 'live-grid', 'live-count', live, 'No live matches');
        UI.renderSection('upcoming-section', 'upcoming-grid', 'upcoming-count', upcoming, 'No upcoming matches');
        UI.renderSection('finished-section', 'finished-grid', 'finished-count', finished, 'No finished matches');
    },

    setLoading(loading) {
        this.state.loading = loading;
        const el = document.getElementById('loading-state');
        if (loading) {
            el.classList.add('active');
            document.getElementById('error-state').classList.remove('active');
            document.getElementById('empty-state').classList.remove('active');
            ['live-section', 'upcoming-section', 'finished-section'].forEach(id => {
                document.getElementById(id).style.display = 'none';
            });
        } else {
            el.classList.remove('active');
        }
    },

    setError(error, message = '') {
        this.state.error = error;
        this.state.errorMessage = message;
        const el = document.getElementById('error-state');
        if (error) {
            el.classList.add('active');
            document.getElementById('error-message').textContent = message || 'Something went wrong. Please try again.';
            document.getElementById('loading-state').classList.remove('active');
            ['live-section', 'upcoming-section', 'finished-section'].forEach(id => {
                document.getElementById(id).style.display = 'none';
            });
        } else {
            el.classList.remove('active');
        }
    }
};

// Start the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
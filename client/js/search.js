const Search = {
    query: '',
    results: [],

    init() {
        const input = document.getElementById('search-input');
        const clearBtn = document.getElementById('search-clear');
        const toggleBtn = document.getElementById('search-toggle');
        const searchBar = document.getElementById('search-bar');

        toggleBtn.addEventListener('click', () => {
            searchBar.classList.toggle('open');
            if (searchBar.classList.contains('open')) {
                setTimeout(() => input.focus(), 250);
            }
        });

        input.addEventListener('input', Utils.debounce((e) => {
            this.query = e.target.value.trim().toLowerCase();
            clearBtn.classList.toggle('visible', this.query.length > 0);
            this.performSearch();
        }, 300));

        clearBtn.addEventListener('click', () => {
            input.value = '';
            this.query = '';
            clearBtn.classList.remove('visible');
            this.performSearch();
            input.focus();
        });

        // Close search on Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && searchBar.classList.contains('open')) {
                searchBar.classList.remove('open');
            }
        });
    },

    performSearch() {
        const resultsSection = document.getElementById('search-results-section');
        const resultsGrid = document.getElementById('search-results-grid');

        if (!this.query) {
            resultsSection.classList.remove('active');
            App.refreshView();
            return;
        }

        const allMatches = App.state.matches;
        this.results = allMatches.filter(m => {
            const searchStr = `${m.homeTeam.name} ${m.awayTeam.name} ${m.league.name}`.toLowerCase();
            return searchStr.includes(this.query);
        });

        resultsSection.classList.add('active');
        
        if (this.results.length === 0) {
            resultsGrid.innerHTML = `
                <div class="empty-state active" style="grid-column: 1 / -1; padding: var(--space-10);">
                    <div class="empty-icon">🔍</div>
                    <h3>No results found</h3>
                    <p>Try searching for a different team or league.</p>
                </div>
            `;
        } else {
            resultsGrid.innerHTML = this.results.map(m => UI.renderMatchCard(m)).join('');
            UI.attachCardListeners(resultsGrid);
        }
    }
};
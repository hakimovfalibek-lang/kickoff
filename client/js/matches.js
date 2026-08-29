const Matches = {
    async load() {
        App.setLoading(true);
        App.setError(false);

        try {
            const dateStr = Filters.getDateStr();
            const response = await API.getMatches({
                date: dateStr,
                league: Filters.state.league !== 'all' ? Filters.state.league : null,
                team: Filters.state.team !== 'favorites' && Filters.state.team !== 'all' ? Filters.state.team : null,
                status: Filters.state.status !== 'all' ? Filters.state.status : null
            });

            if (!response.success) throw new Error(response.error?.message);

            let matches = response.data;

            // Apply team favorites filter client-side if needed
            if (Filters.state.team === 'favorites') {
                matches = matches.filter(m => Favorites.isMatchFavorite(m));
            }

            App.state.matches = matches;
            this.categorize(matches);
            App.updateStats();
            App.renderMatches();
            App.setLoading(false);
        } catch (err) {
            console.error('Failed to load matches:', err);
            App.setLoading(false);
            App.setError(true, err.message);
        }
    },

    categorize(matches) {
        App.state.live = matches.filter(m => m.status === 'LIVE');
        App.state.upcoming = matches.filter(m => m.status === 'UPCOMING');
        App.state.finished = matches.filter(m => m.status === 'FINISHED');
    }
};

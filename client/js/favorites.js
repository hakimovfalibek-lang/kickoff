const Favorites = {
    STORAGE_KEY: 'kickoff-favorites',

    get() {
        try {
            const data = localStorage.getItem(this.STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    },

    save(favorites) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(favorites));
    },

    add(teamId) {
        const favorites = this.get();
        if (!favorites.includes(teamId)) {
            favorites.push(teamId);
            this.save(favorites);
            UI.toast('Added to My Teams', 'success');
            return true;
        }
        return false;
    },

    remove(teamId) {
        const favorites = this.get();
        const index = favorites.indexOf(teamId);
        if (index > -1) {
            favorites.splice(index, 1);
            this.save(favorites);
            UI.toast('Removed from My Teams', 'info');
            return true;
        }
        return false;
    },

    toggle(teamId) {
        if (this.has(teamId)) {
            this.remove(teamId);
            return false;
        } else {
            this.add(teamId);
            return true;
        }
    },

    has(teamId) {
        return this.get().includes(parseInt(teamId));
    },

    isMatchFavorite(match) {
        const favorites = this.get();
        return favorites.includes(match.homeTeam.id) || favorites.includes(match.awayTeam.id);
    }
};






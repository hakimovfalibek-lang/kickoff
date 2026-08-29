const Filters = {
    state: {
        date: 'today',
        status: 'all',
        league: 'all',
        team: 'all'
    },

    init() {
        // Date filters
        document.querySelectorAll('#date-nav .date-chip').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('#date-nav .date-chip').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.state.date = btn.dataset.date;
                App.refreshView();
            });
        });

        // Status filters
        document.querySelectorAll('#status-filters .filter-option').forEach(label => {
            label.addEventListener('click', () => {
                document.querySelectorAll('#status-filters .filter-option').forEach(l => l.classList.remove('active'));
                label.classList.add('active');
                const input = label.querySelector('input');
                if (input) this.state.status = input.value;
                App.refreshView();
            });
        });

        // League filters
        document.querySelectorAll('#league-filters .filter-option').forEach(label => {
            label.addEventListener('click', () => {
                document.querySelectorAll('#league-filters .filter-option').forEach(l => l.classList.remove('active'));
                label.classList.add('active');
                const input = label.querySelector('input');
                if (input) this.state.league = input.value;
                App.refreshView();
            });
        });

        // Team filters
        document.querySelectorAll('#team-filters .filter-option').forEach(label => {
            label.addEventListener('click', () => {
                document.querySelectorAll('#team-filters .filter-option').forEach(l => l.classList.remove('active'));
                label.classList.add('active');
                const input = label.querySelector('input');
                if (input) this.state.team = input.value;
                App.refreshView();
            });
        });

        // Mobile filter drawer
        const mobileFilterToggle = document.getElementById('mobile-filter-toggle');
        const filterDrawer = document.getElementById('filter-drawer');
        const filterDrawerOverlay = document.getElementById('filter-drawer-overlay');
        const filterDrawerClose = document.getElementById('filter-drawer-close');
        const filterDrawerBody = document.getElementById('filter-drawer-body');

        // Clone sidebar filters into mobile drawer
        const sidebar = document.getElementById('sidebar');
        if (sidebar && filterDrawerBody) {
            filterDrawerBody.innerHTML = sidebar.innerHTML;
            // Re-attach listeners to cloned elements
            this.attachMobileListeners();
        }

        mobileFilterToggle.addEventListener('click', () => {
            filterDrawer.classList.add('open');
            filterDrawerOverlay.classList.add('open');
        });

        const closeDrawer = () => {
            filterDrawer.classList.remove('open');
            filterDrawerOverlay.classList.remove('open');
        };

        filterDrawerClose.addEventListener('click', closeDrawer);
        filterDrawerOverlay.addEventListener('click', closeDrawer);
    },

    attachMobileListeners() {
        const drawerBody = document.getElementById('filter-drawer-body');
        if (!drawerBody) return;

        drawerBody.querySelectorAll('.date-chip').forEach(btn => {
            btn.addEventListener('click', () => {
                drawerBody.querySelectorAll('.date-chip').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                // Sync desktop
                document.querySelectorAll('#date-nav .date-chip').forEach(b => {
                    b.classList.toggle('active', b.dataset.date === btn.dataset.date);
                });
                this.state.date = btn.dataset.date;
                App.refreshView();
            });
        });

        drawerBody.querySelectorAll('.filter-option').forEach(label => {
            label.addEventListener('click', () => {
                const name = label.querySelector('input')?.name;
                if (!name) return;
                drawerBody.querySelectorAll(`.filter-option input[name="${name}"]`).forEach(inp => {
                    inp.closest('.filter-option').classList.remove('active');
                });
                label.classList.add('active');
                const input = label.querySelector('input');
                if (input) this.state[input.name] = input.value;
                // Sync desktop
                document.querySelectorAll(`#sidebar input[name="${name}"]`).forEach(inp => {
                    inp.closest('.filter-option').classList.toggle('active', inp.value === input.value);
                    inp.checked = inp.value === input.value;
                });
                App.refreshView();
            });
        });
    },

    getDateStr() {
        const offsets = { yesterday: -1, today: 0, tomorrow: 1 };
        return Utils.getTashkentDateStr(offsets[this.state.date] || 0);
    },

    getActiveCount() {
        let count = 0;
        if (this.state.status !== 'all') count++;
        if (this.state.league !== 'all') count++;
        if (this.state.team !== 'all') count++;
        return count;
    }
};
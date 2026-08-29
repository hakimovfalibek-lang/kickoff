const Utils = {
    // Debounce function
    debounce(fn, delay = 300) {
        let timer;
        return (...args) => {
            clearTimeout(timer);
            timer = setTimeout(() => fn.apply(this, args), delay);
        };
    },

    // Format time in Asia/Tashkent
    formatTashkentTime(dateStr) {
        const date = new Date(dateStr);
        return date.toLocaleTimeString('en-US', {
            timeZone: 'Asia/Tashkent',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
    },

    // Format date in Asia/Tashkent
    formatTashkentDate(dateStr) {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
            timeZone: 'Asia/Tashkent',
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        });
    },

    // Get Tashkent date string YYYY-MM-DD
    getTashkentDateStr(offsetDays = 0) {
        const now = new Date();
        now.setUTCDate(now.getUTCDate() + offsetDays);
        // Convert to Tashkent timezone
        const tashkent = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Tashkent' }));
        const year = tashkent.getFullYear();
        const month = String(tashkent.getMonth() + 1).padStart(2, '0');
        const day = String(tashkent.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },

    // Get relative date label
    getRelativeDateLabel(dateStr) {
        const today = this.getTashkentDateStr(0);
        const yesterday = this.getTashkentDateStr(-1);
        const tomorrow = this.getTashkentDateStr(1);

        if (dateStr === today) return 'Today';
        if (dateStr === yesterday) return 'Yesterday';
        if (dateStr === tomorrow) return 'Tomorrow';
        return this.formatTashkentDate(dateStr + 'T00:00:00Z');
    },

    // Format countdown
    formatCountdown(ms) {
        if (ms <= 0) return 'Starting now';
        const hours = Math.floor(ms / 3600000);
        const minutes = Math.floor((ms % 3600000) / 60000);
        const seconds = Math.floor((ms % 60000) / 1000);
        if (hours > 0) return `${hours}h ${minutes}m`;
        if (minutes > 0) return `${minutes}m ${seconds}s`;
        return `${seconds}s`;
    },

    // Get match status label
    getStatusLabel(status) {
        const labels = {
            'LIVE': 'LIVE',
            'UPCOMING': 'Upcoming',
            'FINISHED': 'Full Time',
            'POSTPONED': 'Postponed',
            'CANCELLED': 'Cancelled'
        };
        return labels[status] || status;
    },

    // Escape HTML
    escapeHtml(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    },

    // Generate unique ID
    uid() {
        return Math.random().toString(36).substring(2, 11);
    }
};


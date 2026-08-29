const Countdown = {
    intervals: new Map(),

    start(elementId, targetDateStr, onComplete) {
        this.stop(elementId);

        const el = document.getElementById(elementId);
        if (!el) return;

        const target = new Date(targetDateStr);

        const update = () => {
            const now = new Date();
            const diff = target - now;

            if (diff <= 0) {
                el.textContent = 'Starting now';
                if (onComplete) onComplete();
                return;
            }

            el.textContent = `Starts in ${Utils.formatCountdown(diff)}`;
        };

        update();
        const interval = setInterval(update, 1000);
        this.intervals.set(elementId, interval);
    },

    stop(elementId) {
        if (this.intervals.has(elementId)) {
            clearInterval(this.intervals.get(elementId));
            this.intervals.delete(elementId);
        }
    },

    stopAll() {
        this.intervals.forEach(interval => clearInterval(interval));
        this.intervals.clear();
    }
};
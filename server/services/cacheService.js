class CacheService {
  constructor() {
    this.cache = new Map();
    this.timers = new Map();
  }

  get(key) {
    const item = this.cache.get(key);
    if (!item) return null;
    if (Date.now() > item.expiresAt) {
      this.delete(key);
      return null;
    }
    return item.value;
  }

  set(key, value, ttlSeconds) {
    // Clear existing timer
    if (this.timers.has(key)) {
      clearTimeout(this.timers.get(key));
    }
    
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + (ttlSeconds * 1000)
    });

    // Auto-cleanup
    const timer = setTimeout(() => this.delete(key), ttlSeconds * 1000);
    this.timers.set(key, timer);
  }

  delete(key) {
    this.cache.delete(key);
    if (this.timers.has(key)) {
      clearTimeout(this.timers.get(key));
      this.timers.delete(key);
    }
  }

  clear() {
    this.timers.forEach(t => clearTimeout(t));
    this.timers.clear();
    this.cache.clear();
  }
}

// TTL config
const TTL = {
  LIVE: 30,        // 30 seconds
  UPCOMING: 300,   // 5 minutes
  FINISHED: 600,   // 10 minutes
  TEAMS: 3600,     // 1 hour
  LEAGUES: 3600    // 1 hour
};

module.exports = { cache: new CacheService(), TTL };
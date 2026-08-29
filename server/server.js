require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const errorHandler = require('./middleware/errorHandler');
const matchesRoutes = require('./routes/matches');
const teamsRoutes = require('./routes/teams');
const leaguesRoutes = require('./routes/leagues');
const { success } = require('./utils/response');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json(success({ message: 'Kickoff API is running' }));
});

// API Routes
app.use('/api/matches', matchesRoutes);
app.use('/api/teams', teamsRoutes);
app.use('/api/leagues', leaguesRoutes);

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../client')));

// Fallback to index.html for SPA routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

// Error handling
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Kickoff server running on http://localhost:${PORT}`);
});
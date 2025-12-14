const express = require('express');
const cors = require('cors');
const path = require('path');
const { scrapePixelPhones, calculatePriceStats } = require('./scraper');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Cache for price data (refreshes every 5 minutes)
let cachedData = {
  phones: [],
  stats: {},
  lastUpdated: null
};

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

/**
 * Fetches and caches price data
 */
async function fetchPriceData(forceRefresh = false) {
  const now = Date.now();

  // Return cached data if it's still fresh
  if (!forceRefresh && cachedData.lastUpdated && (now - cachedData.lastUpdated) < CACHE_DURATION) {
    return cachedData;
  }

  console.log('Fetching fresh price data from BackMarket...');

  try {
    const phones = await scrapePixelPhones();
    const stats = calculatePriceStats(phones);

    cachedData = {
      phones,
      stats,
      lastUpdated: now,
      lastUpdatedFormatted: new Date(now).toLocaleString()
    };

    return cachedData;
  } catch (error) {
    console.error('Error fetching price data:', error);
    throw error;
  }
}

// API Routes

/**
 * GET /api/prices - Get all Pixel phone prices from SmartResale
 */
app.get('/api/prices', async (req, res) => {
  try {
    const forceRefresh = req.query.refresh === 'true';
    const data = await fetchPriceData(forceRefresh);

    res.json({
      success: true,
      data: data.phones,
      stats: data.stats,
      lastUpdated: data.lastUpdatedFormatted,
      cacheAge: Math.floor((Date.now() - data.lastUpdated) / 1000) + ' seconds'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/stats - Get price statistics summary
 */
app.get('/api/stats', async (req, res) => {
  try {
    const data = await fetchPriceData();

    res.json({
      success: true,
      stats: data.stats,
      lastUpdated: data.lastUpdatedFormatted
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/refresh - Force refresh the price data
 */
app.post('/api/refresh', async (req, res) => {
  try {
    const data = await fetchPriceData(true);

    res.json({
      success: true,
      message: 'Price data refreshed successfully',
      stats: data.stats,
      count: data.phones.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Initialize server
app.listen(PORT, async () => {
  console.log(`🚀 Smartphone Price Tracker running on http://localhost:${PORT}`);
  console.log('📱 Monitoring Pixel Phones from SmartResale on BackMarket.com');

  // Fetch initial data
  try {
    await fetchPriceData(true);
    console.log('✅ Initial price data loaded');
  } catch (error) {
    console.error('⚠️ Error loading initial data:', error.message);
  }
});

module.exports = app;

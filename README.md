# Smartphone Price Tracker

A web application to monitor Google Pixel Phone prices on BackMarket.com from the SmartResale seller.

## Features

- Real-time price monitoring for Google Pixel phones
- Price statistics (average, min, max)
- Filter by SmartResale seller
- Auto-refresh every 5 minutes
- Manual refresh option
- Clean, responsive UI
- REST API endpoints

## Tech Stack

- **Backend**: Node.js, Express
- **Web Scraping**: Axios, Cheerio
- **Frontend**: Vanilla JavaScript, HTML5, CSS3

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd smartphone-price-tracker
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

4. Open your browser and navigate to:
```
http://localhost:3000
```

## API Endpoints

### GET /api/prices
Get all Pixel phone listings from SmartResale.

Query Parameters:
- `refresh=true` - Force refresh the cached data

Response:
```json
{
  "success": true,
  "data": [...],
  "stats": {
    "count": 5,
    "averagePrice": 449.99,
    "minPrice": 299.99,
    "maxPrice": 649.99
  },
  "lastUpdated": "12/14/2025, 3:00:00 PM"
}
```

### GET /api/stats
Get price statistics summary only.

### POST /api/refresh
Force refresh the price data.

## Project Structure

```
smartphone-price-tracker/
├── public/
│   ├── index.html      # Frontend UI
│   ├── styles.css      # Styling
│   └── app.js          # Frontend logic
├── scraper.js          # Web scraping module
├── server.js           # Express server
├── package.json        # Dependencies
└── README.md           # Documentation
```

## How It Works

1. **Backend Scraper**: Uses Axios and Cheerio to fetch and parse BackMarket.com search results for Pixel phones
2. **Filtering**: Filters listings by the SmartResale seller
3. **Caching**: Caches results for 5 minutes to avoid excessive requests
4. **API**: Provides REST endpoints to access price data
5. **Frontend**: Displays data in a clean, responsive interface with auto-refresh

## Notes

- Web scraping may require adjustments if BackMarket.com changes their HTML structure
- The app includes fallback mock data for demonstration if scraping fails
- Real-time scraping of dynamic websites may require browser automation (Puppeteer) for better results
- Respects BackMarket.com with reasonable caching intervals

## Environment Variables

- `PORT` - Server port (default: 3000)

## License

ISC

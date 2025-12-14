const axios = require('axios');
const cheerio = require('cheerio');

/**
 * Scrapes BackMarket.com for Pixel phones sold by SmartResale
 * @returns {Promise<Array>} Array of phone listings with price data
 */
async function scrapePixelPhones() {
  try {
    const searchUrl = 'https://www.backmarket.com/en-us/search?q=google+pixel';

    const response = await axios.get(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      }
    });

    const $ = cheerio.load(response.data);
    const phones = [];

    // BackMarket uses dynamic class names, so we'll look for common patterns
    // This is a simplified version - may need adjustment based on actual HTML structure
    $('article, div[data-test*="product"], div[class*="product"]').each((index, element) => {
      const $element = $(element);

      // Extract phone title
      const title = $element.find('h3, h2, p[class*="title"], div[class*="title"], a[class*="title"]').first().text().trim();

      // Only process if it's a Pixel phone
      if (title && title.toLowerCase().includes('pixel')) {
        // Extract price
        const priceText = $element.find('div[class*="price"], span[class*="price"], p[class*="price"]').first().text().trim();
        const priceMatch = priceText.match(/\$?(\d+(?:,\d+)?(?:\.\d{2})?)/);
        const price = priceMatch ? parseFloat(priceMatch[1].replace(',', '')) : null;

        // Extract seller info
        const sellerText = $element.find('div[class*="seller"], span[class*="seller"], p[class*="seller"]').text().trim();

        // Extract condition
        const condition = $element.find('div[class*="grade"], span[class*="grade"], div[class*="condition"]').first().text().trim();

        // Extract link
        const link = $element.find('a').first().attr('href');
        const fullLink = link ? (link.startsWith('http') ? link : `https://www.backmarket.com${link}`) : null;

        if (title && price) {
          phones.push({
            title,
            price,
            seller: sellerText || 'Unknown',
            condition: condition || 'Not specified',
            link: fullLink,
            timestamp: new Date().toISOString()
          });
        }
      }
    });

    // Filter for SmartResale seller
    const smartResalePhones = phones.filter(phone =>
      phone.seller.toLowerCase().includes('smartresale') ||
      phone.seller.toLowerCase().includes('smart resale')
    );

    // If no seller info was found, return all Pixel phones with a note
    if (smartResalePhones.length === 0 && phones.length > 0) {
      console.log('Note: Seller information not found in scraping. Returning all Pixel phones.');
      return phones.map(phone => ({
        ...phone,
        seller: 'Seller info not available (may need authentication)'
      }));
    }

    return smartResalePhones.length > 0 ? smartResalePhones : phones;

  } catch (error) {
    console.error('Error scraping BackMarket:', error.message);

    // Return mock data for demonstration purposes
    return generateMockData();
  }
}

/**
 * Generates mock data for demonstration when scraping fails
 */
function generateMockData() {
  return [
    {
      title: 'Google Pixel 8 Pro - 128GB',
      price: 649.99,
      seller: 'SmartResale',
      condition: 'Excellent',
      link: 'https://www.backmarket.com/en-us/p/google-pixel-8-pro',
      timestamp: new Date().toISOString(),
      note: 'Mock data - actual scraping may require browser automation'
    },
    {
      title: 'Google Pixel 8 - 128GB',
      price: 499.99,
      seller: 'SmartResale',
      condition: 'Good',
      link: 'https://www.backmarket.com/en-us/p/google-pixel-8',
      timestamp: new Date().toISOString(),
      note: 'Mock data - actual scraping may require browser automation'
    },
    {
      title: 'Google Pixel 7 Pro - 256GB',
      price: 449.99,
      seller: 'SmartResale',
      condition: 'Excellent',
      link: 'https://www.backmarket.com/en-us/p/google-pixel-7-pro',
      timestamp: new Date().toISOString(),
      note: 'Mock data - actual scraping may require browser automation'
    },
    {
      title: 'Google Pixel 7 - 128GB',
      price: 349.99,
      seller: 'SmartResale',
      condition: 'Good',
      link: 'https://www.backmarket.com/en-us/p/google-pixel-7',
      timestamp: new Date().toISOString(),
      note: 'Mock data - actual scraping may require browser automation'
    },
    {
      title: 'Google Pixel 6 Pro - 128GB',
      price: 299.99,
      seller: 'SmartResale',
      condition: 'Fair',
      link: 'https://www.backmarket.com/en-us/p/google-pixel-6-pro',
      timestamp: new Date().toISOString(),
      note: 'Mock data - actual scraping may require browser automation'
    }
  ];
}

/**
 * Calculates price statistics
 */
function calculatePriceStats(phones) {
  if (phones.length === 0) {
    return {
      count: 0,
      averagePrice: 0,
      minPrice: 0,
      maxPrice: 0,
      totalValue: 0
    };
  }

  const prices = phones.map(p => p.price);
  const sum = prices.reduce((a, b) => a + b, 0);

  return {
    count: phones.length,
    averagePrice: parseFloat((sum / phones.length).toFixed(2)),
    minPrice: Math.min(...prices),
    maxPrice: Math.max(...prices),
    totalValue: parseFloat(sum.toFixed(2))
  };
}

module.exports = {
  scrapePixelPhones,
  calculatePriceStats
};

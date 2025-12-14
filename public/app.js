// API base URL
const API_BASE = window.location.origin;

// DOM elements
const refreshBtn = document.getElementById('refreshBtn');
const lastUpdatedEl = document.getElementById('lastUpdated');
const phoneListEl = document.getElementById('phoneList');
const loadingStateEl = document.getElementById('loadingState');
const errorStateEl = document.getElementById('errorState');

// Stats elements
const statCountEl = document.getElementById('statCount');
const statAvgEl = document.getElementById('statAvg');
const statMinEl = document.getElementById('statMin');
const statMaxEl = document.getElementById('statMax');

/**
 * Fetches price data from the API
 */
async function fetchPrices(forceRefresh = false) {
    try {
        showLoading(true);
        hideError();

        const url = forceRefresh
            ? `${API_BASE}/api/prices?refresh=true`
            : `${API_BASE}/api/prices`;

        const response = await fetch(url);
        const result = await response.json();

        if (result.success) {
            displayPrices(result.data);
            updateStats(result.stats);
            lastUpdatedEl.textContent = result.lastUpdated;
        } else {
            throw new Error(result.error || 'Failed to fetch prices');
        }

        showLoading(false);
    } catch (error) {
        console.error('Error fetching prices:', error);
        showError();
        showLoading(false);
    }
}

/**
 * Displays phone listings in the UI
 */
function displayPrices(phones) {
    if (!phones || phones.length === 0) {
        phoneListEl.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 40px;">
                <p style="font-size: 1.2rem; color: var(--text-secondary);">
                    No listings found from SmartResale at this time.
                </p>
            </div>
        `;
        return;
    }

    phoneListEl.innerHTML = phones.map(phone => {
        const conditionClass = getConditionClass(phone.condition);

        return `
            <div class="phone-card">
                <h3 class="phone-title">${escapeHtml(phone.title)}</h3>
                <div class="phone-details">
                    <div class="phone-detail">
                        <span class="detail-label">Price</span>
                        <span class="detail-value price">$${phone.price.toFixed(2)}</span>
                    </div>
                    <div class="phone-detail">
                        <span class="detail-label">Condition</span>
                        <span class="detail-value ${conditionClass}">${escapeHtml(phone.condition)}</span>
                    </div>
                    <div class="phone-detail">
                        <span class="detail-label">Seller</span>
                        <span class="detail-value">${escapeHtml(phone.seller)}</span>
                    </div>
                </div>
                ${phone.link ? `<a href="${escapeHtml(phone.link)}" target="_blank" rel="noopener noreferrer" class="phone-link">View on BackMarket →</a>` : ''}
                ${phone.note ? `<div class="note">${escapeHtml(phone.note)}</div>` : ''}
            </div>
        `;
    }).join('');
}

/**
 * Updates statistics in the UI
 */
function updateStats(stats) {
    if (!stats) return;

    statCountEl.textContent = stats.count || 0;
    statAvgEl.textContent = stats.averagePrice ? `$${stats.averagePrice.toFixed(2)}` : '-';
    statMinEl.textContent = stats.minPrice ? `$${stats.minPrice.toFixed(2)}` : '-';
    statMaxEl.textContent = stats.maxPrice ? `$${stats.maxPrice.toFixed(2)}` : '-';
}

/**
 * Returns CSS class for condition badge
 */
function getConditionClass(condition) {
    const conditionLower = condition.toLowerCase();
    if (conditionLower.includes('excellent')) return 'condition-excellent';
    if (conditionLower.includes('good')) return 'condition-good';
    if (conditionLower.includes('fair')) return 'condition-fair';
    return '';
}

/**
 * Shows or hides loading state
 */
function showLoading(show) {
    loadingStateEl.style.display = show ? 'block' : 'none';
    phoneListEl.style.display = show ? 'none' : 'grid';
    refreshBtn.disabled = show;
}

/**
 * Shows error state
 */
function showError() {
    errorStateEl.style.display = 'block';
    phoneListEl.style.display = 'none';
}

/**
 * Hides error state
 */
function hideError() {
    errorStateEl.style.display = 'none';
}

/**
 * Escapes HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Refreshes price data
 */
async function handleRefresh() {
    await fetchPrices(true);
}

// Event listeners
refreshBtn.addEventListener('click', handleRefresh);

// Auto-refresh every 5 minutes
setInterval(() => {
    fetchPrices(false);
}, 5 * 60 * 1000);

// Initial load
fetchPrices(false);

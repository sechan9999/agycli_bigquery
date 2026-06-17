// App State
let allReleases = [];
let activeCategory = 'all';
let searchQuery = '';

// DOM Elements
const refreshBtn = document.getElementById('refresh-btn');
const spinner = document.getElementById('spinner');
const searchInput = document.getElementById('search-input');
const clearSearchBtn = document.getElementById('clear-search');
const categoryList = document.getElementById('category-list');
const notesGrid = document.getElementById('notes-grid');
const loadingState = document.getElementById('loading-state');
const errorState = document.getElementById('error-state');
const errorMessage = document.getElementById('error-message');
const emptyState = document.getElementById('empty-state');
const retryBtn = document.getElementById('retry-btn');
const resetFiltersBtn = document.getElementById('reset-filters-btn');

// Stats Counters
const totalCountEl = document.getElementById('total-count');
const featureCountEl = document.getElementById('feature-count');
const announcementCountEl = document.getElementById('announcement-count');
const cacheStatusEl = document.getElementById('cache-status');

// Modal Elements
const tweetModal = document.getElementById('tweet-modal');
const tweetTextarea = document.getElementById('tweet-textarea');
const tweetNoteDate = document.getElementById('tweet-note-date');
const tweetNoteBadge = document.getElementById('tweet-note-badge');
const tweetNoteText = document.getElementById('tweet-note-text');
const charCountEl = document.getElementById('char-count');
const charProgress = document.getElementById('char-progress');
const sendTweetBtn = document.getElementById('send-tweet-btn');
const modalCloseBtn = document.getElementById('modal-close-btn');

// Constants
const MAX_TWEET_CHARS = 280;
const CIR_PERIMETER = 2 * Math.PI * 12; // Radius is 12, perimeter is ~75.4

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    fetchReleases(false);
    setupEventListeners();
    initProgressRing();
});

// Event Listeners
function setupEventListeners() {
    // Refresh buttons
    refreshBtn.addEventListener('click', () => fetchReleases(true));
    retryBtn.addEventListener('click', () => fetchReleases(true));
    
    // Search
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        clearSearchBtn.style.display = searchQuery ? 'block' : 'none';
        applyFilters();
    });
    
    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchQuery = '';
        clearSearchBtn.style.display = 'none';
        applyFilters();
        searchInput.focus();
    });

    // Reset Filters
    resetFiltersBtn.addEventListener('click', resetFilters);

    // Modal Close
    modalCloseBtn.addEventListener('click', closeTweetModal);
    tweetModal.addEventListener('click', (e) => {
        if (e.target === tweetModal) closeTweetModal();
    });

    // Tweet Textarea Typing
    tweetTextarea.addEventListener('input', updateTweetCharCount);

    // Escape Key to close modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && tweetModal.style.display === 'flex') {
            closeTweetModal();
        }
    });
}

// Fetch Release Notes
async function fetchReleases(forceRefresh = false) {
    showState('loading');
    
    // Animate spinner during refresh
    if (forceRefresh) {
        spinner.classList.add('spinning');
        refreshBtn.disabled = true;
    }

    try {
        const endpoint = forceRefresh ? '/api/releases/refresh' : '/api/releases';
        const method = forceRefresh ? 'POST' : 'GET';
        
        const response = await fetch(endpoint, { method });
        const result = await response.json();

        if (result.status === 'success') {
            allReleases = result.data;
            updateStats(result.source);
            renderCategoryFilters();
            applyFilters();
        } else {
            throw new Error(result.message || 'Unknown backend error');
        }
    } catch (err) {
        console.error('Fetch error:', err);
        errorMessage.textContent = err.message || 'Could not fetch release notes. Verify Flask server status and connection.';
        showState('error');
    } finally {
        spinner.classList.remove('spinning');
        refreshBtn.disabled = false;
    }
}

// Show/Hide page states
function showState(state) {
    loadingState.style.display = state === 'loading' ? 'flex' : 'none';
    errorState.style.display = state === 'error' ? 'flex' : 'none';
    emptyState.style.display = state === 'empty' ? 'flex' : 'none';
    notesGrid.style.display = state === 'grid' ? 'flex' : 'none';
}

// Reset all filtering
function resetFilters() {
    searchInput.value = '';
    searchQuery = '';
    clearSearchBtn.style.display = 'none';
    activeCategory = 'all';
    
    // Update active class in sidebar
    document.querySelectorAll('.cat-filter-btn').forEach(btn => {
        if (btn.getAttribute('data-category') === 'all') {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    applyFilters();
}

// Update Dashboard Counter Statistics
function updateStats(source) {
    totalCountEl.textContent = allReleases.length;
    
    const features = allReleases.filter(r => r.category.toLowerCase() === 'feature').length;
    const announcements = allReleases.filter(r => r.category.toLowerCase() === 'announcement').length;
    
    featureCountEl.textContent = features;
    announcementCountEl.textContent = announcements;
    
    // Set friendly text for cache source status
    if (source === 'live') {
        cacheStatusEl.textContent = 'Live Feed (Synced)';
    } else if (source === 'cache') {
        cacheStatusEl.textContent = 'Cached';
    } else if (source === 'cache_fallback') {
        cacheStatusEl.textContent = 'Offline Fallback';
    }
}

// Dynamically Render Category Filter Sidebar Options
function renderCategoryFilters() {
    // Collect all categories and count them
    const counts = { all: allReleases.length };
    
    allReleases.forEach(item => {
        const cat = item.category.trim();
        counts[cat] = (counts[cat] || 0) + 1;
    });

    // Save existing selection if valid, otherwise reset
    if (!counts[activeCategory]) {
        activeCategory = 'all';
    }

    // Keep "All Categories" button, update count
    let html = `
        <button class="cat-filter-btn ${activeCategory === 'all' ? 'active' : ''}" data-category="all">
            <i class="fa-solid fa-border-all"></i> All Updates
            <span class="cat-count">${counts.all}</span>
        </button>
    `;

    // Add other categories sorted alphabetically
    const categories = Object.keys(counts).filter(c => c !== 'all').sort();
    categories.forEach(cat => {
        const icon = getCategoryIcon(cat);
        html += `
            <button class="cat-filter-btn ${activeCategory === cat ? 'active' : ''}" data-category="${cat}">
                <i class="${icon}"></i> ${cat}
                <span class="cat-count">${counts[cat]}</span>
            </button>
        `;
    });

    categoryList.innerHTML = html;

    // Attach click events
    document.querySelectorAll('.cat-filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.cat-filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeCategory = btn.getAttribute('data-category');
            applyFilters();
        });
    });
}

// Get Icon FontAwesome Class based on category name
function getCategoryIcon(category) {
    switch (category.toLowerCase()) {
        case 'feature':
            return 'fa-solid fa-cube';
        case 'announcement':
            return 'fa-solid fa-bullhorn';
        case 'issue':
            return 'fa-solid fa-triangle-exclamation';
        case 'deprecation':
        case 'deprecated':
            return 'fa-solid fa-clock-rotate-left';
        case 'changed':
            return 'fa-solid fa-pen-to-square';
        default:
            return 'fa-solid fa-circle-info';
    }
}

// Apply Filters (Search and Category) and Render
function applyFilters() {
    let filtered = allReleases;

    // Filter by Category
    if (activeCategory !== 'all') {
        filtered = filtered.filter(item => item.category === activeCategory);
    }

    // Filter by Search Query
    if (searchQuery) {
        filtered = filtered.filter(item => {
            const inDate = item.date.toLowerCase().includes(searchQuery);
            const inCat = item.category.toLowerCase().includes(searchQuery);
            const inText = item.content_text.toLowerCase().includes(searchQuery);
            return inDate || inCat || inText;
        });
    }

    // Display appropriate state
    if (filtered.length === 0) {
        showState('empty');
    } else {
        renderNotesGrid(filtered);
        showState('grid');
    }
}

// Render Release Notes Grid Cards
function renderNotesGrid(items) {
    notesGrid.innerHTML = '';
    
    items.forEach(item => {
        const card = document.createElement('article');
        
        // Clean category class
        const catClass = item.category.toLowerCase().replace(/[^a-z0-9]/g, '-');
        card.className = `note-card category-${catClass}`;
        
        // Format body HTML to remove header if redundant, handle links
        const formattedHtml = item.content_html;
        
        card.innerHTML = `
            <div class="note-header">
                <div class="note-meta">
                    <span class="note-date">${item.date}</span>
                    <span class="badge">${item.category}</span>
                </div>
            </div>
            <div class="note-body">
                ${formattedHtml}
            </div>
            <div class="note-actions">
                <button class="btn btn-card-tweet" onclick="openTweetModal('${item.id}')">
                    <i class="fa-brands fa-x-twitter"></i> Tweet Note
                </button>
            </div>
        `;
        notesGrid.appendChild(card);
    });
}

// Initialize SVG Progress Ring for Tweet Char Counter
function initProgressRing() {
    charProgress.style.strokeDasharray = `${CIR_PERIMETER} ${CIR_PERIMETER}`;
    charProgress.style.strokeDashoffset = CIR_PERIMETER;
}

// Open Tweet Composer Modal
function openTweetModal(itemId) {
    const item = allReleases.find(r => r.id === itemId);
    if (!item) return;

    // Show modal backdrop
    tweetModal.style.display = 'flex';
    // Small delay to allow CSS transitions to trigger
    setTimeout(() => {
        tweetModal.classList.add('active');
    }, 10);

    // Fill references in modal composer card
    tweetNoteDate.textContent = item.date;
    tweetNoteBadge.textContent = item.category;
    tweetNoteText.textContent = item.content_text;
    
    // Setup Badge styling inside modal
    const catClass = item.category.toLowerCase().replace(/[^a-z0-9]/g, '-');
    tweetNoteBadge.className = 'badge';
    tweetNoteBadge.classList.add(`badge-${catClass}`);

    // Generate Default Tweet Text
    // Format: 📢 BigQuery [Category] ([Date]): [Clean text truncated]
    const header = `📢 BigQuery ${item.category} (${item.date}):\n`;
    const footer = `\n\nRelease notes: https://cloud.google.com/bigquery/docs/release-notes #GoogleCloud`;
    
    // Max characters available for note body: 280 - header length - footer length
    const allowedBodyLen = MAX_TWEET_CHARS - header.length - footer.length;
    let textBody = item.content_text;
    
    if (textBody.length > allowedBodyLen) {
        textBody = textBody.substring(0, allowedBodyLen - 3) + '...';
    }

    const defaultTweet = `${header}${textBody}${footer}`;
    tweetTextarea.value = defaultTweet;
    
    updateTweetCharCount();

    // Setup action handler for posting
    sendTweetBtn.onclick = () => {
        const tweetText = tweetTextarea.value.trim();
        if (tweetText.length === 0 || tweetText.length > MAX_TWEET_CHARS) return;

        // Open Twitter Web Intent URL
        const twitterIntentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}`;
        window.open(twitterIntentUrl, '_blank');
        
        closeTweetModal();
    };

    tweetTextarea.focus();
}

// Close Tweet Composer Modal
function closeTweetModal() {
    tweetModal.classList.remove('active');
    setTimeout(() => {
        tweetModal.style.display = 'none';
    }, 300);
}

// Update Character count indicator and SVG progress circle
function updateTweetCharCount() {
    const currentLen = tweetTextarea.value.length;
    const remaining = MAX_TWEET_CHARS - currentLen;
    
    charCountEl.textContent = remaining;

    // Progress percentage
    const percent = Math.min((currentLen / MAX_TWEET_CHARS) * 100, 100);
    const offset = CIR_PERIMETER - (percent / 100) * CIR_PERIMETER;
    charProgress.style.strokeDashoffset = offset;

    // Update color categories and validation states
    if (remaining < 0) {
        charCountEl.className = 'error';
        charProgress.style.stroke = '#ef4444'; // Red
        sendTweetBtn.disabled = true;
    } else if (remaining <= 20) {
        charCountEl.className = 'warning';
        charProgress.style.stroke = '#f59e0b'; // Amber
        sendTweetBtn.disabled = false;
    } else {
        charCountEl.className = '';
        charProgress.style.stroke = '#3b82f6'; // Blue
        sendTweetBtn.disabled = false;
    }
}

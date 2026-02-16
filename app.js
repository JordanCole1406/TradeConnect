/* ============================================= */
/* TradeConnect — Application Logic              */
/* ============================================= */

(function () {
    'use strict';

    // ===== CONSTANTS =====
    const CATEGORIES = [
        { id: 'plumbing', name: 'Plumbing', icon: '🔧', color: '#1a73e8', image: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=600&h=400&fit=crop' },
        { id: 'electrical', name: 'Electrical', icon: '⚡', color: '#f59e0b', image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600&h=400&fit=crop' },
        { id: 'cleaning', name: 'Cleaning', icon: '✨', color: '#8b5cf6', image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&h=400&fit=crop' },
        { id: 'handyman', name: 'Handyman', icon: '🔨', color: '#ef4444', image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=600&h=400&fit=crop' },
        { id: 'painting', name: 'Painting', icon: '🎨', color: '#ec4899', image: 'https://images.unsplash.com/photo-1562259929-b4e1fd3aef09?w=600&h=400&fit=crop' },
        { id: 'landscaping', name: 'Landscaping', icon: '🌿', color: '#10b981', image: 'https://images.unsplash.com/photo-1558904541-efa843a96f01?w=600&h=400&fit=crop' },
        { id: 'pool', name: 'Pool Services', icon: '🏊', color: '#06b6d4', image: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=600&h=400&fit=crop' },
        { id: 'locksmith', name: 'Locksmith', icon: '🔐', color: '#6366f1', image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600&h=400&fit=crop' }
    ];

    const CATEGORY_GROUPS = [
        {
            id: 'home-services',
            name: 'Home Services',
            icon: '🏠',
            color: '#1a73e8',
            image: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=600&h=400&fit=crop',
            description: 'Essential home maintenance & repair',
            categories: ['plumbing', 'electrical', 'cleaning', 'handyman', 'painting']
        },
        {
            id: 'outdoor',
            name: 'Outdoor',
            icon: '🌳',
            color: '#10b981',
            image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&h=400&fit=crop',
            description: 'Yard, garden & pool care',
            categories: ['landscaping', 'pool']
        },
        {
            id: 'emergency',
            name: 'Emergency',
            icon: '🚨',
            color: '#ef4444',
            image: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=600&h=400&fit=crop',
            description: '24/7 urgent service needs',
            categories: ['locksmith', 'electrical', 'plumbing']
        }
    ];

    const SAMPLE_PROVIDERS = [
        // Plumbing
        { id: 'p1', name: 'Mike Johnson', categories: ['plumbing'], rate: 75, rating: 4.8, reviewCount: 124, bio: 'Licensed master plumber with 15 years of experience. Specializing in residential repairs, new installations, and emergency services. Fast and reliable.', available: true, lat: 40.7580, lng: -73.9855, verification: { idVerified: true, backgroundChecked: true, licensed: true } },
        { id: 'p2', name: 'Sarah Chen', categories: ['plumbing'], rate: 65, rating: 4.9, reviewCount: 89, bio: 'Expert in bathroom renovations, pipe repairs, and water heater installations. Fully insured with a 100% satisfaction guarantee.', available: true, lat: 40.7484, lng: -73.9967, verification: { idVerified: true, backgroundChecked: true, licensed: true } },
        // Electrical
        { id: 'p3', name: 'David Williams', categories: ['electrical'], rate: 85, rating: 4.7, reviewCount: 156, bio: 'Certified electrician handling panel upgrades, wiring, lighting, and smart home installations. Safety-first approach to every project.', available: true, lat: 40.7614, lng: -73.9776, verification: { idVerified: true, backgroundChecked: true, licensed: true } },
        { id: 'p4', name: 'James Rodriguez', categories: ['electrical'], rate: 80, rating: 4.6, reviewCount: 78, bio: 'Residential and commercial electrical services. Specializing in EV charger installations, LED upgrades, and code compliance.', available: true, lat: 40.7527, lng: -73.9772, verification: { idVerified: true, backgroundChecked: false, licensed: true } },
        // Landscaping
        { id: 'p5', name: 'Emily Carter', categories: ['landscaping'], rate: 55, rating: 4.9, reviewCount: 203, bio: 'Award-winning landscape designer. Creating beautiful outdoor spaces with sustainable practices. Lawn care, garden design, and hardscaping.', available: true, lat: 40.7829, lng: -73.9654, verification: { idVerified: true, backgroundChecked: true, licensed: false } },
        { id: 'p6', name: 'Carlos Martinez', categories: ['landscaping'], rate: 45, rating: 4.5, reviewCount: 67, bio: 'Full-service landscaping including mowing, trimming, mulching, and seasonal cleanups. Reliable weekly and bi-weekly service plans.', available: false, lat: 40.7694, lng: -73.9822, verification: { idVerified: true, backgroundChecked: false, licensed: false } },
        // Cleaning
        { id: 'p7', name: 'Lisa Thompson', categories: ['cleaning'], rate: 40, rating: 4.8, reviewCount: 312, bio: 'Professional cleaning services for homes and offices. Deep cleaning, move-in/move-out, and recurring weekly service. Eco-friendly products.', available: true, lat: 40.7411, lng: -73.9897, verification: { idVerified: true, backgroundChecked: true, licensed: false } },
        { id: 'p8', name: 'Maria Santos', categories: ['cleaning'], rate: 35, rating: 4.7, reviewCount: 198, bio: 'Meticulous house cleaner with an eye for detail. Specializing in kitchen deep-cleans, carpet care, and post-construction cleanup.', available: true, lat: 40.7282, lng: -73.7949, verification: { idVerified: true, backgroundChecked: false, licensed: false } },
        // Handyman
        { id: 'p9', name: 'Tom Baker', categories: ['handyman'], rate: 60, rating: 4.6, reviewCount: 145, bio: 'Your go-to handyman for furniture assembly, drywall repair, door installation, and general home maintenance. No job too small!', available: true, lat: 40.7557, lng: -73.9648, verification: { idVerified: true, backgroundChecked: true, licensed: false } },
        { id: 'p10', name: 'Ryan O\'Connor', categories: ['handyman'], rate: 55, rating: 4.8, reviewCount: 91, bio: 'Skilled in carpentry, minor plumbing, TV mounting, shelving, and home repairs. Quick turnaround and transparent pricing.', available: true, lat: 40.7213, lng: -73.9970, verification: { idVerified: true, backgroundChecked: true, licensed: false } },
        // Painting
        { id: 'p11', name: 'Angela Foster', categories: ['painting'], rate: 50, rating: 4.9, reviewCount: 178, bio: 'Interior and exterior painting specialist. Expert color consultation, furniture refinishing, and accent wall design. Premium finish guaranteed.', available: true, lat: 40.7736, lng: -73.9566, verification: { idVerified: true, backgroundChecked: true, licensed: true } },
        { id: 'p12', name: 'Kevin Nguyen', categories: ['painting'], rate: 55, rating: 4.5, reviewCount: 62, bio: 'Commercial and residential painting with 10+ years experience. Cabinet refinishing, wallpaper removal, and texture application.', available: true, lat: 40.7448, lng: -73.9485, verification: { idVerified: true, backgroundChecked: false, licensed: false } },
        // Pool Services
        { id: 'p13', name: 'Jake Morrison', categories: ['pool'], rate: 65, rating: 4.7, reviewCount: 94, bio: 'Certified pool technician specializing in weekly maintenance, equipment repair, and chemical balancing. Crystal clear pools guaranteed.', available: true, lat: 40.7650, lng: -73.9570, verification: { idVerified: true, backgroundChecked: true, licensed: true } },
        { id: 'p14', name: 'Samantha Reed', categories: ['pool'], rate: 70, rating: 4.8, reviewCount: 55, bio: 'Full-service pool care including opening/closing, liner replacement, and filtration upgrades. Serving residential and commercial pools.', available: true, lat: 40.7380, lng: -73.9820, verification: { idVerified: true, backgroundChecked: true, licensed: true } },
        // Locksmith
        { id: 'p15', name: 'Alex Turner', categories: ['locksmith'], rate: 90, rating: 4.9, reviewCount: 210, bio: '24/7 emergency locksmith. Car lockouts, home re-keying, smart lock installation, and commercial security systems. 15-minute response time.', available: true, lat: 40.7510, lng: -73.9690, verification: { idVerified: true, backgroundChecked: true, licensed: true } },
        { id: 'p16', name: 'Diana Kovacs', categories: ['locksmith'], rate: 80, rating: 4.6, reviewCount: 73, bio: 'Licensed locksmith with expertise in high-security locks, key duplication, and access control systems. Free security assessments.', available: true, lat: 40.7440, lng: -73.9910, verification: { idVerified: true, backgroundChecked: true, licensed: true } },
    ];

    // ===== SECURITY UTILITIES =====
    // Centralized security module for XSS prevention, input validation, and sanitization.
    // SECURITY: All user-supplied strings MUST be passed through escapeHTML() before innerHTML rendering.
    const Security = Object.freeze({

        /**
         * Escape HTML entities to prevent XSS attacks.
         * Converts <, >, ", ', &, and ` to their HTML entity equivalents.
         * @param {*} str - Input to escape (coerced to string)
         * @returns {string} Escaped string safe for innerHTML
         */
        escapeHTML(str) {
            if (str == null) return '';
            return String(str)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;')
                .replace(/`/g, '&#96;');
        },

        /**
         * Sanitize user input: trim, enforce max length, strip dangerous patterns.
         * @param {string} str - Raw input
         * @param {number} maxLen - Maximum allowed length (default 500)
         * @returns {string} Sanitized string
         */
        sanitizeInput(str, maxLen = 500) {
            if (typeof str !== 'string') return '';
            let clean = str.trim().substring(0, maxLen);
            // SECURITY: Strip script tags, event handler attributes, and data URIs
            clean = clean.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
            clean = clean.replace(/on\w+\s*=\s*["'][^"']*["']/gi, '');
            clean = clean.replace(/javascript\s*:/gi, '');
            clean = clean.replace(/data\s*:\s*text\/html/gi, '');
            return clean;
        },

        /**
         * Validate phone number format.
         * Accepts: digits, spaces, dashes, parentheses, plus sign. 7-20 chars.
         */
        isValidPhone(str) {
            return /^[\d\s\-+().]{7,20}$/.test(str);
        },

        /**
         * Validate email format (RFC 5322 simplified).
         */
        isValidEmail(str) {
            return /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/.test(str);
        },

        /**
         * Validate that a date string is not in the past.
         */
        isNotPastDate(dateStr) {
            if (!dateStr) return false;
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            return new Date(dateStr) >= today;
        },

        /**
         * Validate a number is within a range.
         */
        isInRange(val, min, max) {
            const n = parseFloat(val);
            return !isNaN(n) && n >= min && n <= max;
        },

        /**
         * Sanitize all string fields in an object (for localStorage reads).
         * @param {Object} obj - Object to sanitize
         * @param {number} maxLen - Max length for string fields
         * @returns {Object} Sanitized copy
         */
        sanitizeObject(obj, maxLen = 500) {
            if (!obj || typeof obj !== 'object') return obj;
            const clean = Array.isArray(obj) ? [] : {};
            for (const key in obj) {
                if (!Object.prototype.hasOwnProperty.call(obj, key)) continue;
                if (typeof obj[key] === 'string') {
                    clean[key] = this.sanitizeInput(obj[key], maxLen);
                } else if (typeof obj[key] === 'object' && obj[key] !== null) {
                    clean[key] = this.sanitizeObject(obj[key], maxLen);
                } else {
                    clean[key] = obj[key];
                }
            }
            return clean;
        }
    });

    // Shorthand alias used throughout rendering code
    // SECURITY: Every user-supplied value interpolated into innerHTML MUST use esc()
    const esc = Security.escapeHTML;

    // ===== DATA LAYER =====
    // SECURITY: DB.get() includes safe JSON parsing with try-catch fallback.
    // All returned data is sanitized to strip any injected HTML/script from stored values.
    const DB = {
        get(key) {
            try {
                const raw = localStorage.getItem('tc_' + key);
                if (raw === null) return null;
                const parsed = JSON.parse(raw);
                // SECURITY: Sanitize all string fields read from localStorage
                return Security.sanitizeObject(parsed, 2000);
            } catch {
                // SECURITY: Corrupted data fails safely — return null, don't crash
                console.warn('[Security] Corrupted localStorage key:', key);
                return null;
            }
        },
        set(key, val) {
            try {
                localStorage.setItem('tc_' + key, JSON.stringify(val));
            } catch (e) {
                // SECURITY: Fail gracefully if storage is full or unavailable
                console.warn('[Security] localStorage write failed:', e.message);
            }
        },
        remove(key) {
            localStorage.removeItem('tc_' + key);
        }
    };

    function initData() {
        // Seed providers only on first visit
        if (!DB.get('providers')) {
            DB.set('providers', SAMPLE_PROVIDERS);
        } else {
            // Migrate: add new providers if they don't exist yet
            const existing = DB.get('providers');
            const existingIds = new Set(existing.map(p => p.id));
            let added = false;
            SAMPLE_PROVIDERS.forEach(sp => {
                if (!existingIds.has(sp.id)) {
                    existing.push(sp);
                    added = true;
                }
            });
            if (added) DB.set('providers', existing);
        }
        if (!DB.get('requests')) {
            DB.set('requests', []);
        }
        if (!DB.get('reviews')) {
            DB.set('reviews', []);
        }
        if (!DB.get('messages')) {
            DB.set('messages', []);
        }
        if (!DB.get('myProvider')) {
            DB.set('myProvider', null);
        }
    }

    function getProviders() { return DB.get('providers') || []; }
    function setProviders(p) { DB.set('providers', p); }
    function getRequests() { return DB.get('requests') || []; }
    function setRequests(r) { DB.set('requests', r); }
    function getReviews() { return DB.get('reviews') || []; }
    function setReviews(r) { DB.set('reviews', r); }
    function getMyProvider() { return DB.get('myProvider'); }
    function setMyProvider(p) { DB.set('myProvider', p); }
    function getMessages() { return DB.get('messages') || []; }
    function setMessages(m) { DB.set('messages', m); }

    // ===== STATE =====
    let currentMode = 'customer';
    let selectedGroup = null;
    let selectedCategory = null;
    let selectedProvider = null;
    let reviewingRequestId = null;
    let confirmCallback = null;
    let map = null;
    let mapMarkers = [];
    let mapFilter = 'all';
    let userLocationMarker = null;
    let mapExpanded = false;
    let messagingRequestId = null;
    let unsafeReportRequestId = null;

    // ===== MESSAGE SCANNER =====
    // Scans messages for off-platform payment or contact attempts
    const MessageScanner = {
        suspiciousPatterns: [
            /pay\s*(me)?\s*cash/i,
            /cash\s*payment/i,
            /call\s*me\s*direct(ly)?/i,
            /let'?s?\s*(do|make)\s*it\s*cheap(er)?/i,
            /off\s*(the)?\s*(app|platform)/i,
            /outside\s*(the)?\s*(app|platform)/i,
            /eft\s*transfer/i,
            /bank\s*transfer/i,
            /my\s*(cell|number|phone)\s*(is|:)/i,
            /whatsapp/i,
            /\b0[67]\d{8}\b/,  // SA mobile number pattern
            /\b\+27\d{9}\b/,   // SA international format
            /\b\d{3}[\s-]?\d{3}[\s-]?\d{4}\b/ // general phone pattern
        ],
        scan(text) {
            for (const pattern of this.suspiciousPatterns) {
                if (pattern.test(text)) return true;
            }
            return false;
        }
    };

    // ===== UTILS =====
    function $(id) { return document.getElementById(id); }
    function $$(sel) { return document.querySelectorAll(sel); }

    // SECURITY: Use crypto.getRandomValues() for cryptographically secure IDs.
    // Falls back to Math.random() only if crypto API is unavailable.
    function generateId() {
        const timestamp = Date.now().toString(36);
        if (window.crypto && window.crypto.getRandomValues) {
            const arr = new Uint32Array(2);
            window.crypto.getRandomValues(arr);
            return timestamp + arr[0].toString(36) + arr[1].toString(36);
        }
        return timestamp + Math.random().toString(36).substr(2, 9);
    }

    function getInitials(name) {
        return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    }

    function renderStars(rating) {
        const full = Math.floor(rating);
        const half = rating % 1 >= 0.5 ? 1 : 0;
        const empty = 5 - full - half;
        return '★'.repeat(full) + (half ? '★' : '') + '☆'.repeat(empty);
    }

    function renderStarsExact(rating) {
        let html = '';
        for (let i = 1; i <= 5; i++) {
            html += i <= rating ? '★' : '☆';
        }
        return html;
    }

    function formatDate(dateStr) {
        if (!dateStr) return '—';
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    function formatCurrency(amount) {
        return '$' + Number(amount).toFixed(2);
    }

    function statusClass(status) {
        return status.toLowerCase().replace(/\s+/g, '-');
    }

    // SECURITY: Toast messages are HTML-escaped to prevent XSS.
    // SECURITY: Replaced inline onclick handler with addEventListener.
    function showToast(message, type = 'success') {
        const container = $('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <span class="toast-message">${esc(message)}</span>
            <button class="toast-close" aria-label="Close">&times;</button>
        `;
        // SECURITY: Event listener instead of inline onclick attribute
        toast.querySelector('.toast-close').addEventListener('click', () => toast.remove());
        container.appendChild(toast);
        setTimeout(() => {
            toast.style.animation = 'slideOutRight 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        }, 3500);
    }

    // ===== VIEW MANAGEMENT =====
    function showView(viewId, area) {
        const parent = $(area || (currentMode === 'customer' ? 'customer-area' : 'provider-area'));
        parent.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        const target = $(viewId);
        if (target) target.classList.add('active');
    }

    function switchMode(mode) {
        currentMode = mode;
        $$('.nav-tab').forEach(t => t.classList.toggle('active', t.dataset.mode === mode));
        $('customer-area').classList.toggle('hidden', mode !== 'customer');
        $('provider-area').classList.toggle('hidden', mode !== 'provider');

        // Show/hide FAB
        const fab = $('fab-my-requests');
        if (fab) fab.style.display = mode === 'customer' ? 'flex' : 'none';

        if (mode === 'customer') {
            showView('view-categories', 'customer-area');
            renderCategories();
        } else {
            const mp = getMyProvider();
            if (mp) {
                showView('view-provider-dashboard', 'provider-area');
                renderProviderDashboard();
            } else {
                showView('view-provider-setup', 'provider-area');
                renderProviderSetupCategories();
            }
        }
    }

    // ===== RENDER: CATEGORY GROUPS (HOMEPAGE) =====
    function renderCategories() {
        const providers = getProviders();
        const grid = $('category-grid');

        grid.innerHTML = CATEGORY_GROUPS.map(group => {
            const groupCats = group.categories;
            const count = providers.filter(p => p.categories.some(c => groupCats.includes(c))).length;
            const subNames = groupCats.map(cId => {
                const cat = CATEGORIES.find(c => c.id === cId);
                return cat ? cat.icon + ' ' + cat.name : cId;
            }).join('  ·  ');

            return `
                <div class="category-card" data-group="${group.id}">
                    <div class="category-card-img" style="background-image: url('${group.image}')"></div>
                    <div class="category-card-overlay" style="background: linear-gradient(180deg, ${group.color}22 0%, ${group.color}bb 55%, ${group.color}ee 100%)"></div>
                    <div class="category-card-content">
                        <div class="category-icon-badge">${group.icon}</div>
                        <div class="category-name">${group.name}</div>
                        <div class="category-description">${group.description}</div>
                        <div class="category-count">${count} provider${count !== 1 ? 's' : ''}</div>
                    </div>
                </div>
            `;
        }).join('');

        // Stats
        $('stat-providers').textContent = providers.length;
        const requests = getRequests();
        $('stat-jobs').textContent = requests.filter(r => r.status === 'Completed').length;
        const reviews = getReviews();
        if (reviews.length > 0) {
            const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
            $('stat-rating').textContent = avg.toFixed(1);
        }

        // Update FAB badge
        updateFabBadge();

        // Click handlers — navigate to sub-categories
        grid.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('click', () => {
                selectedGroup = CATEGORY_GROUPS.find(g => g.id === card.dataset.group);
                showView('view-subcategories', 'customer-area');
                renderSubCategories();
            });
        });
    }

    // ===== RENDER: SUB-CATEGORIES (within a group) =====
    function renderSubCategories() {
        if (!selectedGroup) return;
        const providers = getProviders();

        $('subcategory-group-title').textContent = selectedGroup.name;
        $('subcategory-group-desc').textContent = selectedGroup.description;

        const grid = $('subcategory-grid');
        grid.innerHTML = selectedGroup.categories.map(catId => {
            const cat = CATEGORIES.find(c => c.id === catId);
            if (!cat) return '';
            const count = providers.filter(p => p.categories.includes(cat.id)).length;
            return `
                <div class="category-card" data-category="${cat.id}">
                    <div class="category-card-img" style="background-image: url('${cat.image}')"></div>
                    <div class="category-card-overlay" style="background: linear-gradient(180deg, ${cat.color}33 0%, ${cat.color}cc 60%, ${cat.color} 100%)"></div>
                    <div class="category-card-content">
                        <div class="category-icon-badge">${cat.icon}</div>
                        <div class="category-name">${cat.name}</div>
                        <div class="category-count">${count} provider${count !== 1 ? 's' : ''}</div>
                    </div>
                </div>
            `;
        }).join('');

        // Click handlers — navigate to providers
        grid.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('click', () => {
                selectedCategory = card.dataset.category;
                showView('view-providers', 'customer-area');
                renderProviders(selectedCategory);
            });
        });
    }

    function updateFabBadge() {
        const requests = getRequests();
        const count = requests.length;
        const badge = $('fab-badge');
        if (badge) {
            badge.textContent = count;
            badge.style.display = count > 0 ? 'flex' : 'none';
        }
    }

    // ===== RENDER: PROVIDERS =====
    function renderProviders(categoryId) {
        const providers = getProviders();
        const reviews = getReviews();
        const filtered = providers.filter(p => p.categories.includes(categoryId));
        const cat = CATEGORIES.find(c => c.id === categoryId);

        $('providers-category-title').textContent = cat ? cat.name : 'Providers';
        $('provider-count').textContent = `${filtered.length} provider${filtered.length !== 1 ? 's' : ''} available`;

        const grid = $('provider-grid');
        if (filtered.length === 0) {
            grid.innerHTML = `
                <div class="empty-state" style="grid-column: 1/-1">
                    <div class="empty-icon">🔍</div>
                    <h3>No Providers Yet</h3>
                    <p>No service providers in this category yet.</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = filtered.map((p, i) => {
            const providerReviews = reviews.filter(r => r.providerId === p.id);
            let avgRating = p.rating;
            let totalReviews = p.reviewCount;
            if (providerReviews.length > 0) {
                const allRatings = providerReviews.map(r => r.rating);
                avgRating = ((p.rating * p.reviewCount) + allRatings.reduce((s, v) => s + v, 0)) / (p.reviewCount + providerReviews.length);
                totalReviews = p.reviewCount + providerReviews.length;
            }

            const latestReviews = providerReviews.slice(-2);
            let reviewsHtml = '';

            // Rating threshold warning
            let ratingWarningHtml = '';
            if (avgRating > 0 && avgRating < 2.5 && totalReviews >= 3) {
                ratingWarningHtml = `<div class="rating-warning" style="margin:0 1.5rem 0.5rem">⚠️ Under Review — Low Rating</div>`;
            }
            if (latestReviews.length > 0) {
                reviewsHtml = `
                    <div class="provider-reviews-section">
                        <h4>Recent Reviews</h4>
                        ${latestReviews.map(r => `
                            <div class="review-item">
                                <div class="review-stars">${renderStarsExact(r.rating)}</div>
                                ${r.text ? `<div class="review-text">${esc(r.text)}</div>` : ''}
                                <div class="review-date">${formatDate(r.date)}</div>
                            </div>
                        `).join('')}
                    </div>
                `;
            }

            const provCat = CATEGORIES.find(c => p.categories.includes(c.id));
            const bannerColor = provCat ? provCat.color : '#1a73e8';
            const bannerImg = provCat && provCat.image ? provCat.image : '';

            return `
                <div class="provider-card" style="animation-delay: ${i * 0.08}s">
                    <div class="provider-card-banner" style="background: linear-gradient(135deg, ${bannerColor}, ${bannerColor}cc)${bannerImg ? '; background-image: url(' + bannerImg + '); background-size: cover; background-position: center; background-blend-mode: overlay' : ''}">
                        <div class="provider-card-banner-overlay"></div>
                    </div>
                    <div class="provider-card-top">
                        <div class="provider-avatar" style="border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.15); margin-top: -28px; position: relative; z-index: 2">${esc(getInitials(p.name))}</div>
                        <div class="provider-info">
                            <h3>${esc(p.name)}</h3>
                            <div class="provider-rating">
                                <span class="stars">${renderStars(avgRating)}</span>
                                <span class="rating-value">${avgRating.toFixed(1)}</span>
                                <span class="rating-count">(${totalReviews})</span>
                            </div>
                        </div>
                    </div>
                    <div class="provider-card-body">
                        <p class="provider-bio">${esc(p.bio)}</p>
                    </div>
                    <div class="provider-card-footer">
                        <div class="provider-rate">${formatCurrency(p.rate)} <span>/hr</span></div>
                        <div class="availability-badge ${p.available ? 'available' : 'unavailable'}">
                            <span class="availability-dot"></span>
                            ${p.available ? 'Available' : 'Unavailable'}
                        </div>
                    </div>
                    <div class="verification-badges" style="padding:0 1.5rem 0.5rem">
                        ${renderVerificationBadges(p.verification)}
                    </div>
                    ${ratingWarningHtml}
                    ${reviewsHtml}
                    <div class="provider-card-actions">
                        <button class="btn btn-primary btn-request-service" data-provider-id="${p.id}" ${!p.available ? 'disabled style="opacity:0.5;cursor:not-allowed"' : ''}>
                            ${p.available ? 'Request Service' : 'Currently Unavailable'}
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        // Click handlers
        grid.querySelectorAll('.btn-request-service').forEach(btn => {
            if (btn.disabled) return;
            btn.addEventListener('click', () => {
                const pid = btn.dataset.providerId;
                selectedProvider = getProviders().find(p => p.id === pid);
                showView('view-request-form', 'customer-area');
                renderRequestForm();
            });
        });
    }

    // ===== RENDER: REQUEST FORM =====
    function renderRequestForm() {
        if (!selectedProvider) return;
        const p = selectedProvider;
        // SECURITY: All user-supplied values escaped before innerHTML rendering
        $('selected-provider-card').innerHTML = `
            <div class="provider-avatar">${esc(getInitials(p.name))}</div>
            <div>
                <div style="font-weight:600">${esc(p.name)}</div>
                <div style="font-size:0.85rem;color:var(--text-muted)">${formatCurrency(p.rate)}/hr — ${renderStars(p.rating)} ${p.rating}</div>
            </div>
        `;

        // Set min date to today
        const today = new Date().toISOString().split('T')[0];
        $('request-date').min = today;

        // Cost calculation
        $('request-hours').value = '';
        $('cost-value').textContent = '$0.00';
        $('request-hours').oninput = () => {
            const hrs = parseFloat($('request-hours').value) || 0;
            $('cost-value').textContent = formatCurrency(hrs * p.rate);
        };

        // Clear form
        $('request-description').value = '';
        $('request-date').value = '';
        $('request-time').value = '';
        $('request-address').value = '';
        $('request-phone').value = '';
        clearErrors($('request-form'));
    }

    // ===== FORM VALIDATION =====
    function clearErrors(form) {
        form.querySelectorAll('.form-error').forEach(e => e.textContent = '');
        form.querySelectorAll('input, textarea').forEach(e => e.classList.remove('error'));
    }

    function showFieldError(fieldId, errorId, message) {
        const field = $(fieldId);
        const error = $(errorId);
        if (field) field.classList.add('error');
        if (error) error.textContent = message;
    }

    // SECURITY: Strict input validation with length limits, pattern matching, and date validation.
    function validateRequestForm() {
        const form = $('request-form');
        clearErrors(form);
        let valid = true;

        const desc = $('request-description').value.trim();
        const date = $('request-date').value;
        const time = $('request-time').value;
        const hours = $('request-hours').value;
        const address = $('request-address').value.trim();
        const phone = $('request-phone').value.trim();

        // SECURITY: Description — required + length limit
        if (!desc) { showFieldError('request-description', 'error-description', 'Please describe the work needed'); valid = false; }
        else if (desc.length > 2000) { showFieldError('request-description', 'error-description', 'Description must be under 2000 characters'); valid = false; }
        else if (desc.length < 10) { showFieldError('request-description', 'error-description', 'Please provide more detail (at least 10 characters)'); valid = false; }

        // SECURITY: Date — required + not in the past
        if (!date) { showFieldError('request-date', 'error-date', 'Please select a date'); valid = false; }
        else if (!Security.isNotPastDate(date)) { showFieldError('request-date', 'error-date', 'Date cannot be in the past'); valid = false; }

        // SECURITY: Time — required
        if (!time) { showFieldError('request-time', 'error-time', 'Please select a time'); valid = false; }

        // SECURITY: Hours — numeric range
        if (!hours || hours < 1) { showFieldError('request-hours', 'error-hours', 'Enter at least 1 hour'); valid = false; }
        else if (hours > 24) { showFieldError('request-hours', 'error-hours', 'Maximum 24 hours'); valid = false; }

        // SECURITY: Address — required + length limit
        if (!address) { showFieldError('request-address', 'error-address', 'Please enter an address'); valid = false; }
        else if (address.length > 200) { showFieldError('request-address', 'error-address', 'Address must be under 200 characters'); valid = false; }

        // SECURITY: Phone — required + pattern validation
        if (!phone) { showFieldError('request-phone', 'error-phone', 'Please enter a phone number'); valid = false; }
        else if (!Security.isValidPhone(phone)) { showFieldError('request-phone', 'error-phone', 'Please enter a valid phone number'); valid = false; }

        return valid;
    }

    function submitRequest() {
        if (!validateRequestForm()) return;
        if (!selectedProvider) return;

        const p = selectedProvider;
        const hours = parseFloat($('request-hours').value);
        const cat = CATEGORIES.find(c => p.categories.includes(c.id));

        // SECURITY: Sanitize all user inputs before storage
        const arrivalCode = String(Math.floor(1000 + Math.random() * 9000));
        const request = {
            id: generateId(),
            providerId: p.id,
            providerName: Security.sanitizeInput(p.name, 100),
            category: cat ? cat.name : p.categories[0],
            categoryId: cat ? cat.id : p.categories[0],
            description: Security.sanitizeInput($('request-description').value, 2000),
            date: $('request-date').value,
            time: $('request-time').value,
            hours: hours,
            estimatedCost: hours * p.rate,
            address: Security.sanitizeInput($('request-address').value, 200),
            phone: Security.sanitizeInput($('request-phone').value, 20),
            status: 'Pending',
            createdAt: new Date().toISOString(),
            rate: p.rate,
            // Safety features
            paymentStatus: 'pending',
            paymentMethod: null,
            arrivalCode: arrivalCode,
            customerVerified: { phone: true, payment: false, history: getRequests().filter(r => r.status === 'Completed').length > 0 }
        };

        showConfirm(
            'Submit Service Request',
            `Send this request to <strong>${esc(p.name)}</strong> for an estimated <strong>${formatCurrency(request.estimatedCost)}</strong>?`,
            () => {
                const requests = getRequests();
                requests.push(request);
                setRequests(requests);
                showView('view-my-requests', 'customer-area');
                renderMyRequests();
                showToast('Service request submitted successfully!');
            }
        );
    }

    // ===== RENDER: MY REQUESTS =====
    function renderMyRequests(filter = 'all') {
        const requests = getRequests();
        const reviews = getReviews();
        const filtered = filter === 'all' ? requests : requests.filter(r => r.status === filter);

        // Update tabs
        $$('.requests-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.filter === filter);
        });

        const list = $('customer-requests-list');
        if (filtered.length === 0) {
            list.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📋</div>
                    <h3>No Requests${filter !== 'all' ? ' (' + filter + ')' : ''}</h3>
                    <p>${filter === 'all' ? 'You haven\'t made any service requests yet. Browse categories to get started!' : 'No requests with this status.'}</p>
                </div>
            `;
            return;
        }

        list.innerHTML = filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map(req => {
            const hasReview = reviews.some(r => r.requestId === req.id);
            const isPaid = req.paymentStatus === 'released';
            let actionsHtml = '';

            // Escrow status display
            let escrowHtml = '';
            if (req.paymentStatus) {
                const statusMap = {
                    pending: { label: '💳 Payment Pending', cls: 'pending' },
                    held: { label: '🔒 Funds in Escrow', cls: 'held' },
                    released: { label: '✅ Payment Released', cls: 'released' }
                };
                const ps = statusMap[req.paymentStatus] || statusMap.pending;
                escrowHtml = `<div class="escrow-status ${ps.cls}">${ps.label}</div>`;
                if (req.paymentMethod) {
                    escrowHtml += `<span class="payment-method-pill" style="margin-top:0.35rem">${req.paymentMethod === 'card' ? '💳' : '👛'} ${req.paymentMethod === 'card' ? 'Card' : 'Wallet'}</span>`;
                }
            }

            // Show pay button if accepted but not yet paid
            if (req.status === 'Accepted' && req.paymentStatus === 'pending') {
                actionsHtml = `
                    <div class="request-actions">
                        <button class="btn btn-primary btn-sm btn-pay-escrow" data-request-id="${req.id}">
                            💳 Pay into Escrow
                        </button>
                        <button class="btn btn-secondary btn-sm btn-open-messages" data-request-id="${req.id}">
                            💬 Messages
                        </button>
                    </div>
                `;
            } else if ((req.status === 'Accepted' || req.status === 'In Progress') && req.paymentStatus === 'held') {
                actionsHtml = `
                    <div class="request-actions">
                        <div class="anti-leakage-banner">
                            <span class="anti-leakage-icon">🛡️</span>
                            <span><strong>Protected by TradeConnect Escrow.</strong> Funds will be released upon job completion. Off-platform payments void insurance coverage.</span>
                        </div>
                        <button class="btn btn-secondary btn-sm btn-open-messages" data-request-id="${req.id}">
                            💬 Messages
                        </button>
                    </div>
                `;
                // Show arrival code for customer during active jobs
                if (req.status === 'Accepted' && req.arrivalCode) {
                    actionsHtml += `
                        <div class="request-actions" style="border-top:1px solid var(--bg);padding-top:0.75rem;margin-top:0.5rem">
                            <button class="btn btn-secondary btn-sm btn-show-arrival-code" data-request-id="${req.id}">
                                🔑 View Arrival Code
                            </button>
                        </div>
                    `;
                }
            } else if (req.status === 'Completed' && isPaid && !hasReview) {
                actionsHtml = `
                    <div class="request-actions">
                        <button class="btn btn-primary btn-sm btn-leave-review" data-request-id="${req.id}">
                            ★ Leave a Review
                        </button>
                        <button class="btn btn-secondary btn-sm btn-open-messages" data-request-id="${req.id}">
                            💬 Messages
                        </button>
                    </div>
                `;
            } else if (req.status === 'Completed' && !isPaid) {
                actionsHtml = `
                    <div class="request-actions">
                        <div style="font-size:0.78rem;color:var(--text-muted)">⏳ Review will be available after payment is released.</div>
                    </div>
                `;
            } else if (hasReview) {
                const review = reviews.find(r => r.requestId === req.id);
                actionsHtml = `
                    <div class="request-actions" style="border-top:1px solid var(--bg);padding-top:0.75rem">
                        <div style="font-size:0.8rem;color:var(--text-muted)">
                            Your review: <span style="color:#fbbf24">${renderStarsExact(review.rating)}</span>
                            ${review.text ? ` — "${esc(review.text)}"` : ''}
                        </div>
                    </div>
                `;
            } else if (req.status === 'Pending') {
                actionsHtml = `
                    <div class="request-actions">
                        <button class="btn btn-secondary btn-sm btn-open-messages" data-request-id="${req.id}">
                            💬 Messages
                        </button>
                    </div>
                `;
            }

            return `
                <div class="request-card">
                    <div class="request-card-header">
                        <div class="request-provider">
                            <div class="provider-avatar">${getInitials(req.providerName)}</div>
                            <div>
                                <div class="request-provider-name">${esc(req.providerName)}</div>
                                <div class="request-provider-category">${esc(req.category)}</div>
                            </div>
                        </div>
                        <span class="status-badge ${statusClass(req.status)}">${esc(req.status)}</span>
                    </div>
                    <p class="request-description">${esc(req.description)}</p>
                    <div class="request-meta">
                        <span class="request-meta-item">📅 ${formatDate(req.date)}</span>
                        <span class="request-meta-item">🕐 ${req.time}</span>
                        <span class="request-meta-item">⏱ ${req.hours} hr${req.hours > 1 ? 's' : ''}</span>
                        <span class="request-meta-item">💰 ${formatCurrency(req.estimatedCost)}</span>
                    </div>
                    ${escrowHtml}
                    ${actionsHtml}
                </div>
            `;
        }).join('');

        // Safety feature button handlers
        list.querySelectorAll('.btn-pay-escrow').forEach(btn => {
            btn.addEventListener('click', () => openEscrowPayment(btn.dataset.requestId));
        });
        list.querySelectorAll('.btn-open-messages').forEach(btn => {
            btn.addEventListener('click', () => openMessaging(btn.dataset.requestId));
        });
        list.querySelectorAll('.btn-show-arrival-code').forEach(btn => {
            btn.addEventListener('click', () => showArrivalCode(btn.dataset.requestId, 'customer'));
        });

        // Review button handlers
        list.querySelectorAll('.btn-leave-review').forEach(btn => {
            btn.addEventListener('click', () => {
                reviewingRequestId = btn.dataset.requestId;
                openReviewModal();
            });
        });

        updateFabBadge();
    }

    // ===== REVIEW MODAL =====
    function openReviewModal() {
        const requests = getRequests();
        const req = requests.find(r => r.id === reviewingRequestId);
        if (!req) return;

        // SECURITY: Escape provider name and category in review modal
        $('review-provider-info').innerHTML = `
            <div class="provider-avatar">${esc(getInitials(req.providerName))}</div>
            <div>
                <div style="font-weight:600">${esc(req.providerName)}</div>
                <div style="font-size:0.8rem;color:var(--text-muted)">${esc(req.category)} — ${formatDate(req.date)}</div>
            </div>
        `;

        // Reset stars
        $$('.star-btn').forEach(s => s.classList.remove('active'));
        $('review-text').value = '';
        $('error-rating').textContent = '';

        $('modal-review').classList.add('open');
    }

    function submitReview() {
        const activeStar = document.querySelector('.star-btn.active:last-of-type');
        let selectedRating = 0;
        $$('.star-btn').forEach(s => {
            if (s.classList.contains('active')) selectedRating = parseInt(s.dataset.star);
        });

        if (selectedRating === 0) {
            $('error-rating').textContent = 'Please select a star rating';
            return;
        }

        // SECURITY: Validate rating is in valid range (1-5)
        if (!Security.isInRange(selectedRating, 1, 5)) {
            $('error-rating').textContent = 'Invalid star rating';
            return;
        }

        const requests = getRequests();
        const req = requests.find(r => r.id === reviewingRequestId);
        if (!req) return;

        // SECURITY: Validate and sanitize review text (max 500 characters)
        const reviewText = $('review-text').value.trim();
        if (reviewText.length > 500) {
            $('error-rating').textContent = 'Review must be under 500 characters';
            return;
        }

        const review = {
            id: generateId(),
            requestId: reviewingRequestId,
            providerId: req.providerId,
            rating: selectedRating,
            text: Security.sanitizeInput(reviewText, 500),
            date: new Date().toISOString()
        };

        const reviews = getReviews();
        reviews.push(review);
        setReviews(reviews);

        $('modal-review').classList.remove('open');
        renderMyRequests();
        showToast('Review submitted! Thank you for your feedback.');
    }

    // ===== CONFIRM MODAL =====
    function showConfirm(title, message, onConfirm) {
        $('confirm-title').textContent = title;
        $('confirm-message').innerHTML = message;
        confirmCallback = onConfirm;
        $('modal-confirm').classList.add('open');
    }

    function closeConfirm() {
        $('modal-confirm').classList.remove('open');
        confirmCallback = null;
    }

    // ===== RENDER: PROVIDER SETUP =====
    function renderProviderSetupCategories() {
        const grid = $('provider-categories');
        grid.innerHTML = CATEGORIES.map(cat => `
            <label class="checkbox-item" data-cat-id="${cat.id}">
                <input type="checkbox" value="${cat.id}">
                ${cat.icon} ${cat.name}
            </label>
        `).join('');

        // Toggle checked style
        grid.querySelectorAll('.checkbox-item').forEach(item => {
            item.addEventListener('click', () => {
                const cb = item.querySelector('input');
                // Toggle is handled by native click — just update class
                setTimeout(() => {
                    item.classList.toggle('checked', cb.checked);
                }, 0);
            });
        });
    }

    function validateProviderForm() {
        const form = $('provider-profile-form');
        clearErrors(form);
        let valid = true;

        const name = $('provider-name').value.trim();
        const email = $('provider-email').value.trim();
        const phone = $('provider-phone').value.trim();
        const rate = $('provider-rate').value;
        const bio = $('provider-bio').value.trim();
        const cats = [...$('provider-categories').querySelectorAll('input:checked')].map(c => c.value);

        if (!name) { showFieldError('provider-name', 'error-provider-name', 'Name is required'); valid = false; }
        if (!email || !/\S+@\S+\.\S+/.test(email)) { showFieldError('provider-email', 'error-provider-email', 'Valid email is required'); valid = false; }
        if (!phone) { showFieldError('provider-phone', 'error-provider-phone', 'Phone is required'); valid = false; }
        if (cats.length === 0) { $('error-provider-categories').textContent = 'Select at least one category'; valid = false; }
        if (!rate || rate < 15) { showFieldError('provider-rate', 'error-provider-rate', 'Minimum rate is $15/hr'); valid = false; }
        if (!bio) { showFieldError('provider-bio', 'error-provider-bio', 'Bio is required'); valid = false; }

        return valid;
    }

    function saveProviderProfile() {
        if (!validateProviderForm()) return;

        const cats = [...$('provider-categories').querySelectorAll('input:checked')].map(c => c.value);
        const provider = {
            id: generateId(),
            name: $('provider-name').value.trim(),
            email: $('provider-email').value.trim(),
            phone: $('provider-phone').value.trim(),
            categories: cats,
            rate: parseFloat($('provider-rate').value),
            bio: $('provider-bio').value.trim(),
            rating: 0,
            reviewCount: 0,
            available: true,
            createdAt: new Date().toISOString()
        };

        // Add to global providers list
        const providers = getProviders();
        providers.push(provider);
        setProviders(providers);

        // Save as current provider
        setMyProvider(provider);

        showView('view-provider-dashboard', 'provider-area');
        renderProviderDashboard();
        showToast('Profile created! You\'re now visible to customers.');
    }

    // ===== RENDER: PROVIDER DASHBOARD =====
    function renderProviderDashboard() {
        const mp = getMyProvider();
        if (!mp) return;

        const requests = getRequests();
        const reviews = getReviews();

        // Header
        const catNames = mp.categories.map(cid => {
            const cat = CATEGORIES.find(c => c.id === cid);
            return cat ? cat.name : cid;
        }).join(', ');

        $('provider-dashboard-header').innerHTML = `
            <div class="provider-profile-info">
                <div class="provider-avatar">${esc(getInitials(mp.name))}</div>
                <div>
                    <div class="provider-profile-name">${esc(mp.name)}</div>
                    <div class="provider-profile-skills">${esc(catNames)} — ${formatCurrency(mp.rate)}/hr</div>
                </div>
            </div>
            <div class="availability-toggle">
                <span class="availability-label">${mp.available ? 'Available' : 'Unavailable'}</span>
                <button class="toggle-switch ${mp.available ? 'on' : ''}" id="toggle-availability">
                    <span class="toggle-knob"></span>
                </button>
            </div>
        `;

        // Toggle event
        $('toggle-availability').addEventListener('click', () => {
            mp.available = !mp.available;
            setMyProvider(mp);
            // Also update in global list
            const providers = getProviders();
            const idx = providers.findIndex(p => p.id === mp.id);
            if (idx !== -1) {
                providers[idx].available = mp.available;
                setProviders(providers);
            }
            renderProviderDashboard();
            showToast(mp.available ? 'You are now available for new requests' : 'You are now set as unavailable', mp.available ? 'success' : 'warning');
        });

        // Stats
        const myRequests = requests.filter(r => r.providerId === mp.id);
        const pending = myRequests.filter(r => r.status === 'Pending');
        const active = myRequests.filter(r => r.status === 'Accepted' || r.status === 'In Progress');
        const completed = myRequests.filter(r => r.status === 'Completed');
        const earnings = completed.reduce((sum, r) => sum + r.estimatedCost, 0);

        $('dash-earnings').textContent = formatCurrency(earnings);
        $('dash-completed').textContent = completed.length;
        $('dash-pending').textContent = pending.length;
        $('dash-active').textContent = active.length;
        $('incoming-badge').textContent = pending.length;

        // Render panels
        renderIncomingRequests(pending);
        renderActiveJobs(active);
        renderJobHistory(completed);
    }

    function renderIncomingRequests(pending) {
        const list = $('incoming-requests-list');
        if (pending.length === 0) {
            list.innerHTML = `<div class="empty-state"><div class="empty-icon">📥</div><h3>No Pending Requests</h3><p>New requests will appear here when customers book your services.</p></div>`;
            return;
        }
        list.innerHTML = pending.map(req => `
            <div class="request-card">
                <div class="request-card-header">
                    <div>
                        <div class="request-provider-name">${esc(req.category)}</div>
                        <div class="request-provider-category">Requested ${formatDate(req.createdAt)}</div>
                    </div>
                    <span class="status-badge pending">Pending</span>
                </div>
                ${renderCustomerBadges(req.customerVerified)}
                <p class="request-description">${esc(req.description)}</p>
                <div class="request-meta">
                    <span class="request-meta-item">📅 ${formatDate(req.date)}</span>
                    <span class="request-meta-item">🕐 ${req.time}</span>
                    <span class="request-meta-item">⏱ ${req.hours} hr${req.hours > 1 ? 's' : ''}</span>
                    <span class="request-meta-item">💰 ${formatCurrency(req.estimatedCost)}</span>
                    <span class="request-meta-item">📍 ${esc(req.address)}</span>
                </div>
                <div class="request-actions">
                    <button class="btn btn-success btn-sm btn-accept" data-req-id="${req.id}">✓ Accept</button>
                    <button class="btn btn-danger btn-sm btn-decline" data-req-id="${req.id}">✕ Decline</button>
                    <button class="btn btn-secondary btn-sm btn-view-detail" data-req-id="${req.id}">View Details</button>
                    <button class="btn btn-secondary btn-sm btn-open-messages" data-request-id="${req.id}">💬</button>
                </div>
            </div>
        `).join('');

        // Event handlers
        list.querySelectorAll('.btn-accept').forEach(btn => {
            btn.addEventListener('click', () => {
                showConfirm('Accept Request', 'Accept this service request?', () => {
                    updateRequestStatus(btn.dataset.reqId, 'Accepted');
                    showToast('Request accepted!');
                });
            });
        });

        list.querySelectorAll('.btn-decline').forEach(btn => {
            btn.addEventListener('click', () => {
                showConfirm('Decline Request', 'Are you sure you want to decline this request?', () => {
                    updateRequestStatus(btn.dataset.reqId, 'Declined');
                    showToast('Request declined.', 'warning');
                });
            });
        });

        list.querySelectorAll('.btn-view-detail').forEach(btn => {
            btn.addEventListener('click', () => openRequestDetail(btn.dataset.reqId));
        });
        list.querySelectorAll('.btn-open-messages').forEach(btn => {
            btn.addEventListener('click', () => openMessaging(btn.dataset.requestId));
        });
    }

    function renderActiveJobs(active) {
        const list = $('active-jobs-list');
        if (active.length === 0) {
            list.innerHTML = `<div class="empty-state"><div class="empty-icon">🔨</div><h3>No Active Jobs</h3><p>Accepted jobs will appear here. Start working and update the status as you go.</p></div>`;
            return;
        }
        list.innerHTML = active.map(req => {
            // Escrow status for provider view
            let escrowHtml = '';
            if (req.paymentStatus === 'held') {
                escrowHtml = `<div class="escrow-status held">🔒 Funds Secured in Escrow</div>`;
            } else if (req.paymentStatus === 'pending') {
                escrowHtml = `<div class="escrow-status pending">💳 Awaiting Customer Payment</div>`;
            }

            let actionsHtml = '';
            if (req.status === 'Accepted') {
                actionsHtml = `
                    <button class="btn btn-primary btn-sm btn-enter-arrival" data-req-id="${req.id}">🔑 Enter Arrival Code</button>
                    <button class="btn btn-secondary btn-sm btn-open-messages" data-request-id="${req.id}">💬 Messages</button>
                    <button class="btn btn-danger btn-sm btn-unsafe" data-req-id="${req.id}" style="margin-left:auto">⚠️ Unsafe</button>
                `;
            } else if (req.status === 'In Progress') {
                actionsHtml = `
                    <button class="btn btn-success btn-sm btn-complete" data-req-id="${req.id}">✓ Mark Completed</button>
                    <button class="btn btn-secondary btn-sm btn-open-messages" data-request-id="${req.id}">💬 Messages</button>
                    <button class="btn btn-danger btn-sm btn-unsafe" data-req-id="${req.id}" style="margin-left:auto">⚠️ Unsafe</button>
                `;
            }

            return `
                <div class="request-card">
                    <div class="request-card-header">
                        <div>
                            <div class="request-provider-name">${esc(req.category)}</div>
                            <div class="request-provider-category">${formatDate(req.date)} at ${esc(req.time)}</div>
                        </div>
                        <span class="status-badge ${statusClass(req.status)}">${esc(req.status)}</span>
                    </div>
                    ${renderCustomerBadges(req.customerVerified)}
                    <p class="request-description">${esc(req.description)}</p>
                    <div class="request-meta">
                        <span class="request-meta-item">📍 ${esc(req.address)}</span>
                        <span class="request-meta-item">📞 ${esc(req.phone)}</span>
                        <span class="request-meta-item">💰 ${formatCurrency(req.estimatedCost)}</span>
                    </div>
                    ${escrowHtml}
                    <div class="request-actions">
                        ${actionsHtml}
                    </div>
                </div>
            `;
        }).join('');

        list.querySelectorAll('.btn-enter-arrival').forEach(btn => {
            btn.addEventListener('click', () => showArrivalCode(btn.dataset.reqId, 'provider'));
        });

        list.querySelectorAll('.btn-complete').forEach(btn => {
            btn.addEventListener('click', () => {
                showConfirm('Complete Job', 'Mark this job as completed? Payment will be released from escrow.', () => {
                    // Release escrow when completing
                    const requests = getRequests();
                    const idx = requests.findIndex(r => r.id === btn.dataset.reqId);
                    if (idx !== -1 && requests[idx].paymentStatus === 'held') {
                        requests[idx].paymentStatus = 'released';
                        setRequests(requests);
                    }
                    updateRequestStatus(btn.dataset.reqId, 'Completed');
                    showToast('Job completed! Payment has been released. 🎉', 'success');
                    updateEmergencyButton();
                });
            });
        });

        list.querySelectorAll('.btn-unsafe').forEach(btn => {
            btn.addEventListener('click', () => openUnsafeReport(btn.dataset.reqId));
        });

        list.querySelectorAll('.btn-open-messages').forEach(btn => {
            btn.addEventListener('click', () => openMessaging(btn.dataset.requestId));
        });
    }

    function renderJobHistory(completed) {
        const list = $('history-jobs-list');
        const reviews = getReviews();
        if (completed.length === 0) {
            list.innerHTML = `<div class="empty-state"><div class="empty-icon">📜</div><h3>No Completed Jobs</h3><p>Your completed jobs and earnings history will appear here.</p></div>`;
            return;
        }
        list.innerHTML = completed.map(req => {
            const review = reviews.find(r => r.requestId === req.id);
            let reviewHtml = '';
            if (review) {
                reviewHtml = `
                    <div style="margin-top:0.75rem;padding-top:0.75rem;border-top:1px solid var(--bg)">
                        <div style="font-size:0.8rem;color:var(--text-muted)">
                            Customer Review: <span style="color:#fbbf24">${renderStarsExact(review.rating)}</span>
                            ${review.text ? ` — "${esc(review.text)}"` : ''}
                        </div>
                    </div>
                `;
            }
            return `
                <div class="request-card">
                    <div class="request-card-header">
                        <div>
                            <div class="request-provider-name">${esc(req.category)}</div>
                            <div class="request-provider-category">${formatDate(req.date)}</div>
                        </div>
                        <span class="status-badge completed">Completed</span>
                    </div>
                    <p class="request-description">${esc(req.description)}</p>
                    <div class="request-meta">
                        <span class="request-meta-item">💰 ${formatCurrency(req.estimatedCost)}</span>
                        <span class="request-meta-item">⏱ ${req.hours} hr${req.hours > 1 ? 's' : ''}</span>
                    </div>
                    ${reviewHtml}
                </div>
            `;
        }).join('');
    }

    function updateRequestStatus(reqId, newStatus) {
        const requests = getRequests();
        const idx = requests.findIndex(r => r.id === reqId);
        if (idx !== -1) {
            requests[idx].status = newStatus;
            if (newStatus === 'Completed') {
                requests[idx].completedAt = new Date().toISOString();
            }
            setRequests(requests);
        }
        renderProviderDashboard();
    }

    // ===== REQUEST DETAIL MODAL =====
    function openRequestDetail(reqId) {
        const requests = getRequests();
        const req = requests.find(r => r.id === reqId);
        if (!req) return;

        $('request-detail-body').innerHTML = `
            <div style="display:flex;align-items:center;gap:0.75rem;margin-bottom:1rem">
                <span class="status-badge ${statusClass(req.status)}" style="font-size:0.85rem;padding:0.4rem 1rem">${esc(req.status)}</span>
                <span style="font-size:0.85rem;color:var(--text-muted)">ID: ${esc(req.id)}</span>
            </div>
            <div class="detail-grid">
                <div class="detail-item">
                    <span class="detail-label">Category</span>
                    <span class="detail-value">${esc(req.category)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Estimated Cost</span>
                    <span class="detail-value">${formatCurrency(req.estimatedCost)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Date</span>
                    <span class="detail-value">${formatDate(req.date)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Time</span>
                    <span class="detail-value">${esc(req.time)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Duration</span>
                    <span class="detail-value">${req.hours} hour${req.hours > 1 ? 's' : ''}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Hourly Rate</span>
                    <span class="detail-value">${formatCurrency(req.rate)}/hr</span>
                </div>
            </div>
            <div style="margin-top:0.5rem">
                <span class="detail-label">Description</span>
                <p style="margin-top:0.3rem;font-size:0.9rem;color:var(--text-secondary);line-height:1.6">${esc(req.description)}</p>
            </div>
            <div class="detail-grid" style="margin-top:1rem">
                <div class="detail-item">
                    <span class="detail-label">Address</span>
                    <span class="detail-value">${esc(req.address)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Phone</span>
                    <span class="detail-value">${esc(req.phone)}</span>
                </div>
            </div>
        `;

        // SECURITY: Replaced inline onclick with addEventListener
        $('request-detail-footer').innerHTML = `
            <button class="btn btn-secondary" id="btn-close-detail">Close</button>
        `;
        $('btn-close-detail').addEventListener('click', () => {
            $('modal-request-detail').classList.remove('open');
        });

        $('modal-request-detail').classList.add('open');
    }

    // ===== INTERACTIVE MAP =====
    function initMap() {
        // Default center: Midtown Manhattan
        const defaultCenter = [40.7549, -73.9840];
        const defaultZoom = 13;

        map = L.map('provider-map', {
            zoomControl: false,
            attributionControl: true
        }).setView(defaultCenter, defaultZoom);

        // Add zoom control to top-right
        L.control.zoom({ position: 'topright' }).addTo(map);

        // OpenStreetMap tile layer with a clean style
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
            maxZoom: 19
        }).addTo(map);

        // Render filter chips
        renderMapFilterChips();

        // Add provider markers
        renderMapMarkers();

        // Fix Leaflet map rendering in hidden/dynamic containers
        setTimeout(() => map.invalidateSize(), 300);
    }

    function renderMapFilterChips() {
        const chipsContainer = $('map-filter-chips');
        const allChip = '<button class="map-chip active" data-cat="all">All</button>';
        const categoryChips = CATEGORIES.map(cat =>
            `<button class="map-chip" data-cat="${cat.id}">${cat.icon} ${cat.name}</button>`
        ).join('');
        chipsContainer.innerHTML = allChip + categoryChips;

        chipsContainer.querySelectorAll('.map-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                chipsContainer.querySelectorAll('.map-chip').forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                mapFilter = chip.dataset.cat;
                renderMapMarkers();
            });
        });
    }

    function createCustomIcon(category) {
        const cat = CATEGORIES.find(c => c.id === category);
        const color = cat ? cat.color : '#1a73e8';
        const icon = cat ? cat.icon : '📍';

        return L.divIcon({
            className: 'custom-marker-wrapper',
            html: `<div class="custom-marker" style="background:${color}"><span>${icon}</span></div>`,
            iconSize: [36, 36],
            iconAnchor: [18, 36],
            popupAnchor: [0, -36]
        });
    }

    function renderMapMarkers() {
        // Clear existing markers
        mapMarkers.forEach(m => map.removeLayer(m));
        mapMarkers = [];

        const providers = getProviders();
        const filtered = mapFilter === 'all'
            ? providers
            : providers.filter(p => p.categories.includes(mapFilter));

        filtered.forEach(p => {
            if (!p.lat || !p.lng) return;

            const cat = CATEGORIES.find(c => p.categories.includes(c.id));
            const catName = cat ? cat.name : 'Service';
            const icon = createCustomIcon(p.categories[0]);

            const popupContent = `
                <div class="map-popup">
                    <div class="map-popup-header">
                        <div class="map-popup-avatar">${getInitials(p.name)}</div>
                        <div>
                            <div class="map-popup-name">${p.name}</div>
                            <div class="map-popup-category">${catName}</div>
                        </div>
                    </div>
                    <div class="map-popup-details">
                        <div class="map-popup-rate">${formatCurrency(p.rate)} <span>/hr</span></div>
                        <div class="map-popup-rating">
                            ★ <span class="rating-num">${p.rating.toFixed(1)}</span>
                            <span style="color:var(--text-muted);font-size:0.7rem">(${p.reviewCount})</span>
                        </div>
                    </div>
                    <button class="btn btn-primary map-popup-book" data-pid="${p.id}" ${!p.available ? 'disabled style="opacity:0.5"' : ''}>
                        ${p.available ? 'Request Service' : 'Unavailable'}
                    </button>
                </div>
            `;

            const marker = L.marker([p.lat, p.lng], { icon })
                .addTo(map)
                .bindPopup(popupContent, { maxWidth: 260, closeButton: true });

            marker.on('popupopen', () => {
                const btn = document.querySelector('.map-popup-book[data-pid="' + p.id + '"]');
                if (btn && !btn.disabled) {
                    btn.addEventListener('click', () => {
                        selectedCategory = p.categories[0];
                        selectedProvider = getProviders().find(pr => pr.id === p.id);
                        showView('view-request-form', 'customer-area');
                        renderRequestForm();
                        map.closePopup();
                    });
                }
            });

            mapMarkers.push(marker);
        });

        // Fit bounds if markers exist
        if (mapMarkers.length > 0) {
            const group = L.featureGroup(mapMarkers);
            map.fitBounds(group.getBounds().pad(0.15), { maxZoom: 14 });
        }
    }

    function locateUser() {
        if (!navigator.geolocation) {
            showToast('Geolocation is not supported by your browser', 'warning');
            return;
        }

        showToast('Finding your location...', 'success');

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords;

                // Remove old user marker
                if (userLocationMarker) map.removeLayer(userLocationMarker);

                // Custom user location marker with pulse
                const userIcon = L.divIcon({
                    className: 'user-location-marker',
                    html: '<div class="user-location-pulse"></div><div class="user-location-dot"></div>',
                    iconSize: [40, 40],
                    iconAnchor: [20, 20]
                });

                userLocationMarker = L.marker([latitude, longitude], { icon: userIcon, zIndexOffset: 1000 })
                    .addTo(map)
                    .bindPopup('<div class="map-popup" style="text-align:center"><strong>📍 You are here</strong></div>')
                    .openPopup();

                map.setView([latitude, longitude], 14, { animate: true });
                showToast('Location found!', 'success');
            },
            () => {
                showToast('Unable to get your location. Showing default area.', 'warning');
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    }

    function toggleMapSize() {
        const container = $('map-container');
        const btn = $('btn-toggle-map-size');
        mapExpanded = !mapExpanded;
        container.classList.toggle('expanded', mapExpanded);
        btn.innerHTML = mapExpanded
            ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg> Collapse'
            : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg> Expand';
        setTimeout(() => map.invalidateSize(), 400);
    }

    // ===== DASHBOARD TAB SWITCHING =====
    function switchDashTab(tabId) {
        $$('.dash-tab').forEach(t => t.classList.toggle('active', t.dataset.dtab === tabId));
        $$('.dash-panel').forEach(p => p.classList.remove('active'));
        $('panel-' + tabId).classList.add('active');
    }

    // ============================================
    // ===== SAFETY FEATURES                 =====
    // ============================================

    // ===== VERIFICATION BADGES =====
    function renderVerificationBadges(verification) {
        if (!verification) return '';
        let html = '';
        if (verification.idVerified) {
            html += `<span class="v-badge verified"><span class="v-badge-icon">✔</span> ID Verified</span>`;
        } else {
            html += `<span class="v-badge unverified"><span class="v-badge-icon">○</span> ID Unverified</span>`;
        }
        if (verification.backgroundChecked) {
            html += `<span class="v-badge verified"><span class="v-badge-icon">✔</span> Background Check</span>`;
        }
        if (verification.licensed) {
            html += `<span class="v-badge verified"><span class="v-badge-icon">✔</span> Licensed</span>`;
        }
        return html;
    }

    function renderCustomerBadges(cv) {
        if (!cv) return '';
        let html = '<div class="customer-verification">';
        html += cv.phone
            ? `<span class="v-badge verified"><span class="v-badge-icon">✔</span> Phone Verified</span>`
            : `<span class="v-badge unverified"><span class="v-badge-icon">○</span> Phone Unverified</span>`;
        html += cv.payment
            ? `<span class="v-badge verified"><span class="v-badge-icon">✔</span> Payment on File</span>`
            : `<span class="v-badge warning"><span class="v-badge-icon">!</span> No Payment Method</span>`;
        if (cv.history) {
            html += `<span class="v-badge verified"><span class="v-badge-icon">✔</span> Repeat Customer</span>`;
        }
        html += '</div>';
        return html;
    }

    // ===== ESCROW PAYMENT =====
    function openEscrowPayment(requestId) {
        const requests = getRequests();
        const req = requests.find(r => r.id === requestId);
        if (!req) return;

        const body = $('escrow-payment-body');
        const footer = $('escrow-payment-footer');

        body.innerHTML = `
            <div class="escrow-card">
                <h4>Payment for ${esc(req.providerName)}</h4>
                <p style="font-size:0.8rem;color:var(--text-secondary)">${esc(req.category)} — ${esc(req.description).substring(0, 80)}${req.description.length > 80 ? '…' : ''}</p>
                <div class="escrow-amount">${formatCurrency(req.estimatedCost)}</div>
                <div class="escrow-steps">
                    <div class="escrow-step ${req.paymentStatus === 'pending' ? 'active' : 'done'}">Quote</div>
                    <div class="escrow-step ${req.paymentStatus === 'pending' ? 'active' : (req.paymentStatus === 'held' ? 'done' : '')}">Pay</div>
                    <div class="escrow-step ${req.paymentStatus === 'held' ? 'active' : (req.paymentStatus === 'released' ? 'done' : '')}">Held</div>
                    <div class="escrow-step ${req.paymentStatus === 'released' ? 'done' : ''}">Released</div>
                </div>
            </div>
            <p style="font-size:0.82rem;font-weight:600;margin-bottom:0.5rem">Select Payment Method</p>
            <div class="payment-options">
                <button class="payment-option selected" data-method="card" id="pay-opt-card">
                    <div class="payment-option-icon">💳</div>
                    <div class="payment-option-label">Credit / Debit Card</div>
                </button>
                <button class="payment-option" data-method="wallet" id="pay-opt-wallet">
                    <div class="payment-option-icon">👛</div>
                    <div class="payment-option-label">TradeConnect Wallet</div>
                </button>
            </div>
            <div class="anti-leakage-banner" style="margin-top:0.75rem">
                <span class="anti-leakage-icon">🛡️</span>
                <span><strong>Secure Escrow:</strong> Funds are held safely and only released when the job is completed to your satisfaction. Off-platform payments void all insurance coverage.</span>
            </div>
        `;

        footer.innerHTML = `
            <button class="btn btn-secondary" id="btn-escrow-cancel">Cancel</button>
            <button class="btn btn-primary" id="btn-escrow-confirm">Pay ${formatCurrency(req.estimatedCost)}</button>
        `;

        // Payment option selection
        body.querySelectorAll('.payment-option').forEach(opt => {
            opt.addEventListener('click', () => {
                body.querySelectorAll('.payment-option').forEach(o => o.classList.remove('selected'));
                opt.classList.add('selected');
            });
        });

        $('btn-escrow-cancel').addEventListener('click', () => $('modal-escrow-payment').classList.remove('open'));
        $('btn-escrow-confirm').addEventListener('click', () => processEscrowPayment(requestId));

        $('modal-escrow-payment').classList.add('open');
    }

    function processEscrowPayment(requestId) {
        const requests = getRequests();
        const idx = requests.findIndex(r => r.id === requestId);
        if (idx === -1) return;

        const selectedMethod = document.querySelector('.payment-option.selected');
        const method = selectedMethod ? selectedMethod.dataset.method : 'card';

        requests[idx].paymentStatus = 'held';
        requests[idx].paymentMethod = method;
        requests[idx].customerVerified = requests[idx].customerVerified || {};
        requests[idx].customerVerified.payment = true;
        setRequests(requests);

        $('modal-escrow-payment').classList.remove('open');
        showToast('Payment secured in escrow! Funds will be released upon job completion.', 'success');
        renderMyRequests();
        updateEmergencyButton();
    }

    function releaseEscrowPayment(requestId) {
        const requests = getRequests();
        const idx = requests.findIndex(r => r.id === requestId);
        if (idx === -1) return;

        requests[idx].paymentStatus = 'released';
        setRequests(requests);

        showToast('Payment released to provider. You can now leave a review!', 'success');
        renderMyRequests();
    }

    // ===== IN-APP MESSAGING =====
    function openMessaging(requestId) {
        messagingRequestId = requestId;
        const requests = getRequests();
        const req = requests.find(r => r.id === requestId);
        if (!req) return;

        const allMessages = getMessages();
        const reqMessages = allMessages.filter(m => m.requestId === requestId);

        renderMessageList(reqMessages);
        $('messaging-warning').style.display = 'none';
        $('message-input').value = '';
        $('modal-messaging').classList.add('open');

        // Scroll to bottom
        setTimeout(() => {
            const container = $('messages-container');
            container.scrollTop = container.scrollHeight;
        }, 100);
    }

    function renderMessageList(messages) {
        const container = $('messages-container');
        if (messages.length === 0) {
            container.innerHTML = `
                <div style="text-align:center;padding:2rem;color:var(--text-muted)">
                    <div style="font-size:2rem;margin-bottom:0.5rem">💬</div>
                    <p style="font-size:0.85rem">No messages yet. Start a conversation!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = messages.map(m => {
            const flagHtml = m.flagged
                ? `<div class="message-flag">⚠️ Suspicious content detected</div>`
                : '';
            return `
                <div class="message-bubble ${m.sender === 'customer' ? 'sent' : 'received'} ${m.flagged ? 'flagged' : ''}">
                    <div>${esc(m.text)}</div>
                    ${flagHtml}
                    <div class="message-time">${new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                </div>
            `;
        }).join('');
    }

    function sendMessage() {
        if (!messagingRequestId) return;
        const input = $('message-input');
        const text = Security.sanitizeInput(input.value.trim(), 500);
        if (!text) return;

        const isSuspicious = MessageScanner.scan(text);
        const message = {
            id: generateId(),
            requestId: messagingRequestId,
            sender: currentMode === 'customer' ? 'customer' : 'provider',
            text: text,
            flagged: isSuspicious,
            timestamp: new Date().toISOString()
        };

        const allMessages = getMessages();
        allMessages.push(message);
        setMessages(allMessages);

        if (isSuspicious) {
            $('messaging-warning').style.display = 'block';
            showToast('⚠️ Message flagged: Off-platform transactions void your insurance and dispute protection.', 'warning');
        }

        // Re-render
        const reqMessages = allMessages.filter(m => m.requestId === messagingRequestId);
        renderMessageList(reqMessages);
        input.value = '';

        // Scroll to bottom
        const container = $('messages-container');
        container.scrollTop = container.scrollHeight;

        // Simulate auto-reply after 2 seconds
        setTimeout(() => {
            if (!messagingRequestId) return;
            const replies = [
                "Thanks for your message! I'll get back to you shortly.",
                "Got it, I'll prepare everything we discussed.",
                "Sounds good! Looking forward to helping you with this.",
                "I'll be there at the scheduled time. See you then!",
                "Thank you for choosing TradeConnect. Happy to help!"
            ];
            const autoReply = {
                id: generateId(),
                requestId: messagingRequestId,
                sender: currentMode === 'customer' ? 'provider' : 'customer',
                text: replies[Math.floor(Math.random() * replies.length)],
                flagged: false,
                timestamp: new Date().toISOString()
            };
            const updatedMessages = getMessages();
            updatedMessages.push(autoReply);
            setMessages(updatedMessages);

            const filtered = updatedMessages.filter(m => m.requestId === messagingRequestId);
            renderMessageList(filtered);
            const c = $('messages-container');
            c.scrollTop = c.scrollHeight;
        }, 2000);
    }

    // ===== ARRIVAL CODE =====
    function showArrivalCode(requestId, role) {
        const requests = getRequests();
        const req = requests.find(r => r.id === requestId);
        if (!req) return;

        const body = $('arrival-code-body');
        const footer = $('arrival-code-footer');

        if (role === 'customer') {
            // Customer sees the code to give to the tradesman
            const digits = req.arrivalCode.split('');
            body.innerHTML = `
                <div class="arrival-code-display">
                    <p class="arrival-code-label">Share this code with your tradesman upon arrival:</p>
                    <div class="arrival-code-digits">
                        ${digits.map(d => `<div class="arrival-code-digit">${d}</div>`).join('')}
                    </div>
                    <p style="font-size:0.78rem;color:var(--text-muted);margin-top:1rem">
                        This code verifies the tradesman's identity and officially starts the job timer.
                    </p>
                </div>
            `;
            footer.innerHTML = `<button class="btn btn-primary" id="btn-arrival-done">Done</button>`;
            $('modal-arrival-code').classList.add('open');
            setTimeout(() => {
                $('btn-arrival-done').addEventListener('click', () => $('modal-arrival-code').classList.remove('open'));
            }, 50);
        } else {
            // Provider enters the code
            body.innerHTML = `
                <div class="arrival-code-entry">
                    <p class="arrival-code-label">Enter the 4-digit code from the customer:</p>
                    <div class="arrival-code-inputs">
                        <input type="text" class="arrival-code-input" maxlength="1" data-index="0" inputmode="numeric" autocomplete="off">
                        <input type="text" class="arrival-code-input" maxlength="1" data-index="1" inputmode="numeric" autocomplete="off">
                        <input type="text" class="arrival-code-input" maxlength="1" data-index="2" inputmode="numeric" autocomplete="off">
                        <input type="text" class="arrival-code-input" maxlength="1" data-index="3" inputmode="numeric" autocomplete="off">
                    </div>
                    <p id="arrival-code-error" style="font-size:0.78rem;color:var(--danger);display:none">Incorrect code. Please try again.</p>
                </div>
            `;
            footer.innerHTML = `
                <button class="btn btn-secondary" id="btn-arrival-cancel">Cancel</button>
                <button class="btn btn-primary" id="btn-arrival-verify">Verify & Start Job</button>
            `;
            $('modal-arrival-code').classList.add('open');

            // Auto-focus and auto-advance digit inputs
            setTimeout(() => {
                const inputs = document.querySelectorAll('.arrival-code-input');
                if (inputs[0]) inputs[0].focus();
                inputs.forEach((inp, i) => {
                    inp.addEventListener('input', () => {
                        inp.value = inp.value.replace(/[^0-9]/g, '');
                        if (inp.value && i < 3) inputs[i + 1].focus();
                    });
                    inp.addEventListener('keydown', (e) => {
                        if (e.key === 'Backspace' && !inp.value && i > 0) inputs[i - 1].focus();
                    });
                });
                $('btn-arrival-cancel').addEventListener('click', () => $('modal-arrival-code').classList.remove('open'));
                $('btn-arrival-verify').addEventListener('click', () => verifyArrivalCode(requestId));
            }, 50);
        }
    }

    function verifyArrivalCode(requestId) {
        const requests = getRequests();
        const req = requests.find(r => r.id === requestId);
        if (!req) return;

        const inputs = document.querySelectorAll('.arrival-code-input');
        const entered = Array.from(inputs).map(i => i.value).join('');

        if (entered === req.arrivalCode) {
            // Update request status to In Progress
            const idx = requests.findIndex(r => r.id === requestId);
            requests[idx].status = 'In Progress';
            setRequests(requests);

            $('modal-arrival-code').classList.remove('open');
            showToast('✅ Arrival verified! Job is now in progress.', 'success');
            renderDashboard();
        } else {
            $('arrival-code-error').style.display = 'block';
            document.querySelectorAll('.arrival-code-input').forEach(i => i.classList.add('error'));
            setTimeout(() => {
                document.querySelectorAll('.arrival-code-input').forEach(i => i.classList.remove('error'));
            }, 600);
        }
    }

    // ===== EMERGENCY / PANIC =====
    function openEmergencyModal() {
        $('modal-emergency').classList.add('open');
    }

    function handleEmergencySupport() {
        $('modal-emergency').classList.remove('open');
        showToast('🛡️ Platform support has been alerted. A team member will contact you shortly.', 'success');
    }

    function handleEmergencyLocation() {
        $('modal-emergency').classList.remove('open');
        showToast('📍 Your live location is being shared with platform support and emergency contacts.', 'success');
    }

    function updateEmergencyButton() {
        const requests = getRequests();
        const hasActiveJob = requests.some(r =>
            r.status === 'Accepted' || r.status === 'In Progress'
        );
        const container = $('emergency-btn-container');
        if (container) {
            container.style.display = hasActiveJob ? 'block' : 'none';
        }
    }

    // ===== UNSAFE SITUATION (Tradesman Safety) =====
    function openUnsafeReport(requestId) {
        unsafeReportRequestId = requestId;
        $('modal-unsafe').classList.add('open');
    }

    function handleUnsafeCancel(reason) {
        if (!unsafeReportRequestId) return;
        const requests = getRequests();
        const idx = requests.findIndex(r => r.id === unsafeReportRequestId);
        if (idx === -1) return;

        const reasonLabels = {
            location: 'Location is unsafe',
            misleading: 'Job description was misleading',
            harassment: 'Harassment or inappropriate behavior'
        };

        requests[idx].status = 'Cancelled';
        requests[idx].cancelledReason = reasonLabels[reason] || reason;
        requests[idx].cancelledBy = 'provider';
        requests[idx].noPenalty = true;

        // Release escrow back to customer if held
        if (requests[idx].paymentStatus === 'held') {
            requests[idx].paymentStatus = 'pending';
        }

        setRequests(requests);
        $('modal-unsafe').classList.remove('open');
        showToast('Job cancelled without penalty. Your safety report has been filed.', 'warning');
        renderDashboard();
        updateEmergencyButton();
    }

    // ===== INIT & EVENT BINDINGS =====
    function init() {
        initData();

        // Mode tabs
        $$('.nav-tab').forEach(tab => {
            tab.addEventListener('click', () => switchMode(tab.dataset.mode));
        });

        // Back buttons
        $('btn-back-categories').addEventListener('click', () => {
            if (selectedGroup) {
                showView('view-subcategories', 'customer-area');
                renderSubCategories();
            } else {
                showView('view-categories', 'customer-area');
                renderCategories();
            }
        });

        $('btn-back-groups').addEventListener('click', () => {
            showView('view-categories', 'customer-area');
            renderCategories();
        });

        $('btn-back-providers').addEventListener('click', () => {
            showView('view-providers', 'customer-area');
            renderProviders(selectedCategory);
        });

        $('btn-back-home').addEventListener('click', () => {
            showView('view-categories', 'customer-area');
            renderCategories();
        });

        // FAB
        $('fab-my-requests').addEventListener('click', () => {
            showView('view-my-requests', 'customer-area');
            renderMyRequests();
        });

        // Request form submit
        $('request-form').addEventListener('submit', (e) => {
            e.preventDefault();
            submitRequest();
        });

        // Provider form submit
        $('provider-profile-form').addEventListener('submit', (e) => {
            e.preventDefault();
            saveProviderProfile();
        });

        // Confirm modal
        $('btn-confirm-ok').addEventListener('click', () => {
            if (confirmCallback) confirmCallback();
            closeConfirm();
        });
        $('btn-confirm-cancel').addEventListener('click', closeConfirm);
        $('btn-confirm-close').addEventListener('click', closeConfirm);

        // Review modal
        $('btn-review-submit').addEventListener('click', submitReview);
        $('btn-review-cancel').addEventListener('click', () => $('modal-review').classList.remove('open'));
        $('btn-review-close').addEventListener('click', () => $('modal-review').classList.remove('open'));

        // Star rating
        $$('.star-btn').forEach(star => {
            star.addEventListener('click', () => {
                const val = parseInt(star.dataset.star);
                $$('.star-btn').forEach(s => {
                    s.classList.toggle('active', parseInt(s.dataset.star) <= val);
                });
                $('error-rating').textContent = '';
            });

            star.addEventListener('mouseenter', () => {
                const val = parseInt(star.dataset.star);
                $$('.star-btn').forEach(s => {
                    s.style.color = parseInt(s.dataset.star) <= val ? '#fbbf24' : '';
                });
            });
        });

        $('star-rating-input').addEventListener('mouseleave', () => {
            $$('.star-btn').forEach(s => {
                if (!s.classList.contains('active')) s.style.color = '';
            });
        });

        // Detail modal close
        $('btn-detail-close').addEventListener('click', () => $('modal-request-detail').classList.remove('open'));

        // Safety feature modal close buttons
        $('btn-escrow-close').addEventListener('click', () => $('modal-escrow-payment').classList.remove('open'));
        $('btn-messaging-close').addEventListener('click', () => {
            $('modal-messaging').classList.remove('open');
            messagingRequestId = null;
        });
        $('btn-emergency-close').addEventListener('click', () => $('modal-emergency').classList.remove('open'));
        $('btn-unsafe-close').addEventListener('click', () => $('modal-unsafe').classList.remove('open'));
        $('btn-arrival-close').addEventListener('click', () => $('modal-arrival-code').classList.remove('open'));

        // Emergency button
        $('btn-emergency').addEventListener('click', openEmergencyModal);
        $('btn-emergency-support').addEventListener('click', handleEmergencySupport);
        $('btn-emergency-location').addEventListener('click', handleEmergencyLocation);

        // Unsafe situation options
        $$('#unsafe-options .unsafe-option').forEach(opt => {
            opt.addEventListener('click', () => handleUnsafeCancel(opt.dataset.reason));
        });

        // Messaging send button + enter key
        $('btn-send-message').addEventListener('click', sendMessage);
        $('message-input').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') sendMessage();
        });

        // Filter tabs (My Requests)
        $$('.requests-tab').forEach(tab => {
            tab.addEventListener('click', () => renderMyRequests(tab.dataset.filter));
        });

        // Dashboard tabs
        $$('.dash-tab').forEach(tab => {
            tab.addEventListener('click', () => switchDashTab(tab.dataset.dtab));
        });

        // Close modals on overlay click
        $$('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) overlay.classList.remove('open');
            });
        });

        // Map buttons
        $('btn-locate-me').addEventListener('click', locateUser);
        $('btn-toggle-map-size').addEventListener('click', toggleMapSize);

        // Render initial view
        switchMode('customer');
        updateEmergencyButton();

        // Initialize Leaflet map (after DOM is visible)
        setTimeout(initMap, 100);
    }

    // Start the app
    document.addEventListener('DOMContentLoaded', init);

    // ===== PWA SERVICE WORKER REGISTRATION =====
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js')
                .then((reg) => console.log('[PWA] Service Worker registered, scope:', reg.scope))
                .catch((err) => console.log('[PWA] Service Worker registration failed:', err));
        });
    }
})();

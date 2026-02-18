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
    // Reviews now stored in DB — these localStorage helpers removed
    function getMyProvider() { return DB.get('myProvider'); }
    function setMyProvider(p) { DB.set('myProvider', p); }
    function getMessages() { return DB.get('messages') || []; }
    function setMessages(m) { DB.set('messages', m); }

    // ===== STATE =====
    let currentMode = 'customer';
    let selectedGroup = null;
    let selectedCategory = null;
    let selectedProvider = null;
    // Review state
    let reviewingJobId = null;
    let reviewingWouldHireAgain = null;
    let reviewPhotos = [null, null, null];
    let reviewsDisplayUserId = null;
    let reviewsDisplaySort = 'recent';
    // Background check state
    let bgCheckDocs = { police: null, employment: null, credit: null };
    let confirmCallback = null;
    let map = null;
    let mapMarkers = [];
    let mapFilter = 'all';
    let userLocationMarker = null;
    let mapExpanded = false;
    let messagingRequestId = null; // legacy (kept for old request-based modal)
    let chatJobId = null;          // current job chat thread
    let chatPollInterval = null;   // polling interval handle
    let chatMyId = null;           // current user's id in the chat
    let chatIsArchived = false;    // whether chat is read-only
    let unsafeReportRequestId = null;

    // ===== TERMS & FLAGGING STATE =====
    let termsSessionReminderShown = false;
    let quoteSessionReminderShown = false;
    const CURRENT_TERMS_VERSION_CLIENT = '2.0';

    // ===== SAFETY FEATURE STATE =====
    let trackingMap = null;
    let trackingInterval = null;
    let trackingProviderMarker = null;
    let trackingJobMarker = null;
    let providerLocationInterval = null;
    let trackingJobId = null;
    let emergencyActiveJobId = null;

    // ===== AUTH STATE =====
    const API_BASE = 'http://localhost:5000/api';
    let authToken = null;
    let authUser = null;

    // ===== AUTH MODULE =====
    const Auth = Object.freeze({
        saveToken(token) {
            DB.set('authToken', token);
            authToken = token;
        },

        getToken() {
            if (authToken) return authToken;
            authToken = DB.get('authToken');
            return authToken;
        },

        clearToken() {
            DB.remove('authToken');
            authToken = null;
            authUser = null;
        },

        isLoggedIn() {
            return !!this.getToken();
        },

        decodeToken(token) {
            try {
                const payload = token.split('.')[1];
                return JSON.parse(atob(payload));
            } catch {
                return null;
            }
        },

        async apiCall(endpoint, options = {}) {
            const headers = { 'Content-Type': 'application/json' };
            const token = this.getToken();
            if (token) headers['Authorization'] = 'Bearer ' + token;

            const res = await fetch(API_BASE + endpoint, {
                ...options,
                headers: { ...headers, ...options.headers }
            });
            const data = await res.json();
            if (!res.ok) {
                const err = new Error(data.message || 'Request failed');
                err.status = res.status;
                err.field = data.field;
                err.blocked = data.blocked || false;
                err.severity = data.severity || null;
                throw err;
            }
            return data;
        },

        async signup(email, password, confirmPassword, userType, termsAccepted) {
            const data = await this.apiCall('/auth/signup', {
                method: 'POST',
                body: JSON.stringify({ email, password, confirmPassword, userType, termsAccepted })
            });
            this.saveToken(data.token);
            authUser = data.user;
            return data;
        },

        async login(email, password) {
            const data = await this.apiCall('/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password })
            });
            this.saveToken(data.token);
            authUser = data.user;
            return data;
        },

        logout() {
            this.clearToken();
        }
    });

    // ===== AUTH VALIDATION =====
    function isStrongPassword(str) {
        return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(str);
    }

    function showAuthView(viewId) {
        $('auth-area').classList.remove('hidden');
        $('customer-area').classList.add('hidden');
        $('provider-area').classList.add('hidden');
        $('nav-tabs').style.display = 'none';
        $('btn-logout').style.display = 'none';

        $('auth-area').querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        const target = $(viewId);
        if (target) target.classList.add('active');
    }

    function hideAuthViews() {
        $('auth-area').classList.add('hidden');
        $('nav-tabs').style.display = '';
        $('btn-logout').style.display = 'inline-flex';
    }

    function clearAuthErrors() {
        ['error-login-email', 'error-login-password', 'error-login-general',
         'error-signup-email', 'error-signup-password', 'error-signup-confirm', 'error-signup-general', 'error-signup-terms']
            .forEach(id => { const el = $(id); if (el) el.textContent = ''; });
    }

    function validateLoginForm() {
        let valid = true;
        const email = $('login-email').value.trim();
        const password = $('login-password').value;

        $('error-login-email').textContent = '';
        $('error-login-password').textContent = '';
        $('error-login-general').textContent = '';

        if (!email || !Security.isValidEmail(email)) {
            $('error-login-email').textContent = 'Please enter a valid email address';
            valid = false;
        }
        if (!password) {
            $('error-login-password').textContent = 'Password is required';
            valid = false;
        }
        return valid;
    }

    function validateSignupForm() {
        let valid = true;
        const email = $('signup-email').value.trim();
        const password = $('signup-password').value;
        const confirm = $('signup-confirm').value;

        ['error-signup-email', 'error-signup-password', 'error-signup-confirm', 'error-signup-general']
            .forEach(id => $(id).textContent = '');

        if (!email || !Security.isValidEmail(email)) {
            $('error-signup-email').textContent = 'Please enter a valid email address';
            valid = false;
        }
        if (!isStrongPassword(password)) {
            $('error-signup-password').textContent = 'Min 8 characters with 1 uppercase letter and 1 number';
            valid = false;
        }
        if (password !== confirm) {
            $('error-signup-confirm').textContent = 'Passwords do not match';
            valid = false;
        }
        return valid;
    }

    function onAuthSuccess() {
        hideAuthViews();
        clearAuthErrors();
        updateNavUserDisplay();

        if (authUser.userType === 'admin') {
            // Hide nav tabs for admin
            $('nav-tabs').style.display = 'none';
            $('customer-area').classList.add('hidden');
            $('provider-area').classList.add('hidden');
            $('admin-area').classList.remove('hidden');
            loadAdminDashboard();
        } else {
            $('admin-area').classList.add('hidden');
            // Check terms version before routing to dashboard
            if (authUser.termsAcceptedVersion && authUser.termsAcceptedVersion !== CURRENT_TERMS_VERSION_CLIENT) {
                showTermsUpdateModal();
            } else {
                checkAndShowSuspensionBanner();
                showSafetyStrip();
                switchMode(authUser.userType);
            }
        }

        showToast('Welcome to TradeConnect!');
    }

    // ===== NAV USER DISPLAY =====

    function updateNavUserDisplay() {
        const infoEl = $('nav-user-info');
        const bellEl = $('nav-notification-bell');
        if (!authUser) {
            if (infoEl) infoEl.style.display = 'none';
            if (bellEl) bellEl.style.display = 'none';
            return;
        }
        if (infoEl) {
            infoEl.style.display = '';
            const nameEl = $('nav-user-name');
            const typeEl = $('nav-user-type');
            if (nameEl) nameEl.textContent = authUser.email ? authUser.email.split('@')[0] : '';
            if (typeEl) typeEl.textContent = authUser.userType || '';
        }
        if (bellEl && authUser.userType !== 'admin') {
            bellEl.style.display = '';
        }
    }

    function checkAndShowSuspensionBanner() {
        const bannerC = $('suspension-banner');
        const bannerP = $('suspension-banner-provider');
        if (bannerC) bannerC.style.display = (authUser && authUser.isSuspended) ? '' : 'none';
        if (bannerP) bannerP.style.display = (authUser && authUser.isSuspended) ? '' : 'none';
    }

    function showTermsUpdateModal() {
        const modal = $('modal-terms-update');
        if (modal) modal.classList.add('open');
    }

    async function acceptTermsUpdate() {
        try {
            await Auth.apiCall('/terms/accept', { method: 'PUT' });
            if (authUser) authUser.termsAcceptedVersion = CURRENT_TERMS_VERSION_CLIENT;
            const modal = $('modal-terms-update');
            if (modal) modal.classList.remove('open');
            checkAndShowSuspensionBanner();
            showSafetyStrip();
            switchMode(authUser.userType);
        } catch (err) {
            showToast(err.message || 'Failed to accept terms', 'error');
        }
    }

    function showTermsReminderModal() {
        return new Promise(function (resolve) {
            const modal = $('modal-terms-reminder');
            if (!modal) { resolve(); return; }
            modal.classList.add('open');
            var btn = $('btn-reminder-ok');
            function handleOk() {
                modal.classList.remove('open');
                btn.removeEventListener('click', handleOk);
                resolve();
            }
            if (btn) btn.addEventListener('click', handleOk);
        });
    }

    function showSafetyStrip() {
        const strip = $('safety-strip');
        if (strip && authUser && authUser.userType !== 'admin') {
            strip.style.display = '';
        }
    }

    function showSkeletonLoaders(containerId, count) {
        count = count || 3;
        var container = $(containerId);
        if (!container) return;
        var html = '';
        for (var i = 0; i < count; i++) {
            html += '<div class="skeleton-card">' +
                '<div class="skeleton-line skeleton-line-wide"></div>' +
                '<div class="skeleton-line skeleton-line-medium"></div>' +
                '<div class="skeleton-line skeleton-line-short"></div>' +
            '</div>';
        }
        container.innerHTML = html;
    }

    function renderTrustBadge(profile) {
        var score = 0;
        var v = profile.verification || {};
        if (v.idVerified || profile.idVerified) score++;
        if (v.backgroundChecked || profile.backgroundChecked) score++;
        if ((profile.certifications && profile.certifications.length > 0) || (v.licensed)) score++;
        if ((profile.rating || 0) >= 4) score++;
        if ((profile.reviewCount || 0) >= 10) score++;
        var label, color;
        if (score >= 5) { label = '✓ Highly Trusted'; color = '#065f46'; }
        else if (score >= 3) { label = '✓ Trusted'; color = '#1e40af'; }
        else if (score >= 2) { label = '✓ Verified'; color = '#6b21a8'; }
        else { label = '✓ New'; color = '#64748b'; }
        return '<span class="trust-badge" style="color:' + color + ';border-color:' + color + '">' + label + '</span>';
    }

    function renderProfileCompletion(profile, userType) {
        var bar = $('profile-completion-bar');
        if (!bar) return;
        var fields = [];
        var missing = [];
        if (userType === 'provider') {
            fields = [
                { key: 'fullName', label: 'Full name' },
                { key: 'phone', label: 'Phone number' },
                { key: 'profilePicture', label: 'Profile photo' },
                { key: 'bio', label: 'Bio' },
                { key: 'categories', label: 'Service categories', isArray: true },
                { key: 'serviceAreas', label: 'Service areas', isArray: true }
            ];
        } else {
            fields = [
                { key: 'fullName', label: 'Full name' },
                { key: 'phone', label: 'Phone number' },
                { key: 'profilePicture', label: 'Profile photo' },
                { key: 'address', label: 'Address', isObj: true }
            ];
        }
        var done = 0;
        fields.forEach(function (f) {
            var val = profile[f.key];
            if (f.isArray ? (val && val.length > 0) : f.isObj ? (val && val.street) : !!val) {
                done++;
            } else {
                missing.push(f.label);
            }
        });
        var pct = Math.round((done / fields.length) * 100);
        if (pct === 100) { bar.style.display = 'none'; return; }
        bar.style.display = '';
        var pctEl = $('profile-completion-pct');
        var fillEl = $('profile-completion-fill');
        var hintEl = $('profile-completion-hint');
        if (pctEl) pctEl.textContent = pct + '%';
        if (fillEl) fillEl.style.width = pct + '%';
        if (hintEl) hintEl.textContent = missing.length > 0 ? 'Next: Add your ' + missing[0].toLowerCase() : '';
    }

    // ===== CUSTOMER PROFILE =====
    let customerProfilePictureData = '';

    async function renderCustomerProfile() {
        // Pre-fill email from auth
        $('cp-email').value = authUser ? authUser.email : '';

        try {
            const data = await Auth.apiCall('/customer/profile');
            const p = data.profile;

            // Fill form fields
            $('cp-fullname').value = p.fullName || '';
            $('cp-phone').value = p.phone || '';
            $('cp-email').value = p.email || '';
            $('cp-street').value = (p.address && p.address.street) || '';
            $('cp-suburb').value = (p.address && p.address.suburb) || '';
            $('cp-city').value = (p.address && p.address.city) || '';
            $('cp-province').value = (p.address && p.address.province) || '';
            $('cp-postalcode').value = (p.address && p.address.postalCode) || '';
            $('cp-country').value = (p.address && p.address.country) || 'South Africa';

            // Profile picture
            customerProfilePictureData = p.profilePicture || '';
            updateProfilePicturePreview();

            // Update display card
            updateProfileDisplayCard(p);
        } catch (err) {
            if (err.status === 401) {
                Auth.clearToken();
                showAuthView('view-login');
                return;
            }
            showToast('Could not load profile', 'error');
        }
    }

    function updateProfileDisplayCard(profile) {
        const name = profile.fullName || 'Your Name';
        const email = profile.email || (authUser ? authUser.email : '');
        const phone = profile.phone || '';

        $('profile-display-name').textContent = name;
        $('profile-display-email').textContent = email;
        $('profile-display-phone').textContent = phone;

        // Avatar
        const avatarEl = $('profile-avatar-display');
        if (profile.profilePicture) {
            avatarEl.innerHTML = '<img src="' + esc(profile.profilePicture) + '" alt="Profile">';
        } else {
            const initials = name.split(' ').map(w => w[0] || '').join('').toUpperCase().slice(0, 2);
            if (initials && initials !== 'YN') {
                avatarEl.innerHTML = '<span style="font-size:1.5rem;font-weight:700">' + esc(initials) + '</span>';
            } else {
                avatarEl.innerHTML = '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
            }
        }
    }

    function updateProfilePicturePreview() {
        const preview = $('profile-picture-preview');
        const removeBtn = $('btn-remove-picture');

        if (customerProfilePictureData) {
            preview.innerHTML = '<img src="' + customerProfilePictureData + '" alt="Preview">';
            preview.classList.add('has-image');
            removeBtn.style.display = 'inline-flex';
        } else {
            preview.innerHTML = '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>';
            preview.classList.remove('has-image');
            removeBtn.style.display = 'none';
        }
    }

    function handleProfilePictureSelect(file) {
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            $('error-cp-picture').textContent = 'Please select an image file';
            return;
        }

        // Validate file size (max 500KB)
        if (file.size > 500 * 1024) {
            $('error-cp-picture').textContent = 'Image must be under 500KB';
            return;
        }

        $('error-cp-picture').textContent = '';

        const reader = new FileReader();
        reader.onload = function (e) {
            customerProfilePictureData = e.target.result;
            updateProfilePicturePreview();
        };
        reader.readAsDataURL(file);
    }

    function validateCustomerProfileForm() {
        const form = $('customer-profile-form');
        clearErrors(form);
        let valid = true;

        const fullName = $('cp-fullname').value.trim();
        const phone = $('cp-phone').value.trim();
        const street = $('cp-street').value.trim();
        const city = $('cp-city').value.trim();
        const province = $('cp-province').value;
        const postalCode = $('cp-postalcode').value.trim();

        if (!fullName) {
            showFieldError('cp-fullname', 'error-cp-fullname', 'Full name is required');
            valid = false;
        }

        if (!phone) {
            showFieldError('cp-phone', 'error-cp-phone', 'Phone number is required');
            valid = false;
        } else if (!Security.isValidPhone(phone)) {
            showFieldError('cp-phone', 'error-cp-phone', 'Please enter a valid phone number');
            valid = false;
        }

        if (!street) {
            showFieldError('cp-street', 'error-cp-street', 'Street address is required');
            valid = false;
        }

        if (!city) {
            showFieldError('cp-city', 'error-cp-city', 'City is required');
            valid = false;
        }

        if (!province) {
            showFieldError('cp-province', 'error-cp-province', 'Province is required');
            valid = false;
        }

        if (!postalCode) {
            showFieldError('cp-postalcode', 'error-cp-postalcode', 'Postal code is required');
            valid = false;
        }

        return valid;
    }

    async function saveCustomerProfile() {
        if (!validateCustomerProfileForm()) return;

        const btn = $('btn-save-customer-profile');
        btn.disabled = true;
        btn.textContent = 'Saving...';

        const profileData = {
            fullName: Security.sanitizeInput($('cp-fullname').value.trim(), 100),
            phone: Security.sanitizeInput($('cp-phone').value.trim(), 20),
            profilePicture: customerProfilePictureData,
            address: {
                street: Security.sanitizeInput($('cp-street').value.trim(), 200),
                suburb: Security.sanitizeInput($('cp-suburb').value.trim(), 100),
                city: Security.sanitizeInput($('cp-city').value.trim(), 100),
                province: $('cp-province').value,
                postalCode: Security.sanitizeInput($('cp-postalcode').value.trim(), 10),
                country: Security.sanitizeInput($('cp-country').value.trim(), 100) || 'South Africa'
            }
        };

        try {
            const data = await Auth.apiCall('/customer/profile', {
                method: 'PUT',
                body: JSON.stringify(profileData)
            });

            updateProfileDisplayCard(data.profile);
            showToast('Profile saved successfully!');
        } catch (err) {
            if (err.status === 401) {
                Auth.clearToken();
                showAuthView('view-login');
                return;
            }
            if (err.field) {
                const fieldMap = {
                    fullName: ['cp-fullname', 'error-cp-fullname'],
                    phone: ['cp-phone', 'error-cp-phone'],
                    street: ['cp-street', 'error-cp-street'],
                    city: ['cp-city', 'error-cp-city'],
                    province: ['cp-province', 'error-cp-province'],
                    postalCode: ['cp-postalcode', 'error-cp-postalcode'],
                    profilePicture: [null, 'error-cp-picture']
                };
                const mapping = fieldMap[err.field];
                if (mapping) {
                    if (mapping[0]) showFieldError(mapping[0], mapping[1], err.message);
                    else $(mapping[1]).textContent = err.message;
                    return;
                }
            }
            showToast(err.message || 'Failed to save profile', 'error');
        } finally {
            btn.disabled = false;
            btn.textContent = 'Save Profile';
        }
    }

    // ===== PROVIDER PROFILE =====
    let providerProfilePictureData = '';
    let providerServiceAreas = [];
    let providerCertifications = [];
    let providerEditMode = false;

    function renderProviderSetupForm(profile) {
        // Pre-fill email
        $('provider-email').value = authUser ? authUser.email : '';

        if (profile) {
            $('provider-name').value = profile.fullName || '';
            $('provider-phone').value = profile.phone || '';
            $('provider-business').value = profile.businessName || '';
            $('provider-specialty').value = profile.tradeSpecialty || '';
            $('provider-experience').value = profile.yearsExperience || '';
            $('provider-callout').value = profile.calloutFee || '';
            $('provider-bio').value = profile.bio || '';

            providerProfilePictureData = profile.profilePicture || '';
            providerServiceAreas = profile.serviceAreas || [];
            providerCertifications = (profile.certifications || []).map(c => ({
                name: c.name || '',
                fileData: c.fileData || '',
                fileType: c.fileType || '',
                issueDate: c.issueDate ? c.issueDate.split('T')[0] : '',
                expiryDate: c.expiryDate ? c.expiryDate.split('T')[0] : '',
                status: c.status || 'Pending Verification'
            }));

            // Check categories
            $$('#provider-categories .checkbox-item').forEach(item => {
                const cb = item.querySelector('input');
                const checked = profile.categories && profile.categories.includes(cb.value);
                cb.checked = checked;
                item.classList.toggle('checked', checked);
            });
        } else {
            providerProfilePictureData = '';
            providerServiceAreas = [];
            providerCertifications = [];
        }

        updateProviderPicturePreview();
        renderServiceAreaTags();
        renderCertificationEntries();
    }

    async function loadProviderProfile() {
        try {
            const data = await Auth.apiCall('/provider/profile');
            return data.profile;
        } catch (err) {
            if (err.status === 401) {
                Auth.clearToken();
                showAuthView('view-login');
            }
            return null;
        }
    }

    function updateProviderPicturePreview() {
        const preview = $('provider-picture-preview');
        const removeBtn = $('btn-remove-provider-picture');

        if (providerProfilePictureData) {
            preview.innerHTML = '<img src="' + providerProfilePictureData + '" alt="Preview">';
            preview.classList.add('has-image');
            removeBtn.style.display = 'inline-flex';
        } else {
            preview.innerHTML = '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>';
            preview.classList.remove('has-image');
            removeBtn.style.display = 'none';
        }
    }

    function handleProviderPictureSelect(file) {
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            $('error-provider-picture').textContent = 'Please select an image file';
            return;
        }
        if (file.size > 500 * 1024) {
            $('error-provider-picture').textContent = 'Image must be under 500KB';
            return;
        }
        $('error-provider-picture').textContent = '';
        const reader = new FileReader();
        reader.onload = function (e) {
            providerProfilePictureData = e.target.result;
            updateProviderPicturePreview();
        };
        reader.readAsDataURL(file);
    }

    // Service area tag management
    function renderServiceAreaTags() {
        const container = $('service-area-tags');
        container.innerHTML = providerServiceAreas.map((area, i) =>
            '<span class="service-area-tag">' + esc(area) +
            '<button type="button" data-idx="' + i + '" title="Remove">&times;</button></span>'
        ).join('');

        container.querySelectorAll('button').forEach(btn => {
            btn.addEventListener('click', () => {
                providerServiceAreas.splice(parseInt(btn.dataset.idx), 1);
                renderServiceAreaTags();
            });
        });
    }

    function addServiceArea() {
        const input = $('service-area-input');
        const area = input.value.trim();
        if (!area) return;
        if (providerServiceAreas.length >= 20) {
            showToast('Maximum 20 service areas', 'warning');
            return;
        }
        if (!providerServiceAreas.includes(area)) {
            providerServiceAreas.push(area);
            renderServiceAreaTags();
        }
        input.value = '';
        input.focus();
    }

    // Certification entry management
    function renderCertificationEntries() {
        const container = $('cert-list');
        container.innerHTML = providerCertifications.map((cert, i) =>
            '<div class="cert-item" data-cert-idx="' + i + '">' +
                '<div class="cert-item-header">' +
                    '<strong>Certification #' + (i + 1) + '</strong>' +
                    '<button type="button" class="cert-remove-btn" data-idx="' + i + '" title="Remove">' +
                        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
                    '</button>' +
                '</div>' +
                '<div class="form-group">' +
                    '<label>Certification Name <span class="required">*</span></label>' +
                    '<input type="text" class="cert-name" value="' + esc(cert.name) + '" placeholder="e.g. Master Plumber License" maxlength="150">' +
                '</div>' +
                '<div class="form-group">' +
                    '<label>Upload Document (PDF or Image)</label>' +
                    '<input type="file" class="cert-file" accept="image/*,.pdf" style="font-size:0.85rem">' +
                    '<div class="cert-file-info' + (cert.fileData ? ' attached' : '') + '">' +
                        (cert.fileData ? 'File attached' : 'No file uploaded') +
                    '</div>' +
                '</div>' +
                '<div class="form-row">' +
                    '<div class="form-group">' +
                        '<label>Issue Date</label>' +
                        '<input type="date" class="cert-issue" value="' + (cert.issueDate || '') + '">' +
                    '</div>' +
                    '<div class="form-group">' +
                        '<label>Expiry Date</label>' +
                        '<input type="date" class="cert-expiry" value="' + (cert.expiryDate || '') + '">' +
                    '</div>' +
                '</div>' +
            '</div>'
        ).join('');

        // Wire up remove buttons
        container.querySelectorAll('.cert-remove-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                providerCertifications.splice(parseInt(btn.dataset.idx), 1);
                renderCertificationEntries();
            });
        });

        // Wire up file inputs
        container.querySelectorAll('.cert-file').forEach((input, i) => {
            input.addEventListener('change', (e) => {
                if (e.target.files && e.target.files[0]) {
                    handleCertFileSelect(i, e.target.files[0]);
                }
            });
        });

        // Wire up name/date changes to sync back to state
        container.querySelectorAll('.cert-item').forEach((item, i) => {
            const nameInput = item.querySelector('.cert-name');
            const issueInput = item.querySelector('.cert-issue');
            const expiryInput = item.querySelector('.cert-expiry');

            nameInput.addEventListener('input', () => { providerCertifications[i].name = nameInput.value; });
            issueInput.addEventListener('change', () => { providerCertifications[i].issueDate = issueInput.value; });
            expiryInput.addEventListener('change', () => { providerCertifications[i].expiryDate = expiryInput.value; });
        });
    }

    function addCertificationEntry() {
        if (providerCertifications.length >= 10) {
            showToast('Maximum 10 certifications', 'warning');
            return;
        }
        providerCertifications.push({
            name: '', fileData: '', fileType: '',
            issueDate: '', expiryDate: '', status: 'Pending Verification'
        });
        renderCertificationEntries();
    }

    function handleCertFileSelect(index, file) {
        if (!file) return;
        const isImage = file.type.startsWith('image/');
        const isPDF = file.type === 'application/pdf';

        if (!isImage && !isPDF) {
            showToast('Please upload an image or PDF file', 'warning');
            return;
        }
        if (file.size > 1024 * 1024) {
            showToast('Certification file must be under 1MB', 'warning');
            return;
        }

        const reader = new FileReader();
        reader.onload = function (e) {
            providerCertifications[index].fileData = e.target.result;
            providerCertifications[index].fileType = file.type;
            // Update the info text
            const item = $$('.cert-item')[index];
            if (item) {
                const info = item.querySelector('.cert-file-info');
                info.textContent = 'File attached';
                info.classList.add('attached');
            }
        };
        reader.readAsDataURL(file);
    }

    function validateProviderProfileForm() {
        const form = $('provider-profile-form');
        clearErrors(form);
        let valid = true;

        const name = $('provider-name').value.trim();
        const phone = $('provider-phone').value.trim();
        const callout = $('provider-callout').value;
        const bio = $('provider-bio').value.trim();
        const cats = [...$('provider-categories').querySelectorAll('input:checked')].map(c => c.value);

        if (!name) {
            showFieldError('provider-name', 'error-provider-name', 'Full name is required');
            valid = false;
        }
        if (!phone) {
            showFieldError('provider-phone', 'error-provider-phone', 'Phone number is required');
            valid = false;
        } else if (!Security.isValidPhone(phone)) {
            showFieldError('provider-phone', 'error-provider-phone', 'Please enter a valid phone number');
            valid = false;
        }
        if (cats.length === 0) {
            $('error-provider-categories').textContent = 'Select at least one service category';
            valid = false;
        }
        if (!callout || Number(callout) < 0) {
            showFieldError('provider-callout', 'error-provider-callout', 'Callout fee must be a positive number');
            valid = false;
        }
        if (!bio) {
            showFieldError('provider-bio', 'error-provider-bio', 'Bio/description is required');
            valid = false;
        }

        // Validate cert names
        for (let i = 0; i < providerCertifications.length; i++) {
            if (!providerCertifications[i].name.trim()) {
                $('error-provider-certs').textContent = 'All certifications must have a name';
                valid = false;
                break;
            }
        }

        return valid;
    }

    async function saveProviderProfileToAPI() {
        if (!validateProviderProfileForm()) return;

        const btn = $('btn-save-profile');
        btn.disabled = true;
        btn.textContent = 'Saving...';

        // Sync cert names/dates from DOM before saving
        $$('.cert-item').forEach((item, i) => {
            if (providerCertifications[i]) {
                providerCertifications[i].name = item.querySelector('.cert-name').value;
                providerCertifications[i].issueDate = item.querySelector('.cert-issue').value;
                providerCertifications[i].expiryDate = item.querySelector('.cert-expiry').value;
            }
        });

        const cats = [...$('provider-categories').querySelectorAll('input:checked')].map(c => c.value);

        const profileData = {
            fullName: Security.sanitizeInput($('provider-name').value.trim(), 100),
            phone: Security.sanitizeInput($('provider-phone').value.trim(), 20),
            profilePicture: providerProfilePictureData,
            businessName: Security.sanitizeInput($('provider-business').value.trim(), 150),
            tradeSpecialty: $('provider-specialty').value,
            yearsExperience: parseInt($('provider-experience').value) || 0,
            calloutFee: parseFloat($('provider-callout').value) || 0,
            serviceAreas: providerServiceAreas,
            bio: Security.sanitizeInput($('provider-bio').value.trim(), 2000),
            categories: cats,
            available: true,
            certifications: providerCertifications.filter(c => c.name.trim())
        };

        try {
            const data = await Auth.apiCall('/provider/profile', {
                method: 'PUT',
                body: JSON.stringify(profileData)
            });

            // Also update localStorage for local rendering compatibility
            const localProvider = {
                id: authUser.id,
                name: profileData.fullName,
                email: authUser.email,
                phone: profileData.phone,
                categories: profileData.categories,
                rate: profileData.calloutFee,
                bio: profileData.bio,
                rating: data.profile.rating || 0,
                reviewCount: data.profile.reviewCount || 0,
                available: profileData.available,
                businessName: profileData.businessName,
                tradeSpecialty: profileData.tradeSpecialty,
                yearsExperience: profileData.yearsExperience,
                profilePicture: profileData.profilePicture,
                certifications: data.profile.certifications,
                avgResponseTime: data.profile.avgResponseTime,
                serviceAreas: profileData.serviceAreas
            };

            setMyProvider(localProvider);

            // Update global providers list
            const providers = getProviders();
            const idx = providers.findIndex(p => p.id === authUser.id);
            if (idx >= 0) {
                providers[idx] = { ...providers[idx], ...localProvider };
            } else {
                providers.push(localProvider);
            }
            setProviders(providers);

            showView('view-provider-dashboard', 'provider-area');
            renderProviderDashboard();
            loadRatingStatus();
            loadBackgroundCheckStatus();
            showToast('Profile saved successfully!');
        } catch (err) {
            if (err.status === 401) {
                Auth.clearToken();
                showAuthView('view-login');
                return;
            }
            if (err.field) {
                const fieldMap = {
                    fullName: ['provider-name', 'error-provider-name'],
                    phone: ['provider-phone', 'error-provider-phone'],
                    calloutFee: ['provider-callout', 'error-provider-callout'],
                    bio: ['provider-bio', 'error-provider-bio'],
                    categories: [null, 'error-provider-categories'],
                    certifications: [null, 'error-provider-certs'],
                    profilePicture: [null, 'error-provider-picture']
                };
                const mapping = fieldMap[err.field];
                if (mapping) {
                    if (mapping[0]) showFieldError(mapping[0], mapping[1], err.message);
                    else $(mapping[1]).textContent = err.message;
                    return;
                }
            }
            showToast(err.message || 'Failed to save profile', 'error');
        } finally {
            btn.disabled = false;
            btn.textContent = providerEditMode ? 'Save Changes' : 'Create Profile & Start';
        }
    }

    function renderCertificationBadges(certifications) {
        const container = $('provider-cert-badges');
        if (!certifications || certifications.length === 0) {
            container.innerHTML = '<span style="font-size:0.82rem;color:var(--text-muted)">No certifications added</span>';
            return;
        }

        container.innerHTML = certifications.map(cert => {
            let badgeClass = 'pending';
            let icon = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';

            if (cert.status === 'Verified') {
                badgeClass = 'verified';
                icon = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>';
            } else if (cert.status === 'Expired') {
                badgeClass = 'expired';
                icon = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>';
            }

            return '<span class="cert-badge ' + badgeClass + '">' + icon + ' ' + esc(cert.name) + '</span>';
        }).join('');
    }

    function renderProviderResponseTime(avgResponseTime) {
        const container = $('provider-response-time');
        container.innerHTML =
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>' +
            'Avg Response: <span class="response-time-value">' + esc(avgResponseTime || 'N/A') + '</span>';
    }

    // ===== ID VERIFICATION =====
    let verificationFileData = {
        idFront: { data: '', type: '' },
        idBack: { data: '', type: '' },
        selfie: { data: '', type: '' },
        proofOfAddress: { data: '', type: '' }
    };
    let currentVerificationStatus = 'Not Verified';
    let currentAdminFilter = 'all';
    let adminVerifications = [];
    let currentReviewId = null;

    function resetVerificationFileData() {
        verificationFileData = {
            idFront: { data: '', type: '' },
            idBack: { data: '', type: '' },
            selfie: { data: '', type: '' },
            proofOfAddress: { data: '', type: '' }
        };
    }

    async function loadVerificationStatus() {
        try {
            const data = await Auth.apiCall('/provider/verification/status');
            currentVerificationStatus = data.verification.status;
            return data.verification;
        } catch (err) {
            console.error('[Verification] Load status error:', err.message);
            currentVerificationStatus = 'Not Verified';
            return null;
        }
    }

    function renderVerificationBadgeInDashboard(status) {
        const headerEl = $('provider-dashboard-header');
        if (!headerEl) return;

        // Remove existing badge
        const existing = headerEl.querySelector('.id-verification-badge');
        if (existing) existing.remove();

        let badgeClass = 'badge-not-verified';
        let label = 'Not Verified';
        let icon = '○';

        if (status === 'Pending Review') {
            badgeClass = 'badge-pending';
            label = 'Pending Review';
            icon = '⏳';
        } else if (status === 'Verified') {
            badgeClass = 'badge-verified';
            label = 'ID Verified';
            icon = '✔';
        } else if (status === 'Rejected') {
            badgeClass = 'badge-rejected';
            label = 'Rejected';
            icon = '✕';
        }

        const badge = document.createElement('span');
        badge.className = 'id-verification-badge ' + badgeClass;
        badge.textContent = icon + ' ' + label;

        const nameEl = headerEl.querySelector('.provider-profile-name');
        if (nameEl) nameEl.appendChild(badge);

        // Show/hide verify button
        const existingBtn = headerEl.querySelector('.btn-verify-identity');
        if (existingBtn) existingBtn.remove();

        if (status !== 'Verified' && status !== 'Pending Review') {
            const btnContainer = headerEl.querySelector('div[style*="display:flex"]');
            if (btnContainer) {
                const verifyBtn = document.createElement('button');
                verifyBtn.className = 'btn btn-outline btn-sm btn-verify-identity';
                verifyBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg> Verify Identity';
                verifyBtn.addEventListener('click', () => openVerificationForm());
                btnContainer.prepend(verifyBtn);
            }
        }
    }

    async function openVerificationForm() {
        resetVerificationFileData();

        // Reset previews
        ['id-front', 'id-back', 'selfie', 'proof-address'].forEach(field => {
            const preview = $('preview-' + field);
            if (preview) {
                const area = $('upload-' + field);
                if (area) area.classList.remove('has-file');
            }
        });

        // Load current status
        const verification = await loadVerificationStatus();

        // Update status banner
        updateVerificationStatusBanner(verification);

        // Pre-fill text fields if data exists
        if (verification && verification.fullName) {
            $('verify-fullname').value = verification.fullName;
            $('verify-id-number').value = verification.idNumber || '';
            if (verification.dateOfBirth) {
                const dob = new Date(verification.dateOfBirth);
                $('verify-dob').value = dob.toISOString().split('T')[0];
            }
        } else if (authUser) {
            $('verify-fullname').value = '';
            $('verify-id-number').value = '';
            $('verify-dob').value = '';
        }

        // Reset file previews to default SVG
        resetDocPreview('id-front', 'ID Front');
        resetDocPreview('id-back', 'ID Back');
        resetDocPreview('selfie', 'Selfie');
        resetDocPreview('proof-address', 'Proof of Address');

        // Disable form if pending or verified
        const formDisabled = verification && (verification.status === 'Pending Review' || verification.status === 'Verified');
        const form = $('verification-form');
        const inputs = form.querySelectorAll('input, button[type="submit"]');
        inputs.forEach(inp => {
            if (inp.type !== 'button' && inp.id !== 'btn-back-verification') {
                inp.disabled = formDisabled;
            }
        });
        const uploadAreas = form.querySelectorAll('.doc-upload-area');
        uploadAreas.forEach(area => {
            area.style.pointerEvents = formDisabled ? 'none' : '';
            area.style.opacity = formDisabled ? '0.6' : '';
        });

        showView('view-provider-verification', 'provider-area');
    }

    function resetDocPreview(fieldId, label) {
        const preview = $('preview-' + fieldId);
        if (!preview) return;

        const svgMap = {
            'id-front': '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M12 9v4"/><circle cx="12" cy="16" r="0.5"/></svg>',
            'id-back': '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M12 9v4"/><circle cx="12" cy="16" r="0.5"/></svg>',
            'selfie': '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
            'proof-address': '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>'
        };

        preview.innerHTML = (svgMap[fieldId] || '') + '<span>Click to upload</span>';
        const area = $('upload-' + fieldId);
        if (area) area.classList.remove('has-file');
    }

    function updateVerificationStatusBanner(verification) {
        const banner = $('verification-status-banner');
        if (!banner) return;

        if (!verification || verification.status === 'Not Verified') {
            banner.style.display = 'none';
            return;
        }

        banner.style.display = 'flex';
        banner.className = 'verification-status-banner';

        const iconEl = $('verification-status-icon');
        const labelEl = $('verification-status-label');
        const detailEl = $('verification-status-detail');

        if (verification.status === 'Pending Review') {
            banner.classList.add('status-pending');
            iconEl.textContent = '⏳';
            labelEl.textContent = 'Pending Review';
            detailEl.textContent = 'Your documents are being reviewed. This usually takes 1-2 business days.';
        } else if (verification.status === 'Verified') {
            banner.classList.add('status-verified');
            iconEl.textContent = '✔';
            labelEl.textContent = 'Verified';
            detailEl.textContent = 'Your identity has been verified. You can now accept jobs.';
        } else if (verification.status === 'Rejected') {
            banner.classList.add('status-rejected');
            iconEl.textContent = '✕';
            labelEl.textContent = 'Rejected';
            detailEl.textContent = verification.rejectionReason
                ? 'Reason: ' + Security.escapeHTML(verification.rejectionReason)
                : 'Your verification was rejected. Please resubmit with correct documents.';
        }
    }

    function handleVerificationFileSelect(fieldName, file) {
        const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
        const MAX_SIZE = 5 * 1024 * 1024; // 5MB

        if (!ALLOWED_TYPES.includes(file.type)) {
            showToast('Only JPG, PNG, and PDF files are accepted', 'error');
            return;
        }

        if (file.size > MAX_SIZE) {
            showToast('File exceeds 5MB limit', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const fieldKey = fieldName.replace(/-([a-z])/g, (m, c) => c.toUpperCase());
            // Map field names: id-front -> idFront, id-back -> idBack, selfie -> selfie, proof-address -> proofOfAddress
            let dataKey = fieldKey;
            if (fieldName === 'proof-address') dataKey = 'proofOfAddress';
            else if (fieldName === 'id-front') dataKey = 'idFront';
            else if (fieldName === 'id-back') dataKey = 'idBack';

            verificationFileData[dataKey] = {
                data: e.target.result,
                type: file.type
            };

            updateVerificationPreview(fieldName, e.target.result, file.type);
        };
        reader.readAsDataURL(file);
    }

    function updateVerificationPreview(fieldName, data, type) {
        const preview = $('preview-' + fieldName);
        const area = $('upload-' + fieldName);
        if (!preview) return;

        if (type === 'application/pdf') {
            preview.innerHTML = '<div class="pdf-indicator"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg> PDF uploaded</div>';
        } else {
            preview.innerHTML = '<img src="' + data + '" alt="Preview">';
        }

        if (area) area.classList.add('has-file');
    }

    function validateVerificationForm() {
        let valid = true;
        clearErrors($('verification-form'));

        const fullName = $('verify-fullname').value.trim();
        const idNumber = $('verify-id-number').value.trim();
        const dob = $('verify-dob').value;

        if (!fullName) {
            showFieldError('verify-fullname', 'error-verify-fullname', 'Full name is required');
            valid = false;
        }

        if (!idNumber) {
            showFieldError('verify-id-number', 'error-verify-id-number', 'ID number is required');
            valid = false;
        }

        if (!dob) {
            $('error-verify-dob').textContent = 'Date of birth is required';
            valid = false;
        }

        if (!verificationFileData.idFront.data) {
            $('error-id-front').textContent = 'ID front is required';
            valid = false;
        }

        if (!verificationFileData.idBack.data) {
            $('error-id-back').textContent = 'ID back is required';
            valid = false;
        }

        if (!verificationFileData.selfie.data) {
            $('error-selfie').textContent = 'Selfie is required';
            valid = false;
        }

        if (!verificationFileData.proofOfAddress.data) {
            $('error-proof-address').textContent = 'Proof of address is required';
            valid = false;
        }

        return valid;
    }

    async function submitVerification() {
        if (!validateVerificationForm()) return;

        const btn = $('btn-submit-verification');
        btn.disabled = true;
        btn.textContent = 'Submitting...';

        try {
            const payload = {
                fullName: Security.sanitizeInput($('verify-fullname').value.trim(), 100),
                idNumber: Security.sanitizeInput($('verify-id-number').value.trim(), 20),
                dateOfBirth: $('verify-dob').value,
                idFrontData: verificationFileData.idFront.data,
                idFrontType: verificationFileData.idFront.type,
                idBackData: verificationFileData.idBack.data,
                idBackType: verificationFileData.idBack.type,
                selfieData: verificationFileData.selfie.data,
                selfieType: verificationFileData.selfie.type,
                proofOfAddressData: verificationFileData.proofOfAddress.data,
                proofOfAddressType: verificationFileData.proofOfAddress.type
            };

            await Auth.apiCall('/provider/verification/submit', {
                method: 'POST',
                body: JSON.stringify(payload)
            });

            showToast('Verification submitted successfully!', 'success');
            currentVerificationStatus = 'Pending Review';

            // Go back to dashboard
            showView('view-provider-dashboard', 'provider-area');
            renderProviderDashboard();
            loadVerificationStatus().then(v => {
                if (v) renderVerificationBadgeInDashboard(v.status);
            });
        } catch (err) {
            if (err.field) {
                const fieldMap = {
                    fullName: 'error-verify-fullname',
                    idNumber: 'error-verify-id-number',
                    dateOfBirth: 'error-verify-dob',
                    idFront: 'error-id-front',
                    idBack: 'error-id-back',
                    selfie: 'error-selfie',
                    proofOfAddress: 'error-proof-address'
                };
                const errorEl = $(fieldMap[err.field]);
                if (errorEl) {
                    errorEl.textContent = err.message;
                    return;
                }
            }
            showToast(err.message || 'Failed to submit verification', 'error');
        } finally {
            btn.disabled = false;
            btn.textContent = 'Submit for Verification';
        }
    }

    // ===== ADMIN FUNCTIONS =====
    async function loadAdminDashboard() {
        try {
            const data = await Auth.apiCall('/admin/verifications');
            adminVerifications = data.verifications || [];

            // Update stats
            const pending = adminVerifications.filter(v => v.status === 'Pending Review').length;
            const verified = adminVerifications.filter(v => v.status === 'Verified').length;
            const rejected = adminVerifications.filter(v => v.status === 'Rejected').length;

            $('admin-stat-pending').textContent = pending;
            $('admin-stat-verified').textContent = verified;
            $('admin-stat-rejected').textContent = rejected;

            renderAdminVerificationList(currentAdminFilter);
        } catch (err) {
            showToast(err.message || 'Failed to load verifications', 'error');
        }
    }

    function renderAdminVerificationList(filter) {
        const container = $('admin-verification-list');
        let filtered = adminVerifications;

        if (filter && filter !== 'all') {
            filtered = adminVerifications.filter(v => v.status === filter);
        }

        if (filtered.length === 0) {
            container.innerHTML = '<div class="admin-empty-state"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><p>No verification requests found</p></div>';
            return;
        }

        const esc = Security.escapeHTML;

        container.innerHTML = filtered.map(v => {
            const providerName = v.providerId ? (v.providerId.name || v.providerId.email) : 'Unknown';
            const providerEmail = v.providerId ? v.providerId.email : '';
            const date = v.submittedAt ? new Date(v.submittedAt).toLocaleDateString() : 'Not submitted';

            let badgeClass = 'badge-not-verified';
            let statusLabel = v.status;
            if (v.status === 'Pending Review') badgeClass = 'badge-pending';
            else if (v.status === 'Verified') badgeClass = 'badge-verified';
            else if (v.status === 'Rejected') badgeClass = 'badge-rejected';

            return '<div class="verification-card" data-vid="' + v._id + '">' +
                '<div class="verification-card-info">' +
                    '<div class="verification-card-name">' + esc(providerName) + '</div>' +
                    '<div class="verification-card-email">' + esc(providerEmail) + '</div>' +
                    '<div class="verification-card-date">Submitted: ' + esc(date) + '</div>' +
                '</div>' +
                '<div class="verification-card-status">' +
                    '<span class="id-verification-badge ' + badgeClass + '">' + esc(statusLabel) + '</span>' +
                '</div>' +
            '</div>';
        }).join('');

        // Wire up click handlers
        container.querySelectorAll('.verification-card').forEach(card => {
            card.addEventListener('click', () => {
                openAdminReview(card.dataset.vid);
            });
        });
    }

    async function openAdminReview(verificationId) {
        currentReviewId = verificationId;
        const esc = Security.escapeHTML;

        try {
            const data = await Auth.apiCall('/admin/verification/' + verificationId);
            const v = data.verification;

            // Provider info
            const providerName = v.providerId ? (v.providerId.name || v.providerId.email) : 'Unknown';
            const providerEmail = v.providerId ? v.providerId.email : '';
            const dob = v.dateOfBirth ? new Date(v.dateOfBirth).toLocaleDateString() : 'N/A';
            const submitted = v.submittedAt ? new Date(v.submittedAt).toLocaleDateString() : 'N/A';

            let badgeClass = 'badge-not-verified';
            if (v.status === 'Pending Review') badgeClass = 'badge-pending';
            else if (v.status === 'Verified') badgeClass = 'badge-verified';
            else if (v.status === 'Rejected') badgeClass = 'badge-rejected';

            $('admin-review-info').innerHTML =
                '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem">' +
                    '<h3 style="margin:0">' + esc(v.fullName) + '</h3>' +
                    '<span class="id-verification-badge ' + badgeClass + '">' + esc(v.status) + '</span>' +
                '</div>' +
                '<div class="admin-review-info-grid">' +
                    '<div class="admin-review-field"><label>Email</label><span>' + esc(providerEmail) + '</span></div>' +
                    '<div class="admin-review-field"><label>ID Number</label><span>' + esc(v.idNumber) + '</span></div>' +
                    '<div class="admin-review-field"><label>Date of Birth</label><span>' + esc(dob) + '</span></div>' +
                    '<div class="admin-review-field"><label>Submitted</label><span>' + esc(submitted) + '</span></div>' +
                '</div>' +
                (v.rejectionReason ? '<div style="margin-top:1rem;padding:0.75rem;background:var(--danger-bg);border-radius:var(--radius-sm)"><strong>Rejection Reason:</strong> ' + esc(v.rejectionReason) + '</div>' : '');

            // Document viewers
            $('admin-review-docs').innerHTML =
                renderAdminDocViewer(v.idFrontData, v.idFrontType, 'ID Front') +
                renderAdminDocViewer(v.idBackData, v.idBackType, 'ID Back') +
                renderAdminDocViewer(v.selfieData, v.selfieType, 'Selfie') +
                renderAdminDocViewer(v.proofOfAddressData, v.proofOfAddressType, 'Proof of Address');

            // Show/hide actions based on status
            const actionsEl = $('admin-review-actions');
            if (v.status === 'Pending Review') {
                actionsEl.style.display = '';
                $('admin-reject-reason').value = '';
            } else {
                actionsEl.style.display = 'none';
            }

            showView('view-admin-review', 'admin-area');
        } catch (err) {
            showToast(err.message || 'Failed to load verification', 'error');
        }
    }

    function renderAdminDocViewer(data, type, label) {
        const esc = Security.escapeHTML;
        let content = '<div style="padding:2rem;text-align:center;color:var(--text-muted)">No document uploaded</div>';

        if (data) {
            if (type === 'application/pdf') {
                content = '<a class="pdf-link" href="' + data + '" download="' + esc(label) + '.pdf" target="_blank">' +
                    '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>' +
                    'View / Download PDF</a>';
            } else {
                content = '<img src="' + data + '" alt="' + esc(label) + '">';
            }
        }

        return '<div class="doc-viewer">' +
            '<div class="doc-viewer-label">' + esc(label) + '</div>' +
            '<div class="doc-viewer-content">' + content + '</div>' +
        '</div>';
    }

    async function approveVerification() {
        if (!currentReviewId) return;

        try {
            await Auth.apiCall('/admin/verification/' + currentReviewId + '/approve', {
                method: 'PUT'
            });

            showToast('Verification approved!', 'success');
            showView('view-admin-dashboard', 'admin-area');
            loadAdminDashboard();
        } catch (err) {
            showToast(err.message || 'Failed to approve', 'error');
        }
    }

    async function rejectVerification() {
        if (!currentReviewId) return;

        const reason = $('admin-reject-reason').value.trim();
        if (!reason) {
            showToast('Please provide a rejection reason', 'warning');
            $('admin-reject-reason').focus();
            return;
        }

        try {
            await Auth.apiCall('/admin/verification/' + currentReviewId + '/reject', {
                method: 'PUT',
                body: JSON.stringify({ rejectionReason: reason })
            });

            showToast('Verification rejected', 'info');
            showView('view-admin-dashboard', 'admin-area');
            loadAdminDashboard();
        } catch (err) {
            showToast(err.message || 'Failed to reject', 'error');
        }
    }

    // ===== JOB POSTING SYSTEM =====
    let jobPhotos = []; // Array of {data, type} objects, max 5
    let providerSearchResults = [];
    let jobFilterCategory = '';

    // ===== SMART AUTO-FILL =====
    let currentSuggestions = null;
    let descriptionDebounceTimer = null;

    const CATEGORY_KEYWORDS = {
        plumbing: ['leak', 'leaking', 'pipe', 'tap', 'drain', 'toilet', 'geyser', 'water', 'sink', 'burst', 'plumb', 'plumber', 'plumbing', 'shower', 'bath', 'valve', 'cistern', 'sewer', 'blocked drain', 'dripping'],
        electrical: ['power', 'plug', 'wiring', 'circuit', 'breaker', 'light', 'switch', 'outlet', 'socket', 'tripped', 'fuse', 'volt', 'electric', 'electrical', 'generator', 'sparking', 'blackout', 'db board'],
        cleaning: ['clean', 'cleaning', 'wash', 'scrub', 'polish', 'sanitize', 'maid', 'hygiene', 'dust', 'mop', 'sweep', 'deep clean', 'carpet clean'],
        handyman: ['fix', 'repair', 'install', 'mount', 'shelf', 'shelves', 'door', 'handle', 'hinge', 'assemble', 'hang', 'broken', 'crack', 'wall', 'ceiling', 'damp', 'tile', 'tiling', 'grout'],
        painting: ['paint', 'painting', 'coat', 'peeling', 'primer', 'colour', 'color', 'repaint', 'varnish', 'stain', 'wallpaper', 'undercoat'],
        landscaping: ['garden', 'grass', 'tree', 'hedge', 'lawn', 'mow', 'trim', 'plant', 'landscape', 'landscaping', 'irrigation', 'paving', 'compost'],
        pool: ['pool', 'pump', 'filter', 'chlorine', 'green pool', 'algae', 'swim', 'jacuzzi', 'pool motor'],
        locksmith: ['lock', 'key', 'keys', 'deadbolt', 'safe', 'security gate', 'padlock', 'locked out', 'locksmith', 'gate motor', 'burglar bars']
    };

    const URGENCY_KEYWORDS = {
        'Emergency': ['burst', 'flooding', 'flooded', 'no power', 'dangerous', 'urgent', 'urgently', 'emergency', 'fire', 'sparking', 'electrocute', 'gas leak', 'collapsed', 'immediately', 'asap'],
        'Within 24hrs': ['leaking', 'not working', 'broken', 'stopped', 'tripped', 'no hot water', 'blocked', 'overflowing', 'stuck', 'jammed'],
        'Within a Week': ['need', 'needs', 'replace', 'install', 'want', 'upgrade', 'improve', 'service'],
        'Flexible': ['planning', 'would like', 'wanting', 'thinking about', 'considering', 'eventually', 'quote', 'estimate', 'renovate', 'renovation']
    };

    const LOCATION_OBJECTS = ['kitchen', 'bathroom', 'bedroom', 'lounge', 'living room', 'garage', 'garden', 'roof', 'ceiling', 'wall', 'floor', 'gate', 'fence', 'driveway', 'pool', 'geyser', 'toilet', 'shower', 'sink', 'tap', 'door', 'window', 'balcony', 'patio', 'stoep'];

    function analyzeDescription(text) {
        const lower = text.toLowerCase();

        // Detect category
        const categoryScores = {};
        for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
            let score = 0;
            for (const kw of keywords) {
                if (lower.includes(kw)) score++;
            }
            if (score > 0) categoryScores[cat] = score;
        }

        let category = null;
        let categoryConfidence = 'low';
        if (Object.keys(categoryScores).length > 0) {
            const sorted = Object.entries(categoryScores).sort((a, b) => b[1] - a[1]);
            category = sorted[0][0];
            const topScore = sorted[0][1];
            if (topScore >= 3) categoryConfidence = 'high';
            else if (topScore >= 2) categoryConfidence = 'medium';
            else categoryConfidence = 'low';
        }

        // Detect urgency
        let urgency = null;
        let urgencyConfidence = 'low';
        const urgencyScores = {};
        for (const [level, keywords] of Object.entries(URGENCY_KEYWORDS)) {
            let score = 0;
            for (const kw of keywords) {
                if (lower.includes(kw)) score++;
            }
            if (score > 0) urgencyScores[level] = score;
        }

        if (Object.keys(urgencyScores).length > 0) {
            const priorityOrder = ['Emergency', 'Within 24hrs', 'Within a Week', 'Flexible'];
            for (const level of priorityOrder) {
                if (urgencyScores[level]) {
                    urgency = level;
                    const score = urgencyScores[level];
                    if (score >= 3) urgencyConfidence = 'high';
                    else if (score >= 2) urgencyConfidence = 'medium';
                    else urgencyConfidence = 'low';
                    break;
                }
            }
        }

        // Generate title
        const suggestedTitle = generateSuggestedTitle(text, category);

        return { category, categoryConfidence, suggestedTitle, urgency, urgencyConfidence };
    }

    function generateSuggestedTitle(text, category) {
        if (!category) return '';
        const lower = text.toLowerCase();

        // Find a location/object
        let locationObj = '';
        for (const obj of LOCATION_OBJECTS) {
            if (lower.includes(obj)) {
                locationObj = obj;
                break;
            }
        }

        // Find the primary problem keyword
        let problemWord = '';
        if (CATEGORY_KEYWORDS[category]) {
            for (const kw of CATEGORY_KEYWORDS[category]) {
                if (lower.includes(kw) && kw.length > 3) {
                    problemWord = kw;
                    break;
                }
            }
        }

        let title = '';
        if (locationObj && problemWord) {
            title = locationObj.charAt(0).toUpperCase() + locationObj.slice(1) + ' ' + problemWord;
        } else if (problemWord) {
            title = problemWord.charAt(0).toUpperCase() + problemWord.slice(1) + ' repair needed';
        } else {
            // Fallback: first sentence, trimmed
            const firstSentence = text.split(/[.!?\n]/)[0].trim();
            title = firstSentence.substring(0, 60);
        }

        title = title.charAt(0).toUpperCase() + title.slice(1);
        if (title.length > 60) title = title.substring(0, 57) + '...';
        return title;
    }

    function updateSuggestionPanel(suggestions) {
        const panel = $('autofill-suggestions');
        if (!suggestions || (!suggestions.category && !suggestions.urgency)) {
            panel.style.display = 'none';
            currentSuggestions = null;
            return;
        }

        currentSuggestions = suggestions;
        panel.style.display = '';

        // Category
        const catVal = $('suggest-category-value');
        const catDot = $('suggest-category-confidence');
        if (suggestions.category) {
            const cat = CATEGORIES.find(c => c.id === suggestions.category);
            catVal.textContent = cat ? cat.name : suggestions.category;
            catDot.className = 'confidence-dot ' + suggestions.categoryConfidence;
        } else {
            catVal.textContent = '--';
            catDot.className = 'confidence-dot';
        }

        // Title
        $('suggest-title-value').textContent = suggestions.suggestedTitle || '--';

        // Urgency
        const urgVal = $('suggest-urgency-value');
        const urgDot = $('suggest-urgency-confidence');
        if (suggestions.urgency) {
            urgVal.textContent = suggestions.urgency;
            urgDot.className = 'confidence-dot ' + suggestions.urgencyConfidence;
        } else {
            urgVal.textContent = '--';
            urgDot.className = 'confidence-dot';
        }
    }

    function applySuggestion(field) {
        if (!currentSuggestions) return;

        if (field === 'category' && currentSuggestions.category) {
            $('job-category').value = currentSuggestions.category;
            flashField($('job-category'));
        } else if (field === 'title' && currentSuggestions.suggestedTitle) {
            $('job-title').value = currentSuggestions.suggestedTitle;
            flashField($('job-title'));
        } else if (field === 'urgency' && currentSuggestions.urgency) {
            $('job-urgency').value = currentSuggestions.urgency;
            flashField($('job-urgency'));
        }
    }

    function applyAllSuggestions() {
        if (!currentSuggestions) return;
        if (currentSuggestions.category) {
            $('job-category').value = currentSuggestions.category;
            flashField($('job-category'));
        }
        if (currentSuggestions.suggestedTitle) {
            $('job-title').value = currentSuggestions.suggestedTitle;
            flashField($('job-title'));
        }
        if (currentSuggestions.urgency) {
            $('job-urgency').value = currentSuggestions.urgency;
            flashField($('job-urgency'));
        }
        showToast('Suggestions applied!', 'success');
    }

    function flashField(el) {
        el.classList.remove('autofill-flash');
        void el.offsetWidth; // Force reflow
        el.classList.add('autofill-flash');
        setTimeout(() => el.classList.remove('autofill-flash'), 700);
    }

    function handleQuickChipClick(chip) {
        const desc = chip.dataset.desc;
        if (!desc) return;

        // Clear active state from all chips
        $$('.quick-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');

        // Populate description
        $('job-description').value = desc;
        updateCharCounter();

        // Trigger analysis immediately
        const suggestions = analyzeDescription(desc);
        updateSuggestionPanel(suggestions);
    }

    function updateCharCounter() {
        const textarea = $('job-description');
        const counter = $('desc-char-counter');
        const hint = $('desc-vague-hint');
        const len = textarea.value.length;
        const max = 2000;

        counter.textContent = len.toLocaleString() + ' / ' + max.toLocaleString();

        // Color coding
        if (len > 1800) {
            counter.className = 'char-counter danger';
        } else if (len > 1500) {
            counter.className = 'char-counter warning';
        } else {
            counter.className = 'char-counter';
        }

        // Vague hint
        if (len > 0 && len < 20) {
            hint.style.display = '';
        } else {
            hint.style.display = 'none';
        }
    }

    function onDescriptionInput() {
        updateCharCounter();

        // Debounced analysis
        clearTimeout(descriptionDebounceTimer);
        const text = $('job-description').value.trim();

        if (text.length < 5) {
            updateSuggestionPanel(null);
            $$('.quick-chip').forEach(c => c.classList.remove('active'));
            return;
        }

        descriptionDebounceTimer = setTimeout(() => {
            const suggestions = analyzeDescription(text);
            updateSuggestionPanel(suggestions);
        }, 400);
    }

    async function openPostJobForm() {
        // One-time session payment reminder
        if (!termsSessionReminderShown) {
            termsSessionReminderShown = true;
            await showTermsReminderModal();
        }

        // Reset form
        $('job-post-form').reset();
        jobPhotos = [];

        // Reset photo previews
        for (let i = 0; i < 5; i++) {
            const preview = $('photo-preview-' + i);
            if (preview) {
                preview.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
            }
            const slot = preview ? preview.closest('.photo-upload-slot') : null;
            if (slot) {
                slot.classList.remove('has-photo');
                const removeBtn = slot.querySelector('.photo-remove-btn');
                if (removeBtn) removeBtn.remove();
            }
        }

        // Populate categories dropdown
        const catSelect = $('job-category');
        catSelect.innerHTML = '<option value="">Select a trade</option>' +
            CATEGORIES.map(c => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('');

        // Auto-fill address from customer profile
        $('job-use-saved-address').checked = true;
        try {
            const data = await Auth.apiCall('/customer/profile');
            const addr = data.profile.address;
            if (addr) {
                $('job-street').value = addr.street || '';
                $('job-suburb').value = addr.suburb || '';
                $('job-city').value = addr.city || '';
                $('job-province').value = addr.province || '';
            }
        } catch (err) {
            // No saved address, leave blank
        }

        // Reset auto-fill elements
        currentSuggestions = null;
        $('autofill-suggestions').style.display = 'none';
        $('desc-char-counter').textContent = '0 / 2,000';
        $('desc-char-counter').className = 'char-counter';
        $('desc-vague-hint').style.display = 'none';
        $$('.quick-chip').forEach(c => c.classList.remove('active'));

        clearErrors($('job-post-form'));
        showView('view-post-job', 'customer-area');
    }

    function handleJobPhotoSelect(index, file) {
        const ALLOWED = ['image/jpeg', 'image/png'];
        const MAX_SIZE = 5 * 1024 * 1024;

        if (!ALLOWED.includes(file.type)) {
            showToast('Only JPG and PNG photos are accepted', 'error');
            return;
        }
        if (file.size > MAX_SIZE) {
            showToast('Photo exceeds 5MB limit', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            // Store in jobPhotos array
            jobPhotos[index] = { data: e.target.result, type: file.type };

            // Update preview
            const preview = $('photo-preview-' + index);
            const slot = preview.closest('.photo-upload-slot');
            preview.innerHTML = '<img src="' + e.target.result + '" alt="Photo ' + (index + 1) + '">';
            slot.classList.add('has-photo');

            // Add remove button
            let removeBtn = slot.querySelector('.photo-remove-btn');
            if (!removeBtn) {
                removeBtn = document.createElement('button');
                removeBtn.type = 'button';
                removeBtn.className = 'photo-remove-btn';
                removeBtn.textContent = '\u00D7';
                removeBtn.addEventListener('click', (ev) => {
                    ev.stopPropagation();
                    removeJobPhoto(index);
                });
                slot.appendChild(removeBtn);
            }
        };
        reader.readAsDataURL(file);
    }

    function removeJobPhoto(index) {
        jobPhotos[index] = null;
        const preview = $('photo-preview-' + index);
        const slot = preview.closest('.photo-upload-slot');
        preview.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
        slot.classList.remove('has-photo');
        const removeBtn = slot.querySelector('.photo-remove-btn');
        if (removeBtn) removeBtn.remove();
        // Reset file input
        const input = slot.querySelector('.photo-input');
        if (input) input.value = '';
    }

    function validateJobForm() {
        let valid = true;
        clearErrors($('job-post-form'));

        if (!$('job-category').value) {
            $('error-job-category').textContent = 'Please select a trade category';
            valid = false;
        }

        const title = $('job-title').value.trim();
        if (!title) {
            showFieldError('job-title', 'error-job-title', 'Job title is required');
            valid = false;
        }

        const desc = $('job-description').value.trim();
        if (!desc) {
            showFieldError('job-description', 'error-job-description', 'Please describe the problem');
            valid = false;
        }

        if (!$('job-urgency').value) {
            $('error-job-urgency').textContent = 'Please select urgency level';
            valid = false;
        }

        if (!$('job-city').value.trim()) {
            showFieldError('job-city', 'error-job-city', 'City is required');
            valid = false;
        }

        if (!$('job-province').value) {
            $('error-job-province').textContent = 'Province is required';
            valid = false;
        }

        // Validate budget range
        const budgetMin = $('job-budget-min').value;
        const budgetMax = $('job-budget-max').value;
        if (budgetMin && budgetMax && parseFloat(budgetMin) > parseFloat(budgetMax)) {
            $('error-job-budget').textContent = 'Minimum budget cannot exceed maximum';
            valid = false;
        }

        return valid;
    }

    async function submitJob() {
        if (!validateJobForm()) return;

        const btn = $('btn-submit-job');
        btn.disabled = true;
        btn.textContent = 'Posting...';

        try {
            const photos = jobPhotos.filter(p => p && p.data);
            const category = $('job-category').value;

            const payload = {
                category,
                title: Security.sanitizeInput($('job-title').value.trim(), 150),
                description: Security.sanitizeInput($('job-description').value.trim(), 2000),
                urgency: $('job-urgency').value,
                preferredDate: $('job-date').value || null,
                location: {
                    street: Security.sanitizeInput($('job-street').value.trim(), 200),
                    suburb: Security.sanitizeInput($('job-suburb').value.trim(), 100),
                    city: Security.sanitizeInput($('job-city').value.trim(), 100),
                    province: $('job-province').value
                },
                photos: photos.map(p => ({ data: p.data, type: p.type })),
                budgetMin: $('job-budget-min').value || null,
                budgetMax: $('job-budget-max').value || null
            };

            const data = await Auth.apiCall('/jobs/create', {
                method: 'POST',
                body: JSON.stringify(payload)
            });

            jobFilterCategory = category;
            showToast('Job posted successfully!', 'success');

            // Show results view
            renderJobResultsSummary(data.job);
            loadMatchingProviders(category);
            showView('view-job-results', 'customer-area');
        } catch (err) {
            if (err.field) {
                const fieldMap = {
                    category: 'error-job-category',
                    title: 'error-job-title',
                    description: 'error-job-description',
                    urgency: 'error-job-urgency',
                    jobCity: 'error-job-city',
                    jobProvince: 'error-job-province',
                    photos: 'error-job-photos',
                    budgetMin: 'error-job-budget'
                };
                const errorEl = $(fieldMap[err.field]);
                if (errorEl) {
                    errorEl.textContent = err.message;
                    return;
                }
            }
            showToast(err.message || 'Failed to post job', 'error');
        } finally {
            btn.disabled = false;
            btn.textContent = 'Post Job & Find Providers';
        }
    }

    function renderJobResultsSummary(job) {
        const cat = CATEGORIES.find(c => c.id === job.category);
        const catName = cat ? cat.name : job.category;

        const urgencyClass = getUrgencyClass(job.urgency);
        const locationText = [job.location.suburb, job.location.city].filter(Boolean).join(', ');
        const budgetText = job.budgetMin || job.budgetMax
            ? 'R' + (job.budgetMin || 0) + ' — R' + (job.budgetMax || '∞')
            : '';
        const dateText = job.preferredDate
            ? new Date(job.preferredDate).toLocaleDateString()
            : '';

        $('job-summary-card').innerHTML =
            '<h3>' + esc(job.title) + '</h3>' +
            '<div class="job-summary-meta">' +
                '<span class="urgency-badge ' + urgencyClass + '">' + esc(job.urgency) + '</span>' +
                '<span>' + esc(catName) + '</span>' +
                (locationText ? '<span>' + esc(locationText) + '</span>' : '') +
                (budgetText ? '<span>' + budgetText + '</span>' : '') +
                (dateText ? '<span>' + dateText + '</span>' : '') +
            '</div>' +
            '<div class="job-summary-description">' + esc(job.description) + '</div>';

        // Set filter location from job
        $('filter-location').value = job.location.city || '';
    }

    function getUrgencyClass(urgency) {
        switch (urgency) {
            case 'Emergency': return 'urgency-badge urgency-emergency';
            case 'Within 24hrs': return 'urgency-badge urgency-24hrs';
            case 'Within a Week': return 'urgency-badge urgency-week';
            case 'Flexible': return 'urgency-badge urgency-flexible';
            default: return 'urgency-badge';
        }
    }

    async function loadMatchingProviders(category) {
        const resultsGrid = $('provider-results-grid');
        resultsGrid.innerHTML = '<div class="results-empty-state"><p>Searching for providers...</p></div>';

        try {
            const params = new URLSearchParams({ category });

            // Apply filter values
            const filterLocation = $('filter-location').value.trim();
            if (filterLocation) params.set('city', filterLocation);

            const minRating = $('filter-min-rating').value;
            if (minRating) params.set('minRating', minRating);

            const maxFee = $('filter-max-fee').value;
            if (maxFee) params.set('maxCalloutFee', maxFee);

            const verifiedOnly = $('filter-verified-only').checked;
            if (verifiedOnly) params.set('verifiedOnly', 'true');

            const data = await Auth.apiCall('/providers/search?' + params.toString());
            providerSearchResults = data.providers || [];

            renderProviderSearchResults(providerSearchResults);
        } catch (err) {
            resultsGrid.innerHTML = '<div class="results-empty-state"><p>Failed to load providers. Please try again.</p></div>';
        }
    }

    function renderProviderSearchResults(providers) {
        const container = $('provider-results-grid');
        const title = $('provider-results-title');

        title.textContent = 'Matching Providers (' + providers.length + ')';

        if (providers.length === 0) {
            container.innerHTML = '<div class="results-empty-state">' +
                '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>' +
                '<p>No providers found matching your criteria.</p>' +
                '<p style="font-size:0.85rem">Try adjusting your filters or broadening your search.</p>' +
            '</div>';
            return;
        }

        container.innerHTML = providers.map(p => {
            const avatar = p.profilePicture
                ? '<div class="provider-result-avatar"><img src="' + esc(p.profilePicture) + '" alt=""></div>'
                : '<div class="provider-result-avatar">' + esc(getInitials(p.fullName)) + '</div>';

            const stars = p.rating ? '\u2605 ' + Number(p.rating).toFixed(1) : 'New';
            const reviewText = p.reviewCount ? '(' + p.reviewCount + ' reviews)' : '';
            const feeText = p.calloutFee ? 'R' + Number(p.calloutFee).toFixed(0) : 'N/A';
            const specialty = p.tradeSpecialty || p.businessName || '';
            const responseTime = p.avgResponseTime || 'N/A';

            const verifiedBadge = p.isVerified
                ? '<span class="v-badge verified"><span class="v-badge-icon">\u2714</span> Verified</span>'
                : '<span class="v-badge unverified"><span class="v-badge-icon">\u25CB</span> Unverified</span>';

            return '<div class="provider-result-card" data-provider-id="' + esc(p.userId) + '">' +
                '<div class="provider-result-header">' +
                    avatar +
                    '<div class="provider-result-info">' +
                        '<h4>' + esc(p.fullName) + '</h4>' +
                        (specialty ? '<div class="provider-specialty">' + esc(specialty) + '</div>' : '') +
                    '</div>' +
                '</div>' +
                '<div class="provider-result-body">' +
                    '<div class="provider-result-bio">' + esc(p.bio || '') + '</div>' +
                '</div>' +
                '<div class="provider-result-stats">' +
                    '<div class="provider-result-stat"><strong>' + stars + '</strong> ' + reviewText + '</div>' +
                    '<div class="provider-result-stat">Callout: <strong>' + feeText + '</strong></div>' +
                    '<div class="provider-result-stat">Response: <strong>' + esc(responseTime) + '</strong></div>' +
                '</div>' +
                '<div class="provider-result-badges">' + verifiedBadge + '</div>' +
                '<div class="provider-result-actions">' +
                    '<button class="btn btn-primary btn-request-quote" data-provider-id="' + esc(p.userId) + '">Request Quote</button>' +
                '</div>' +
            '</div>';
        }).join('');

        // Wire up quote buttons
        container.querySelectorAll('.btn-request-quote').forEach(btn => {
            btn.addEventListener('click', () => {
                const providerId = btn.dataset.providerId;
                const provider = providerSearchResults.find(p => p.userId === providerId);
                if (provider) {
                    showToast('Quote request sent to ' + provider.fullName + '!', 'success');
                    btn.disabled = true;
                    btn.textContent = 'Quote Requested';
                }
            });
        });
    }

    function applyProviderFilters() {
        if (jobFilterCategory) {
            loadMatchingProviders(jobFilterCategory, null);
        }
    }

    // ===== MY JOBS =====
    async function loadMyJobs(filter) {
        const container = $('my-jobs-list');
        container.innerHTML = '<div class="results-empty-state"><p>Loading jobs...</p></div>';

        // Update tab states
        $$('.jobs-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.jfilter === (filter || 'all'));
        });

        try {
            const params = filter && filter !== 'all' ? '?status=' + encodeURIComponent(filter) : '';
            const data = await Auth.apiCall('/jobs/my-jobs' + params);
            renderMyJobs(data.jobs || []);
        } catch (err) {
            container.innerHTML = '<div class="results-empty-state"><p>Failed to load jobs.</p></div>';
        }
    }

    function renderMyJobs(jobs) {
        const container = $('my-jobs-list');

        if (jobs.length === 0) {
            container.innerHTML = '<div class="results-empty-state">' +
                '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">' +
                '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>' +
                '<polyline points="14 2 14 8 20 8"/></svg>' +
                '<p>No jobs found.</p>' +
                '<button class="btn btn-primary btn-sm" id="btn-post-first-job">Post Your First Job</button>' +
            '</div>';
            const firstJobBtn = $('btn-post-first-job');
            if (firstJobBtn) firstJobBtn.addEventListener('click', openPostJobForm);
            return;
        }

        container.innerHTML = jobs.map(job => {
            const cat = CATEGORIES.find(c => c.id === job.category);
            const catName = cat ? cat.name : job.category;
            const urgencyClass = getUrgencyClass(job.urgency);
            const statusCls = statusClass(job.status);
            const locationText = [job.location.suburb, job.location.city].filter(Boolean).join(', ');
            const date = new Date(job.createdAt).toLocaleDateString();
            const budgetText = job.budgetMin || job.budgetMax
                ? 'R' + (job.budgetMin || 0) + ' — R' + (job.budgetMax || '\u221E')
                : '';

            const qCount = job.quoteCount || 0;
            const qBadgeClass = qCount > 0 ? '' : ' empty';

            return '<div class="job-card clickable" data-job-id="' + job._id + '">' +
                '<div class="job-card-header">' +
                    '<h4 class="job-card-title">' + esc(job.title) + '</h4>' +
                    '<div style="display:flex;gap:6px;align-items:center">' +
                        '<span class="quote-count-badge' + qBadgeClass + '">' + qCount + ' quote' + (qCount !== 1 ? 's' : '') + '</span>' +
                        '<span class="status-badge ' + statusCls + '">' + esc(job.status) + '</span>' +
                    '</div>' +
                '</div>' +
                '<div class="job-card-meta">' +
                    '<span class="' + urgencyClass + '">' + esc(job.urgency) + '</span>' +
                    '<span>' + esc(catName) + '</span>' +
                    (locationText ? '<span>' + esc(locationText) + '</span>' : '') +
                    '<span>' + esc(date) + '</span>' +
                    (budgetText ? '<span>' + budgetText + '</span>' : '') +
                    (job.photoCount ? '<span>' + job.photoCount + ' photo' + (job.photoCount > 1 ? 's' : '') + '</span>' : '') +
                '</div>' +
                '<div class="job-card-description">' + esc(job.description) + '</div>' +
                (job.status === 'Awaiting Payment' ?
                    '<div class="job-card-actions">' +
                        '<button class="btn btn-primary btn-sm btn-complete-payment" data-job-id="' + job._id + '">Complete Payment</button>' +
                        '<button class="btn btn-secondary btn-sm btn-open-chat" data-job-id="' + job._id + '" data-job-title="' + esc(job.title) + '">💬 Message</button>' +
                    '</div>' :
                job.status === 'Paid - Awaiting Start' ?
                    '<div class="escrow-badge held">Payment Protected</div>' +
                    '<div class="job-card-actions">' +
                        '<button class="btn btn-secondary btn-sm btn-open-chat" data-job-id="' + job._id + '" data-job-title="' + esc(job.title) + '">💬 Message</button>' +
                    '</div>' :
                job.status === 'In Progress' ?
                    '<div class="escrow-badge held">Payment Protected</div>' +
                    renderArrivalCodeCard(job) +
                    '<div class="job-card-actions">' +
                        '<button class="btn btn-outline btn-sm btn-track-provider" data-job-id="' + job._id + '">Track Provider</button>' +
                        '<button class="btn btn-secondary btn-sm btn-open-chat" data-job-id="' + job._id + '" data-job-title="' + esc(job.title) + '">💬 Message</button>' +
                    '</div>' :
                job.status === 'Provider On Site' ?
                    '<div class="escrow-badge" style="background:#dcfce7;color:#166534;border-color:#bbf7d0">✓ Provider On Site</div>' +
                    '<div class="job-card-actions">' +
                        '<button class="btn btn-outline btn-sm btn-track-provider" data-job-id="' + job._id + '">Track Provider</button>' +
                        '<button class="btn btn-secondary btn-sm btn-open-chat" data-job-id="' + job._id + '" data-job-title="' + esc(job.title) + '">💬 Message</button>' +
                    '</div>' :
                job.status === 'Completed - Pending Confirmation' ?
                    '<div class="escrow-badge held">Payment Protected</div>' +
                    '<div class="job-card-actions">' +
                        '<button class="btn btn-primary btn-sm btn-confirm-completion" data-job-id="' + job._id + '">Confirm Completion</button>' +
                        '<button class="btn btn-outline btn-sm btn-report-issue" data-job-id="' + job._id + '">Report Issue</button>' +
                        '<button class="btn btn-secondary btn-sm btn-open-chat" data-job-id="' + job._id + '" data-job-title="' + esc(job.title) + '">💬</button>' +
                    '</div>' :
                job.status === 'Completed' ?
                    '<div class="job-card-actions">' +
                        '<button class="btn btn-outline btn-sm btn-open-chat" data-job-id="' + job._id + '" data-job-title="' + esc(job.title) + '">💬 Chat History</button>' +
                        '<button class="btn btn-primary btn-sm btn-leave-review-job" data-job-id="' + job._id + '" data-cat="' + esc(job.category) + '">★ Leave Review</button>' +
                    '</div>' : '') +
            '</div>';
        }).join('');

        // Complete Payment buttons
        container.querySelectorAll('.btn-complete-payment').forEach(function (btn) {
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                openPaymentForJob(btn.dataset.jobId);
            });
        });

        // Confirm Completion buttons
        container.querySelectorAll('.btn-confirm-completion').forEach(function (btn) {
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                openConfirmCompletion(btn.dataset.jobId);
            });
        });

        // Report Issue buttons
        container.querySelectorAll('.btn-report-issue').forEach(function (btn) {
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                openDisputeForm(btn.dataset.jobId);
            });
        });

        // Chat buttons
        container.querySelectorAll('.btn-open-chat').forEach(function (btn) {
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                openChat(btn.dataset.jobId, btn.dataset.jobTitle);
            });
        });

        // Leave review buttons (customer → provider)
        container.querySelectorAll('.btn-leave-review-job').forEach(function (btn) {
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                openReviewModal(btn.dataset.jobId, btn.dataset.cat);
            });
        });

        // Copy arrival code buttons
        container.querySelectorAll('.btn-copy-code').forEach(function (btn) {
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                navigator.clipboard.writeText(btn.dataset.code)
                    .then(function () { showToast('Code copied to clipboard', 'success'); })
                    .catch(function () { showToast('Code: ' + btn.dataset.code, 'info'); });
            });
        });

        // Regenerate arrival code buttons
        container.querySelectorAll('.btn-regen-code').forEach(function (btn) {
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                regenerateArrivalCode(btn.dataset.jobId);
            });
        });

        // Track provider buttons
        container.querySelectorAll('.btn-track-provider').forEach(function (btn) {
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                openTrackingModal(btn.dataset.jobId);
            });
        });

        // Make job cards clickable to view quotes
        container.querySelectorAll('.job-card.clickable').forEach(card => {
            card.addEventListener('click', () => {
                const jobId = card.dataset.jobId;
                if (jobId) openJobQuotes(jobId);
            });
        });
    }

    // ===== QUOTE SUBMISSION SYSTEM =====
    let currentQuoteJobId = null;
    let myQuotesList = [];
    let jobQuotesList = [];

    // ===== COMMISSION & PAYMENT SYSTEM =====
    let cachedCommissionRate = null;
    let currentPaymentQuoteId = null;
    let currentPaymentData = null;

    async function fetchCommissionRate() {
        try {
            const data = await Auth.apiCall('/commission/rate');
            cachedCommissionRate = data.rate;
            return data;
        } catch (err) {
            cachedCommissionRate = 0.10;
            return { rate: 0.10, percentage: 10 };
        }
    }

    // --- Provider: Browse Available Jobs ---
    async function openAvailableJobs(locationFilter) {
        showView('view-available-jobs', 'provider-area');
        const container = $('available-jobs-list');
        container.innerHTML = '<div class="results-empty-state"><p>Loading available jobs...</p></div>';

        try {
            let params = '';
            if (locationFilter) {
                params = '?location=' + encodeURIComponent(locationFilter);
            }
            const data = await Auth.apiCall('/quotes/available-jobs' + params);
            renderAvailableJobs(data.jobs || []);
        } catch (err) {
            if (err.status === 403) {
                container.innerHTML = '<div class="results-empty-state">' +
                    '<p>ID verification required to browse and quote on jobs.</p>' +
                    '<button class="btn btn-primary btn-sm" id="btn-go-verify-from-jobs">Complete Verification</button></div>';
                const goBtn = $('btn-go-verify-from-jobs');
                if (goBtn) goBtn.addEventListener('click', () => openVerificationForm());
            } else {
                container.innerHTML = '<div class="results-empty-state"><p>Failed to load available jobs.</p></div>';
            }
        }
    }

    function renderAvailableJobs(jobs) {
        const container = $('available-jobs-list');

        if (jobs.length === 0) {
            container.innerHTML = '<div class="empty-state">' +
                '<div class="empty-icon">📋</div>' +
                '<h3>No Available Jobs</h3>' +
                '<p>No open jobs match your trade categories right now. Check back later!</p>' +
            '</div>';
            return;
        }

        container.innerHTML = jobs.map(job => {
            const cat = CATEGORIES.find(c => c.id === job.category);
            const catName = cat ? cat.name : job.category;
            const urgencyClass = getUrgencyClass(job.urgency);
            const locationText = [job.location.suburb, job.location.city].filter(Boolean).join(', ');
            const date = formatDate(job.createdAt);
            const budgetText = job.budgetMin || job.budgetMax
                ? 'R' + (job.budgetMin || 0) + ' — R' + (job.budgetMax || '\u221E')
                : 'No budget set';

            return '<div class="available-job-card" data-job-id="' + job._id + '">' +
                '<div class="available-job-card-header">' +
                    '<h4>' + esc(job.title) + '</h4>' +
                    '<span class="urgency-badge ' + urgencyClass + '">' + esc(job.urgency) + '</span>' +
                '</div>' +
                '<div class="job-card-meta">' +
                    '<span>' + esc(catName) + '</span>' +
                    (locationText ? '<span>' + esc(locationText) + '</span>' : '') +
                    '<span>' + esc(date) + '</span>' +
                    '<span>' + budgetText + '</span>' +
                    (job.photoCount ? '<span>' + job.photoCount + ' photo' + (job.photoCount > 1 ? 's' : '') + '</span>' : '') +
                '</div>' +
                '<div class="job-card-description">' + esc(job.description) + '</div>' +
                '<div class="job-card-footer">' +
                    '<span class="quote-count-info">' + job.quoteCount + ' quote' + (job.quoteCount !== 1 ? 's' : '') + ' submitted</span>' +
                    '<button class="btn btn-primary btn-sm btn-submit-quote-for" data-job-id="' + job._id + '">Submit Quote</button>' +
                '</div>' +
            '</div>';
        }).join('');

        // Wire up quote buttons
        container.querySelectorAll('.btn-submit-quote-for').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                openSubmitQuoteForm(btn.dataset.jobId);
            });
        });
    }

    // --- Provider: Submit Quote Form ---
    async function openSubmitQuoteForm(jobId) {
        showView('view-submit-quote', 'provider-area');
        currentQuoteJobId = jobId;

        // Reset form
        $('form-submit-quote').reset();
        $('quoteMaterialsCost').value = '0';
        $('quoteTotalDisplay').textContent = 'R 0.00';
        $('commission-preview').style.display = 'none';

        // Fetch commission rate if not cached
        if (cachedCommissionRate === null) {
            fetchCommissionRate();
        }

        // Set default expiry to 7 days from now
        const expiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        $('quoteExpiresAt').value = expiry.toISOString().split('T')[0];

        // Set min date for available date
        const today = new Date().toISOString().split('T')[0];
        $('quoteAvailableDate').min = today;
        $('quoteExpiresAt').min = today;

        // Load job details for summary
        const summaryContainer = $('quote-job-summary');
        summaryContainer.innerHTML = '<p>Loading job details...</p>';

        try {
            const data = await Auth.apiCall('/jobs/' + jobId);
            renderQuoteJobSummary(data.job);
        } catch (err) {
            summaryContainer.innerHTML = '<p>Failed to load job details.</p>';
        }
    }

    function renderQuoteJobSummary(job) {
        const container = $('quote-job-summary');
        const cat = CATEGORIES.find(c => c.id === job.category);
        const catName = cat ? cat.name : job.category;
        const urgencyClass = getUrgencyClass(job.urgency);
        const locationText = [job.location.suburb, job.location.city, job.location.province].filter(Boolean).join(', ');
        const budgetText = job.budgetMin || job.budgetMax
            ? 'R' + (job.budgetMin || 0) + ' — R' + (job.budgetMax || '\u221E')
            : 'No budget set';

        container.innerHTML =
            '<h3>' + esc(job.title) + '</h3>' +
            '<div class="job-card-meta">' +
                '<span class="urgency-badge ' + urgencyClass + '">' + esc(job.urgency) + '</span>' +
                '<span>' + esc(catName) + '</span>' +
                (locationText ? '<span>' + esc(locationText) + '</span>' : '') +
                '<span>' + budgetText + '</span>' +
            '</div>' +
            '<p class="job-card-description">' + esc(job.description) + '</p>';
    }

    function autoCalcQuoteTotal() {
        const callout = parseFloat($('quoteCalloutFee').value) || 0;
        const labour = parseFloat($('quoteLabourCost').value) || 0;
        const materials = parseFloat($('quoteMaterialsCost').value) || 0;
        const total = callout + labour + materials;
        $('quoteTotalDisplay').textContent = 'R ' + total.toFixed(2);

        // Commission preview
        const preview = $('commission-preview');
        if (total > 0 && cachedCommissionRate !== null) {
            const rate = cachedCommissionRate;
            const fee = Math.round(total * rate * 100) / 100;
            const net = Math.round((total - fee) * 100) / 100;
            $('cp-quote-total').textContent = 'R ' + total.toFixed(2);
            $('cp-rate').textContent = Math.round(rate * 100);
            $('cp-fee').textContent = '-R ' + fee.toFixed(2);
            $('cp-net').textContent = 'R ' + net.toFixed(2);
            preview.style.display = '';
        } else {
            preview.style.display = 'none';
        }
    }

    function validateQuoteForm() {
        clearErrors($('form-submit-quote'));
        let valid = true;

        const callout = parseFloat($('quoteCalloutFee').value);
        if (isNaN(callout) || callout < 0) {
            showFieldError('quoteCalloutFee', 'quoteCalloutFee-error', 'Valid callout fee is required');
            valid = false;
        }

        const labour = parseFloat($('quoteLabourCost').value);
        if (isNaN(labour) || labour < 0) {
            showFieldError('quoteLabourCost', 'quoteLabourCost-error', 'Valid labour cost is required');
            valid = false;
        }

        const materials = parseFloat($('quoteMaterialsCost').value);
        if (isNaN(materials) || materials < 0) {
            showFieldError('quoteMaterialsCost', 'quoteMaterialsCost-error', 'Materials cost cannot be negative');
            valid = false;
        }

        if (!$('quoteEstimatedDuration').value.trim()) {
            showFieldError('quoteEstimatedDuration', 'quoteEstimatedDuration-error', 'Estimated duration is required');
            valid = false;
        }

        if (!$('quoteAvailableDate').value) {
            showFieldError('quoteAvailableDate', 'quoteAvailableDate-error', 'Available date is required');
            valid = false;
        }

        return valid;
    }

    async function submitQuote() {
        if (!validateQuoteForm()) return;
        if (!currentQuoteJobId) return;

        // One-time session payment reminder for providers
        if (!quoteSessionReminderShown) {
            quoteSessionReminderShown = true;
            await showTermsReminderModal();
        }

        const btn = $('btn-submit-quote');
        btn.disabled = true;
        btn.textContent = 'Submitting...';

        try {
            await Auth.apiCall('/quotes/submit', {
                method: 'POST',
                body: JSON.stringify({
                    jobId: currentQuoteJobId,
                    calloutFee: parseFloat($('quoteCalloutFee').value),
                    labourCost: parseFloat($('quoteLabourCost').value),
                    materialsCost: parseFloat($('quoteMaterialsCost').value) || 0,
                    estimatedDuration: $('quoteEstimatedDuration').value.trim(),
                    availableDate: $('quoteAvailableDate').value,
                    notes: $('quoteNotes').value.trim(),
                    expiresAt: $('quoteExpiresAt').value || null
                })
            });

            showToast('Quote submitted successfully!', 'success');
            openMyQuotes('all');
        } catch (err) {
            if (err.field) {
                showFieldError(err.field, err.field + '-error', err.message);
            } else {
                showToast(err.message || 'Failed to submit quote', 'error');
            }
        } finally {
            btn.disabled = false;
            btn.textContent = 'Submit Quote';
        }
    }

    // --- Provider: My Quotes ---
    async function openMyQuotes(filter) {
        showView('view-my-quotes', 'provider-area');
        const container = $('my-quotes-list');
        container.innerHTML = '<div class="results-empty-state"><p>Loading quotes...</p></div>';

        // Update tab states
        $$('.quotes-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.qfilter === (filter || 'all'));
        });

        try {
            const params = filter && filter !== 'all' ? '?status=' + encodeURIComponent(filter) : '';
            const data = await Auth.apiCall('/quotes/my-quotes' + params);
            myQuotesList = data.quotes || [];
            renderMyQuotes(myQuotesList);
        } catch (err) {
            container.innerHTML = '<div class="results-empty-state"><p>Failed to load quotes.</p></div>';
        }
    }

    function renderMyQuotes(quotes) {
        const container = $('my-quotes-list');

        if (quotes.length === 0) {
            container.innerHTML = '<div class="empty-state">' +
                '<div class="empty-icon">📝</div>' +
                '<h3>No Quotes</h3>' +
                '<p>You haven\'t submitted any quotes yet. Browse available jobs to get started!</p>' +
                '<button class="btn btn-primary btn-sm" id="btn-browse-from-quotes">Browse Jobs</button>' +
            '</div>';
            const browseBtn = $('btn-browse-from-quotes');
            if (browseBtn) browseBtn.addEventListener('click', () => openAvailableJobs());
            return;
        }

        container.innerHTML = quotes.map(q => {
            const statusCls = statusClass(q.status);
            const date = formatDate(q.createdAt);
            const locationText = q.jobLocation ? [q.jobLocation.suburb, q.jobLocation.city].filter(Boolean).join(', ') : '';
            const isPending = q.status === 'Pending';

            return '<div class="quote-card">' +
                '<div class="quote-card-header">' +
                    '<h4>' + esc(q.jobTitle) + '</h4>' +
                    '<span class="status-badge ' + statusCls + '">' + esc(q.status) + '</span>' +
                '</div>' +
                '<div class="quote-meta">' +
                    '<span class="quote-meta-item">' + esc(q.jobCategory) + '</span>' +
                    (locationText ? '<span class="quote-meta-item">' + esc(locationText) + '</span>' : '') +
                    '<span class="quote-meta-item">Submitted ' + esc(date) + '</span>' +
                    (q.jobUrgency ? '<span class="quote-meta-item urgency-badge ' + getUrgencyClass(q.jobUrgency) + '">' + esc(q.jobUrgency) + '</span>' : '') +
                '</div>' +
                '<table class="quote-pricing-table">' +
                    '<tr><td>Callout Fee</td><td>R ' + q.calloutFee.toFixed(2) + '</td></tr>' +
                    '<tr><td>Labour</td><td>R ' + q.labourCost.toFixed(2) + '</td></tr>' +
                    '<tr><td>Materials</td><td>R ' + q.materialsCost.toFixed(2) + '</td></tr>' +
                    '<tr class="quote-total-row"><td>Total</td><td>R ' + q.totalAmount.toFixed(2) + '</td></tr>' +
                    (q.estimatedCommission > 0 ?
                    '<tr class="quote-commission-row"><td>Platform fee (' + Math.round((q.estimatedCommissionRate || 0.10) * 100) + '%)</td><td>-R ' + q.estimatedCommission.toFixed(2) + '</td></tr>' +
                    '<tr class="quote-net-row"><td>You\'ll receive</td><td>R ' + q.providerNetAmount.toFixed(2) + '</td></tr>' : '') +
                '</table>' +
                '<div class="quote-meta">' +
                    '<span class="quote-meta-item">Duration: ' + esc(q.estimatedDuration) + '</span>' +
                    '<span class="quote-meta-item">Available: ' + formatDate(q.availableDate) + '</span>' +
                    '<span class="quote-meta-item">Expires: ' + formatDate(q.expiresAt) + '</span>' +
                '</div>' +
                (q.notes ? '<div class="quote-notes">"' + esc(q.notes) + '"</div>' : '') +
                (isPending ? '<div class="quote-actions">' +
                    '<button class="btn btn-outline btn-sm btn-edit-quote" data-quote-id="' + q._id + '">Edit</button>' +
                    '<button class="btn btn-danger btn-sm btn-withdraw-quote" data-quote-id="' + q._id + '">Withdraw</button>' +
                '</div>' : '') +
            '</div>';
        }).join('');

        // Wire up actions
        container.querySelectorAll('.btn-withdraw-quote').forEach(btn => {
            btn.addEventListener('click', () => withdrawQuote(btn.dataset.quoteId));
        });
        container.querySelectorAll('.btn-edit-quote').forEach(btn => {
            btn.addEventListener('click', () => openEditQuote(btn.dataset.quoteId));
        });
    }

    async function withdrawQuote(quoteId) {
        showConfirm('Withdraw Quote', 'Are you sure you want to withdraw this quote? This cannot be undone.', async () => {
            try {
                await Auth.apiCall('/quotes/' + quoteId + '/withdraw', { method: 'PUT' });
                showToast('Quote withdrawn', 'success');
                openMyQuotes($$('.quotes-tab.active')[0]?.dataset.qfilter || 'all');
            } catch (err) {
                showToast(err.message || 'Failed to withdraw quote', 'error');
            }
        });
    }

    function openEditQuote(quoteId) {
        const quote = myQuotesList.find(q => q._id === quoteId);
        if (!quote) return;

        // Navigate to submit quote form, pre-fill with existing data
        showView('view-submit-quote', 'provider-area');
        currentQuoteJobId = quote.jobId;

        // Render job summary
        const summaryContainer = $('quote-job-summary');
        summaryContainer.innerHTML =
            '<h3>' + esc(quote.jobTitle) + '</h3>' +
            '<div class="job-card-meta">' +
                '<span>' + esc(quote.jobCategory) + '</span>' +
                (quote.jobLocation && quote.jobLocation.city ? '<span>' + esc(quote.jobLocation.city) + '</span>' : '') +
            '</div>';

        // Fill form with existing values
        $('quoteCalloutFee').value = quote.calloutFee;
        $('quoteLabourCost').value = quote.labourCost;
        $('quoteMaterialsCost').value = quote.materialsCost;
        $('quoteEstimatedDuration').value = quote.estimatedDuration;
        $('quoteAvailableDate').value = quote.availableDate ? new Date(quote.availableDate).toISOString().split('T')[0] : '';
        $('quoteExpiresAt').value = quote.expiresAt ? new Date(quote.expiresAt).toISOString().split('T')[0] : '';
        $('quoteNotes').value = quote.notes || '';
        autoCalcQuoteTotal();

        // Change submit button to update
        const btn = $('btn-submit-quote');
        btn.textContent = 'Update Quote';
        btn.dataset.editQuoteId = quoteId;
    }

    async function submitEditQuote(quoteId) {
        if (!validateQuoteForm()) return;

        const btn = $('btn-submit-quote');
        btn.disabled = true;
        btn.textContent = 'Updating...';

        try {
            await Auth.apiCall('/quotes/' + quoteId + '/edit', {
                method: 'PUT',
                body: JSON.stringify({
                    calloutFee: parseFloat($('quoteCalloutFee').value),
                    labourCost: parseFloat($('quoteLabourCost').value),
                    materialsCost: parseFloat($('quoteMaterialsCost').value) || 0,
                    estimatedDuration: $('quoteEstimatedDuration').value.trim(),
                    availableDate: $('quoteAvailableDate').value,
                    notes: $('quoteNotes').value.trim(),
                    expiresAt: $('quoteExpiresAt').value || null
                })
            });

            showToast('Quote updated successfully!', 'success');
            openMyQuotes('Pending');
        } catch (err) {
            showToast(err.message || 'Failed to update quote', 'error');
        } finally {
            btn.disabled = false;
            btn.textContent = 'Update Quote';
        }
    }

    // --- Customer: View Quotes for a Job ---
    async function openJobQuotes(jobId) {
        showView('view-job-quotes', 'customer-area');
        const container = $('job-quotes-list');
        container.innerHTML = '<div class="results-empty-state"><p>Loading quotes...</p></div>';
        $('quotes-job-summary').innerHTML = '';
        $('quotes-count-title').textContent = 'Loading...';

        try {
            const data = await Auth.apiCall('/quotes/job/' + jobId);
            jobQuotesList = data.quotes || [];
            currentQuoteJobId = jobId;

            // Render job summary
            if (data.job) {
                renderCustomerQuoteJobSummary(data.job);
            }

            $('quotes-count-title').textContent = jobQuotesList.length + ' Quote' + (jobQuotesList.length !== 1 ? 's' : '') + ' Received';
            renderJobQuotes(jobQuotesList);
        } catch (err) {
            container.innerHTML = '<div class="results-empty-state"><p>Failed to load quotes.</p></div>';
            $('quotes-count-title').textContent = 'Error';
        }
    }

    function renderCustomerQuoteJobSummary(job) {
        const container = $('quotes-job-summary');
        const cat = CATEGORIES.find(c => c.id === job.category);
        const catName = cat ? cat.name : job.category;
        const urgencyClass = getUrgencyClass(job.urgency);
        const locationText = [job.location.suburb, job.location.city].filter(Boolean).join(', ');
        const statusCls = statusClass(job.status);

        container.innerHTML =
            '<div class="job-card-header">' +
                '<h3>' + esc(job.title) + '</h3>' +
                '<span class="status-badge ' + statusCls + '">' + esc(job.status) + '</span>' +
            '</div>' +
            '<div class="job-card-meta">' +
                '<span class="urgency-badge ' + urgencyClass + '">' + esc(job.urgency) + '</span>' +
                '<span>' + esc(catName) + '</span>' +
                (locationText ? '<span>' + esc(locationText) + '</span>' : '') +
            '</div>';
    }

    function renderJobQuotes(quotes) {
        const container = $('job-quotes-list');

        if (quotes.length === 0) {
            container.innerHTML = '<div class="empty-state">' +
                '<div class="empty-icon">📬</div>' +
                '<h3>No Quotes Yet</h3>' +
                '<p>Providers haven\'t submitted quotes for this job yet. Check back soon!</p>' +
            '</div>';
            return;
        }

        container.innerHTML = quotes.map(q => {
            const statusCls = statusClass(q.status);
            const isPending = q.status === 'Pending';
            const avatarContent = q.profilePicture
                ? '<img src="' + q.profilePicture + '" alt="' + esc(q.providerName) + '">'
                : getInitials(q.providerName || 'P');

            return '<div class="quote-card">' +
                '<div class="quote-provider-info">' +
                    '<div class="quote-provider-avatar">' + avatarContent + '</div>' +
                    '<div class="quote-provider-details">' +
                        '<div class="quote-provider-name">' + esc(q.providerName) +
                            (q.businessName ? ' <span style="color:var(--text-muted)">(' + esc(q.businessName) + ')</span>' : '') +
                        '</div>' +
                        '<div class="quote-provider-specialty">' + esc(q.tradeSpecialty || '') + '</div>' +
                        '<div class="quote-provider-rating">' +
                            renderStars(q.rating || 0) + ' (' + (q.reviewCount || 0) + ' reviews)' +
                        '</div>' +
                    '</div>' +
                    '<div>' +
                        (q.isVerified ? '<span class="v-badge verified"><span class="v-badge-icon">✔</span> Verified</span>' : '') +
                        '<span class="status-badge ' + statusCls + '">' + esc(q.status) + '</span>' +
                    '</div>' +
                '</div>' +
                '<table class="quote-pricing-table">' +
                    '<tr><td>Callout Fee</td><td>R ' + q.calloutFee.toFixed(2) + '</td></tr>' +
                    '<tr><td>Labour</td><td>R ' + q.labourCost.toFixed(2) + '</td></tr>' +
                    '<tr><td>Materials</td><td>R ' + q.materialsCost.toFixed(2) + '</td></tr>' +
                    '<tr class="quote-total-row"><td>Total</td><td>R ' + q.totalAmount.toFixed(2) + '</td></tr>' +
                '</table>' +
                (q.estimatedCommission > 0 ? '<p class="quote-includes-fee">Includes platform service fee</p>' : '') +
                '<div class="quote-meta">' +
                    '<span class="quote-meta-item">Duration: ' + esc(q.estimatedDuration) + '</span>' +
                    '<span class="quote-meta-item">Available: ' + formatDate(q.availableDate) + '</span>' +
                    '<span class="quote-meta-item">Valid until: ' + formatDate(q.expiresAt) + '</span>' +
                '</div>' +
                (q.notes ? '<div class="quote-notes">"' + esc(q.notes) + '"</div>' : '') +
                (isPending ? '<div class="quote-actions">' +
                    '<button class="btn btn-success btn-sm btn-accept-quote" data-quote-id="' + q._id + '">Accept Quote</button>' +
                    '<button class="btn btn-danger btn-sm btn-decline-quote" data-quote-id="' + q._id + '">Decline</button>' +
                '</div>' : '') +
            '</div>';
        }).join('');

        // Wire up accept/decline buttons
        container.querySelectorAll('.btn-accept-quote').forEach(btn => {
            btn.addEventListener('click', () => acceptQuote(btn.dataset.quoteId));
        });
        container.querySelectorAll('.btn-decline-quote').forEach(btn => {
            btn.addEventListener('click', () => declineQuote(btn.dataset.quoteId));
        });
    }

    async function acceptQuote(quoteId) {
        const otherPending = jobQuotesList.filter(q => q._id !== quoteId && q.status === 'Pending').length;
        const msg = otherPending > 0
            ? 'Accepting this quote will decline ' + otherPending + ' other pending quote' + (otherPending > 1 ? 's' : '') + '. You will then be taken to payment. Continue?'
            : 'Accept this quote? You will be taken to a secure payment page to confirm the booking.';

        showConfirm('Accept Quote', msg, async () => {
            try {
                await Auth.apiCall('/quotes/' + quoteId + '/accept', { method: 'PUT' });
                currentPaymentQuoteId = quoteId;
                showToast('Quote accepted! Please complete payment to confirm.', 'success');
                await openPaymentView(quoteId);
            } catch (err) {
                showToast(err.message || 'Failed to accept quote', 'error');
            }
        });
    }

    async function declineQuote(quoteId) {
        showConfirm('Decline Quote', 'Are you sure you want to decline this quote?', async () => {
            try {
                await Auth.apiCall('/quotes/' + quoteId + '/decline', { method: 'PUT' });
                showToast('Quote declined', 'success');
                openJobQuotes(currentQuoteJobId);
            } catch (err) {
                showToast(err.message || 'Failed to decline quote', 'error');
            }
        });
    }

    // ===== PAYMENT FUNCTIONS =====

    async function openPaymentView(quoteId) {
        try {
            const data = await Auth.apiCall('/payments/initialize', {
                method: 'POST',
                body: JSON.stringify({ quoteId })
            });
            currentPaymentData = data;
            renderPaymentSummary(data);
            showView('view-payment', 'customer-area');
        } catch (err) {
            showToast(err.message || 'Failed to initialize payment', 'error');
        }
    }

    function renderPaymentSummary(data) {
        const fmt = function (n) { return 'R ' + Number(n).toFixed(2); };
        const b = data.breakdown;

        const card = $('payment-summary-card');
        card.innerHTML =
            '<div class="payment-job-title">' +
                '<h3>' + esc(data.job.title) + '</h3>' +
                '<p class="text-muted">Provider: ' + esc(data.job.providerName) + '</p>' +
            '</div>' +
            '<div class="payment-line-items">' +
                '<div class="payment-line">' +
                    '<span>Callout Fee</span>' +
                    '<span>' + fmt(b.calloutFee) + '</span>' +
                '</div>' +
                '<div class="payment-line">' +
                    '<span>Labour Cost</span>' +
                    '<span>' + fmt(b.labourCost) + '</span>' +
                '</div>' +
                (b.materialsCost > 0 ?
                '<div class="payment-line">' +
                    '<span>Materials</span>' +
                    '<span>' + fmt(b.materialsCost) + '</span>' +
                '</div>' : '') +
                '<div class="payment-line payment-subtotal">' +
                    '<span>Subtotal</span>' +
                    '<span>' + fmt(b.subtotal) + '</span>' +
                '</div>' +
                '<div class="payment-line payment-commission">' +
                    '<span>Platform Fee (' + Math.round(b.commissionRate * 100) + '%)</span>' +
                    '<span>' + fmt(b.commissionAmount) + '</span>' +
                '</div>' +
                '<div class="payment-line payment-total">' +
                    '<span>Total (ZAR)</span>' +
                    '<span>' + fmt(b.total) + '</span>' +
                '</div>' +
            '</div>' +
            '<p class="payment-escrow-notice">' +
                'Payment is held securely in escrow and released to the provider only after the job is completed.' +
            '</p>';

        const actions = $('payment-actions');
        actions.innerHTML =
            '<button class="btn btn-primary btn-lg btn-full" id="btn-pay-now">' +
                'Pay ' + fmt(b.total) + ' Securely' +
            '</button>' +
            '<button class="btn btn-outline btn-full" id="btn-cancel-payment">' +
                'Cancel' +
            '</button>';

        $('btn-pay-now').addEventListener('click', launchPaystackPopup);
        $('btn-cancel-payment').addEventListener('click', function () {
            showView('view-my-jobs', 'customer-area');
            loadMyJobs('all');
        });
    }

    function launchPaystackPopup() {
        if (!currentPaymentData) return;

        var handler = PaystackPop.setup({
            key: currentPaymentData.publicKey,
            email: authUser.email,
            amount: currentPaymentData.amountInKobo,
            currency: 'ZAR',
            ref: currentPaymentData.reference,
            onClose: function () {
                showToast('Payment cancelled. You can retry from My Jobs.', 'warning');
            },
            callback: function (response) {
                handlePaystackSuccess(response.reference);
            }
        });
        handler.openIframe();
    }

    async function handlePaystackSuccess(reference) {
        try {
            showToast('Verifying payment...', 'info');
            const result = await Auth.apiCall('/payments/verify/' + encodeURIComponent(reference));

            if (result.status === 'successful') {
                showToast('Payment successful! Your job is confirmed.', 'success');
                currentPaymentData = null;
                currentPaymentQuoteId = null;
                showView('view-my-jobs', 'customer-area');
                loadMyJobs('all');
            } else {
                showToast('Payment could not be verified: ' + (result.message || 'Please contact support.'), 'error');
                renderPaymentRetry();
            }
        } catch (err) {
            showToast('Verification failed. Your payment may still have been processed — check My Jobs.', 'warning');
            renderPaymentRetry();
        }
    }

    function renderPaymentRetry() {
        var btn = $('btn-pay-now');
        if (btn) {
            btn.textContent = 'Retry Payment';
            btn.disabled = false;
        }
    }

    async function openPaymentForJob(jobId) {
        try {
            // Find the accepted quote for this job
            const data = await Auth.apiCall('/quotes/job/' + jobId);
            if (!data.quotes || data.quotes.length === 0) {
                showToast('No quotes found for this job', 'error');
                return;
            }
            const acceptedQuote = data.quotes.find(function (q) { return q.status === 'Accepted'; });
            if (!acceptedQuote) {
                showToast('No accepted quote found', 'error');
                return;
            }
            currentPaymentQuoteId = acceptedQuote._id;
            await openPaymentView(acceptedQuote._id);
        } catch (err) {
            showToast(err.message || 'Failed to load payment', 'error');
        }
    }

    // ===== ESCROW & JOB COMPLETION =====

    async function loadProviderActiveJobs() {
        try {
            const data = await Auth.apiCall('/jobs/provider/active');
            renderProviderActiveJobs(data.jobs || []);
            showView('view-provider-active-jobs', 'provider-area');
        } catch (err) {
            showToast(err.message || 'Failed to load active jobs', 'error');
        }
    }

    function renderProviderActiveJobs(jobs) {
        var container = $('provider-active-jobs-list');
        if (jobs.length === 0) {
            container.innerHTML = '<div class="results-empty-state"><p>No active jobs.</p></div>';
            return;
        }

        var fmt = function (n) { return 'R ' + Number(n).toFixed(2); };

        container.innerHTML = jobs.map(function (job) {
            var escrowBadge = '';
            if (job.escrowStatus === 'held') {
                escrowBadge = '<div class="escrow-badge held">Payment Secured in Escrow</div>';
            } else if (job.escrowStatus === 'disputed') {
                escrowBadge = '<div class="escrow-badge disputed">Dispute Open</div>';
            }

            var chatBtn = '<button class="btn btn-secondary btn-sm btn-open-chat" data-job-id="' + job._id + '" data-job-title="' + esc(job.title) + '">💬</button>';
            var actionsHtml = '';
            if (job.status === 'Paid - Awaiting Start') {
                actionsHtml = '<button class="btn btn-primary btn-sm btn-start-job" data-job-id="' + job._id + '">Start Job</button>' + chatBtn;
            } else if (job.status === 'In Progress') {
                actionsHtml =
                    '<div class="location-sharing-badge" id="loc-badge-' + job._id + '" style="display:none">📍 Location Sharing Active</div>' +
                    '<button class="btn btn-success btn-sm btn-ive-arrived" data-job-id="' + job._id + '">I\'ve Arrived</button>' +
                    '<button class="btn btn-outline btn-sm btn-mark-complete" data-job-id="' + job._id + '">Mark Complete</button>' +
                    chatBtn;
            } else if (job.status === 'Provider On Site') {
                actionsHtml =
                    '<div class="location-sharing-badge" style="display:block">✓ On Site — Location Active</div>' +
                    '<button class="btn btn-success btn-sm btn-mark-complete" data-job-id="' + job._id + '">Mark Complete</button>' +
                    chatBtn;
            } else if (job.status === 'Completed - Pending Confirmation') {
                actionsHtml = chatBtn + '<div class="text-muted" style="font-size:0.85rem">Awaiting customer confirmation</div>';
                if (job.autoReleaseAt) {
                    var releaseDate = new Date(job.autoReleaseAt);
                    actionsHtml += '<div class="auto-release-notice">Auto-release: ' + releaseDate.toLocaleDateString() + ' ' + releaseDate.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}) + '</div>';
                }
            }

            var locationText = job.location ? [job.location.suburb, job.location.city].filter(Boolean).join(', ') : '';

            return '<div class="job-card">' +
                '<div class="job-card-header">' +
                    '<h4 class="job-card-title">' + esc(job.title) + '</h4>' +
                    '<span class="status-badge ' + statusClass(job.status) + '">' + esc(job.status) + '</span>' +
                '</div>' +
                '<div class="job-card-meta">' +
                    '<span>' + esc(job.category) + '</span>' +
                    (locationText ? '<span>' + esc(locationText) + '</span>' : '') +
                '</div>' +
                '<div class="provider-amount-breakdown">' +
                    '<span>You receive: <strong>' + fmt(job.providerAmount) + '</strong></span>' +
                '</div>' +
                escrowBadge +
                '<div class="job-card-actions">' + actionsHtml + '</div>' +
            '</div>';
        }).join('');

        container.querySelectorAll('.btn-start-job').forEach(function (btn) {
            btn.addEventListener('click', function () { startJob(btn.dataset.jobId); });
        });
        container.querySelectorAll('.btn-mark-complete').forEach(function (btn) {
            btn.addEventListener('click', function () { markJobComplete(btn.dataset.jobId); });
        });
        container.querySelectorAll('.btn-open-chat').forEach(function (btn) {
            btn.addEventListener('click', function () { openChat(btn.dataset.jobId, btn.dataset.jobTitle); });
        });
        container.querySelectorAll('.btn-ive-arrived').forEach(function (btn) {
            btn.addEventListener('click', function () { openArrivalCodeModal(btn.dataset.jobId); });
        });
    }

    async function startJob(jobId) {
        showConfirm('Start Job', 'Confirm that you are heading to the job location?', async function () {
            try {
                await Auth.apiCall('/jobs/' + jobId + '/start', { method: 'PUT' });
                showToast('Job started! Head to the customer\'s location.', 'success');
                startLocationSharing(jobId);
                loadProviderActiveJobs();
                updateEmergencyButton();
            } catch (err) {
                showToast(err.message || 'Failed to start job', 'error');
            }
        });
    }

    async function markJobComplete(jobId) {
        showConfirm('Mark Complete', 'Mark this job as complete? The customer will be asked to confirm, and funds will be released from escrow.', async function () {
            try {
                await Auth.apiCall('/jobs/' + jobId + '/mark-complete', { method: 'PUT' });
                showToast('Job marked complete! Awaiting customer confirmation.', 'success');
                loadProviderActiveJobs();
            } catch (err) {
                showToast(err.message || 'Failed to mark job complete', 'error');
            }
        });
    }

    async function openConfirmCompletion(jobId) {
        try {
            var jobData = await Auth.apiCall('/jobs/' + jobId);
            var paymentData = await Auth.apiCall('/payments/job/' + jobId);
            var job = jobData.job;
            var payment = paymentData.payment;

            var fmt = function (n) { return 'R ' + Number(n).toFixed(2); };

            // Auto-release notice
            var noticeEl = $('auto-release-notice');
            if (payment && payment.escrowStatus === 'held') {
                noticeEl.innerHTML = '<p>The provider has marked this job as complete. Please review and confirm.</p>' +
                    '<p class="text-muted" style="font-size:0.8rem">If you do not respond within 48 hours, payment will be automatically released to the provider.</p>';
                noticeEl.style.display = 'block';
            } else {
                noticeEl.style.display = 'none';
            }

            var card = $('confirmation-card');
            card.innerHTML =
                '<div class="payment-job-title">' +
                    '<h3>' + esc(job.title) + '</h3>' +
                    '<p class="text-muted">' + esc(job.category) + '</p>' +
                '</div>' +
                (payment ? '<div class="payment-line-items">' +
                    '<div class="payment-line"><span>Total Paid</span><span>' + fmt(payment.totalAmount) + '</span></div>' +
                    (payment.commissionAmount ? '<div class="payment-line payment-commission"><span>Platform Fee</span><span>' + fmt(payment.commissionAmount) + '</span></div>' : '') +
                '</div>' : '') +
                '<div class="payment-escrow-notice">' +
                    'By confirming, payment of ' + (payment ? fmt(payment.providerAmount) : 'the quoted amount') + ' will be released to the provider.' +
                '</div>';

            var actions = $('confirmation-actions');
            actions.innerHTML =
                '<button class="btn btn-primary btn-lg btn-full" id="btn-confirm-complete">Confirm Job Complete</button>' +
                '<button class="btn btn-outline btn-full" id="btn-report-issue" style="margin-top:0.75rem">Report Issue</button>';

            $('btn-confirm-complete').addEventListener('click', function () { confirmJobComplete(jobId); });
            $('btn-report-issue').addEventListener('click', function () { openDisputeForm(jobId); });

            showView('view-confirm-completion', 'customer-area');
        } catch (err) {
            showToast(err.message || 'Failed to load job details', 'error');
        }
    }

    async function confirmJobComplete(jobId) {
        showConfirm('Confirm Completion', 'Are you satisfied with the work? Payment will be released to the provider.', async function () {
            try {
                var result = await Auth.apiCall('/jobs/' + jobId + '/confirm-complete', { method: 'PUT' });
                if (result.payoutId) {
                    showToast('Job completed! Payment released. Payout ref: ' + result.payoutReference, 'success');
                } else {
                    showToast('Job completed! Payment released to provider.', 'success');
                }
                showView('view-my-jobs', 'customer-area');
                loadMyJobs('all');
            } catch (err) {
                showToast(err.message || 'Failed to confirm completion', 'error');
            }
        });
    }

    async function openDisputeForm(jobId) {
        try {
            var jobData = await Auth.apiCall('/jobs/' + jobId);
            var job = jobData.job;

            $('dispute-job-summary').innerHTML =
                '<div class="payment-job-title">' +
                    '<h3>' + esc(job.title) + '</h3>' +
                    '<p class="text-muted">' + esc(job.category) + '</p>' +
                '</div>';

            $('dispute-reason').value = '';

            var submitBtn = $('btn-submit-dispute');
            // Remove old listeners by cloning
            var newBtn = submitBtn.cloneNode(true);
            submitBtn.parentNode.replaceChild(newBtn, submitBtn);
            newBtn.addEventListener('click', function () { submitDispute(jobId); });

            showView('view-dispute', 'customer-area');
        } catch (err) {
            showToast(err.message || 'Failed to load job', 'error');
        }
    }

    async function submitDispute(jobId) {
        var reason = $('dispute-reason').value.trim();
        if (!reason) {
            showToast('Please describe the issue', 'error');
            return;
        }

        try {
            await Auth.apiCall('/jobs/' + jobId + '/dispute', {
                method: 'POST',
                body: JSON.stringify({ reason: reason })
            });
            showToast('Dispute submitted. Our team will review it.', 'success');
            showView('view-my-jobs', 'customer-area');
            loadMyJobs('all');
        } catch (err) {
            showToast(err.message || 'Failed to submit dispute', 'error');
        }
    }

    async function loadEscrowBalance() {
        try {
            var data = await Auth.apiCall('/payments/escrow/balance');
            renderEscrowBalance(data);
            showView('view-escrow-balance', 'provider-area');
        } catch (err) {
            showToast(err.message || 'Failed to load earnings', 'error');
        }
    }

    function renderEscrowBalance(data) {
        var fmt = function (n) { return 'R ' + Number(n).toFixed(2); };

        $('escrow-balance-cards').innerHTML =
            '<div class="escrow-balance-card held">' +
                '<div class="escrow-balance-value">' + fmt(data.inEscrow) + '</div>' +
                '<div class="escrow-balance-label">In Escrow</div>' +
            '</div>' +
            '<div class="escrow-balance-card released">' +
                '<div class="escrow-balance-value">' + fmt(data.available) + '</div>' +
                '<div class="escrow-balance-label">Available</div>' +
            '</div>' +
            '<div class="escrow-balance-card total">' +
                '<div class="escrow-balance-value">' + fmt(data.totalEarned) + '</div>' +
                '<div class="escrow-balance-label">Total Earned</div>' +
            '</div>';

        var container = $('escrow-jobs-list');
        if (!data.jobs || data.jobs.length === 0) {
            container.innerHTML = '<div class="results-empty-state"><p>No payment history yet.</p></div>';
            return;
        }

        container.innerHTML = data.jobs.map(function (job) {
            var statusBadge = '<span class="escrow-badge ' + job.escrowStatus + '">' +
                (job.escrowStatus === 'held' ? 'Held' : job.escrowStatus === 'released' ? 'Released' : job.escrowStatus === 'disputed' ? 'Disputed' : 'Refunded') +
                '</span>';
            var date = job.releasedAt ? new Date(job.releasedAt).toLocaleDateString() : (job.heldAt ? new Date(job.heldAt).toLocaleDateString() : '');

            return '<div class="job-card">' +
                '<div class="job-card-header">' +
                    '<span>' + fmt(job.providerAmount) + '</span>' +
                    statusBadge +
                '</div>' +
                '<div class="job-card-meta">' +
                    '<span>Customer paid: ' + fmt(job.totalAmount) + '</span>' +
                    '<span>Platform fee: ' + fmt(job.commissionAmount) + '</span>' +
                    (date ? '<span>' + date + '</span>' : '') +
                '</div>' +
            '</div>';
        }).join('');
    }

    async function loadAdminDisputes() {
        try {
            var data = await Auth.apiCall('/admin/disputes?status=open');
            renderAdminDisputes(data.disputes || []);
        } catch (err) {
            showToast(err.message || 'Failed to load disputes', 'error');
        }
    }

    function renderAdminDisputes(disputes) {
        var container = $('admin-disputes-list');
        if (disputes.length === 0) {
            container.innerHTML = '<div class="results-empty-state"><p>No open disputes.</p></div>';
            return;
        }

        var fmt = function (n) { return 'R ' + Number(n).toFixed(2); };

        container.innerHTML = disputes.map(function (d) {
            return '<div class="admin-dispute-card" data-payment-id="' + d._id + '">' +
                '<div class="job-card-header">' +
                    '<h4>' + esc(d.jobTitle) + '</h4>' +
                    '<span class="escrow-badge disputed">Open</span>' +
                '</div>' +
                '<div class="job-card-meta">' +
                    '<span>Customer: ' + esc(d.customerName) + '</span>' +
                    '<span>Provider: ' + esc(d.providerName) + '</span>' +
                    '<span>Amount: ' + fmt(d.totalAmount) + '</span>' +
                '</div>' +
                '<div class="dispute-reason-text">' +
                    '<strong>Reason:</strong> ' + esc(d.disputeReason || 'No reason provided') +
                '</div>' +
                '<div class="job-card-actions">' +
                    '<button class="btn btn-primary btn-sm btn-resolve-release" data-payment-id="' + d._id + '">Release to Provider</button>' +
                    '<button class="btn btn-outline btn-sm btn-resolve-refund" data-payment-id="' + d._id + '">Refund Customer</button>' +
                '</div>' +
            '</div>';
        }).join('');

        container.querySelectorAll('.btn-resolve-release').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var pid = btn.dataset.paymentId;
                showConfirm('Release to Provider', 'Release escrow funds to the provider and complete the job?', function () {
                    resolveDispute(pid, 'released_to_provider', 'Admin resolved: funds released to provider.');
                });
            });
        });
        container.querySelectorAll('.btn-resolve-refund').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var pid = btn.dataset.paymentId;
                showConfirm('Refund Customer', 'Refund the customer and cancel the job?', function () {
                    resolveDispute(pid, 'refunded_to_customer', 'Admin resolved: funds refunded to customer.');
                });
            });
        });
    }

    async function resolveDispute(paymentId, outcome, resolution) {
        try {
            await Auth.apiCall('/admin/disputes/' + paymentId + '/resolve', {
                method: 'PUT',
                body: JSON.stringify({ outcome: outcome, resolution: resolution })
            });
            showToast('Dispute resolved.', 'success');
            loadAdminDisputes();
        } catch (err) {
            showToast(err.message || 'Failed to resolve dispute', 'error');
        }
    }

    // ===== ADMIN COMMISSION DASHBOARD =====

    async function loadAdminCommissionStats() {
        var statsContainer = $('commission-stats-cards');
        var tableContainer = $('commission-category-table');
        statsContainer.innerHTML = '<p>Loading commission data...</p>';
        tableContainer.innerHTML = '';

        try {
            var data = await Auth.apiCall('/commission/admin/stats');
            renderAdminCommissionStats(data);
        } catch (err) {
            statsContainer.innerHTML = '<p>Failed to load commission stats.</p>';
            showToast(err.message || 'Failed to load commission stats', 'error');
        }
    }

    function renderAdminCommissionStats(data) {
        var fmt = function (n) { return 'R ' + Number(n || 0).toFixed(2); };

        $('commission-stats-cards').innerHTML =
            '<div class="commission-stat-card">' +
                '<div class="commission-stat-value">' + fmt(data.totalCommission) + '</div>' +
                '<div class="commission-stat-label">Total Commission Earned</div>' +
            '</div>' +
            '<div class="commission-stat-card">' +
                '<div class="commission-stat-value">' + fmt(data.thisMonthCommission) + '</div>' +
                '<div class="commission-stat-label">This Month</div>' +
            '</div>' +
            '<div class="commission-stat-card">' +
                '<div class="commission-stat-value">' + fmt(data.averageCommission) + '</div>' +
                '<div class="commission-stat-label">Avg per Job</div>' +
            '</div>' +
            '<div class="commission-stat-card">' +
                '<div class="commission-stat-value">' + data.totalTransactions + '</div>' +
                '<div class="commission-stat-label">Total Transactions</div>' +
            '</div>' +
            '<div class="commission-stat-card">' +
                '<div class="commission-stat-value">' + fmt(data.netCommission) + '</div>' +
                '<div class="commission-stat-label">Net Commission</div>' +
            '</div>' +
            '<div class="commission-stat-card">' +
                '<div class="commission-stat-value">' + fmt(data.totalRefundedCommission) + '</div>' +
                '<div class="commission-stat-label">Refunded Commission</div>' +
            '</div>';

        // Category breakdown table
        var categories = data.categoryBreakdown || [];
        if (categories.length === 0) {
            $('commission-category-table').innerHTML = '<p class="text-muted">No category data available.</p>';
            return;
        }

        $('commission-category-table').innerHTML =
            '<table class="data-table">' +
                '<thead><tr>' +
                    '<th>Category</th>' +
                    '<th>Jobs</th>' +
                    '<th>Gross Revenue</th>' +
                    '<th>Commission</th>' +
                    '<th>Avg Commission</th>' +
                '</tr></thead>' +
                '<tbody>' +
                categories.map(function (c) {
                    return '<tr>' +
                        '<td>' + esc(c.category) + '</td>' +
                        '<td>' + c.count + '</td>' +
                        '<td>' + fmt(c.totalGross) + '</td>' +
                        '<td>' + fmt(c.totalCommission) + '</td>' +
                        '<td>' + fmt(c.avgCommission) + '</td>' +
                    '</tr>';
                }).join('') +
                '</tbody>' +
            '</table>';
    }

    async function exportCommissionCSV() {
        try {
            var token = localStorage.getItem('tc_token');
            var response = await fetch('/api/commission/admin/export', {
                headers: { 'Authorization': 'Bearer ' + token }
            });
            if (!response.ok) throw new Error('Export failed');
            var blob = await response.blob();
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = 'commission-report-' + new Date().toISOString().split('T')[0] + '.csv';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showToast('CSV exported successfully', 'success');
        } catch (err) {
            showToast(err.message || 'Failed to export CSV', 'error');
        }
    }

    // ===== PROVIDER EARNINGS DASHBOARD =====

    async function loadProviderEarnings() {
        try {
            var data = await Auth.apiCall('/commission/provider/earnings');
            renderProviderEarnings(data);
        } catch (err) {
            showToast(err.message || 'Failed to load earnings', 'error');
        }
    }

    function renderProviderEarnings(data) {
        var fmt = function (n) { return 'R ' + Number(n || 0).toFixed(2); };

        $('earnings-stats').innerHTML =
            '<div class="earnings-stats-grid">' +
                '<div class="earnings-stat">' +
                    '<div class="earnings-stat-value">' + fmt(data.totalEarned) + '</div>' +
                    '<div class="earnings-stat-label">Total Earned</div>' +
                '</div>' +
                '<div class="earnings-stat">' +
                    '<div class="earnings-stat-value">' + data.completedJobs + '</div>' +
                    '<div class="earnings-stat-label">Jobs Completed</div>' +
                '</div>' +
                '<div class="earnings-stat">' +
                    '<div class="earnings-stat-value">' + fmt(data.averagePerJob) + '</div>' +
                    '<div class="earnings-stat-label">Avg per Job</div>' +
                '</div>' +
                '<div class="earnings-stat">' +
                    '<div class="earnings-stat-value">' + fmt(data.totalCommissionPaid) + '</div>' +
                    '<div class="earnings-stat-label">Commission Paid</div>' +
                '</div>' +
            '</div>';
    }

    // ===== PAYOUT FUNCTIONS =====

    async function loadProviderPayouts() {
        try {
            var data = await Auth.apiCall('/payouts/provider');
            renderProviderPayouts(data);
        } catch (err) {
            var container = $('payout-history-list');
            if (container) container.innerHTML = '<div class="results-empty-state"><p>Unable to load payout history.</p></div>';
        }
    }

    function renderProviderPayouts(data) {
        var container = $('payout-history-list');
        if (!container) return;

        if (!data.payouts || data.payouts.length === 0) {
            container.innerHTML = '<div class="results-empty-state"><p>No payouts yet. Payouts are created when escrow is released.</p></div>';
            return;
        }

        var fmt = function (n) { return 'R ' + Number(n || 0).toFixed(2); };

        var statusLabels = {
            pending: 'Pending',
            processing: 'Processing',
            completed: 'Completed',
            failed: 'Failed'
        };

        container.innerHTML = data.payouts.map(function (p) {
            var statusBadge = '<span class="payout-status-badge ' + p.payoutStatus + '">' +
                (statusLabels[p.payoutStatus] || p.payoutStatus) + '</span>';
            var date = p.completedAt ? new Date(p.completedAt).toLocaleDateString() :
                new Date(p.createdAt).toLocaleDateString();

            return '<div class="payout-card">' +
                '<div class="payout-card-header">' +
                    '<div>' +
                        '<h4>' + esc(p.jobTitle || 'Unknown Job') + '</h4>' +
                        '<span class="payout-ref">' + esc(p.referenceNumber) + '</span>' +
                    '</div>' +
                    statusBadge +
                '</div>' +
                '<div class="payout-breakdown">' +
                    '<div class="payout-breakdown-row">' +
                        '<span>Gross Amount</span><span>' + fmt(p.grossAmount) + '</span>' +
                    '</div>' +
                    '<div class="payout-breakdown-row deduction">' +
                        '<span>Platform Fee (' + Math.round((p.commissionRate || 0) * 100) + '%)</span>' +
                        '<span>-' + fmt(p.commissionAmount) + '</span>' +
                    '</div>' +
                    '<div class="payout-breakdown-row net">' +
                        '<span>Net Payout</span><span>' + fmt(p.netAmount) + '</span>' +
                    '</div>' +
                '</div>' +
                '<div class="payout-card-footer">' +
                    '<span>' + esc(date) + '</span>' +
                    '<button class="btn btn-outline btn-sm payout-receipt-btn" data-payout-id="' + p._id + '">View Receipt</button>' +
                '</div>' +
            '</div>';
        }).join('');

        container.querySelectorAll('.payout-receipt-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                downloadPayoutReceipt(btn.dataset.payoutId);
            });
        });
    }

    function downloadPayoutReceipt(payoutId) {
        var token = Auth.getToken();
        var url = Auth.baseUrl + '/payouts/' + payoutId + '/receipt';
        var receiptWindow = window.open('', '_blank');
        if (!receiptWindow) {
            showToast('Please allow popups to view the receipt', 'error');
            return;
        }
        receiptWindow.document.write('<p>Loading receipt...</p>');
        fetch(url, {
            headers: { 'Authorization': 'Bearer ' + token }
        })
        .then(function (res) {
            if (!res.ok) throw new Error('Failed to load receipt');
            return res.text();
        })
        .then(function (html) {
            receiptWindow.document.open();
            receiptWindow.document.write(html);
            receiptWindow.document.close();
        })
        .catch(function (err) {
            receiptWindow.close();
            showToast(err.message || 'Failed to load receipt', 'error');
        });
    }

    async function loadAdminPayouts() {
        try {
            var results = await Promise.all([
                Auth.apiCall('/payouts/pending'),
                Auth.apiCall('/payouts/admin/stats')
            ]);
            renderAdminPayouts(results[0].payouts || [], results[1]);
        } catch (err) {
            showToast(err.message || 'Failed to load payouts', 'error');
        }
    }

    function renderAdminPayouts(payouts, stats) {
        var fmt = function (n) { return 'R ' + Number(n || 0).toFixed(2); };

        // Stats cards
        $('payout-stats-cards').innerHTML =
            '<div class="commission-stats-cards">' +
                '<div class="commission-stat-card">' +
                    '<div class="commission-stat-value">' + fmt(stats.totalPaidOut) + '</div>' +
                    '<div class="commission-stat-label">Total Paid Out</div>' +
                '</div>' +
                '<div class="commission-stat-card">' +
                    '<div class="commission-stat-value">' + fmt(stats.pendingAmount) + '</div>' +
                    '<div class="commission-stat-label">Pending</div>' +
                '</div>' +
                '<div class="commission-stat-card">' +
                    '<div class="commission-stat-value">' + stats.failedCount + '</div>' +
                    '<div class="commission-stat-label">Failed</div>' +
                '</div>' +
                '<div class="commission-stat-card">' +
                    '<div class="commission-stat-value">' + fmt(stats.totalCommissionCollected) + '</div>' +
                    '<div class="commission-stat-label">Commission Collected</div>' +
                '</div>' +
            '</div>';

        // Payouts list
        var container = $('admin-payouts-list');
        if (payouts.length === 0) {
            container.innerHTML = '<div class="results-empty-state"><p>No pending payouts.</p></div>';
            return;
        }

        var statusLabels = {
            pending: 'Pending',
            processing: 'Processing',
            failed: 'Failed'
        };

        var releaseLabels = {
            customer_confirmed: 'Customer Confirmed',
            auto_released: 'Auto-Released',
            admin_released: 'Admin Released',
            dispute_resolved: 'Dispute Resolved'
        };

        container.innerHTML = payouts.map(function (p) {
            var statusBadge = '<span class="payout-status-badge ' + p.payoutStatus + '">' +
                (statusLabels[p.payoutStatus] || p.payoutStatus) + '</span>';
            var date = new Date(p.createdAt).toLocaleDateString();
            var isFailed = p.payoutStatus === 'failed';

            return '<div class="admin-payout-card" data-payout-id="' + p._id + '">' +
                '<div class="payout-card-header">' +
                    '<div>' +
                        '<h4>' + esc(p.jobTitle || 'Unknown Job') + '</h4>' +
                        '<span class="payout-ref">' + esc(p.referenceNumber) + '</span>' +
                    '</div>' +
                    statusBadge +
                '</div>' +
                '<div class="job-card-meta">' +
                    '<span>Provider: ' + esc(p.providerName) + '</span>' +
                    '<span>Net: ' + fmt(p.netAmount) + '</span>' +
                    '<span>Type: ' + esc(releaseLabels[p.releaseType] || p.releaseType) + '</span>' +
                    '<span>' + esc(date) + '</span>' +
                    (p.retryCount > 0 ? '<span>Retries: ' + p.retryCount + '</span>' : '') +
                    (p.failureReason ? '<span class="text-error">Error: ' + esc(p.failureReason) + '</span>' : '') +
                '</div>' +
                '<div class="job-card-actions">' +
                    '<button class="btn btn-primary btn-sm btn-complete-payout" data-payout-id="' + p._id + '">Mark Complete</button>' +
                    (isFailed ? '<button class="btn btn-outline btn-sm btn-retry-payout" data-payout-id="' + p._id + '">Retry</button>' : '') +
                '</div>' +
            '</div>';
        }).join('');

        container.querySelectorAll('.btn-complete-payout').forEach(function (btn) {
            btn.addEventListener('click', function () {
                adminCompletePayout(btn.dataset.payoutId);
            });
        });

        container.querySelectorAll('.btn-retry-payout').forEach(function (btn) {
            btn.addEventListener('click', function () {
                adminRetryPayout(btn.dataset.payoutId);
            });
        });
    }

    async function adminCompletePayout(payoutId) {
        showConfirm('Complete Payout', 'Mark this payout as completed? This confirms funds have been transferred to the provider.', async function () {
            try {
                await Auth.apiCall('/payouts/' + payoutId + '/complete', { method: 'PUT' });
                showToast('Payout marked as completed', 'success');
                loadAdminPayouts();
            } catch (err) {
                showToast(err.message || 'Failed to complete payout', 'error');
            }
        });
    }

    async function adminRetryPayout(payoutId) {
        showConfirm('Retry Payout', 'Retry this failed payout?', async function () {
            try {
                await Auth.apiCall('/payouts/' + payoutId + '/retry', { method: 'PUT' });
                showToast('Payout queued for retry', 'success');
                loadAdminPayouts();
            } catch (err) {
                showToast(err.message || 'Failed to retry payout', 'error');
            }
        });
    }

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
        // If authenticated, only allow the user's registered type
        if (authUser && mode !== authUser.userType) {
            showToast('Your account is registered as a ' + authUser.userType, 'warning');
            return;
        }

        // Admin routing handled in onAuthSuccess
        if (mode === 'admin') return;

        currentMode = mode;
        $$('.nav-tab').forEach(t => t.classList.toggle('active', t.dataset.mode === mode));
        $('customer-area').classList.toggle('hidden', mode !== 'customer');
        $('provider-area').classList.toggle('hidden', mode !== 'provider');
        $('admin-area').classList.add('hidden');

        // Show/hide FABs
        const fab = $('fab-my-requests');
        if (fab) fab.style.display = mode === 'customer' ? 'flex' : 'none';
        const fabProfile = $('fab-profile');
        if (fabProfile) fabProfile.style.display = mode === 'customer' ? 'flex' : 'none';
        const fabPostJob = $('fab-post-job');
        if (fabPostJob) fabPostJob.style.display = mode === 'customer' ? 'flex' : 'none';
        const fabMyJobs = $('fab-my-jobs');
        if (fabMyJobs) fabMyJobs.style.display = mode === 'customer' ? 'flex' : 'none';
        const fabMsgs = $('fab-messages');
        if (fabMsgs) fabMsgs.style.display = mode === 'customer' ? 'flex' : 'none';

        if (mode === 'customer') {
            showView('view-categories', 'customer-area');
            renderCategories();
        } else {
            // Try to load profile from API first, fall back to localStorage
            loadProviderProfile().then(profile => {
                if (profile && profile.fullName) {
                    // Sync API data to localStorage for local rendering
                    const localProvider = {
                        id: authUser ? authUser.id : generateId(),
                        name: profile.fullName,
                        email: profile.email || (authUser ? authUser.email : ''),
                        phone: profile.phone,
                        categories: profile.categories || [],
                        rate: profile.calloutFee || 0,
                        bio: profile.bio || '',
                        rating: profile.rating || 0,
                        reviewCount: profile.reviewCount || 0,
                        available: profile.available !== false,
                        businessName: profile.businessName || '',
                        tradeSpecialty: profile.tradeSpecialty || '',
                        yearsExperience: profile.yearsExperience || 0,
                        profilePicture: profile.profilePicture || '',
                        certifications: profile.certifications || [],
                        avgResponseTime: profile.avgResponseTime || 'N/A',
                        serviceAreas: profile.serviceAreas || []
                    };
                    setMyProvider(localProvider);
                    showView('view-provider-dashboard', 'provider-area');
                    renderProviderDashboard();
                    // Load verification status badge
                    loadVerificationStatus().then(v => {
                        if (v) renderVerificationBadgeInDashboard(v.status);
                    });
                    loadRatingStatus();
                    loadBackgroundCheckStatus();
                } else {
                    const mp = getMyProvider();
                    if (mp && mp.name) {
                        showView('view-provider-dashboard', 'provider-area');
                        renderProviderDashboard();
                        loadVerificationStatus().then(v => {
                            if (v) renderVerificationBadgeInDashboard(v.status);
                        });
                        loadRatingStatus();
                        loadBackgroundCheckStatus();
                    } else {
                        openProviderSetup(false);
                    }
                }
            });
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

    // ===== REVIEW SYSTEM (API-backed) =====

    // Render static star display HTML (for showing ratings)
    function renderStars(rating, size) {
        const sz = size === 'sm' ? 'font-size:0.9rem' : 'font-size:1.1rem';
        let html = `<span class="stars-display" style="${sz}">`;
        for (let i = 1; i <= 5; i++) {
            html += `<span class="${i <= Math.round(rating) ? 'star-filled' : 'star-empty'}">★</span>`;
        }
        html += '</span>';
        return html;
    }

    // Render star distribution bar chart
    function renderStarDistribution(distribution, total) {
        if (!total) return '';
        let html = '<div class="star-distribution">';
        for (let s = 5; s >= 1; s--) {
            const count = distribution[s] || 0;
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            html += `<div class="star-distribution-row">
                <span class="sd-label">${s}★</span>
                <div class="sd-track"><div class="sd-fill" style="width:${pct}%"></div></div>
                <span class="sd-count">${count}</span>
            </div>`;
        }
        html += '</div>';
        return html;
    }

    async function openReviewModal(jobId, jobCategory) {
        if (!authUser) return;
        reviewingJobId = jobId;
        reviewingWouldHireAgain = null;
        reviewPhotos = [null, null, null];

        // Reset form
        $$('#star-rating-input .star-btn').forEach(s => { s.classList.remove('active'); s.style.color = ''; });
        $('review-text').value = '';
        $('review-char-count').textContent = '0';
        $('error-rating').textContent = '';
        $$('.hire-again-btn').forEach(b => b.classList.remove('active'));
        $$('.review-photo-slot').forEach(slot => {
            slot.querySelector('span').textContent = '+';
            const img = slot.querySelector('img');
            if (img) img.remove();
        });

        // Check if already reviewed
        try {
            const data = await Auth.apiCall('/reviews/job/' + jobId);
            if (data.myReview) {
                showToast('You have already reviewed this job', 'info');
                return;
            }
        } catch (e) { /* proceed anyway */ }

        const role = authUser.userType;
        const categories = role === 'customer' ? [
            { key: 'professionalism', label: 'Professionalism' },
            { key: 'qualityOfWork', label: 'Quality of Work' },
            { key: 'timeliness', label: 'Timeliness' },
            { key: 'communication', label: 'Communication' },
            { key: 'valueForMoney', label: 'Value for Money' }
        ] : [
            { key: 'clearCommunication', label: 'Clear Communication' },
            { key: 'paymentOnTime', label: 'Payment on Time' },
            { key: 'respectful', label: 'Respectful' },
            { key: 'accurateDescription', label: 'Accurate Job Description' }
        ];

        $('review-category-ratings').innerHTML = categories.map(cat => `
            <div class="form-group" style="margin-bottom:0.5rem">
                <label style="font-size:0.85rem;color:var(--text-secondary)">${esc(cat.label)} <span class="review-optional">(optional)</span></label>
                <div class="star-rating-input cat-stars" data-cat="${esc(cat.key)}" style="font-size:1.1rem">
                    ${[1,2,3,4,5].map(n => `<span class="star-btn cat-star-btn" data-star="${n}" data-cat="${esc(cat.key)}">★</span>`).join('')}
                </div>
            </div>
        `).join('');

        // Wire category star clicks
        $$('.cat-star-btn').forEach(star => {
            star.addEventListener('click', () => {
                const cat = star.dataset.cat;
                const val = parseInt(star.dataset.star);
                $$('.cat-star-btn[data-cat="' + cat + '"]').forEach(s => {
                    s.classList.toggle('active', parseInt(s.dataset.star) <= val);
                    s.style.color = '';
                });
            });
            star.addEventListener('mouseenter', () => {
                const cat = star.dataset.cat;
                const val = parseInt(star.dataset.star);
                $$('.cat-star-btn[data-cat="' + cat + '"]').forEach(s => {
                    s.style.color = parseInt(s.dataset.star) <= val ? '#fbbf24' : '';
                });
            });
        });
        $$('.cat-stars').forEach(group => {
            group.addEventListener('mouseleave', () => {
                group.querySelectorAll('.cat-star-btn').forEach(s => {
                    if (!s.classList.contains('active')) s.style.color = '';
                });
            });
        });

        $('review-modal-title').textContent = role === 'customer' ? 'Review Provider' : 'Review Customer';
        $('review-hire-label').textContent = role === 'customer' ? 'Would you hire again?' : 'Would you work with again?';
        $('review-subject-info').innerHTML = `<p style="color:var(--text-secondary);font-size:0.9rem">Reviewing: <strong>${esc(jobCategory || 'job')}</strong></p>`;

        $('modal-review').classList.add('open');
    }

    async function submitReview() {
        let selectedRating = 0;
        $$('#star-rating-input .star-btn').forEach(s => {
            if (s.classList.contains('active')) selectedRating = parseInt(s.dataset.star);
        });

        if (!selectedRating || selectedRating < 1 || selectedRating > 5) {
            $('error-rating').textContent = 'Please select a star rating';
            return;
        }

        const reviewText = $('review-text').value.trim();
        if (reviewText.length > 500) {
            $('error-rating').textContent = 'Review must be under 500 characters';
            return;
        }

        // Collect category ratings
        const categoryRatings = {};
        $$('.cat-stars').forEach(group => {
            const cat = group.dataset.cat;
            let catRating = 0;
            group.querySelectorAll('.cat-star-btn.active').forEach(s => { catRating = parseInt(s.dataset.star); });
            if (catRating > 0) categoryRatings[cat] = catRating;
        });

        const payload = {
            jobId: reviewingJobId,
            overallRating: selectedRating,
            categoryRatings,
            reviewText,
            wouldHireAgain: reviewingWouldHireAgain,
            photos: reviewPhotos.filter(Boolean)
        };

        try {
            await Auth.apiCall('/reviews/submit', { method: 'POST', body: JSON.stringify(payload) });
            $('modal-review').classList.remove('open');
            showToast('Review submitted! Thank you for your feedback.', 'success');
            if (authUser.userType === 'customer') loadMyJobs('all');
            else loadProviderActiveJobs();
        } catch (err) {
            $('error-rating').textContent = err.message || 'Failed to submit review';
        }
    }

    function handleReviewPhotoUpload(slot, file) {
        if (!file || !file.type.startsWith('image/')) return;
        if (file.size > 5 * 1024 * 1024) { showToast('Photo must be under 5MB', 'error'); return; }
        const reader = new FileReader();
        reader.onload = (e) => {
            reviewPhotos[slot] = { data: e.target.result, type: file.type };
            const slotEl = document.querySelector('.review-photo-slot[data-slot="' + slot + '"]');
            if (slotEl) {
                slotEl.querySelector('span').textContent = '';
                let img = slotEl.querySelector('img');
                if (!img) { img = document.createElement('img'); slotEl.prepend(img); }
                img.src = e.target.result;
                img.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:6px;position:absolute;top:0;left:0';
            }
        };
        reader.readAsDataURL(file);
    }

    // Open reviews display modal for a user (provider public profile)
    async function openReviewsDisplay(userId, displayName) {
        reviewsDisplayUserId = userId;
        reviewsDisplaySort = 'recent';
        $('reviews-display-title').textContent = `Reviews for ${esc(displayName || 'Provider')}`;
        $$('.review-sort-btn').forEach(b => b.classList.toggle('active', b.dataset.sort === 'recent'));
        $('reviews-summary').innerHTML = '<div style="padding:1rem;text-align:center;color:var(--text-secondary)">Loading...</div>';
        $('reviews-list').innerHTML = '';
        $('modal-reviews-display').classList.add('open');
        await loadAndRenderReviews(userId, 'recent', 1);
    }

    async function loadAndRenderReviews(userId, sort, page) {
        try {
            const data = await Auth.apiCall(`/reviews/user/${userId}?sort=${sort}&page=${page}&limit=10`);
            renderReviewSummary(data);
            renderReviewList(data.reviews);
        } catch (err) {
            $('reviews-list').innerHTML = '<p style="text-align:center;color:var(--text-secondary)">Failed to load reviews</p>';
        }
    }

    function renderReviewSummary(data) {
        const { avgRating, total, distribution } = data;
        if (!total) {
            $('reviews-summary').innerHTML = '<p style="text-align:center;color:var(--text-secondary);padding:1rem 0">No reviews yet</p>';
            return;
        }
        $('reviews-summary').innerHTML = `
            <div class="review-summary-block">
                <div class="review-avg-big">${avgRating.toFixed(1)}</div>
                <div>${renderStars(avgRating)}</div>
                <div style="font-size:0.85rem;color:var(--text-secondary);margin-top:0.25rem">${total} review${total !== 1 ? 's' : ''}</div>
                ${renderStarDistribution(distribution, total)}
            </div>
        `;
    }

    function renderReviewCard(review, isOwner) {
        const cats = review.categoryRatings || {};
        const catLabels = {
            professionalism: 'Professionalism', qualityOfWork: 'Quality of Work',
            timeliness: 'Timeliness', communication: 'Communication', valueForMoney: 'Value for Money',
            clearCommunication: 'Clear Communication', paymentOnTime: 'Payment on Time',
            respectful: 'Respectful', accurateDescription: 'Accurate Description'
        };
        const catHtml = Object.entries(cats)
            .filter(([, v]) => v)
            .map(([k, v]) => `<div class="cat-rating-mini-row"><span class="cat-rating-mini-label">${esc(catLabels[k] || k)}</span>${renderStars(v, 'sm')}</div>`)
            .join('');

        const photosHtml = (review.photos || []).filter(p => p.data).length > 0
            ? `<div class="review-photo-grid">${review.photos.filter(p => p.data).map(p => `<img class="review-photo-thumb" src="${esc(p.data)}" alt="Review photo" loading="lazy">`).join('')}</div>`
            : '';

        const hireAgainHtml = review.wouldHireAgain !== null && review.wouldHireAgain !== undefined
            ? `<span class="hire-again-badge ${review.wouldHireAgain ? 'yes' : 'no'}">${review.wouldHireAgain ? '👍 Would hire again' : '👎 Would not hire again'}</span>`
            : '';

        const responseHtml = review.responseText
            ? `<div class="review-response"><strong>Response from provider:</strong><p>${esc(review.responseText)}</p><small style="color:var(--text-secondary)">${formatDate(review.responseAt)}</small></div>`
            : (isOwner
                ? `<div class="review-response-form" data-review-id="${esc(String(review._id))}">
                    <textarea class="review-response-input" placeholder="Write a professional response... (max 300 chars)" maxlength="300" rows="2"></textarea>
                    <button class="btn btn-sm btn-outline btn-submit-response" data-review-id="${esc(String(review._id))}">Post Response</button>
                </div>` : '');

        return `<div class="review-card">
            <div class="review-header">
                <div style="display:flex;align-items:center;gap:0.5rem">
                    <div class="provider-avatar" style="width:36px;height:36px;font-size:0.8rem">${esc(getInitials(review.reviewerName || 'Customer'))}</div>
                    <div>
                        <div style="font-weight:600;font-size:0.9rem">${esc(review.reviewerName || 'Customer')}</div>
                        <div style="font-size:0.75rem;color:var(--text-secondary)">${esc(review.jobCategory || 'Job')} &bull; ${formatDate(review.createdAt)}</div>
                    </div>
                </div>
                <div style="text-align:right">
                    ${renderStars(review.overallRating)}
                    <div style="font-size:0.75rem;color:var(--text-secondary);margin-top:0.15rem">${review.overallRating}/5</div>
                </div>
            </div>
            ${hireAgainHtml ? `<div style="margin:0.5rem 0">${hireAgainHtml}</div>` : ''}
            ${review.reviewText ? `<p style="margin:0.5rem 0;font-size:0.9rem">${esc(review.reviewText)}</p>` : ''}
            ${catHtml ? `<div class="cat-rating-mini-grid">${catHtml}</div>` : ''}
            ${photosHtml}
            <div class="review-verified-badge">✓ Verified Job</div>
            ${responseHtml}
        </div>`;
    }

    function renderReviewList(reviews) {
        if (!reviews || !reviews.length) {
            $('reviews-list').innerHTML = '<p style="text-align:center;color:var(--text-secondary);padding:1rem 0">No reviews to display</p>';
            return;
        }
        const isOwner = authUser && reviewsDisplayUserId === authUser._id;
        $('reviews-list').innerHTML = reviews.map(r => renderReviewCard(r, isOwner)).join('');

        // Wire response submit buttons
        setTimeout(() => {
            $$('.btn-submit-response').forEach(btn => {
                btn.addEventListener('click', async () => {
                    const reviewId = btn.dataset.reviewId;
                    const form = btn.closest('.review-response-form');
                    const text = form ? form.querySelector('.review-response-input').value.trim() : '';
                    if (!text) { showToast('Response cannot be empty', 'error'); return; }
                    await submitReviewResponse(reviewId, text);
                });
            });
        }, 50);
    }

    async function submitReviewResponse(reviewId, responseText) {
        try {
            await Auth.apiCall(`/reviews/${reviewId}/respond`, {
                method: 'POST',
                body: JSON.stringify({ responseText })
            });
            showToast('Response submitted', 'success');
            await loadAndRenderReviews(reviewsDisplayUserId, reviewsDisplaySort, 1);
        } catch (err) {
            showToast(err.message || 'Failed to submit response', 'error');
        }
    }

    // ===== RATING STATUS (PROVIDER) =====

    async function loadRatingStatus() {
        if (!authUser || authUser.userType !== 'provider') return;
        try {
            const data = await Auth.apiCall('/ratings/status');
            if (data.thresholdStatus === 'good') {
                $('provider-rating-status-banner').style.display = 'none';
            } else {
                showRatingWarningBanner(data);
            }
        } catch (e) { /* non-critical */ }
    }

    function showRatingWarningBanner(alertData) {
        const banner = $('provider-rating-status-banner');
        if (!banner) return;
        const isSuspended = alertData.thresholdStatus === 'suspended';
        const graceText = alertData.gracePeriodEndsAt
            ? `Grace period ends: ${formatDate(alertData.gracePeriodEndsAt)}.` : '';
        const canAppeal = alertData.appealStatus === 'none' || alertData.appealStatus === 'rejected';
        const appealForm = canAppeal ? `
            <div style="margin-top:0.75rem">
                <textarea id="rating-appeal-text" placeholder="Explain your situation and how you plan to improve... (max 1000 chars)" maxlength="1000" rows="3" class="form-input" style="width:100%;margin-bottom:0.5rem"></textarea>
                <button class="btn btn-sm btn-primary" id="btn-submit-appeal">Submit Appeal</button>
            </div>` : (alertData.appealStatus === 'pending'
                ? '<p style="margin-top:0.5rem;font-size:0.85rem;color:var(--text-secondary)">Your appeal is under review. We will respond within 2-3 business days.</p>'
                : '');

        banner.className = isSuspended ? 'rating-suspended-banner' : 'rating-warning-banner';
        banner.innerHTML = `
            <div style="display:flex;align-items:flex-start;gap:0.75rem">
                <span style="font-size:1.5rem">${isSuspended ? '🚫' : '⚠️'}</span>
                <div style="flex:1">
                    <strong>${isSuspended ? 'Account Suspended — Low Rating' : 'Rating Warning'}</strong>
                    <p style="margin:0.25rem 0 0;font-size:0.9rem">
                        Your current rating is <strong>${alertData.currentRating}</strong>/5
                        (${alertData.reviewCount} reviews).
                        ${isSuspended
                            ? 'You cannot accept new jobs while suspended. Submit an appeal below.'
                            : `Ratings below 2.5 stars will result in suspension. ${graceText}`}
                    </p>
                    ${appealForm}
                </div>
            </div>
        `;
        banner.style.display = '';

        const btn = $('btn-submit-appeal');
        if (btn) btn.addEventListener('click', submitRatingAppeal);
    }

    async function submitRatingAppeal() {
        const text = $('rating-appeal-text');
        if (!text || !text.value.trim()) { showToast('Please provide an explanation for your appeal', 'error'); return; }
        try {
            await Auth.apiCall('/ratings/appeal', { method: 'POST', body: JSON.stringify({ appealText: text.value.trim() }) });
            showToast('Appeal submitted. We will review within 2-3 business days.', 'success');
            loadRatingStatus();
        } catch (err) {
            showToast(err.message || 'Failed to submit appeal', 'error');
        }
    }

    // ===== BACKGROUND CHECK (PROVIDER) =====

    function openBackgroundCheckModal() {
        bgCheckDocs = { police: null, employment: null, credit: null };
        // Reset form
        ['bg-check-type'].forEach(id => { const el = $(id); if (el) el.value = 'basic'; });
        ['bg-consent-check'].forEach(id => { const el = $(id); if (el) el.checked = false; });
        ['error-bg-consent', 'preview-police-clearance', 'preview-employment-history', 'preview-credit-check'].forEach(id => {
            const el = $(id);
            if (el && id.startsWith('preview')) {
                // Reset preview text
                const span = el.querySelector('span');
                if (span) span.textContent = 'Click to upload (PDF or image, max 5MB)';
            } else if (el) el.textContent = '';
        });
        $('bg-enhanced-fields').style.display = 'none';
        $('bg-premium-fields').style.display = 'none';
        $('modal-background-check').classList.add('open');
    }

    function handleBgDocUpload(slot, file) {
        if (!file) return;
        const maxSize = 5 * 1024 * 1024;
        if (file.size > maxSize) { showToast('File must be under 5MB', 'error'); return; }
        const reader = new FileReader();
        reader.onload = (e) => {
            bgCheckDocs[slot] = { data: e.target.result, type: file.type };
            const previewId = slot === 'police' ? 'preview-police-clearance'
                : slot === 'employment' ? 'preview-employment-history' : 'preview-credit-check';
            const previewEl = $(previewId);
            if (previewEl) {
                const span = previewEl.querySelector('span');
                if (span) span.textContent = '✓ ' + file.name;
            }
        };
        reader.readAsDataURL(file);
    }

    async function submitBackgroundCheck() {
        const checkType = $('bg-check-type').value;
        const consentSigned = $('bg-consent-check').checked;
        $('error-bg-consent').textContent = '';

        if (!bgCheckDocs.police) { showToast('Please upload your police clearance certificate', 'error'); return; }
        if (!consentSigned) { $('error-bg-consent').textContent = 'You must consent to the background check'; return; }
        if ((checkType === 'enhanced' || checkType === 'premium') && !bgCheckDocs.employment) {
            showToast('Please upload your employment history document', 'error'); return;
        }
        if (checkType === 'premium' && !bgCheckDocs.credit) {
            showToast('Please upload your credit check authorization', 'error'); return;
        }

        const payload = {
            checkType,
            policeClearanceData: bgCheckDocs.police ? bgCheckDocs.police.data : '',
            policeClearanceType: bgCheckDocs.police ? bgCheckDocs.police.type : '',
            consentSigned: true,
            employmentHistoryData: bgCheckDocs.employment ? bgCheckDocs.employment.data : '',
            employmentHistoryType: bgCheckDocs.employment ? bgCheckDocs.employment.type : '',
            creditCheckData: bgCheckDocs.credit ? bgCheckDocs.credit.data : '',
            creditCheckType: bgCheckDocs.credit ? bgCheckDocs.credit.type : ''
        };

        try {
            await Auth.apiCall('/background-check/submit', { method: 'POST', body: JSON.stringify(payload) });
            $('modal-background-check').classList.remove('open');
            showToast('Background check documents submitted! Results in 5–10 business days.', 'success');
            loadBackgroundCheckStatus();
        } catch (err) {
            showToast(err.message || 'Failed to submit background check', 'error');
        }
    }

    async function loadBackgroundCheckStatus() {
        if (!authUser || authUser.userType !== 'provider') return;
        try {
            const data = await Auth.apiCall('/background-check/status');
            const badges = $('provider-cert-badges');
            if (!badges || !data || !data.status) return;

            // Remove any existing bg check badge
            const existing = badges.querySelector('.bg-status-badge');
            if (existing) existing.remove();

            const badge = document.createElement('span');
            badge.className = 'bg-status-badge v-badge';
            if (data.status === 'passed') {
                const level = data.checkType ? (data.checkType.charAt(0).toUpperCase() + data.checkType.slice(1)) : '';
                const expiry = data.expiryDate ? new Date(data.expiryDate) : null;
                const isExpiring = expiry && (expiry - Date.now()) < 30 * 24 * 60 * 60 * 1000;
                badge.className += ' verified';
                badge.textContent = `✔ Background Checked (${level})${isExpiring ? ' ⚠ Expiring Soon' : ''}`;
            } else if (data.status === 'pending') {
                badge.textContent = '⏳ Background Check Pending';
            } else if (data.status === 'failed') {
                badge.className += ' unverified';
                badge.textContent = '✗ Background Check Failed';
            } else if (data.status === 'partial') {
                badge.className += ' verified';
                badge.textContent = '✔ Partial Background Check';
            }
            badges.appendChild(badge);
        } catch (e) { /* non-critical */ }
    }

    // ===== ADMIN: REVIEWS =====

    async function loadAdminReviews() {
        $('admin-reviews-list').innerHTML = '<div style="padding:1rem;text-align:center;color:var(--text-secondary)">Loading...</div>';
        try {
            const data = await Auth.apiCall('/admin/reviews?limit=50');
            renderAdminReviews(data);
        } catch (err) {
            $('admin-reviews-list').innerHTML = '<p style="color:var(--danger);padding:1rem">Failed to load reviews</p>';
        }
    }

    function renderAdminReviews(data) {
        const { reviews, total } = data;
        if (!reviews || !reviews.length) {
            $('admin-reviews-list').innerHTML = '<p style="padding:1rem;color:var(--text-secondary)">No reviews found</p>';
            return;
        }
        $('admin-reviews-list').innerHTML = `<p style="margin-bottom:1rem;color:var(--text-secondary)">${total} total reviews</p>` +
            reviews.map(r => `
                <div class="admin-review-card">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:0.5rem">
                        <div>
                            <strong>${esc((r.reviewerId && r.reviewerId.name) || 'Unknown')}</strong>
                            <span style="color:var(--text-secondary);font-size:0.85rem"> → ${esc((r.reviewedUserId && r.reviewedUserId.name) || 'Unknown')}</span>
                            <span style="margin-left:0.5rem">${renderStars(r.overallRating, 'sm')}</span>
                        </div>
                        <div style="display:flex;align-items:center;gap:0.5rem">
                            <span style="font-size:0.8rem;color:var(--text-secondary)">${formatDate(r.createdAt)}</span>
                            <button class="btn btn-sm btn-danger btn-flag-review" data-review-id="${esc(String(r._id))}">Flag</button>
                        </div>
                    </div>
                    ${r.reviewText ? `<p style="margin:0.5rem 0;font-size:0.9rem">${esc(r.reviewText)}</p>` : '<p style="margin:0.5rem 0;font-size:0.85rem;color:var(--text-secondary);font-style:italic">[No review text]</p>'}
                    <div style="font-size:0.8rem;color:var(--text-secondary)">Job: ${esc((r.jobId && r.jobId.title) || 'Unknown')} • ${esc((r.jobId && r.jobId.category) || '')}</div>
                </div>
            `).join('');

        setTimeout(() => {
            $$('.btn-flag-review').forEach(btn => {
                btn.addEventListener('click', () => flagReview(btn.dataset.reviewId));
            });
        }, 50);
    }

    async function flagReview(reviewId) {
        if (!await showConfirmAsync('Flag Review', 'Remove this review content? This cannot be undone.')) return;
        try {
            await Auth.apiCall(`/admin/reviews/${reviewId}/flag`, { method: 'PUT' });
            showToast('Review flagged and content removed', 'success');
            loadAdminReviews();
        } catch (err) {
            showToast(err.message || 'Failed to flag review', 'error');
        }
    }

    // ===== ADMIN: RATINGS =====

    async function loadAdminRatings() {
        $('admin-ratings-list').innerHTML = '<div style="padding:1rem;text-align:center;color:var(--text-secondary)">Loading...</div>';
        try {
            const data = await Auth.apiCall('/admin/ratings');
            renderAdminRatings(data);
        } catch (err) {
            $('admin-ratings-list').innerHTML = '<p style="color:var(--danger);padding:1rem">Failed to load ratings</p>';
        }
    }

    function renderAdminRatings(data) {
        const { alerts, warnings, suspended } = data;
        if (!alerts || !alerts.length) {
            $('admin-ratings-list').innerHTML = '<p style="padding:1rem;color:var(--text-secondary)">No rating alerts</p>';
            return;
        }
        $('admin-ratings-list').innerHTML = `
            <div style="display:flex;gap:1rem;margin-bottom:1rem;flex-wrap:wrap">
                <span class="escrow-badge warning">${warnings} on warning</span>
                <span class="escrow-badge danger">${suspended} suspended</span>
            </div>` +
            alerts.map(a => {
                const provider = a.providerId || {};
                const graceLeft = a.gracePeriodEndsAt ? Math.ceil((new Date(a.gracePeriodEndsAt) - Date.now()) / 86400000) : null;
                const hasAppeal = a.appealStatus === 'pending';
                return `<div class="rating-alert-card" data-status="${esc(a.thresholdStatus)}">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:0.5rem">
                        <div>
                            <strong>${esc(provider.name || provider.email || 'Unknown')}</strong>
                            <span style="font-size:0.8rem;color:var(--text-secondary);margin-left:0.5rem">${esc(provider.email || '')}</span>
                        </div>
                        <div style="text-align:right">
                            ${renderStars(a.currentRating, 'sm')}
                            <div style="font-size:0.8rem;color:var(--text-secondary)">${a.currentRating}/5 (${a.reviewCount} reviews)</div>
                        </div>
                    </div>
                    <div style="margin:0.4rem 0;display:flex;gap:0.5rem;flex-wrap:wrap">
                        <span class="status-badge status-${esc(a.thresholdStatus)}">${esc(a.thresholdStatus.charAt(0).toUpperCase() + a.thresholdStatus.slice(1))}</span>
                        ${graceLeft !== null ? `<span style="font-size:0.8rem;color:var(--text-secondary)">Grace period: ${graceLeft} days remaining</span>` : ''}
                        ${a.isProbation ? `<span class="status-badge" style="background:#fef3c7;color:#92400e">On Probation</span>` : ''}
                    </div>
                    ${hasAppeal ? `<div style="margin:0.5rem 0;padding:0.75rem;background:var(--bg-dark);border-radius:var(--radius-sm);font-size:0.85rem">
                        <strong>Appeal:</strong> ${esc(a.appealText)}
                        <div class="alert-action-row">
                            <button class="btn btn-sm btn-success btn-resolve-appeal" data-alert-id="${esc(String(a._id))}" data-action="reinstate">Reinstate</button>
                            <button class="btn btn-sm btn-outline btn-resolve-appeal" data-alert-id="${esc(String(a._id))}" data-action="probation">Probation</button>
                            <button class="btn btn-sm btn-danger btn-resolve-appeal" data-alert-id="${esc(String(a._id))}" data-action="permanent_suspend">Permanently Suspend</button>
                        </div>
                    </div>` : ''}
                </div>`;
            }).join('');

        setTimeout(() => {
            $$('.btn-resolve-appeal').forEach(btn => {
                btn.addEventListener('click', () => resolveRatingAppeal(btn.dataset.alertId, btn.dataset.action));
            });
        }, 50);
    }

    async function resolveRatingAppeal(alertId, action) {
        const labels = { reinstate: 'Reinstate account', probation: 'Place on probation', permanent_suspend: 'Permanently suspend' };
        if (!await showConfirmAsync('Confirm Action', `${labels[action] || action}?`)) return;
        try {
            const adminNotes = prompt('Admin notes (optional):') || '';
            await Auth.apiCall(`/admin/ratings/${alertId}/review`, {
                method: 'PUT',
                body: JSON.stringify({ action, adminNotes })
            });
            showToast('Appeal reviewed successfully', 'success');
            loadAdminRatings();
        } catch (err) {
            showToast(err.message || 'Failed to review appeal', 'error');
        }
    }

    // ===== ADMIN: BACKGROUND CHECKS =====

    async function loadAdminBgChecks() {
        $('admin-bg-checks-list').innerHTML = '<div style="padding:1rem;text-align:center;color:var(--text-secondary)">Loading...</div>';
        try {
            const data = await Auth.apiCall('/admin/background-checks?status=all&limit=50');
            renderAdminBgChecks(data);
        } catch (err) {
            $('admin-bg-checks-list').innerHTML = '<p style="color:var(--danger);padding:1rem">Failed to load background checks</p>';
        }
    }

    function renderAdminBgChecks(data) {
        const { checks, total, pending } = data;
        if (!checks || !checks.length) {
            $('admin-bg-checks-list').innerHTML = '<p style="padding:1rem;color:var(--text-secondary)">No background checks submitted</p>';
            return;
        }
        $('admin-bg-checks-list').innerHTML = `<p style="margin-bottom:1rem;color:var(--text-secondary)">${total} total checks — <strong>${pending} pending</strong></p>` +
            checks.map(c => {
                const provider = c.providerId || {};
                const needsVerify = c.status === 'pending';
                return `<div class="bg-check-card">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:0.5rem">
                        <div>
                            <strong>${esc(provider.name || provider.email || 'Unknown')}</strong>
                            <div style="font-size:0.8rem;color:var(--text-secondary)">${esc(provider.email || '')}</div>
                        </div>
                        <div style="text-align:right">
                            <span class="status-badge status-${c.status === 'passed' ? 'completed' : c.status === 'failed' ? 'cancelled' : 'in-progress'}">${esc(c.status)}</span>
                            <div style="font-size:0.8rem;color:var(--text-secondary);margin-top:0.2rem">${esc(c.checkType)} check</div>
                        </div>
                    </div>
                    <div style="font-size:0.8rem;color:var(--text-secondary);margin-top:0.4rem">Submitted: ${formatDate(c.submittedAt)}${c.expiryDate ? ` • Expires: ${formatDate(c.expiryDate)}` : ''}</div>
                    ${c.referenceNumber ? `<div style="font-size:0.8rem;margin-top:0.25rem">Ref: <code>${esc(c.referenceNumber)}</code></div>` : ''}
                    ${needsVerify ? `<div class="bg-verify-form" style="margin-top:0.75rem;padding-top:0.75rem;border-top:1px solid var(--border)">
                        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center;margin-bottom:0.5rem">
                            <select class="bg-result-select form-input" style="width:auto" data-check-id="${esc(String(c._id))}">
                                <option value="">Select result...</option>
                                <option value="passed">Passed</option>
                                <option value="partial">Partial</option>
                                <option value="failed">Failed</option>
                            </select>
                            <input type="text" class="bg-ref-input form-input" style="width:auto" placeholder="Reference number" data-check-id="${esc(String(c._id))}">
                        </div>
                        <textarea class="bg-notes-input form-input" rows="2" placeholder="Admin notes..." data-check-id="${esc(String(c._id))}" style="width:100%;margin-bottom:0.5rem"></textarea>
                        <button class="btn btn-sm btn-primary btn-verify-bg" data-check-id="${esc(String(c._id))}">Verify Check</button>
                    </div>` : ''}
                </div>`;
            }).join('');

        setTimeout(() => {
            $$('.btn-verify-bg').forEach(btn => {
                btn.addEventListener('click', () => verifyBgCheck(btn.dataset.checkId));
            });
        }, 50);
    }

    async function verifyBgCheck(checkId) {
        const resultSel = document.querySelector(`.bg-result-select[data-check-id="${checkId}"]`);
        const refInput = document.querySelector(`.bg-ref-input[data-check-id="${checkId}"]`);
        const notesInput = document.querySelector(`.bg-notes-input[data-check-id="${checkId}"]`);

        const result = resultSel ? resultSel.value : '';
        if (!result) { showToast('Please select a verification result', 'error'); return; }

        try {
            await Auth.apiCall(`/admin/background-checks/${checkId}/verify`, {
                method: 'PUT',
                body: JSON.stringify({
                    result,
                    referenceNumber: refInput ? refInput.value.trim() : '',
                    adminNotes: notesInput ? notesInput.value.trim() : '',
                    expiryMonths: 12
                })
            });
            showToast('Background check verified', 'success');
            loadAdminBgChecks();
        } catch (err) {
            showToast(err.message || 'Failed to verify background check', 'error');
        }
    }

    // Helper: promise-based confirm (used above)
    function showConfirmAsync(title, message) {
        return new Promise(resolve => {
            showConfirm(title, message, () => resolve(true));
            // Override cancel to resolve false
            const cancelBtn = $('btn-confirm-cancel');
            const closeBtn = $('btn-confirm-close');
            const handler = () => { resolve(false); };
            if (cancelBtn) cancelBtn.addEventListener('click', handler, { once: true });
            if (closeBtn) closeBtn.addEventListener('click', handler, { once: true });
        });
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
                setTimeout(() => {
                    item.classList.toggle('checked', cb.checked);
                }, 0);
            });
        });
    }

    function saveProviderProfile() {
        // Delegate to API-based save
        saveProviderProfileToAPI();
    }

    async function openProviderSetup(editMode) {
        providerEditMode = editMode || false;

        if (providerEditMode) {
            $('provider-form-title').textContent = 'Edit Your Profile';
            $('provider-form-subtitle').textContent = 'Update your provider profile information';
            $('btn-save-profile').textContent = 'Save Changes';
        } else {
            $('provider-form-title').textContent = 'Set Up Your Provider Profile';
            $('provider-form-subtitle').textContent = 'Create your profile to start receiving service requests';
            $('btn-save-profile').textContent = 'Create Profile & Start';
        }

        renderProviderSetupCategories();

        if (authUser) {
            $('provider-email').value = authUser.email;
            const profile = await loadProviderProfile();
            if (profile && profile.fullName) {
                renderProviderSetupForm(profile);
            }
        }

        showView('view-provider-setup', 'provider-area');
    }

    // ===== RENDER: PROVIDER DASHBOARD =====
    function renderProviderDashboard() {
        const mp = getMyProvider();
        if (!mp) return;

        const requests = getRequests();
        const reviews = getReviews();

        // Header with avatar, info, edit button, and availability toggle
        const catNames = (mp.categories || []).map(cid => {
            const cat = CATEGORIES.find(c => c.id === cid);
            return cat ? cat.name : cid;
        }).join(', ');

        const avatarHtml = mp.profilePicture
            ? '<div class="provider-avatar" style="overflow:hidden"><img src="' + esc(mp.profilePicture) + '" alt="Avatar" style="width:100%;height:100%;object-fit:cover"></div>'
            : '<div class="provider-avatar">' + esc(getInitials(mp.name)) + '</div>';

        const calloutText = mp.rate ? 'R' + Number(mp.rate).toFixed(0) + ' callout' : '';
        const businessText = mp.businessName ? ' — ' + esc(mp.businessName) : '';

        $('provider-dashboard-header').innerHTML = `
            <div class="provider-profile-info">
                ${avatarHtml}
                <div>
                    <div class="provider-profile-name">${esc(mp.name)}</div>
                    <div class="provider-profile-skills">${esc(catNames)}${businessText}</div>
                    ${calloutText ? '<div class="provider-profile-skills" style="margin-top:0.15rem">' + calloutText + '</div>' : ''}
                </div>
            </div>
            <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap">
                <button class="profile-edit-btn" id="btn-edit-provider-profile">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    Edit Profile
                </button>
                <div class="availability-toggle">
                    <span class="availability-label">${mp.available ? 'Available' : 'Unavailable'}</span>
                    <button class="toggle-switch ${mp.available ? 'on' : ''}" id="toggle-availability">
                        <span class="toggle-knob"></span>
                    </button>
                </div>
            </div>
        `;

        // Edit profile button
        $('btn-edit-provider-profile').addEventListener('click', () => {
            openProviderSetup(true);
        });

        // Toggle event
        $('toggle-availability').addEventListener('click', () => {
            mp.available = !mp.available;
            setMyProvider(mp);
            const providers = getProviders();
            const idx = providers.findIndex(p => p.id === mp.id);
            if (idx !== -1) {
                providers[idx].available = mp.available;
                setProviders(providers);
            }
            renderProviderDashboard();
            showToast(mp.available ? 'You are now available for new requests' : 'You are now set as unavailable', mp.available ? 'success' : 'warning');
        });

        // Certification badges & response time
        renderCertificationBadges(mp.certifications || []);
        renderProviderResponseTime(mp.avgResponseTime || 'N/A');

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
        if (completed.length === 0) {
            list.innerHTML = `<div class="empty-state"><div class="empty-icon">📜</div><h3>No Completed Jobs</h3><p>Your completed jobs and earnings history will appear here.</p></div>`;
            return;
        }
        list.innerHTML = completed.map(req => {
            const isApiJob = !!(req._id || req.jobId); // API-backed vs legacy
            const jobId = req._id || req.jobId || req.id;
            const category = req.category || '';
            return `
                <div class="request-card">
                    <div class="request-card-header">
                        <div>
                            <div class="request-provider-name">${esc(category)}</div>
                            <div class="request-provider-category">${formatDate(req.updatedAt || req.date || req.createdAt)}</div>
                        </div>
                        <span class="status-badge completed">Completed</span>
                    </div>
                    <p class="request-description">${esc(req.title || req.description || '')}</p>
                    ${isApiJob ? `<div class="job-card-actions" style="margin-top:0.5rem">
                        <button class="btn btn-primary btn-sm btn-review-customer" data-job-id="${esc(String(jobId))}" data-cat="${esc(category)}">★ Review Customer</button>
                    </div>` : ''}
                </div>
            `;
        }).join('');

        // Wire review customer buttons
        list.querySelectorAll('.btn-review-customer').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                openReviewModal(btn.dataset.jobId, btn.dataset.cat);
            });
        });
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

        // Load API-backed active jobs into dashboard panel
        if (tabId === 'active') {
            loadDashboardActiveJobs();
        }
        // Load chat list into messages panel
        if (tabId === 'messages') {
            loadChatList('provider');
        }
    }

    async function loadDashboardActiveJobs() {
        var container = $('active-jobs-list');
        try {
            container.innerHTML = '<div class="results-empty-state"><p>Loading...</p></div>';
            var data = await Auth.apiCall('/jobs/provider/active');
            var jobs = data.jobs || [];
            if (jobs.length === 0) {
                container.innerHTML = '<div class="results-empty-state"><p>No active jobs.</p></div>';
                return;
            }
            var fmt = function (n) { return 'R ' + Number(n).toFixed(2); };
            container.innerHTML = jobs.map(function (job) {
                var escrowBadge = '';
                if (job.escrowStatus === 'held') {
                    escrowBadge = '<div class="escrow-badge held">Payment Secured in Escrow</div>';
                } else if (job.escrowStatus === 'disputed') {
                    escrowBadge = '<div class="escrow-badge disputed">Dispute Open</div>';
                }
                var actionsHtml = '';
                if (job.status === 'Paid - Awaiting Start') {
                    actionsHtml = '<button class="btn btn-primary btn-sm btn-start-job" data-job-id="' + job._id + '">Start Job</button>';
                } else if (job.status === 'In Progress') {
                    actionsHtml = '<button class="btn btn-success btn-sm btn-mark-complete" data-job-id="' + job._id + '">Mark Complete</button>';
                } else if (job.status === 'Completed - Pending Confirmation') {
                    actionsHtml = '<div class="text-muted" style="font-size:0.85rem">Awaiting customer confirmation</div>';
                }
                return '<div class="job-card">'
                    + '<div class="job-card-header">'
                    + '<span class="job-category-badge">' + esc(job.category) + '</span>'
                    + '<span class="status-badge ' + statusClass(job.status) + '">' + esc(job.status) + '</span>'
                    + '</div>'
                    + '<h3>' + esc(job.title) + '</h3>'
                    + escrowBadge
                    + (job.providerAmount ? '<div class="provider-amount-breakdown">You will receive: <strong>' + fmt(job.providerAmount) + '</strong></div>' : '')
                    + '<div class="job-card-actions">' + actionsHtml + '</div>'
                    + '</div>';
            }).join('');

            container.querySelectorAll('.btn-start-job').forEach(function (btn) {
                btn.addEventListener('click', function () { startJob(btn.dataset.jobId); });
            });
            container.querySelectorAll('.btn-mark-complete').forEach(function (btn) {
                btn.addEventListener('click', function () { markJobComplete(btn.dataset.jobId); });
            });
        } catch (err) {
            container.innerHTML = '<div class="results-empty-state"><p>Failed to load active jobs.</p></div>';
        }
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
        // Background check badge from ProviderProfile
        const bgBadge = verification.backgroundCheckBadge;
        if (bgBadge && bgBadge !== 'none') {
            const label = bgBadge.charAt(0).toUpperCase() + bgBadge.slice(1);
            const expiry = verification.backgroundCheckExpiry ? new Date(verification.backgroundCheckExpiry) : null;
            const now = new Date();
            const daysLeft = expiry ? Math.ceil((expiry - now) / (1000 * 60 * 60 * 24)) : null;
            const expiringSoon = daysLeft !== null && daysLeft <= 30 && daysLeft > 0;
            const expired = daysLeft !== null && daysLeft <= 0;
            if (!expired) {
                const expiryNote = expiringSoon ? ` <span style="color:#d97706;font-size:0.7rem">(expires in ${daysLeft}d)</span>` : '';
                html += `<span class="v-badge bg-check-badge bg-check-${bgBadge}"><span class="v-badge-icon">✔</span> Background Checked (${label})${expiryNote}</span>`;
            }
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

    // ===== IN-APP MESSAGING (Real API) =====

    async function openChat(jobId, jobTitle) {
        chatJobId = jobId;
        $('messages-container').innerHTML = '<div class="chat-loading">Loading messages...</div>';
        $('messaging-warning').style.display = 'none';
        $('message-input').value = '';
        $('chat-job-title').textContent = jobTitle || '';
        $('modal-messaging').classList.add('open');
        await refreshChat();
        // Start polling every 5 seconds
        if (chatPollInterval) clearInterval(chatPollInterval);
        chatPollInterval = setInterval(pollChat, 5000);
    }

    async function refreshChat() {
        if (!chatJobId) return;
        try {
            var data = await Auth.apiCall('/messages/job/' + chatJobId);
            chatMyId = data.myId;
            chatIsArchived = data.isArchived || false;
            // Update header
            var partnerInitial = (data.partnerName || '?').charAt(0).toUpperCase();
            $('chat-partner-avatar').textContent = partnerInitial;
            $('chat-partner-name').textContent = data.partnerName || 'Messages';
            // Render messages
            renderChatMessages(data.messages || [], data.myId);
            // Show archive notice if completed
            if (chatIsArchived) {
                $('message-input').disabled = true;
                $('btn-send-message').disabled = true;
                $('btn-chat-image').disabled = true;
                $('message-input').placeholder = 'This chat is archived.';
            } else {
                $('message-input').disabled = false;
                $('btn-send-message').disabled = false;
                $('btn-chat-image').disabled = false;
                $('message-input').placeholder = 'Type a message...';
            }
        } catch (err) {
            if (err.status === 403) {
                $('messages-container').innerHTML = '<div class="results-empty-state"><p>' + esc(err.message || 'Chat not available') + '</p></div>';
                $('message-input').disabled = true;
                $('btn-send-message').disabled = true;
            }
        }
    }

    async function pollChat() {
        if (!chatJobId || !$('modal-messaging').classList.contains('open')) {
            clearInterval(chatPollInterval);
            return;
        }
        try {
            var data = await Auth.apiCall('/messages/job/' + chatJobId);
            renderChatMessages(data.messages || [], data.myId);
        } catch (err) {
            // Silent poll failure
        }
    }

    function chatDateLabel(date) {
        var d = new Date(date);
        var today = new Date();
        var yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        if (d.toDateString() === today.toDateString()) return 'Today';
        if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
        return d.toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short' });
    }

    function renderChatMessages(messages, myId) {
        var container = $('messages-container');
        var prevScrollBottom = container.scrollHeight - container.scrollTop - container.clientHeight;
        var wasAtBottom = prevScrollBottom < 60;

        if (!messages || messages.length === 0) {
            container.innerHTML = '<div style="text-align:center;padding:2rem;color:var(--text-muted)"><div style="font-size:2.5rem;margin-bottom:0.5rem">💬</div><p style="font-size:0.85rem">No messages yet. Say hello!</p></div>';
            return;
        }

        var html = '';
        var lastDate = null;
        var lastSender = null;
        var lastReadIdx = -1;

        // Find index of last sent message that's been read
        for (var i = messages.length - 1; i >= 0; i--) {
            if (messages[i].senderId && messages[i].senderId.toString() === (myId || '').toString() && messages[i].read) {
                lastReadIdx = i;
                break;
            }
        }

        messages.forEach(function (msg, idx) {
            var msgDate = chatDateLabel(msg.createdAt);
            if (msgDate !== lastDate) {
                html += '<div class="message-date-separator"><span>' + esc(msgDate) + '</span></div>';
                lastDate = msgDate;
                lastSender = null;
            }

            // System message
            if (msg.messageType === 'system' || msg.senderRole === 'system') {
                html += '<div class="message-system">' + esc(msg.text) + '</div>';
                lastSender = 'system';
                return;
            }

            var isMine = msg.senderId && msg.senderId.toString() === (myId || '').toString();
            var bubbleClass = isMine ? 'sent' : 'received';
            if (msg.flagged) bubbleClass += ' flagged';
            var showAvatar = !isMine && lastSender !== msg.senderId;
            lastSender = msg.senderId;
            var timeStr = new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            var avatarHtml = '';
            if (!isMine) {
                var initial = $('chat-partner-avatar') ? $('chat-partner-avatar').textContent : '?';
                avatarHtml = showAvatar
                    ? '<div class="msg-avatar">' + esc(initial) + '</div>'
                    : '<div class="msg-avatar-spacer"></div>';
            }

            var bodyHtml = '';
            if (msg.messageType === 'image' && msg.imageData) {
                bodyHtml = '<img class="chat-image" src="' + esc(msg.imageData) + '" alt="Image" onclick="this.requestFullscreen&&this.requestFullscreen()">';
            } else {
                bodyHtml = '<div>' + esc(msg.text) + '</div>';
            }

            var flagHtml = msg.flagged ? '<div class="message-flag">⚠️ Flagged</div>' : '';
            var readHtml = (isMine && idx === lastReadIdx) ? '<div class="read-receipt">✓ Seen</div>' : '';

            html += '<div class="message-row ' + (isMine ? 'mine' : 'theirs') + '">' +
                (isMine ? '' : avatarHtml) +
                '<div class="message-bubble ' + bubbleClass + '">' +
                    bodyHtml +
                    flagHtml +
                    '<div class="message-time">' + timeStr + '</div>' +
                '</div>' +
                (isMine ? readHtml : '') +
            '</div>';
        });

        container.innerHTML = html;

        // Auto-scroll to bottom if was near bottom
        if (wasAtBottom) {
            container.scrollTop = container.scrollHeight;
        }
    }

    async function sendChatMessage() {
        if (!chatJobId || chatIsArchived) return;
        var input = $('message-input');
        var text = Security.sanitizeInput(input.value.trim(), 500);
        if (!text) return;

        input.disabled = true;
        $('btn-send-message').disabled = true;

        try {
            var result = await Auth.apiCall('/messages/job/' + chatJobId, {
                method: 'POST',
                body: JSON.stringify({ text: text, messageType: 'text' })
            });

            input.value = '';
            // Show severity-aware warning
            var warning = $('messaging-warning');
            if (result.flagged) {
                warning.style.display = 'block';
                // Remove old severity classes
                warning.className = 'messaging-warning';
                var sev = result.severity || '';
                if (sev) warning.classList.add('severity-' + sev);
                if (sev === 'high') {
                    warning.textContent = 'Warning: Your account is under review for repeated policy violations. Contact support if you believe this is an error.';
                    showToast('Your account has been flagged for admin review.', 'error');
                } else if (result.warningLevel >= 3 || sev === 'medium') {
                    warning.textContent = 'Warning: Your message was flagged for potential policy violations. Further violations may result in suspension.';
                    showToast('Warning: Off-platform coordination detected. Your account may be reviewed.', 'warning');
                } else {
                    warning.textContent = 'Reminder: All payments must be made through the app for your protection.';
                }
            }
            await refreshChat();
        } catch (err) {
            // Handle critical-severity blocked messages
            if (err.status === 400 && err.blocked) {
                var warning = $('messaging-warning');
                if (warning) {
                    warning.style.display = 'block';
                    warning.className = 'messaging-warning severity-critical';
                    warning.textContent = 'Message blocked: Your account has been restricted due to repeated severe policy violations. Contact support to appeal.';
                }
                showToast('Message blocked. Account restricted.', 'error');
            } else if (err.status === 400 && err.message && err.message.includes('contact details')) {
                showToast('For your safety, contact details cannot be shared. Please use in-app communication.', 'error');
            } else {
                showToast(err.message || 'Failed to send message', 'error');
            }
        } finally {
            input.disabled = false;
            $('btn-send-message').disabled = false;
            input.focus();
        }
    }

    function sendChatImage(file) {
        if (!chatJobId || chatIsArchived) return;
        if (!file.type.startsWith('image/')) {
            showToast('Only image files can be shared.', 'error');
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            showToast('Image must be 5MB or less.', 'error');
            return;
        }
        var reader = new FileReader();
        reader.onload = async function (e) {
            try {
                await Auth.apiCall('/messages/job/' + chatJobId, {
                    method: 'POST',
                    body: JSON.stringify({ messageType: 'image', imageData: e.target.result })
                });
                await refreshChat();
            } catch (err) {
                showToast(err.message || 'Failed to send image', 'error');
            }
        };
        reader.readAsDataURL(file);
    }

    function closeChatModal() {
        if (chatPollInterval) clearInterval(chatPollInterval);
        chatPollInterval = null;
        chatJobId = null;
        chatMyId = null;
        chatIsArchived = false;
        $('modal-messaging').classList.remove('open');
        $('messaging-warning').style.display = 'none';
        $('message-input').value = '';
        $('message-input').disabled = false;
        $('btn-send-message').disabled = false;
    }

    // ===== CHAT LIST =====

    async function loadChatList(area) {
        try {
            var data = await Auth.apiCall('/messages/chats');
            var chats = data.chats || [];
            var containerId = area === 'provider' ? 'chat-list-container-provider' : 'chat-list-container';
            renderChatList(chats, containerId, area);
            updateChatBadge(data.totalUnread || 0, area);
        } catch (err) {
            showToast(err.message || 'Failed to load chats', 'error');
        }
    }

    function renderChatList(chats, containerId, area) {
        var container = $(containerId);
        if (!container) return;
        if (chats.length === 0) {
            container.innerHTML = '<div class="results-empty-state"><p>No active chats. Chat becomes available after a quote is accepted.</p></div>';
            return;
        }

        container.innerHTML = chats.map(function (c) {
            var lastMsgText = '';
            if (c.lastMessage) {
                lastMsgText = c.lastMessage.messageType === 'image' ? '📷 Image'
                    : c.lastMessage.senderRole === 'system' ? '— ' + esc(c.lastMessage.text)
                    : esc(c.lastMessage.text);
            }
            var badge = c.unreadCount > 0
                ? '<span class="chat-list-badge">' + c.unreadCount + '</span>'
                : '';
            var archivedClass = c.isArchived ? ' chat-status-archived' : '';
            var timeStr = c.lastMessage ? new Date(c.lastMessage.createdAt).toLocaleDateString('en-ZA', { month: 'short', day: 'numeric' }) : '';
            var initial = (c.partnerName || '?').charAt(0).toUpperCase();

            return '<div class="chat-list-item' + archivedClass + '" data-job-id="' + c.jobId + '" data-job-title="' + esc(c.jobTitle) + '">' +
                '<div class="chat-list-avatar">' + esc(initial) + '</div>' +
                '<div class="chat-list-info">' +
                    '<div class="chat-list-row">' +
                        '<span class="chat-list-name">' + esc(c.partnerName) + '</span>' +
                        '<span class="chat-list-time">' + esc(timeStr) + '</span>' +
                    '</div>' +
                    '<div class="chat-list-row">' +
                        '<span class="chat-list-preview">' + lastMsgText + '</span>' +
                        badge +
                    '</div>' +
                    '<div class="chat-list-job">' + esc(c.jobTitle) + (c.isArchived ? ' · Archived' : '') + '</div>' +
                '</div>' +
            '</div>';
        }).join('');

        container.querySelectorAll('.chat-list-item').forEach(function (item) {
            item.addEventListener('click', function () {
                var jid = item.dataset.jobId;
                var jt = item.dataset.jobTitle;
                if (area === 'customer') {
                    showView('view-categories', 'customer-area'); // navigate back before modal
                }
                openChat(jid, jt);
            });
        });
    }

    function updateChatBadge(count, area) {
        if (area !== 'provider') {
            var badge = $('fab-messages-badge');
            if (badge) {
                badge.textContent = count;
                badge.style.display = count > 0 ? 'flex' : 'none';
            }
        } else {
            var tabBadge = $('tab-badge-messages');
            if (tabBadge) tabBadge.textContent = count || '';
        }
        // Always update nav bell badge
        var bellBadge = $('nav-bell-badge');
        if (bellBadge) {
            bellBadge.textContent = count;
            bellBadge.style.display = count > 0 ? '' : 'none';
        }
    }

    async function refreshChatBadge() {
        try {
            var data = await Auth.apiCall('/messages/chats');
            var total = data.totalUnread || 0;
            updateChatBadge(total, 'customer');
            updateChatBadge(total, 'provider');
        } catch (e) { /* silent */ }
    }

    // ===== ADMIN FLAGGED CHATS =====

    async function loadAdminFlaggedChats(severity) {
        try {
            var url = '/admin/chats/flagged';
            if (severity && severity !== 'all') url += '?severity=' + encodeURIComponent(severity);
            var data = await Auth.apiCall(url);
            renderAdminFlaggedChats(data.messages || []);
        } catch (err) {
            showToast(err.message || 'Failed to load flagged chats', 'error');
        }
    }

    function renderAdminFlaggedChats(messages) {
        var container = $('flagged-chats-list');
        if (messages.length === 0) {
            container.innerHTML = '<div class="results-empty-state"><p>No flagged messages.</p></div>';
            return;
        }

        var severityLabel = { low: 'Low', medium: 'Medium', high: 'High' };

        container.innerHTML = messages.map(function (m) {
            var sevClass = 'severity-' + m.severity;
            var actionBadge = m.adminAction !== 'none'
                ? '<span class="payout-status-badge completed">' + esc(m.adminAction) + '</span>'
                : '';
            return '<div class="flagged-chat-card" data-msg-id="' + m._id + '">' +
                '<div class="payout-card-header">' +
                    '<div>' +
                        '<strong>' + esc(m.senderName) + '</strong> (' + esc(m.senderType) + ')' +
                        (m.senderSuspended ? ' <span class="payout-status-badge failed">Suspended</span>' : '') +
                        '<div style="font-size:0.75rem;color:var(--text-muted)">' + esc(m.jobTitle) + ' · ' + new Date(m.createdAt).toLocaleString() + '</div>' +
                    '</div>' +
                    '<div style="display:flex;gap:0.5rem;align-items:center">' +
                        '<span class="severity-badge ' + sevClass + '">' + esc(severityLabel[m.severity] || m.severity) + '</span>' +
                        actionBadge +
                    '</div>' +
                '</div>' +
                '<div class="flagged-message-text">' +
                    (m.messageType === 'image' ? '📷 Image' : esc(m.text)) +
                '</div>' +
                '<div style="font-size:0.75rem;color:#d97706;margin-bottom:0.5rem">Reasons: ' + esc((m.flagReasons || []).join(', ')) + ' · Violations: ' + m.violationCount + '</div>' +
                (m.adminAction === 'none' ? '<div class="job-card-actions">' +
                    '<button class="btn btn-outline btn-sm btn-flag-dismiss" data-msg-id="' + m._id + '">Dismiss</button>' +
                    '<button class="btn btn-outline btn-sm btn-flag-warn" data-msg-id="' + m._id + '">Warn User</button>' +
                    (!m.senderRestricted ? '<button class="btn btn-sm btn-flag-restrict" data-msg-id="' + m._id + '" style="background:#d97706;color:#fff">Restrict</button>' : '') +
                    (!m.senderSuspended ? '<button class="btn btn-sm btn-flag-ban" data-msg-id="' + m._id + '" style="background:#dc2626;color:#fff">Ban</button>' : '') +
                '</div>' : '') +
            '</div>';
        }).join('');

        container.querySelectorAll('.btn-flag-dismiss').forEach(function (btn) {
            btn.addEventListener('click', function () { adminReviewMessage(btn.dataset.msgId, 'dismissed'); });
        });
        container.querySelectorAll('.btn-flag-warn').forEach(function (btn) {
            btn.addEventListener('click', function () { adminReviewMessage(btn.dataset.msgId, 'warned'); });
        });
        container.querySelectorAll('.btn-flag-restrict').forEach(function (btn) {
            btn.addEventListener('click', function () {
                showConfirm('Restrict Account', 'This will restrict the user\'s account. Are you sure?', function () {
                    adminReviewMessage(btn.dataset.msgId, 'restricted');
                });
            });
        });
        container.querySelectorAll('.btn-flag-ban').forEach(function (btn) {
            btn.addEventListener('click', function () {
                showConfirm('Ban Account', 'This will permanently suspend the user\'s account. Are you sure?', function () {
                    adminReviewMessage(btn.dataset.msgId, 'banned');
                });
            });
        });
    }

    async function adminReviewMessage(msgId, action) {
        try {
            await Auth.apiCall('/admin/chats/message/' + msgId + '/review', {
                method: 'PUT',
                body: JSON.stringify({ action: action })
            });
            showToast('Message reviewed: ' + action, 'success');
            loadAdminFlaggedChats();
        } catch (err) {
            showToast(err.message || 'Failed to review message', 'error');
        }
    }

    // ===== ADMIN VIOLATIONS =====

    async function loadAdminViolations() {
        var statusFilter = $('violations-filter-status') ? $('violations-filter-status').value : '';
        var severityFilter = $('violations-filter-severity') ? $('violations-filter-severity').value : '';
        var url = '/admin/violations?page=1&limit=50';
        if (statusFilter) url += '&status=' + encodeURIComponent(statusFilter);
        if (severityFilter) url += '&severity=' + encodeURIComponent(severityFilter);
        var container = $('admin-violations-list');
        if (container) container.innerHTML = '<div class="results-empty-state"><p>Loading...</p></div>';
        try {
            var data = await Auth.apiCall(url);
            renderAdminViolations(data.violations || []);
        } catch (err) {
            if (container) container.innerHTML = '<div class="results-empty-state"><p>Failed to load violations.</p></div>';
        }
    }

    function renderAdminViolations(violations) {
        var container = $('admin-violations-list');
        if (!container) return;
        if (violations.length === 0) {
            container.innerHTML = '<div class="results-empty-state"><p>No violations found.</p></div>';
            return;
        }
        var sevLabel = { low: 'Low', medium: 'Medium', high: 'High', critical: 'Critical' };
        container.innerHTML = violations.map(function (v) {
            var user = v.userId || {};
            var userName = esc(user.name || user.email || 'Unknown');
            var userStatus = (user.isSuspended ? ' <span class="payout-status-badge failed">Suspended</span>' : '') +
                             (user.isRestricted ? ' <span class="payout-status-badge pending">Restricted</span>' : '');
            var job = v.relatedJobId;
            var jobStr = job ? ' · Job: ' + esc(job.title || '') : '';
            var appealSection = '';
            if (v.appealStatus === 'pending') {
                appealSection = '<div class="appeal-badge">' +
                    '<strong>Appeal:</strong> ' + esc(v.appealText || '') + '<br>' +
                    '<div class="job-card-actions" style="margin-top:0.5rem">' +
                        '<button class="btn btn-sm btn-violation-approve" data-viol-id="' + v._id + '" style="background:#16a34a;color:#fff">Approve Appeal</button>' +
                        '<button class="btn btn-outline btn-sm btn-violation-reject" data-viol-id="' + v._id + '">Reject Appeal</button>' +
                    '</div>' +
                '</div>';
            } else if (v.appealStatus === 'approved') {
                appealSection = '<div class="appeal-badge" style="background:#dcfce7;color:#166534">Appeal approved</div>';
            } else if (v.appealStatus === 'rejected') {
                appealSection = '<div class="appeal-badge" style="background:#fee2e2;color:#991b1b">Appeal rejected</div>';
            }
            return '<div class="violation-card">' +
                '<div class="payout-card-header">' +
                    '<div>' +
                        '<strong>' + userName + '</strong>' + userStatus +
                        '<div style="font-size:0.75rem;color:var(--text-muted)">' + esc(v.violationType || '') + jobStr + ' · ' + new Date(v.createdAt).toLocaleDateString('en-ZA') + '</div>' +
                    '</div>' +
                    '<span class="severity-badge severity-' + esc(v.severity) + '">' + esc(sevLabel[v.severity] || v.severity) + '</span>' +
                '</div>' +
                '<p style="font-size:0.85rem;margin:0.5rem 0">' + esc(v.description || '') + '</p>' +
                (v.resolved ? '<span class="payout-status-badge completed">Resolved</span>' : '') +
                appealSection +
            '</div>';
        }).join('');
        container.querySelectorAll('.btn-violation-approve').forEach(function (btn) {
            btn.addEventListener('click', function () { resolveViolation(btn.dataset.violId, 'approve'); });
        });
        container.querySelectorAll('.btn-violation-reject').forEach(function (btn) {
            btn.addEventListener('click', function () { resolveViolation(btn.dataset.violId, 'reject'); });
        });
    }

    async function resolveViolation(id, action) {
        try {
            await Auth.apiCall('/admin/violations/' + id + '/review', {
                method: 'PUT',
                body: JSON.stringify({ action: action })
            });
            showToast('Appeal ' + action + 'd successfully', 'success');
            loadAdminViolations();
        } catch (err) {
            showToast(err.message || 'Failed to update violation', 'error');
        }
    }

    // ===== ADMIN FLAG STATS =====

    async function loadAdminFlagStats() {
        var container = $('flag-stats-content');
        if (container) container.innerHTML = '<div class="results-empty-state"><p>Loading...</p></div>';
        try {
            var data = await Auth.apiCall('/admin/flags/stats');
            if (!container) return;
            var bySev = data.bySeverity || {};
            var total = data.total || 0;
            var unreviewed = data.unreviewed || 0;
            var unresolvedViolations = data.unresolvedViolations || 0;
            var sevColors = { low: '#64748b', medium: '#d97706', high: '#dc2626', critical: '#7f1d1d' };
            var stats = [
                { label: 'Total Flagged', value: total },
                { label: 'Unreviewed', value: unreviewed },
                { label: 'Open Violations', value: unresolvedViolations }
            ];
            container.innerHTML =
                '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:1rem;margin-bottom:1.5rem">' +
                stats.map(function (s) {
                    return '<div class="payout-card" style="text-align:center">' +
                        '<div style="font-size:1.75rem;font-weight:700;color:var(--primary)">' + s.value + '</div>' +
                        '<div style="font-size:0.8rem;color:var(--text-muted)">' + s.label + '</div>' +
                    '</div>';
                }).join('') +
                '</div>' +
                '<h4 style="margin-bottom:0.75rem;color:var(--text-secondary)">By Severity</h4>' +
                ['low', 'medium', 'high', 'critical'].map(function (s) {
                    var cnt = bySev[s] || 0;
                    var pct = total > 0 ? Math.round((cnt / total) * 100) : 0;
                    return '<div class="severity-stat-row">' +
                        '<span style="width:70px;font-size:0.82rem;color:var(--text-secondary);text-transform:capitalize">' + s + '</span>' +
                        '<div class="severity-bar-track">' +
                            '<div class="severity-bar-fill" style="width:' + pct + '%;background:' + sevColors[s] + '"></div>' +
                        '</div>' +
                        '<span style="width:40px;text-align:right;font-size:0.82rem;font-weight:600">' + cnt + '</span>' +
                    '</div>';
                }).join('');
        } catch (err) {
            if (container) container.innerHTML = '<div class="results-empty-state"><p>Failed to load stats.</p></div>';
        }
    }

    // ===== ARRIVAL CODE =====

    // Returns inline HTML card for customer job card display
    function renderArrivalCodeCard(job) {
        if (!job.arrivalCode) {
            return '<div class="arrival-code-card">' +
                '<p class="arrival-code-label">Arrival Code</p>' +
                '<p style="font-size:0.8rem;color:var(--text-muted)">Code will appear when the provider starts the job.</p>' +
                '</div>';
        }
        var digits = job.arrivalCode.split('');
        var expiry = job.arrivalCodeExpiry
            ? new Date(job.arrivalCodeExpiry).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : '';
        return '<div class="arrival-code-card">' +
            '<p class="arrival-code-label">Share this code with your provider on arrival:</p>' +
            '<div class="arrival-code-digits">' +
                digits.map(function (d) { return '<div class="arrival-code-digit">' + esc(d) + '</div>'; }).join('') +
            '</div>' +
            (expiry ? '<p style="font-size:0.75rem;color:var(--text-muted);margin-bottom:0.5rem">Expires at ' + esc(expiry) + '</p>' : '') +
            '<div class="job-card-actions" style="margin-top:0.25rem">' +
                '<button class="btn btn-outline btn-sm btn-copy-code" data-code="' + esc(job.arrivalCode) + '">Copy Code</button>' +
                '<button class="btn btn-outline btn-sm btn-regen-code" data-job-id="' + job._id + '">Regenerate</button>' +
            '</div>' +
        '</div>';
    }

    async function regenerateArrivalCode(jobId) {
        try {
            var data = await Auth.apiCall('/jobs/' + jobId + '/generate-code', { method: 'POST' });
            showToast('New arrival code generated: ' + data.arrivalCode, 'success');
            loadMyJobs('all');
        } catch (err) {
            showToast(err.message || 'Failed to regenerate code', 'error');
        }
    }

    // Provider: open arrival code entry modal
    function openArrivalCodeModal(jobId) {
        var body = $('arrival-code-body');
        var footer = $('arrival-code-footer');

        body.innerHTML =
            '<div class="arrival-code-entry">' +
                '<p class="arrival-code-label">Enter the 4-digit code from the customer:</p>' +
                '<div class="arrival-code-inputs">' +
                    '<input type="text" class="arrival-code-input" maxlength="1" data-index="0" inputmode="numeric" autocomplete="off">' +
                    '<input type="text" class="arrival-code-input" maxlength="1" data-index="1" inputmode="numeric" autocomplete="off">' +
                    '<input type="text" class="arrival-code-input" maxlength="1" data-index="2" inputmode="numeric" autocomplete="off">' +
                    '<input type="text" class="arrival-code-input" maxlength="1" data-index="3" inputmode="numeric" autocomplete="off">' +
                '</div>' +
                '<p id="arrival-code-error" style="font-size:0.78rem;color:var(--danger);display:none"></p>' +
            '</div>';

        footer.innerHTML =
            '<button class="btn btn-secondary" id="btn-arrival-cancel">Cancel</button>' +
            '<button class="btn btn-primary" id="btn-arrival-verify">Verify Arrival</button>';

        $('modal-arrival-code').classList.add('open');

        setTimeout(function () {
            var inputs = document.querySelectorAll('.arrival-code-input');
            if (inputs[0]) inputs[0].focus();
            inputs.forEach(function (inp, i) {
                inp.addEventListener('input', function () {
                    inp.value = inp.value.replace(/[^0-9]/g, '');
                    if (inp.value && i < 3) inputs[i + 1].focus();
                });
                inp.addEventListener('keydown', function (e) {
                    if (e.key === 'Backspace' && !inp.value && i > 0) inputs[i - 1].focus();
                });
            });
            $('btn-arrival-cancel').addEventListener('click', function () {
                $('modal-arrival-code').classList.remove('open');
            });
            $('btn-arrival-verify').addEventListener('click', function () {
                verifyArrivalCode(jobId);
            });
        }, 50);
    }

    async function verifyArrivalCode(jobId) {
        var inputs = document.querySelectorAll('.arrival-code-input');
        var code = Array.from(inputs).map(function (i) { return i.value; }).join('');

        var errEl = $('arrival-code-error');
        if (code.length !== 4) {
            errEl.textContent = 'Please enter all 4 digits.';
            errEl.style.display = 'block';
            return;
        }

        var verifyBtn = $('btn-arrival-verify');
        verifyBtn.disabled = true;
        verifyBtn.textContent = 'Verifying...';

        try {
            await Auth.apiCall('/jobs/' + jobId + '/verify-code', {
                method: 'POST',
                body: JSON.stringify({ code: code })
            });
            $('modal-arrival-code').classList.remove('open');
            showToast('Arrival verified! Job is now on site.', 'success');
            loadProviderActiveJobs();
            updateEmergencyButton();
        } catch (err) {
            errEl.textContent = err.message || 'Incorrect code. Please try again.';
            errEl.style.display = 'block';
            inputs.forEach(function (i) { i.classList.add('error'); });
            setTimeout(function () {
                inputs.forEach(function (i) { i.classList.remove('error'); });
            }, 600);
            verifyBtn.disabled = false;
            verifyBtn.textContent = 'Verify Arrival';
        }
    }

    // ===== LOCATION TRACKING (PROVIDER) =====

    function startLocationSharing(jobId) {
        if (providerLocationInterval) clearInterval(providerLocationInterval);

        function sendLocation() {
            if (!navigator.geolocation) return;
            navigator.geolocation.getCurrentPosition(
                function (pos) {
                    Auth.apiCall('/tracking/update-location', {
                        method: 'POST',
                        body: JSON.stringify({
                            jobId: jobId,
                            latitude: pos.coords.latitude,
                            longitude: pos.coords.longitude,
                            accuracy: pos.coords.accuracy
                        })
                    }).catch(function () { /* silent — non-critical */ });
                },
                function () { /* permission denied or unavailable — silent */ },
                { timeout: 10000, enableHighAccuracy: true }
            );
        }

        sendLocation(); // Send immediately on start
        providerLocationInterval = setInterval(sendLocation, 30000);

        // Show location sharing badge if visible
        var badge = $('loc-badge-' + jobId);
        if (badge) badge.style.display = 'block';
    }

    function stopLocationSharing() {
        if (providerLocationInterval) {
            clearInterval(providerLocationInterval);
            providerLocationInterval = null;
        }
    }

    // ===== LOCATION TRACKING (CUSTOMER — MAP MODAL) =====

    function openTrackingModal(jobId) {
        trackingJobId = jobId;
        trackingProviderMarker = null;
        trackingJobMarker = null;
        $('tracking-status-bar').innerHTML = '<span style="color:var(--text-muted)">Loading provider location...</span>';
        $('tracking-eta').textContent = '';
        $('modal-tracking').classList.add('open');

        // Lazy-init Leaflet map inside the modal
        if (!trackingMap) {
            trackingMap = L.map('tracking-map').setView([-29.0, 25.0], 6);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors',
                maxZoom: 18
            }).addTo(trackingMap);
        }
        setTimeout(function () { if (trackingMap) trackingMap.invalidateSize(); }, 250);

        refreshTrackingData();
        if (trackingInterval) clearInterval(trackingInterval);
        trackingInterval = setInterval(refreshTrackingData, 30000);
    }

    function closeTrackingModal() {
        if (trackingInterval) { clearInterval(trackingInterval); trackingInterval = null; }
        trackingProviderMarker = null;
        trackingJobMarker = null;
        trackingJobId = null;
        $('modal-tracking').classList.remove('open');
    }

    async function refreshTrackingData() {
        if (!trackingJobId) return;
        try {
            var data = await Auth.apiCall('/tracking/job/' + trackingJobId);

            // Status bar
            var statusHtml = '';
            if (data.jobStatus === 'Provider On Site' || data.arrivedAt) {
                statusHtml = '<span style="color:var(--success,#16a34a);font-weight:600">✓ Provider has arrived on site</span>';
            } else if (data.location) {
                statusHtml = '<span style="color:var(--primary)">Provider is on the way</span>';
            } else {
                statusHtml = '<span style="color:var(--text-muted)">Waiting for provider location...</span>';
            }
            $('tracking-status-bar').innerHTML = statusHtml;

            if (!data.location) return;

            var provLat = data.location.latitude;
            var provLng = data.location.longitude;

            // Provider marker (🔧 blue circle)
            var provIcon = L.divIcon({
                className: '',
                html: '<div style="background:#1a73e8;color:#fff;border-radius:50%;width:36px;height:36px;display:flex;align-items:center;justify-content:center;font-size:18px;box-shadow:0 2px 8px rgba(0,0,0,0.3)">🔧</div>',
                iconSize: [36, 36],
                iconAnchor: [18, 18]
            });

            if (trackingProviderMarker) {
                trackingProviderMarker.setLatLng([provLat, provLng]);
            } else {
                trackingProviderMarker = L.marker([provLat, provLng], { icon: provIcon })
                    .bindPopup('Provider')
                    .addTo(trackingMap);
            }

            // Job location marker via Nominatim geocoding (only once)
            if (!trackingJobMarker && data.jobAddress) {
                var addr = [data.jobAddress.suburb, data.jobAddress.city, 'South Africa']
                    .filter(Boolean).join(', ');
                fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q=' + encodeURIComponent(addr))
                    .then(function (r) { return r.json(); })
                    .then(function (results) {
                        if (!results || !results[0]) {
                            // No geocode result — just center on provider
                            if (trackingMap) trackingMap.setView([provLat, provLng], 13);
                            return;
                        }
                        var jLat = parseFloat(results[0].lat);
                        var jLng = parseFloat(results[0].lon);
                        var jobIcon = L.divIcon({
                            className: '',
                            html: '<div style="background:#ef4444;color:#fff;border-radius:50%;width:36px;height:36px;display:flex;align-items:center;justify-content:center;font-size:18px;box-shadow:0 2px 8px rgba(0,0,0,0.3)">📍</div>',
                            iconSize: [36, 36],
                            iconAnchor: [18, 18]
                        });
                        trackingJobMarker = L.marker([jLat, jLng], { icon: jobIcon })
                            .bindPopup('Job Location')
                            .addTo(trackingMap);

                        // Fit map to show both markers
                        if (trackingMap) {
                            trackingMap.fitBounds([[provLat, provLng], [jLat, jLng]], { padding: [40, 40] });
                        }

                        // Haversine distance + ETA (40km/h)
                        var R = 6371;
                        var dLat = (jLat - provLat) * Math.PI / 180;
                        var dLng = (jLng - provLng) * Math.PI / 180;
                        var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                            Math.cos(provLat * Math.PI / 180) * Math.cos(jLat * Math.PI / 180) *
                            Math.sin(dLng / 2) * Math.sin(dLng / 2);
                        var distKm = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

                        var etaEl = $('tracking-eta');
                        if (etaEl) {
                            if (distKm < 1) {
                                etaEl.textContent = 'Provider is nearby — less than 1 km away.';
                            } else {
                                var etaMins = Math.round((distKm / 40) * 60);
                                etaEl.textContent = 'Estimated ' + etaMins + ' min away (' + distKm.toFixed(1) + ' km).';
                            }
                        }
                    })
                    .catch(function () {
                        // Geocoding failed — just show provider location
                        if (trackingMap) trackingMap.setView([provLat, provLng], 13);
                    });
            } else if (!trackingJobMarker) {
                // No address — just center on provider
                if (trackingMap) trackingMap.setView([provLat, provLng], 13);
            }
        } catch (err) {
            // Silent — keep showing last known state
        }
    }

    // ===== EMERGENCY / PANIC =====

    function openEmergencyModal() {
        $('emergency-main-options').style.display = '';
        $('emergency-report-form').style.display = 'none';
        $('emergency-support-info').style.display = 'none';
        $('modal-emergency').classList.add('open');
    }

    function showEmergencyReportForm() {
        $('emergency-main-options').style.display = 'none';
        $('emergency-report-form').style.display = '';
        $('emergency-issue-type').value = '';
        $('emergency-description').value = '';
    }

    function showEmergencySupportInfo() {
        $('emergency-main-options').style.display = 'none';
        $('emergency-support-info').style.display = '';
    }

    async function submitEmergencyReport() {
        var issueType = $('emergency-issue-type').value;
        var description = $('emergency-description').value.trim();

        if (!issueType) {
            showToast('Please select an issue type', 'error');
            return;
        }
        if (!description) {
            showToast('Please describe the situation', 'error');
            return;
        }

        // Get GPS coordinates (silent fail if unavailable)
        var location = {};
        try {
            await new Promise(function (resolve) {
                navigator.geolocation.getCurrentPosition(
                    function (pos) {
                        location = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                        resolve();
                    },
                    function () { resolve(); },
                    { timeout: 5000 }
                );
            });
        } catch (e) { /* silent */ }

        var btn = $('btn-emergency-submit-report');
        btn.disabled = true;
        btn.textContent = 'Submitting...';

        try {
            await Auth.apiCall('/emergency/report', {
                method: 'POST',
                body: JSON.stringify({
                    jobId: emergencyActiveJobId || null,
                    issueType: issueType,
                    description: description,
                    location: location
                })
            });
            $('modal-emergency').classList.remove('open');
            showToast('Safety report submitted. Our team will contact you within 2 hours.', 'success');
        } catch (err) {
            showToast(err.message || 'Failed to submit report', 'error');
            btn.disabled = false;
            btn.textContent = 'Submit Safety Report';
        }
    }

    async function handleEmergencyCall() {
        // Fire-and-forget: log the call event (the <a href="tel:10111"> handles the actual call)
        var location = {};
        try {
            navigator.geolocation.getCurrentPosition(
                function (pos) {
                    location = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                    Auth.apiCall('/emergency/trigger', {
                        method: 'POST',
                        body: JSON.stringify({ jobId: emergencyActiveJobId || null, location: location })
                    }).catch(function () { /* silent */ });
                },
                function () {
                    Auth.apiCall('/emergency/trigger', {
                        method: 'POST',
                        body: JSON.stringify({ jobId: emergencyActiveJobId || null })
                    }).catch(function () { /* silent */ });
                },
                { timeout: 3000 }
            );
        } catch (e) { /* silent */ }
    }

    function handleEmergencyCancelJob() {
        if (!emergencyActiveJobId) {
            showToast('No active job found to cancel', 'error');
            return;
        }
        var jobId = emergencyActiveJobId;
        $('modal-emergency').classList.remove('open');
        showConfirm(
            'Cancel Job (Safety)',
            'This will cancel the job immediately. Escrow funds will be held pending admin review. Are you sure?',
            async function () {
                try {
                    await Auth.apiCall('/emergency/cancel-job', {
                        method: 'POST',
                        body: JSON.stringify({ jobId: jobId, reason: 'Safety cancellation via emergency button' })
                    });
                    showToast('Job cancelled for safety reasons. Funds are held pending admin review.', 'warning');
                    stopLocationSharing();
                    if (currentMode === 'customer') loadMyJobs('all');
                    else loadProviderActiveJobs();
                    updateEmergencyButton();
                } catch (err) {
                    showToast(err.message || 'Failed to cancel job', 'error');
                }
            }
        );
    }

    function updateEmergencyButton() {
        var container = $('emergency-btn-container');
        if (!container) return;

        if (!authUser) {
            container.style.display = 'none';
            return;
        }

        var activeStatuses = ['In Progress', 'Provider On Site', 'Paid - Awaiting Start'];

        if (currentMode === 'customer') {
            Auth.apiCall('/jobs/my-jobs').then(function (data) {
                var activeJobs = (data.jobs || []).filter(function (j) { return activeStatuses.includes(j.status); });
                emergencyActiveJobId = activeJobs.length > 0 ? activeJobs[0]._id : null;
                container.style.display = activeJobs.length > 0 ? 'block' : 'none';
            }).catch(function () { container.style.display = 'none'; });
        } else if (currentMode === 'provider') {
            Auth.apiCall('/jobs/provider/active').then(function (data) {
                var activeJobs = (data.jobs || []).filter(function (j) { return activeStatuses.includes(j.status); });
                emergencyActiveJobId = activeJobs.length > 0 ? activeJobs[0]._id : null;
                container.style.display = activeJobs.length > 0 ? 'block' : 'none';
            }).catch(function () { container.style.display = 'none'; });
        } else {
            container.style.display = 'none';
        }
    }

    // ===== UNSAFE SITUATION (Tradesman Safety) =====
    function openUnsafeReport(requestId) {
        unsafeReportRequestId = requestId;
        $('modal-unsafe').classList.add('open');
    }

    function handleUnsafeCancel(reason) {
        if (!unsafeReportRequestId) return;
        $('modal-unsafe').classList.remove('open');
        showToast('Your safety concern has been noted. Please use the emergency button if you need immediate help.', 'warning');
    }

    // ===== ADMIN EMERGENCY EVENTS =====

    async function loadAdminEmergencies() {
        try {
            var data = await Auth.apiCall('/admin/emergencies');
            renderAdminEmergencies(data.events || []);
        } catch (err) {
            showToast(err.message || 'Failed to load emergency events', 'error');
        }
    }

    function renderAdminEmergencies(events) {
        var container = $('admin-emergencies-list');
        if (!container) return;

        if (events.length === 0) {
            container.innerHTML = '<div class="results-empty-state"><p>No emergency events recorded.</p></div>';
            return;
        }

        var typeLabels = {
            emergency_call: '📞 Emergency Call',
            safety_report: '⚠️ Safety Report',
            job_cancelled: '🚫 Job Cancelled',
            support_contact: '🛡️ Support Contact'
        };

        var statusColors = {
            open: 'var(--danger, #dc2626)',
            under_review: 'var(--warning, #d97706)',
            resolved: 'var(--success, #16a34a)',
            escalated: '#7c3aed'
        };

        container.innerHTML = events.map(function (ev) {
            var typeLabel = typeLabels[ev.eventType] || ev.eventType;
            var statusColor = statusColors[ev.status] || 'var(--text-muted)';
            var canResolve = ev.status === 'open' || ev.status === 'under_review';

            return '<div class="emergency-event-card" data-event-id="' + ev._id + '" data-status="' + esc(ev.status) + '">' +
                '<div class="payout-card-header">' +
                    '<div>' +
                        '<strong>' + esc(typeLabel) + (ev.issueType ? ' — ' + esc(ev.issueType) : '') + '</strong>' +
                        '<div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px">' +
                            esc(ev.reporterName) + ' (' + esc(ev.reporterRole) + ') &middot; ' +
                            new Date(ev.createdAt).toLocaleString() +
                        '</div>' +
                    '</div>' +
                    '<span style="color:' + statusColor + ';font-weight:600;font-size:0.82rem">' +
                        esc(ev.status.toUpperCase().replace('_', ' ')) +
                    '</span>' +
                '</div>' +
                (ev.description ? '<div style="font-size:0.85rem;color:var(--text-secondary);margin:0.5rem 0">' + esc(ev.description) + '</div>' : '') +
                (ev.jobDetails && ev.jobDetails.title ? '<div style="font-size:0.75rem;color:var(--text-muted)">Job: ' + esc(ev.jobDetails.title) + '</div>' : '') +
                (canResolve ?
                    '<div class="job-card-actions" style="margin-top:0.75rem">' +
                        '<select class="form-control" id="ev-status-' + ev._id + '" style="width:auto;font-size:0.82rem">' +
                            '<option value="under_review">Under Review</option>' +
                            '<option value="resolved">Resolved</option>' +
                            '<option value="escalated">Escalated</option>' +
                        '</select>' +
                        '<input type="text" id="ev-resolution-' + ev._id + '" placeholder="Resolution notes..." class="form-control" style="flex:1;font-size:0.82rem">' +
                        '<button class="btn btn-primary btn-sm btn-resolve-emergency" data-event-id="' + ev._id + '">Update</button>' +
                    '</div>'
                : '') +
            '</div>';
        }).join('');

        container.querySelectorAll('.btn-resolve-emergency').forEach(function (btn) {
            btn.addEventListener('click', function () {
                resolveEmergencyEvent(btn.dataset.eventId);
            });
        });
    }

    async function resolveEmergencyEvent(eventId) {
        var statusEl = $('ev-status-' + eventId);
        var resolutionEl = $('ev-resolution-' + eventId);
        if (!statusEl || !resolutionEl) return;

        var status = statusEl.value;
        var resolution = resolutionEl.value.trim();

        if (!resolution) {
            showToast('Please enter resolution notes', 'error');
            return;
        }

        try {
            await Auth.apiCall('/admin/emergencies/' + eventId + '/resolve', {
                method: 'PUT',
                body: JSON.stringify({ status: status, resolution: resolution })
            });
            showToast('Emergency event updated', 'success');
            loadAdminEmergencies();
        } catch (err) {
            showToast(err.message || 'Failed to update event', 'error');
        }
    }

    // ===== INIT & EVENT BINDINGS =====
    function init() {
        initData();

        // ===== AUTH EVENT HANDLERS =====
        $('login-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!validateLoginForm()) return;

            const btn = $('btn-login-submit');
            btn.disabled = true;
            btn.textContent = 'Signing in...';

            try {
                await Auth.login(
                    Security.sanitizeInput($('login-email').value.trim(), 100),
                    $('login-password').value
                );
                onAuthSuccess();
            } catch (err) {
                $('error-login-general').textContent = err.message || 'Invalid email or password';
            } finally {
                btn.disabled = false;
                btn.textContent = 'Sign In';
            }
        });

        $('signup-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!validateSignupForm()) return;

            // Validate terms checkbox
            const termsCheckbox = $('signup-terms-accept');
            if (termsCheckbox && !termsCheckbox.checked) {
                const termsErr = $('error-signup-terms');
                if (termsErr) termsErr.textContent = 'You must accept the Terms & Conditions to continue';
                return;
            }

            const btn = $('btn-signup-submit');
            btn.disabled = true;
            btn.textContent = 'Creating account...';

            try {
                const userType = document.querySelector('.type-btn.active').dataset.type;
                await Auth.signup(
                    Security.sanitizeInput($('signup-email').value.trim(), 100),
                    $('signup-password').value,
                    $('signup-confirm').value,
                    userType,
                    true
                );
                onAuthSuccess();
            } catch (err) {
                if (err.status === 409) {
                    $('error-signup-email').textContent = 'An account with this email already exists';
                } else {
                    $('error-signup-general').textContent = err.message || 'Signup failed. Please try again.';
                }
            } finally {
                btn.disabled = false;
                btn.textContent = 'Create Account';
            }
        });

        $('link-to-signup').addEventListener('click', (e) => {
            e.preventDefault();
            clearAuthErrors();
            showAuthView('view-signup');
        });

        $('link-to-login').addEventListener('click', (e) => {
            e.preventDefault();
            clearAuthErrors();
            showAuthView('view-login');
        });

        // User type selector toggle
        $$('.type-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                $$('.type-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                // Show/hide commission terms for provider signup
                const terms = $('signup-commission-terms');
                if (btn.dataset.type === 'provider') {
                    terms.style.display = '';
                    // Fetch and display current rate
                    fetch('/api/commission/rate')
                        .then(r => r.json())
                        .then(d => { $('signup-commission-rate').textContent = d.percentage || 10; })
                        .catch(() => {});
                } else {
                    terms.style.display = 'none';
                }
            });
        });

        // Logout
        $('btn-logout').addEventListener('click', () => {
            Auth.logout();
            $('admin-area').classList.add('hidden');
            $('nav-tabs').style.display = '';
            $('login-form').reset();
            $('signup-form').reset();
            showAuthView('view-login');
            showToast('You have been logged out', 'info');
        });

        // ===== CUSTOMER PROFILE EVENT HANDLERS =====
        $('customer-profile-form').addEventListener('submit', (e) => {
            e.preventDefault();
            saveCustomerProfile();
        });

        $('cp-picture-input').addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                handleProfilePictureSelect(e.target.files[0]);
            }
        });

        $('btn-remove-picture').addEventListener('click', () => {
            customerProfilePictureData = '';
            $('cp-picture-input').value = '';
            updateProfilePicturePreview();
        });

        $('fab-profile').addEventListener('click', () => {
            showView('view-customer-profile', 'customer-area');
            renderCustomerProfile();
        });

        $('btn-back-profile').addEventListener('click', () => {
            showView('view-categories', 'customer-area');
            renderCategories();
        });

        // ===== AUTH CHECK =====
        if (Auth.isLoggedIn()) {
            const decoded = Auth.decodeToken(Auth.getToken());
            if (decoded && decoded.exp * 1000 > Date.now()) {
                authUser = { id: decoded.id, email: decoded.email, userType: decoded.userType };
                hideAuthViews();
                // Route admin users to admin area
                if (authUser.userType === 'admin') {
                    $('nav-tabs').style.display = 'none';
                    $('customer-area').classList.add('hidden');
                    $('provider-area').classList.add('hidden');
                    $('admin-area').classList.remove('hidden');
                    loadAdminDashboard();
                }
            } else {
                Auth.clearToken();
                showAuthView('view-login');
            }
        } else {
            showAuthView('view-login');
        }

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

        // Provider profile picture upload
        $('provider-picture-input').addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                handleProviderPictureSelect(e.target.files[0]);
            }
        });

        $('btn-remove-provider-picture').addEventListener('click', () => {
            providerProfilePictureData = '';
            $('provider-picture-input').value = '';
            updateProviderPicturePreview();
        });

        // Service areas
        $('btn-add-service-area').addEventListener('click', addServiceArea);
        $('service-area-input').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                addServiceArea();
            }
        });

        // Certifications
        $('btn-add-cert').addEventListener('click', addCertificationEntry);

        // ===== JOB POSTING EVENT HANDLERS =====
        $('job-post-form').addEventListener('submit', (e) => {
            e.preventDefault();
            submitJob();
        });

        $('btn-back-post-job').addEventListener('click', () => {
            showView('view-categories', 'customer-area');
            renderCategories();
        });

        // ===== AUTO-FILL EVENT HANDLERS =====
        // Description input → debounced analysis + char counter
        $('job-description').addEventListener('input', onDescriptionInput);

        // Quick-select chips
        $$('.quick-chip').forEach(chip => {
            chip.addEventListener('click', () => handleQuickChipClick(chip));
        });

        // Apply All suggestions
        $('btn-apply-all-suggestions').addEventListener('click', applyAllSuggestions);

        // Individual accept buttons
        $$('.btn-accept-suggest').forEach(btn => {
            btn.addEventListener('click', () => applySuggestion(btn.dataset.field));
        });

        $('btn-back-job-results').addEventListener('click', () => {
            showView('view-categories', 'customer-area');
            renderCategories();
        });

        $('btn-back-my-jobs').addEventListener('click', () => {
            showView('view-categories', 'customer-area');
            renderCategories();
        });

        // Toggle saved address
        $('job-use-saved-address').addEventListener('change', async (e) => {
            if (e.target.checked) {
                try {
                    const data = await Auth.apiCall('/customer/profile');
                    const addr = data.profile.address;
                    if (addr) {
                        $('job-street').value = addr.street || '';
                        $('job-suburb').value = addr.suburb || '';
                        $('job-city').value = addr.city || '';
                        $('job-province').value = addr.province || '';
                    }
                } catch (err) {
                    // ignore
                }
            } else {
                $('job-street').value = '';
                $('job-suburb').value = '';
                $('job-city').value = '';
                $('job-province').value = '';
            }
        });

        // Photo upload slots
        $$('.photo-upload-slot').forEach(slot => {
            const input = slot.querySelector('.photo-input');
            const index = parseInt(slot.dataset.index);
            slot.addEventListener('click', (e) => {
                if (e.target.closest('.photo-remove-btn')) return;
                input.click();
            });
            input.addEventListener('change', (e) => {
                if (e.target.files && e.target.files[0]) {
                    handleJobPhotoSelect(index, e.target.files[0]);
                }
            });
        });

        // Provider filter
        $('btn-apply-filters').addEventListener('click', applyProviderFilters);

        // FABs: Post a Job, My Jobs
        $('fab-post-job').addEventListener('click', openPostJobForm);
        $('fab-my-jobs').addEventListener('click', () => {
            showView('view-my-jobs', 'customer-area');
            loadMyJobs('all');
        });

        // My Jobs tabs
        $$('.jobs-tab').forEach(tab => {
            tab.addEventListener('click', () => loadMyJobs(tab.dataset.jfilter));
        });

        // ===== QUOTE SYSTEM EVENT HANDLERS =====

        // Provider: Browse Jobs button
        $('btn-browse-jobs').addEventListener('click', () => openAvailableJobs());

        // Provider: My Quotes button
        $('btn-my-quotes').addEventListener('click', () => openMyQuotes('all'));

        // Provider: Available Jobs back button
        $('btn-back-available-jobs').addEventListener('click', () => {
            showView('view-provider-dashboard', 'provider-area');
        });

        // Provider: Available Jobs filter
        $('btn-avail-filter').addEventListener('click', () => {
            const loc = $('avail-filter-location').value.trim();
            openAvailableJobs(loc || null);
        });

        // Provider: Submit Quote form
        $('form-submit-quote').addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = $('btn-submit-quote');
            if (btn.dataset.editQuoteId) {
                submitEditQuote(btn.dataset.editQuoteId);
            } else {
                submitQuote();
            }
        });

        // Provider: Auto-calc total on input change
        ['quoteCalloutFee', 'quoteLabourCost', 'quoteMaterialsCost'].forEach(id => {
            $(id).addEventListener('input', autoCalcQuoteTotal);
        });

        // Provider: Submit Quote back button
        $('btn-back-submit-quote').addEventListener('click', () => {
            const btn = $('btn-submit-quote');
            btn.textContent = 'Submit Quote';
            delete btn.dataset.editQuoteId;
            openAvailableJobs();
        });

        // Provider: My Quotes back button
        $('btn-back-my-quotes').addEventListener('click', () => {
            showView('view-provider-dashboard', 'provider-area');
        });

        // Provider: My Quotes tabs
        $$('.quotes-tab').forEach(tab => {
            tab.addEventListener('click', () => openMyQuotes(tab.dataset.qfilter));
        });

        // Customer: Job Quotes back button
        $('btn-back-job-quotes').addEventListener('click', () => {
            showView('view-my-jobs', 'customer-area');
            loadMyJobs('all');
        });

        // Customer: Payment back button
        $('btn-back-payment').addEventListener('click', () => {
            showView('view-my-jobs', 'customer-area');
            loadMyJobs('all');
        });

        // ===== ESCROW EVENT HANDLERS =====

        // Customer: Confirm Completion back button
        $('btn-back-confirm-completion').addEventListener('click', () => {
            showView('view-my-jobs', 'customer-area');
            loadMyJobs('all');
        });

        // Customer: Dispute back button
        $('btn-back-dispute').addEventListener('click', () => {
            showView('view-my-jobs', 'customer-area');
            loadMyJobs('all');
        });

        // Provider: Active Jobs back button
        $('btn-back-provider-active').addEventListener('click', () => {
            showView('view-provider-dashboard', 'provider-area');
        });

        // Provider: Escrow Balance back button
        $('btn-back-escrow').addEventListener('click', () => {
            showView('view-provider-dashboard', 'provider-area');
        });

        // Provider: Earnings button — load both escrow balance and earnings stats
        $('btn-escrow-balance').addEventListener('click', () => {
            loadEscrowBalance();
            loadProviderEarnings();
            loadProviderPayouts();
        });

        // ===== VERIFICATION EVENT HANDLERS =====
        $('verification-form').addEventListener('submit', (e) => {
            e.preventDefault();
            submitVerification();
        });

        $('btn-back-verification').addEventListener('click', () => {
            showView('view-provider-dashboard', 'provider-area');
            renderProviderDashboard();
            loadVerificationStatus().then(v => {
                if (v) renderVerificationBadgeInDashboard(v.status);
            });
        });

        // Document upload click handlers
        ['id-front', 'id-back', 'selfie', 'proof-address'].forEach(field => {
            const area = $('upload-' + field);
            const input = $('input-' + field);
            if (area && input) {
                area.addEventListener('click', () => input.click());
                input.addEventListener('change', (e) => {
                    if (e.target.files && e.target.files[0]) {
                        handleVerificationFileSelect(field, e.target.files[0]);
                    }
                });
            }
        });

        // ===== ADMIN EVENT HANDLERS =====
        $('btn-admin-logout').addEventListener('click', () => {
            Auth.logout();
            $('admin-area').classList.add('hidden');
            $('nav-tabs').style.display = '';
            $('login-form').reset();
            $('signup-form').reset();
            showAuthView('view-login');
            showToast('You have been logged out', 'info');
        });

        $$('.admin-filter-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                $$('.admin-filter-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                currentAdminFilter = tab.dataset.filter;

                // Helper: hide all admin panels
                function hideAllAdminPanels() {
                    $('admin-verification-list').style.display = 'none';
                    $('admin-disputes-list').style.display = 'none';
                    $('admin-commission-panel').style.display = 'none';
                    $('admin-payouts-panel').style.display = 'none';
                    $('admin-flagged-chats-panel').style.display = 'none';
                    $('admin-emergencies-panel').style.display = 'none';
                    $('admin-reviews-panel').style.display = 'none';
                    $('admin-ratings-panel').style.display = 'none';
                    $('admin-bg-checks-panel').style.display = 'none';
                    $('admin-violations-panel').style.display = 'none';
                    $('admin-flag-stats-panel').style.display = 'none';
                }
                if (currentAdminFilter === 'Disputes') {
                    hideAllAdminPanels();
                    $('admin-disputes-list').style.display = '';
                    loadAdminDisputes();
                } else if (currentAdminFilter === 'Commission') {
                    hideAllAdminPanels();
                    $('admin-commission-panel').style.display = '';
                    loadAdminCommissionStats();
                } else if (currentAdminFilter === 'Payouts') {
                    hideAllAdminPanels();
                    $('admin-payouts-panel').style.display = '';
                    loadAdminPayouts();
                } else if (currentAdminFilter === 'Flagged Chats') {
                    hideAllAdminPanels();
                    $('admin-flagged-chats-panel').style.display = '';
                    loadAdminFlaggedChats();
                } else if (currentAdminFilter === 'Emergencies') {
                    hideAllAdminPanels();
                    $('admin-emergencies-panel').style.display = '';
                    loadAdminEmergencies();
                } else if (currentAdminFilter === 'Reviews') {
                    hideAllAdminPanels();
                    $('admin-reviews-panel').style.display = '';
                    loadAdminReviews();
                } else if (currentAdminFilter === 'Ratings') {
                    hideAllAdminPanels();
                    $('admin-ratings-panel').style.display = '';
                    loadAdminRatings();
                } else if (currentAdminFilter === 'BG Checks') {
                    hideAllAdminPanels();
                    $('admin-bg-checks-panel').style.display = '';
                    loadAdminBgChecks();
                } else if (currentAdminFilter === 'Violations') {
                    hideAllAdminPanels();
                    $('admin-violations-panel').style.display = '';
                    loadAdminViolations();
                } else if (currentAdminFilter === 'Flag Stats') {
                    hideAllAdminPanels();
                    $('admin-flag-stats-panel').style.display = '';
                    loadAdminFlagStats();
                } else {
                    hideAllAdminPanels();
                    $('admin-verification-list').style.display = '';
                    renderAdminVerificationList(currentAdminFilter);
                }
            });
        });

        $('btn-back-admin-review').addEventListener('click', () => {
            showView('view-admin-dashboard', 'admin-area');
        });

        $('btn-admin-approve').addEventListener('click', approveVerification);
        $('btn-admin-reject').addEventListener('click', rejectVerification);
        $('btn-export-commission').addEventListener('click', exportCommissionCSV);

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

        // Hire-again buttons
        $$('.hire-again-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                $$('.hire-again-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                reviewingWouldHireAgain = btn.dataset.value === 'true';
            });
        });

        // Review photo slots
        [0, 1, 2].forEach(slot => {
            const input = document.querySelector(`.review-photo-input[data-slot="${slot}"]`);
            if (input) {
                input.addEventListener('change', (e) => {
                    if (e.target.files && e.target.files[0]) {
                        handleReviewPhotoUpload(slot, e.target.files[0]);
                        e.target.value = '';
                    }
                });
            }
        });

        // Review text char counter
        const reviewTextEl = $('review-text');
        if (reviewTextEl) {
            reviewTextEl.addEventListener('input', () => {
                const count = reviewTextEl.value.length;
                const counter = $('review-char-count');
                if (counter) counter.textContent = count + '/500';
            });
        }

        // Reviews display modal
        if ($('btn-reviews-display-close')) {
            $('btn-reviews-display-close').addEventListener('click', () => $('modal-reviews-display').classList.remove('open'));
        }
        $$('.review-sort-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                $$('.review-sort-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                reviewsDisplaySort = btn.dataset.sort || 'recent';
                if (reviewsDisplayUserId) loadAndRenderReviews(reviewsDisplayUserId, reviewsDisplaySort, 1);
            });
        });

        // Background check modal
        if ($('bg-check-type')) {
            $('bg-check-type').addEventListener('change', () => {
                const val = $('bg-check-type').value;
                $('bg-enhanced-fields').style.display = (val === 'enhanced' || val === 'premium') ? '' : 'none';
                $('bg-premium-fields').style.display = val === 'premium' ? '' : 'none';
            });
        }
        if ($('upload-police-clearance')) {
            $('upload-police-clearance').addEventListener('change', (e) => {
                if (e.target.files && e.target.files[0]) handleBgDocUpload('police', e.target.files[0]);
            });
        }
        if ($('upload-employment-history')) {
            $('upload-employment-history').addEventListener('change', (e) => {
                if (e.target.files && e.target.files[0]) handleBgDocUpload('employment', e.target.files[0]);
            });
        }
        if ($('upload-credit-check')) {
            $('upload-credit-check').addEventListener('change', (e) => {
                if (e.target.files && e.target.files[0]) handleBgDocUpload('credit', e.target.files[0]);
            });
        }
        if ($('btn-bg-check-submit')) {
            $('btn-bg-check-submit').addEventListener('click', submitBackgroundCheck);
        }
        if ($('btn-bg-check-cancel')) {
            $('btn-bg-check-cancel').addEventListener('click', () => $('modal-background-check').classList.remove('open'));
        }
        if ($('btn-bg-check-close')) {
            $('btn-bg-check-close').addEventListener('click', () => $('modal-background-check').classList.remove('open'));
        }
        if ($('btn-submit-bg-check')) {
            $('btn-submit-bg-check').addEventListener('click', openBackgroundCheckModal);
        }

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
        $('btn-messaging-close').addEventListener('click', closeChatModal);
        $('btn-emergency-close').addEventListener('click', () => $('modal-emergency').classList.remove('open'));
        $('btn-unsafe-close').addEventListener('click', () => $('modal-unsafe').classList.remove('open'));
        $('btn-arrival-close').addEventListener('click', () => $('modal-arrival-code').classList.remove('open'));

        // Emergency button + sub-actions
        $('btn-emergency').addEventListener('click', openEmergencyModal);
        $('btn-emergency-call').addEventListener('click', handleEmergencyCall);
        $('btn-emergency-report').addEventListener('click', showEmergencyReportForm);
        $('btn-emergency-report-back').addEventListener('click', function () {
            $('emergency-report-form').style.display = 'none';
            $('emergency-main-options').style.display = '';
        });
        $('btn-emergency-submit-report').addEventListener('click', submitEmergencyReport);
        $('btn-emergency-cancel-job').addEventListener('click', handleEmergencyCancelJob);
        $('btn-emergency-support').addEventListener('click', showEmergencySupportInfo);
        $('btn-emergency-support-back').addEventListener('click', function () {
            $('emergency-support-info').style.display = 'none';
            $('emergency-main-options').style.display = '';
        });
        $('btn-tracking-close').addEventListener('click', closeTrackingModal);

        // Unsafe situation options
        $$('#unsafe-options .unsafe-option').forEach(opt => {
            opt.addEventListener('click', () => handleUnsafeCancel(opt.dataset.reason));
        });

        // ===== TERMS & SAFETY EVENT HANDLERS =====
        // Terms modal links
        var linkViewTerms = $('link-view-terms');
        if (linkViewTerms) {
            linkViewTerms.addEventListener('click', function (e) {
                e.preventDefault();
                var modal = $('modal-terms');
                if (modal) {
                    $('btn-terms-accept-confirm').style.display = 'none';
                    modal.classList.add('open');
                }
            });
        }
        var linkViewPrivacy = $('link-view-privacy');
        if (linkViewPrivacy) {
            linkViewPrivacy.addEventListener('click', function (e) {
                e.preventDefault();
                var modal = $('modal-terms');
                if (modal) {
                    $('terms-modal-title').textContent = 'Privacy Policy';
                    modal.classList.add('open');
                }
            });
        }
        if ($('btn-terms-modal-close')) {
            $('btn-terms-modal-close').addEventListener('click', function () { $('modal-terms').classList.remove('open'); });
        }
        if ($('btn-terms-accept-close')) {
            $('btn-terms-accept-close').addEventListener('click', function () { $('modal-terms').classList.remove('open'); });
        }
        if ($('btn-terms-accept-confirm')) {
            $('btn-terms-accept-confirm').addEventListener('click', acceptTermsUpdate);
        }
        // Terms update modal
        if ($('btn-terms-update-accept')) {
            $('btn-terms-update-accept').addEventListener('click', acceptTermsUpdate);
        }
        if ($('btn-terms-update-logout')) {
            $('btn-terms-update-logout').addEventListener('click', function () {
                Auth.logout();
                $('modal-terms-update').classList.remove('open');
                $('admin-area').classList.add('hidden');
                $('nav-tabs').style.display = '';
                $('login-form').reset();
                $('signup-form').reset();
                updateNavUserDisplay();
                showAuthView('view-login');
                showToast('Please accept the updated Terms to continue.', 'info');
            });
        }
        // Terms reminder modal
        if ($('btn-reminder-ok')) {
            $('btn-reminder-ok').addEventListener('click', function () {
                $('modal-terms-reminder').classList.remove('open');
            });
        }
        // Safety strip dismiss
        if ($('btn-dismiss-safety-strip')) {
            $('btn-dismiss-safety-strip').addEventListener('click', function () {
                $('safety-strip').style.display = 'none';
            });
        }
        // Nav notification bell
        if ($('nav-notification-bell')) {
            $('nav-notification-bell').addEventListener('click', function () {
                if (authUser && authUser.userType === 'provider') {
                    switchDashTab('messages');
                } else {
                    showView('view-chat-list', 'customer-area');
                    loadChatList('customer');
                }
            });
        }
        // Violations panel filters
        if ($('violations-filter-status')) {
            $('violations-filter-status').addEventListener('change', loadAdminViolations);
        }
        if ($('violations-filter-severity')) {
            $('violations-filter-severity').addEventListener('change', loadAdminViolations);
        }
        // Severity filter buttons in flagged chats panel
        $$('.severity-filter-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                $$('.severity-filter-btn').forEach(function (b) { b.classList.remove('active'); });
                btn.classList.add('active');
                loadAdminFlaggedChats(btn.dataset.severity);
            });
        });

        // Messaging send button + enter key
        $('btn-send-message').addEventListener('click', sendChatMessage);
        $('message-input').addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) sendChatMessage();
        });

        // Image upload in chat
        $('btn-chat-image').addEventListener('click', () => $('chat-image-input').click());
        $('chat-image-input').addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                sendChatImage(e.target.files[0]);
                e.target.value = '';
            }
        });

        // Messages FAB (customer)
        if ($('fab-messages')) {
            $('fab-messages').addEventListener('click', () => {
                showView('view-chat-list', 'customer-area');
                loadChatList('customer');
            });
        }

        // Back button in chat list view
        if ($('btn-back-chat-list')) {
            $('btn-back-chat-list').addEventListener('click', () => {
                showView('view-categories', 'customer-area');
            });
        }

        // Hide fab-messages when not in customer mode
        const fabMessages = $('fab-messages');
        if (fabMessages) fabMessages.style.display = 'none'; // shown on login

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
        switchMode(authUser ? authUser.userType : 'customer');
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

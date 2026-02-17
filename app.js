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
                throw err;
            }
            return data;
        },

        async signup(email, password, confirmPassword, userType) {
            const data = await this.apiCall('/auth/signup', {
                method: 'POST',
                body: JSON.stringify({ email, password, confirmPassword, userType })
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
         'error-signup-email', 'error-signup-password', 'error-signup-confirm', 'error-signup-general']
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

        if (authUser.userType === 'admin') {
            // Hide nav tabs for admin
            $('nav-tabs').style.display = 'none';
            $('customer-area').classList.add('hidden');
            $('provider-area').classList.add('hidden');
            $('admin-area').classList.remove('hidden');
            loadAdminDashboard();
        } else {
            $('admin-area').classList.add('hidden');
            switchMode(authUser.userType);
        }

        showToast('Welcome to TradeConnect!');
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

    // ===== PAYMENT SYSTEM =====
    let currentPaymentQuoteId = null;
    let currentPaymentData = null;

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
                } else {
                    const mp = getMyProvider();
                    if (mp && mp.name) {
                        showView('view-provider-dashboard', 'provider-area');
                        renderProviderDashboard();
                        loadVerificationStatus().then(v => {
                            if (v) renderVerificationBadgeInDashboard(v.status);
                        });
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

            const btn = $('btn-signup-submit');
            btn.disabled = true;
            btn.textContent = 'Creating account...';

            try {
                const userType = document.querySelector('.type-btn.active').dataset.type;
                await Auth.signup(
                    Security.sanitizeInput($('signup-email').value.trim(), 100),
                    $('signup-password').value,
                    $('signup-confirm').value,
                    userType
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
                renderAdminVerificationList(currentAdminFilter);
            });
        });

        $('btn-back-admin-review').addEventListener('click', () => {
            showView('view-admin-dashboard', 'admin-area');
        });

        $('btn-admin-approve').addEventListener('click', approveVerification);
        $('btn-admin-reject').addEventListener('click', rejectVerification);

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

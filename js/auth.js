/**
 * auth.js - Pollinations Pay Authentication (BYOP - Bring Your Own Pollen)
 * Handles OAuth redirect flow and API key management
 */

class PollinationsAuth {
    constructor() {
        this.apiKey = null;
        this.authUrl = 'https://enter.pollinations.ai/authorize';
        this.storageKey = 'lihataja_api_key';
        this.init();
    }

    init() {
        // Check for API key in URL (OAuth redirect)
        this.checkUrlForApiKey();
        
        // Load saved API key from localStorage
        this.loadApiKey();
        
        // Update UI based on auth status (wait for DOM to be ready)
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.updateAuthUI());
        } else {
            this.updateAuthUI();
        }
    }

    checkUrlForApiKey() {
        // Check hash fragment (#api_key=...)
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        let apiKey = hashParams.get('api_key');
        
        // Check query string (?api_key=...)
        if (!apiKey) {
            const queryParams = new URLSearchParams(window.location.search);
            apiKey = queryParams.get('api_key');
        }

        if (apiKey) {
            console.log('API key received from OAuth redirect');
            this.saveApiKey(apiKey);
            
            // Also save with pollinations standard key name for SDK
            localStorage.setItem('pollinations_api_key', apiKey);
            localStorage.setItem('pollinations-api-key', apiKey);
            
            // Clean up URL
            if (window.location.hash) {
                window.location.hash = '';
            } else if (window.location.search) {
                window.history.replaceState({}, document.title, window.location.pathname);
            }
        }
    }

    loadApiKey() {
        const savedKey = localStorage.getItem(this.storageKey);
        if (savedKey) {
            this.apiKey = savedKey;
            console.log('API key loaded from localStorage');
        }
    }

    saveApiKey(apiKey) {
        this.apiKey = apiKey;
        localStorage.setItem(this.storageKey, apiKey);
        // Also save with pollinations standard key names for SDK compatibility
        localStorage.setItem('pollinations_api_key', apiKey);
        localStorage.setItem('pollinations-api-key', apiKey);
        this.updateAuthUI();
        this.showToast('Berhasil terhubung ke Pollinations Pay!', 'success');
    }

    getApiKey() {
        return this.apiKey;
    }

    isAuthenticated() {
        return this.apiKey !== null && this.apiKey !== '';
    }

    disconnect() {
        this.apiKey = null;
        localStorage.removeItem(this.storageKey);
        this.updateAuthUI();
        this.showToast('Koneksi Pollinations Pay diputuskan', 'success');
    }

    connect() {
        // Get current page URL for redirect
        const redirectUrl = encodeURIComponent(window.location.href);
        
        // Build authorization URL (without app_key since it's optional and needs pre-registration)
        // If you have a registered app_key from Pollinations, add: &app_key=YOUR_KEY
        const authUrl = `${this.authUrl}?redirect_url=${redirectUrl}`;
        
        console.log('Redirecting to Pollinations authorization...');
        window.location.href = authUrl;
    }

    updateAuthUI() {
        const authLoading = document.getElementById('authLoading');
        const authConnected = document.getElementById('authConnected');
        const authDisconnected = document.getElementById('authDisconnected');

        // Only update if elements exist (they might not if using polli-connect component)
        if (!authLoading || !authConnected || !authDisconnected) {
            console.log('Auth UI elements not found - using polli-connect component');
            return;
        }

        if (this.isAuthenticated()) {
            authLoading.style.display = 'none';
            authConnected.style.display = 'flex';
            authDisconnected.style.display = 'none';
        } else {
            authLoading.style.display = 'none';
            authConnected.style.display = 'none';
            authDisconnected.style.display = 'flex';
        }
    }

    getAuthHeaders() {
        if (!this.isAuthenticated()) {
            return {};
        }
        
        return {
            'Authorization': `Bearer ${this.apiKey}`
        };
    }

    showToast(message, type = 'success') {
        const toastId = type === 'success' ? 'successToast' : 'errorToast';
        const messageId = type === 'success' ? 'successMessage' : 'errorMessage';
        
        const toast = document.getElementById(toastId);
        const messageEl = document.getElementById(messageId);
        
        messageEl.textContent = message;
        toast.style.display = 'block';
        
        setTimeout(() => {
            toast.style.display = 'none';
        }, 4000);
    }
}

// Initialize global auth instance
const pollinationsAuth = new PollinationsAuth();

// Event listeners for auth buttons
document.addEventListener('DOMContentLoaded', () => {
    const connectBtn = document.getElementById('connectBtn');
    const disconnectBtn = document.getElementById('disconnectBtn');

    if (connectBtn) {
        connectBtn.addEventListener('click', () => {
            pollinationsAuth.connect();
        });
    }

    if (disconnectBtn) {
        disconnectBtn.addEventListener('click', () => {
            if (confirm('Apakah Anda yakin ingin memutuskan koneksi Pollinations Pay?')) {
                pollinationsAuth.disconnect();
            }
        });
    }
});

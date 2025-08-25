// Kontext Lora Gaming Hub - Main JavaScript

// Game Manager Class
class GameManager {
    constructor() {
        this.initializeGames();
        this.setupEventListeners();
        this.setupMobileMenu();
    }
    
    initializeGames() {
        // Add loading states to iframes
        document.querySelectorAll('.game-iframe').forEach(iframe => {
            iframe.addEventListener('load', this.onGameLoad.bind(this));
            iframe.addEventListener('error', this.onGameError.bind(this));
        });
    }
    
    setupEventListeners() {
        // Fullscreen functionality
        document.querySelectorAll('.fullscreen-btn').forEach(btn => {
            btn.addEventListener('click', this.toggleFullscreen.bind(this));
        });
        
        // Game restart functionality  
        document.querySelectorAll('.refresh-btn').forEach(btn => {
            btn.addEventListener('click', this.refreshGame.bind(this));
        });
        
        // Play buttons on game cards
        document.querySelectorAll('.play-game-btn').forEach(btn => {
            btn.addEventListener('click', this.handlePlayGame.bind(this));
        });
    }
    
    setupMobileMenu() {
        const menuToggle = document.getElementById('mobile-menu-toggle');
        const nav = document.querySelector('.main-nav');
        
        if (menuToggle && nav) {
            menuToggle.addEventListener('click', () => {
                nav.classList.toggle('active');
                menuToggle.classList.toggle('active');
            });
        }
    }
    
    onGameLoad(event) {
        const iframe = event.target;
        const container = iframe.closest('.game-frame');
        if (container) {
            const loader = container.querySelector('.loading');
            if (loader) {
                loader.style.display = 'none';
            }
            iframe.style.display = 'block';
        }
    }
    
    onGameError(event) {
        const iframe = event.target;
        const container = iframe.closest('.game-frame');
        if (container) {
            container.innerHTML = '<p class="error-message">Unable to load game. Please try again later.</p>';
        }
    }
    
    toggleFullscreen(event) {
        const iframe = event.target.closest('.game-container')?.querySelector('iframe') || 
                       event.target.closest('.featured-game')?.querySelector('iframe');
        
        if (iframe) {
            if (iframe.requestFullscreen) {
                iframe.requestFullscreen();
            } else if (iframe.mozRequestFullScreen) {
                iframe.mozRequestFullScreen();
            } else if (iframe.webkitRequestFullscreen) {
                iframe.webkitRequestFullscreen();
            } else if (iframe.msRequestFullscreen) {
                iframe.msRequestFullscreen();
            }
        }
    }
    
    refreshGame(event) {
        const iframe = event.target.closest('.game-container')?.querySelector('iframe') || 
                       event.target.closest('.featured-game')?.querySelector('iframe');
        
        if (iframe) {
            const src = iframe.src;
            iframe.style.display = 'none';
            
            // Show loading state
            const container = iframe.closest('.game-frame');
            const loader = container.querySelector('.loading');
            if (loader) {
                loader.style.display = 'block';
            }
            
            // Reload iframe
            iframe.src = '';
            setTimeout(() => {
                iframe.src = src;
            }, 100);
        }
    }
    
    handlePlayGame(event) {
        event.preventDefault();
        const gameUrl = event.target.getAttribute('href');
        if (gameUrl) {
            window.location.href = gameUrl;
        }
    }
}

// Smooth Scrolling
class SmoothScroll {
    constructor() {
        this.initScrollLinks();
    }
    
    initScrollLinks() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }
}

// Lazy Loading for Images
class LazyLoader {
    constructor() {
        this.imageObserver = null;
        this.init();
    }
    
    init() {
        if ('IntersectionObserver' in window) {
            this.imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src;
                        img.classList.add('loaded');
                        observer.unobserve(img);
                    }
                });
            });
            
            // Observe all lazy images
            document.querySelectorAll('img[data-src]').forEach(img => {
                this.imageObserver.observe(img);
            });
        } else {
            // Fallback for older browsers
            this.loadAllImages();
        }
    }
    
    loadAllImages() {
        document.querySelectorAll('img[data-src]').forEach(img => {
            img.src = img.dataset.src;
            img.classList.add('loaded');
        });
    }
}

// Analytics Helper
class Analytics {
    constructor() {
        this.trackPageView();
        this.trackGamePlays();
    }
    
    trackPageView() {
        if (typeof gtag !== 'undefined') {
            gtag('event', 'page_view', {
                page_path: window.location.pathname,
                page_title: document.title
            });
        }
    }
    
    trackGamePlays() {
        document.querySelectorAll('.play-game-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const gameName = e.target.dataset.game;
                if (gameName && typeof gtag !== 'undefined') {
                    gtag('event', 'play_game', {
                        game_name: gameName,
                        game_category: e.target.dataset.category
                    });
                }
            });
        });
    }
}

// Dark Mode Toggle (optional feature)
class DarkModeToggle {
    constructor() {
        this.init();
    }
    
    init() {
        const stored = localStorage.getItem('darkMode');
        if (stored) {
            document.body.classList.toggle('dark-mode', stored === 'true');
        }
        
        const toggle = document.getElementById('dark-mode-toggle');
        if (toggle) {
            toggle.addEventListener('click', () => {
                document.body.classList.toggle('dark-mode');
                localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
            });
        }
    }
}

// Initialize everything when DOM loads
document.addEventListener('DOMContentLoaded', () => {
    // Initialize core features
    const gameManager = new GameManager();
    const smoothScroll = new SmoothScroll();
    const lazyLoader = new LazyLoader();
    
    // Initialize analytics if available
    if (typeof gtag !== 'undefined') {
        const analytics = new Analytics();
    }
    
    // Initialize optional features
    const darkMode = new DarkModeToggle();
    
    // Add loading animation to iframes
    document.querySelectorAll('.game-frame').forEach(frame => {
        if (!frame.querySelector('.loading')) {
            const loader = document.createElement('div');
            loader.className = 'loading';
            frame.appendChild(loader);
        }
    });
    
    // Handle game rating display
    document.querySelectorAll('.game-rating').forEach(rating => {
        const score = parseFloat(rating.dataset.score);
        if (!isNaN(score)) {
            const stars = '★'.repeat(Math.round(score)) + '☆'.repeat(5 - Math.round(score));
            rating.textContent = stars + ' ' + score.toFixed(1);
        }
    });
});

// Service Worker Registration (for PWA support)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {
            // Service worker registration failed, app will still work normally
        });
    });
}
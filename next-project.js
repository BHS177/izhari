document.addEventListener('DOMContentLoaded', function() {
    // Initialize animations and interactions
    initializeAnimations();
    initializeScrollEffects();
    initializeProductInteractions();
    initializeParallaxEffects();
    initializeImageOptimization();
    
    // Force image load after a short delay
    setTimeout(forceImageLoad, 500);
});

// Also try to load image when page becomes visible
document.addEventListener('visibilitychange', function() {
    if (!document.hidden) {
        setTimeout(forceImageLoad, 100);
    }
});

// Image optimization and handling
function initializeImageOptimization() {
    // Preload critical images
    preloadCriticalImages();
    
    // Add image error handling
    setupImageErrorHandling();
    
    // Add image loading optimization
    optimizeImageLoading();
}

function preloadCriticalImages() {
    const criticalImages = [
        'next-project.jpg',
        'Logo.jpg'
    ];
    
    criticalImages.forEach(src => {
        // Create multiple preload attempts
        for (let i = 0; i < 3; i++) {
            const img = new Image();
            const timestamp = Date.now() + i;
            const separator = src.includes('?') ? '&' : '?';
            img.src = src + separator + 'preload=' + timestamp;
            
            img.onload = () => {
                console.log(`Preloaded: ${src} (attempt ${i + 1})`);
            };
            img.onerror = () => {
                console.warn(`Failed to preload: ${src} (attempt ${i + 1})`);
            };
        }
    });
}

function setupImageErrorHandling() {
    // Global image error handler
    document.addEventListener('error', function(e) {
        if (e.target.tagName === 'IMG') {
            handleImageError(e.target);
        }
    }, true);
}

function handleImageError(imgElement) {
    console.warn('Image failed to load:', imgElement.src);
    
    // Hide loading spinner
    const loadingElement = imgElement.parentElement.querySelector('.image-loading');
    if (loadingElement) {
        loadingElement.style.display = 'none';
    }
    
    // Create fallback content
    const fallbackContent = document.createElement('div');
    fallbackContent.className = 'image-fallback';
    fallbackContent.innerHTML = `
        <div class="fallback-icon">
            <i class="fas fa-image"></i>
        </div>
        <h3 data-fr="Image non disponible" data-en="Image not available">Image non disponible</h3>
        <p data-fr="L'image du projet n'a pas pu être chargée" data-en="Project image could not be loaded">L'image du projet n'a pas pu être chargée</p>
    `;
    
    // Replace the image with fallback
    imgElement.style.display = 'none';
    imgElement.parentElement.appendChild(fallbackContent);
    
    // Add fallback styles
    addFallbackStyles();
}

function addFallbackStyles() {
    if (!document.getElementById('fallback-styles')) {
        const styles = document.createElement('style');
        styles.id = 'fallback-styles';
        styles.textContent = `
            .image-fallback {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                background: linear-gradient(135deg, #f8f6f2, #e6d7c3);
                color: #8b7355;
                text-align: center;
                z-index: 1;
            }
            
            .fallback-icon {
                font-size: 4rem;
                color: #d4af37;
                margin-bottom: 1rem;
                opacity: 0.7;
            }
            
            .image-fallback h3 {
                font-size: 1.5rem;
                margin-bottom: 0.5rem;
                color: #8b7355;
            }
            
            .image-fallback p {
                font-size: 1rem;
                color: #a69b8d;
                max-width: 300px;
            }
        `;
        document.head.appendChild(styles);
    }
}

function optimizeImageLoading() {
    const images = document.querySelectorAll('img');
    
    images.forEach(img => {
        // Add loading="lazy" for non-critical images
        if (!img.classList.contains('project-hero-image') && !img.classList.contains('logo-image')) {
            img.loading = 'lazy';
        }
        
        // Add error handling
        img.addEventListener('error', function() {
            retryImageLoad(this);
        });
        
        // Add load handling
        img.addEventListener('load', function() {
            this.style.opacity = '1';
            
            // Hide loading spinner for hero image
            if (this.classList.contains('project-hero-image')) {
                const loadingElement = this.parentElement.querySelector('.image-loading');
                if (loadingElement) {
                    loadingElement.style.display = 'none';
                }
            }
        });
        
        // Set initial opacity
        img.style.opacity = '0';
        img.style.transition = 'opacity 0.5s ease';
        
        // For hero image, add immediate retry if not loaded within 3 seconds
        if (img.classList.contains('project-hero-image')) {
            setTimeout(() => {
                if (img.style.opacity === '0') {
                    console.log('Hero image not loaded within 3 seconds, retrying...');
                    retryImageLoad(img);
                }
            }, 3000);
        }
    });
}

// Retry mechanism for failed images
function retryImageLoad(imgElement, maxRetries = 5) {
    let retryCount = 0;
    const originalSrc = imgElement.src;
    
    function attemptLoad() {
        if (retryCount >= maxRetries) {
            // If all retries fail, show fallback but keep trying in background
            handleImageError(imgElement);
            // Continue trying in background
            setTimeout(() => attemptLoad(), 5000);
            return;
        }
        
        retryCount++;
        console.log(`Retrying image load (${retryCount}/${maxRetries}):`, imgElement.src);
        
        // Create new image element
        const newImg = new Image();
        newImg.onload = () => {
            imgElement.src = newImg.src;
            imgElement.style.opacity = '1';
            
            const loadingElement = imgElement.parentElement.querySelector('.image-loading');
            if (loadingElement) {
                loadingElement.style.display = 'none';
            }
            
            console.log('Image loaded successfully after retry:', imgElement.src);
        };
        
        newImg.onerror = () => {
            // Try with different cache-busting parameters
            const timestamp = Date.now();
            const separator = imgElement.src.includes('?') ? '&' : '?';
            imgElement.src = originalSrc + separator + 't=' + timestamp + '&retry=' + retryCount;
            
            setTimeout(() => attemptLoad(), 1000 * retryCount); // Exponential backoff
        };
        
        newImg.src = imgElement.src;
    }
    
    attemptLoad();
}

// Enhanced image preloading with guaranteed loading
function preloadImageWithTimeout(src, timeout = 10000) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const timer = setTimeout(() => {
            reject(new Error(`Image load timeout: ${src}`));
        }, timeout);
        
        img.onload = () => {
            clearTimeout(timer);
            resolve(img);
        };
        
        img.onerror = () => {
            clearTimeout(timer);
            reject(new Error(`Image load failed: ${src}`));
        };
        
        img.src = src;
    });
}

// Initialize animations and interactions
function initializeAnimations() {
    // Animate project stats on scroll
    const stats = document.querySelectorAll('.stat-number');
    const observerOptions = {
        threshold: 0.5,
        rootMargin: '0px 0px -100px 0px'
    };

    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const finalValue = parseInt(target.textContent);
                animateCounter(target, 0, finalValue, 2000);
                statsObserver.unobserve(target);
            }
        });
    }, observerOptions);

    stats.forEach(stat => {
        statsObserver.observe(stat);
    });
}

function animateCounter(element, start, end, duration) {
    const startTime = performance.now();
    const difference = end - start;
    
    function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const currentValue = Math.floor(start + (difference * easeOutQuart));
        
        element.textContent = currentValue;
        
        if (progress < 1) {
            requestAnimationFrame(updateCounter);
        }
    }
    
    requestAnimationFrame(updateCounter);
}

function initializeScrollEffects() {
    // Smooth scroll animations for sections
    const sections = document.querySelectorAll('section');
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    sections.forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(30px)';
        section.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        sectionObserver.observe(section);
    });
}

function initializeProductInteractions() {
    // Product image hover effects
    const productItems = document.querySelectorAll('.product-item');
    
    productItems.forEach(item => {
        const image = item.querySelector('.product-img');
        const overlay = item.querySelector('.product-overlay');
        
        item.addEventListener('mouseenter', () => {
            if (image) {
                image.style.transform = 'scale(1.1)';
            }
            if (overlay) {
                overlay.style.opacity = '1';
            }
        });
        
        item.addEventListener('mouseleave', () => {
            if (image) {
                image.style.transform = 'scale(1)';
            }
            if (overlay) {
                overlay.style.opacity = '0';
            }
        });
        
        // Click to zoom effect
        item.addEventListener('click', () => {
            if (image && image.src) {
                createImageModal(image.src, item.querySelector('.product-name').textContent);
            }
        });
    });
}

function createImageModal(imageSrc, title) {
    // Create modal for product image zoom
    const modal = document.createElement('div');
    modal.className = 'image-modal';
    modal.innerHTML = `
        <div class="modal-overlay">
            <div class="modal-content">
                <button class="modal-close">&times;</button>
                <div class="modal-image-container">
                    <div class="modal-loading">
                        <div class="loading-spinner"></div>
                    </div>
                    <img src="${imageSrc}" alt="${title}" class="modal-image" 
                         onload="this.style.opacity='1'; this.parentElement.querySelector('.modal-loading').style.display='none';"
                         onerror="this.parentElement.innerHTML='<div class=\\'modal-error\\'><i class=\\'fas fa-exclamation-triangle\\'></i><p>Image non disponible</p></div>';">
                </div>
                <h3 class="modal-title">${title}</h3>
            </div>
        </div>
    `;
    
    // Add modal styles
    const modalStyles = document.createElement('style');
    modalStyles.textContent = `
        .image-modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 10000;
            animation: modalFadeIn 0.3s ease-out;
        }
        
        .modal-overlay {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.9);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 2rem;
        }
        
        .modal-content {
            position: relative;
            max-width: 90%;
            max-height: 90%;
            background: white;
            border-radius: 15px;
            overflow: hidden;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
        }
        
        .modal-close {
            position: absolute;
            top: 15px;
            right: 15px;
            background: rgba(0, 0, 0, 0.7);
            color: white;
            border: none;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            font-size: 1.5rem;
            cursor: pointer;
            z-index: 1;
            transition: background 0.3s ease;
        }
        
        .modal-close:hover {
            background: rgba(0, 0, 0, 0.9);
        }
        
        .modal-image-container {
            position: relative;
            min-height: 300px;
        }
        
        .modal-loading {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #f8f6f2;
        }
        
        .modal-image {
            width: 100%;
            height: auto;
            display: block;
            opacity: 0;
            transition: opacity 0.3s ease;
        }
        
        .modal-error {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 300px;
            color: #8b7355;
            text-align: center;
        }
        
        .modal-error i {
            font-size: 3rem;
            color: #d4af37;
            margin-bottom: 1rem;
        }
        
        .modal-title {
            padding: 1rem;
            margin: 0;
            color: #8b7355;
            font-size: 1.2rem;
            text-align: center;
        }
        
        @keyframes modalFadeIn {
            from {
                opacity: 0;
                transform: scale(0.9);
            }
            to {
                opacity: 1;
                transform: scale(1);
            }
        }
    `;
    
    document.head.appendChild(modalStyles);
    document.body.appendChild(modal);
    
    // Close modal functionality
    const closeBtn = modal.querySelector('.modal-close');
    const overlay = modal.querySelector('.modal-overlay');
    
    function closeModal() {
        modal.style.animation = 'modalFadeOut 0.3s ease-out forwards';
        setTimeout(() => {
            document.body.removeChild(modal);
            document.head.removeChild(modalStyles);
        }, 300);
    }
    
    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            closeModal();
        }
    });
    
    // Add fade out animation
    const fadeOutStyles = document.createElement('style');
    fadeOutStyles.textContent = `
        @keyframes modalFadeOut {
            from {
                opacity: 1;
                transform: scale(1);
            }
            to {
                opacity: 0;
                transform: scale(0.9);
            }
        }
    `;
    document.head.appendChild(fadeOutStyles);
}

function initializeParallaxEffects() {
    // Parallax effect for hero image
    const heroImage = document.querySelector('.project-hero-image');
    const particles = document.querySelectorAll('.floating-particles .particle');
    
    if (heroImage) {
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const rate = scrolled * -0.5;
            heroImage.style.transform = `translateY(${rate}px)`;
        });
    }
    
    // Floating particles parallax
    particles.forEach((particle, index) => {
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const rate = scrolled * (0.1 + index * 0.05);
            particle.style.transform = `translateY(${rate}px)`;
        });
    });
}

// Typing effect for project title
function initializeTypingEffect() {
    const title = document.querySelector('.project-title');
    if (!title) return;
    
    const text = title.textContent;
    title.textContent = '';
    title.style.borderRight = '2px solid #d4af37';
    
    let i = 0;
    const typeWriter = () => {
        if (i < text.length) {
            title.textContent += text.charAt(i);
            i++;
            setTimeout(typeWriter, 100);
        } else {
            title.style.borderRight = 'none';
        }
    };
    
    // Start typing effect after a delay
    setTimeout(typeWriter, 1000);
}

// Initialize typing effect when page loads
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(initializeTypingEffect, 500);
});

// Smooth scroll for anchor links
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

// Add hover sound effect (optional)
function addHoverSound() {
    const interactiveElements = document.querySelectorAll('.product-item, .detail-card, .cta-btn');
    
    interactiveElements.forEach(element => {
        element.addEventListener('mouseenter', () => {
            // Add subtle hover effect
            element.style.transform = element.style.transform + ' scale(1.02)';
        });
        
        element.addEventListener('mouseleave', () => {
            // Reset transform
            element.style.transform = element.style.transform.replace(' scale(1.02)', '');
        });
    });
}

// Initialize hover effects
document.addEventListener('DOMContentLoaded', addHoverSound); 
// Products page functionality
document.addEventListener('DOMContentLoaded', function() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const productCards = document.querySelectorAll('.product-card');
    const loadMoreBtn = document.querySelector('.load-more-btn');
    const viewDetailsBtns = document.querySelectorAll('.view-details-btn');

    // Category filtering functionality
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const category = this.getAttribute('data-category');
            
            // Update active filter button
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Filter products
            filterProducts(category);
        });
    });

    function filterProducts(category) {
        productCards.forEach(card => {
            const cardCategory = card.getAttribute('data-category');
            
            if (category === 'all' || cardCategory === category) {
                card.classList.remove('hidden');
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'scale(1)';
                }, 100);
            } else {
                card.style.opacity = '0';
                card.style.transform = 'scale(0.8)';
                setTimeout(() => {
                    card.classList.add('hidden');
                }, 300);
            }
        });
    }

    // View details functionality
    viewDetailsBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const productCard = this.closest('.product-card');
            const productName = productCard.querySelector('.product-name').textContent;
            
            // You can implement a modal or redirect to product detail page here
            showProductDetails(productName);
        });
    });

    function showProductDetails(productName) {
        // Create a simple modal for product details
        const modal = document.createElement('div');
        modal.className = 'product-modal';
        modal.innerHTML = `
            <div class="modal-overlay">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>${productName}</h3>
                        <button class="close-modal">×</button>
                    </div>
                    <div class="modal-body">
                        <p data-fr="Détails du produit à venir..." data-en="Product details coming soon...">Détails du produit à venir...</p>
                        <div class="modal-actions">
                            <button class="contact-btn" onclick="window.location.href='contact.html'">
                                <i class="fas fa-phone"></i>
                                <span data-fr="Nous contacter" data-en="Contact us">Nous contacter</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Add modal styles
        const modalStyles = document.createElement('style');
        modalStyles.textContent = `
            .product-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: 10000;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .modal-overlay {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.7);
                backdrop-filter: blur(5px);
            }
            .modal-content {
                background: white;
                border-radius: 20px;
                padding: 2rem;
                max-width: 500px;
                width: 90%;
                position: relative;
                z-index: 10001;
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
            }
            .modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 1.5rem;
                padding-bottom: 1rem;
                border-bottom: 1px solid #e6d7c3;
            }
            .modal-header h3 {
                color: #8b7355;
                margin: 0;
            }
            .close-modal {
                background: none;
                border: none;
                font-size: 2rem;
                color: #a69b8d;
                cursor: pointer;
                padding: 0;
                width: 30px;
                height: 30px;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .close-modal:hover {
                color: #8b7355;
            }
            .modal-body {
                color: #a69b8d;
                line-height: 1.6;
            }
            .modal-actions {
                margin-top: 2rem;
                text-align: center;
            }
            .modal-actions .contact-btn {
                background: linear-gradient(135deg, #d4af37, #b8860b);
                color: white;
                border: none;
                padding: 0.75rem 1.5rem;
                border-radius: 25px;
                font-weight: 500;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                gap: 0.5rem;
                text-decoration: none;
            }
        `;

        document.head.appendChild(modalStyles);
        document.body.appendChild(modal);

        // Close modal functionality
        const closeBtn = modal.querySelector('.close-modal');
        const overlay = modal.querySelector('.modal-overlay');

        closeBtn.addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                document.body.removeChild(modal);
            }
        });

        // Close on escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                if (document.body.contains(modal)) {
                    document.body.removeChild(modal);
                }
            }
        });
    }

    // Load more functionality
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', function() {
            // You can implement AJAX loading of more products here
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span data-fr="Chargement..." data-en="Loading...">Chargement...</span>';
            
            // Simulate loading delay
            setTimeout(() => {
                this.innerHTML = '<i class="fas fa-plus"></i> <span data-fr="Charger plus de produits" data-en="Load more products">Charger plus de produits</span>';
                // Add more products here when you have them
            }, 2000);
        });
    }

    // Smooth scroll to top when filtering
    function scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    // Add scroll to top on filter click
    filterBtns.forEach(btn => {
        btn.addEventListener('click', scrollToTop);
    });
}); 
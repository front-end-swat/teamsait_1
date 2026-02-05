// ========================
// GLOBAL STATE & DATA
// ========================
class AppState {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('cerca-trova-cart')) || [];
        this.favorites = JSON.parse(localStorage.getItem('cerca-trova-favorites')) || [];
        this.products = [];
        this.currentFilter = 'all';
        this.currentSort = 'popular';
        
        // Инициализируем счетчики при создании
        this.updateCartCount();
        this.updateFavoritesCount();
    }

    // Генерация демо-товаров
    generateDemoProducts(count = 12) {
        const categories = ['derbi', 'lofery', 'makasiny', 'brogi'];
        const colors = ['Черный', 'Коричневый', 'Бордовый', 'Темно-синий', 'Бежевый'];
        const brands = ['Brunello Cucinelli', 'Gucci', 'Tod\'s', 'Bally', 'Santoni', 'Tom Ford', 'Church\'s', 'John Lobb'];
        
        const products = [];
        
        for (let i = 1; i <= count; i++) {
            const category = categories[i % categories.length];
            const color = colors[i % colors.length];
            const brand = brands[i % brands.length];
            
            products.push({
                id: i,
                title: `${this.getCategoryName(category)} ${brand}`,
                category: category,
                price: 800 + i * 150,
                color: color,
                size: 40 + (i % 5),
                image: `products/${i}.jpg`,
                popular: 4.0 + (i % 10) / 10,
                new: i <= 4 ? 1 : 0,
                sale: i % 4 === 0,
                brand: brand,
                material: this.getMaterialByCategory(category),
                sizes: [40, 41, 42, 43, 44],
                in_stock: i % 5 !== 0,
                rating: 4.0 + (i % 10) / 10,
                reviews: 10 + i * 2
            });
        }
        
        return products;
    }

    getCategoryName(category) {
        const names = {
            'derbi': 'Кожаные дерби',
            'lofery': 'Замшевые лоферы',
            'makasiny': 'Мокасины из нубука',
            'brogi': 'Броги'
        };
        return names[category] || 'Обувь';
    }

    getMaterialByCategory(category) {
        const materials = {
            'derbi': 'Итальянская кожа',
            'lofery': 'Замша',
            'makasiny': 'Нубук',
            'brogi': 'Вельветовая кожа'
        };
        return materials[category] || 'Кожа';
    }

    saveCart() {
        localStorage.setItem('cerca-trova-cart', JSON.stringify(this.cart));
        this.updateCartCount();
    }

    saveFavorites() {
        localStorage.setItem('cerca-trova-favorites', JSON.stringify(this.favorites));
        this.updateFavoritesCount();
    }

    addToCart(product, size = null, quantity = 1) {
        const selectedSize = size || product.size || (product.sizes ? product.sizes[0] : 42);
        const existingItem = this.cart.find(item => item.id === product.id && item.size === selectedSize);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.cart.push({
                ...product,
                size: selectedSize,
                quantity: quantity
            });
        }
        
        this.saveCart();
        this.showNotification(`"${product.title}" добавлен в корзину`, 'success');
        return true;
    }

    // Добавление из избранного в корзину
    addToCartFromFavorite(product, size) {
        // Добавляем в корзину
        const success = this.addToCart(product, size, 1);
        
        if (success) {
            // Удаляем из избранного
            const favoriteIndex = this.favorites.findIndex(fav => fav.id === product.id);
            if (favoriteIndex !== -1) {
                this.favorites.splice(favoriteIndex, 1);
                this.saveFavorites();
                this.showNotification(`"${product.title}" добавлен в корзину и удален из избранного`, 'success');
            }
        }
        
        return success;
    }

    removeFromCart(productId, size) {
        this.cart = this.cart.filter(item => !(item.id === productId && item.size === size));
        this.saveCart();
        this.showNotification('Товар удален из корзины', 'success');
    }

    updateCartQuantity(productId, size, quantity) {
        const item = this.cart.find(item => item.id === productId && item.size === size);
        if (item) {
            if (quantity <= 0) {
                this.removeFromCart(productId, size);
            } else {
                item.quantity = quantity;
                this.saveCart();
            }
        }
    }

    toggleFavorite(product) {
        const index = this.favorites.findIndex(item => item.id === product.id);
        
        if (index === -1) {
            this.favorites.push(product);
            this.saveFavorites();
            this.showNotification(`"${product.title}" добавлен в избранное`, 'success');
            return true;
        } else {
            this.favorites.splice(index, 1);
            this.saveFavorites();
            this.showNotification(`"${product.title}" удален из избранного`, 'success');
            return false;
        }
    }

    isFavorite(productId) {
        return this.favorites.some(item => item.id === productId);
    }

    isInCart(productId, size = null) {
        if (size) {
            return this.cart.some(item => item.id === productId && item.size === size);
        }
        return this.cart.some(item => item.id === productId);
    }

    updateCartCount() {
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        document.querySelectorAll('.cart-count').forEach(el => {
            if (el) el.textContent = totalItems;
        });
    }

    updateFavoritesCount() {
        const totalItems = this.favorites.length;
        const favoritesBtn = document.querySelector('.favorites-btn');
        if (favoritesBtn) {
            favoritesBtn.setAttribute('data-count', totalItems);
        }
        
        // Также обновляем счетчик в заголовке
        document.querySelectorAll('.favorites-btn').forEach(btn => {
            btn.setAttribute('data-count', totalItems);
        });
    }

    showNotification(message, type = 'success') {
        // Удаляем старые уведомления
        document.querySelectorAll('.notification').forEach(el => el.remove());
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                ${type === 'success' ? 
                    '<path d="M7 10L9 12L13 8M19 10C19 14.9706 14.9706 19 10 19C5.02944 19 1 14.9706 1 10C1 5.02944 5.02944 1 10 1C14.9706 1 19 5.02944 19 10Z" stroke="currentColor" stroke-width="2"/>' :
                    '<path d="M10 11V6M10 14V14.01M19 10C19 14.9706 14.9706 19 10 19C5.02944 19 1 14.9706 1 10C1 5.02944 5.02944 1 10 1C14.9706 1 19 5.02944 19 10Z" stroke="currentColor" stroke-width="2"/>'
                }
            </svg>
            <span>${message}</span>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('hiding');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    getFilteredProducts() {
        let filtered = [...this.products];
        
        // Apply category filter
        if (this.currentFilter !== 'all') {
            filtered = filtered.filter(product => product.category === this.currentFilter);
        }
        
        // Apply sorting
        switch (this.currentSort) {
            case 'price-asc':
                filtered.sort((a, b) => a.price - b.price);
                break;
            case 'price-desc':
                filtered.sort((a, b) => b.price - a.price);
                break;
            case 'new':
                filtered.sort((a, b) => b.new - a.new);
                break;
            case 'popular':
            default:
                filtered.sort((a, b) => b.popular - a.popular);
                break;
        }
        
        return filtered;
    }

    getRandomProducts(count = 4) {
        if (this.products.length === 0) {
            console.warn('Нет товаров для выбора случайных');
            return [];
        }
        
        // Если товаров меньше, чем нужно, возвращаем все
        if (this.products.length <= count) {
            return [...this.products];
        }
        
        // Создаем копию массива и перемешиваем
        const shuffled = [...this.products];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        
        // Возвращаем первые N элементов
        return shuffled.slice(0, count);
    }
}

// Initialize global state
const appState = new AppState();

// ========================
// DOM UTILITIES
// ========================
class DOMUtils {
    static formatPrice(price) {
        return price.toLocaleString('ru-RU') + ' ₽';
    }

    static createElement(tag, className = '', content = '') {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (content) element.innerHTML = content;
        return element;
    }
}

// ========================
// PRODUCT RENDERER
// ========================
class ProductRenderer {
    static renderProductCard(product) {
        const isFavorite = appState.isFavorite(product.id);
        const isInCart = appState.isInCart(product.id);
        const defaultSize = product.sizes ? product.sizes[0] : product.size || 42;
        
        const card = DOMUtils.createElement('div', 'product-card fade-in', `
            ${product.sale ? '<div class="product-badge sale">SALE</div>' : ''}
            ${product.new ? '<div class="product-badge" style="background-color: var(--color-accent); top: 50px;">NEW</div>' : ''}
            <div class="product-image-placeholder">
                <div class="image-placeholder-text">${product.image}</div>
            </div>
            <button class="wishlist-btn ${isFavorite ? 'active' : ''}" data-product-id="${product.id}">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="${isFavorite ? 'currentColor' : 'none'}" stroke="currentColor">
                    <path d="M10 17.5L8.5 16.2C4 12.1 1 9.4 1 6.1C1 3.4 3.1 1.5 5.8 1.5C7.4 1.5 9 2.3 10 3.5C11 2.3 12.6 1.5 14.2 1.5C16.9 1.5 19 3.4 19 6.1C19 9.4 16 12.1 11.5 16.2L10 17.5Z"/>
                </svg>
            </button>
            <div class="product-card-content">
                <h3 class="product-title">${product.title}</h3>
                <p class="product-code">БРЕНД: ${product.brand} | ЦВЕТ: ${product.color}</p>
                <p class="product-price">${DOMUtils.formatPrice(product.price)}</p>
                <button class="add-to-cart-btn" data-product-id="${product.id}" data-size="${defaultSize}">
                    ${isInCart ? '✓ В КОРЗИНЕ' : 'В КОРЗИНУ'}
                </button>
            </div>
        `);
        
        card.dataset.productId = product.id;
        card.dataset.category = product.category;
        
        return card;
    }

    static renderFavoriteItem(product) {
        const defaultSize = product.sizes ? product.sizes[0] : product.size || 42;
        const isInCart = appState.isInCart(product.id);
        
        const item = DOMUtils.createElement('div', 'favorite-item fade-in', `
            <div class="favorite-image-placeholder">
                <div class="image-placeholder-text">${product.image || 'Фото обуви'}</div>
            </div>
            <div class="favorite-details">
                <h3 class="favorite-title">${product.title}</h3>
                <p class="favorite-code">БРЕНД: ${product.brand || 'CERCA TROVA'}</p>
                <p class="favorite-code">ЦВЕТ: ${product.color || 'Черный'} | МАТЕРИАЛ: ${product.material || 'Кожа'}</p>
                <div class="favorite-size">
                    <span>Размер:</span>
                    <select class="size-select" data-product-id="${product.id}">
                        ${(product.sizes || [40, 41, 42, 43, 44]).map(size => 
                            `<option value="${size}" ${size === defaultSize ? 'selected' : ''}>${size}</option>`
                        ).join('')}
                    </select>
                </div>
            </div>
            <div class="favorite-price">
                <p class="price">${DOMUtils.formatPrice(product.price)}</p>
            </div>
            <div class="favorite-actions">
                <button class="add-to-cart-from-favorite ${isInCart ? 'in-cart' : ''}" 
                        data-product-id="${product.id}"
                        ${isInCart ? 'disabled' : ''}>
                    ${isInCart ? '✓ В КОРЗИНЕ' : 'В КОРЗИНУ'}
                </button>
                <button class="favorite-remove" data-product-id="${product.id}">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <path d="M5 5L15 15M5 15L15 5" stroke="currentColor" stroke-width="1.5"/>
                    </svg>
                </button>
            </div>
        `);
        
        item.dataset.productId = product.id;
        return item;
    }

    static renderCartItem(item) {
        const product = appState.products.find(p => p.id === item.id) || item;
        const totalPrice = product.price * item.quantity;
        
        const cartItem = DOMUtils.createElement('div', 'cart-item fade-in', `
            <div class="cart-item-image">
                <div class="image-placeholder-text">${product.image || 'Фото обуви'}</div>
            </div>
            <div class="cart-item-details">
                <h3 class="cart-item-title">${product.title}</h3>
                <p class="cart-item-size">РАЗМЕР: ${item.size} | ЦВЕТ: ${product.color || ''}</p>
            </div>
            <div class="cart-item-quantity">
                <button class="qty-btn minus" data-product-id="${item.id}" data-size="${item.size}">−</button>
                <span class="qty-value">${item.quantity}</span>
                <button class="qty-btn plus" data-product-id="${item.id}" data-size="${item.size}">+</button>
            </div>
            <div class="cart-item-price">${DOMUtils.formatPrice(totalPrice)}</div>
            <button class="cart-item-remove" data-product-id="${item.id}" data-size="${item.size}">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M5 5L15 15M5 15L15 5" stroke="currentColor" stroke-width="1.5"/>
                </svg>
            </button>
        `);
        
        return cartItem;
    }
}

// ========================
// DATA LOADER
// ========================
class DataLoader {
    static async loadProducts() {
        try {
            console.log('Загрузка товаров из tovary.json...');
            const response = await fetch('tovary.json');
            
            if (!response.ok) {
                throw new Error(`Ошибка HTTP: ${response.status}`);
            }
            
            const jsonData = await response.json();
            console.log(`Успешно загружено ${jsonData.length} товаров из JSON`);
            
            // Конвертируем данные из JSON в формат приложения
            const products = jsonData.map(item => ({
                id: item.id,
                title: item.name,
                category: item.category,
                price: item.price,
                color: item.color,
                size: item.sizes ? item.sizes[0] : 42,
                image: item.image || `products/${item.id}.jpg`,
                popular: item.rating || 4.5,
                new: item.id <= 4 ? 1 : 0,
                sale: false,
                brand: item.brand,
                material: item.material,
                sizes: item.sizes || [40, 41, 42, 43, 44],
                in_stock: item.in_stock !== false,
                rating: item.rating || 4.5,
                reviews: item.reviews || 10
            }));
            
            // Если товаров меньше 4, добавляем демо-товары
            if (products.length < 4) {
                console.log(`В JSON только ${products.length} товаров, добавляем демо-товары`);
                const demoProducts = appState.generateDemoProducts(8);
                products.push(...demoProducts);
            }
            
            appState.products = products;
            return products;
            
        } catch (error) {
            console.warn('Не удалось загрузить товары из JSON:', error.message);
            console.log('Используются демо-данные');
            
            // Используем демо-данные
            const demoProducts = appState.generateDemoProducts(12);
            appState.products = demoProducts;
            return demoProducts;
        }
    }
}

// ========================
// PAGE CONTROLLERS
// ========================
class PageController {
    static async initHomePage() {
        const productGrid = document.querySelector('.product-grid');
        if (!productGrid) {
            console.error('Сетка товаров не найдена на главной странице');
            return;
        }
        
        console.log('Инициализация главной страницы...');
        
        // Показываем заглушку загрузки
        productGrid.innerHTML = '<div class="no-products-message">Загрузка коллекции...</div>';
        
        // Загружаем товары
        await DataLoader.loadProducts();
        
        if (appState.products.length === 0) {
            productGrid.innerHTML = '<div class="no-products-message">Коллекция скоро появится</div>';
            return;
        }
        
        // Получаем 4 случайных товара
        const randomProducts = appState.getRandomProducts(4);
        
        // Очищаем сетку
        productGrid.innerHTML = '';
        
        // Отображаем товары
        if (randomProducts.length > 0) {
            randomProducts.forEach(product => {
                const card = ProductRenderer.renderProductCard(product);
                productGrid.appendChild(card);
            });
            
            // Добавляем обработчики событий
            productGrid.addEventListener('click', this.handleProductGridClick.bind(this));
        } else {
            productGrid.innerHTML = '<div class="no-products-message">Товары скоро появятся</div>';
        }
    }
    
    static initCatalogPage() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        const sortSelect = document.querySelector('.filter-select');
        const productGrid = document.querySelector('.product-grid-catalog');
        
        if (!productGrid) return;
        
        console.log('Инициализация страницы каталога...');
        
        // Показываем заглушку загрузки
        productGrid.innerHTML = '<div class="no-products-message">Загрузка товаров...</div>';
        
        // Загружаем товары и рендерим
        DataLoader.loadProducts().then(() => {
            console.log(`Товары загружены для каталога: ${appState.products.length}`);
            this.renderProducts(productGrid);
        }).catch(error => {
            console.error('Ошибка загрузки товаров для каталога:', error);
            productGrid.innerHTML = '<div class="no-products-message">Ошибка загрузки товаров</div>';
        });
        
        // Filter buttons
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                appState.currentFilter = btn.dataset.filter;
                this.renderProducts(productGrid);
            });
        });
        
        // Sort select
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                appState.currentSort = e.target.value;
                this.renderProducts(productGrid);
            });
        }
        
        // Product interactions
        productGrid.addEventListener('click', this.handleProductGridClick.bind(this));
    }
    
    static renderProducts(container) {
        const products = appState.getFilteredProducts();
        container.innerHTML = '';
        
        if (products.length === 0) {
            container.innerHTML = '<div class="no-products-message">Товары не найдены</div>';
            return;
        }
        
        products.forEach(product => {
            const card = ProductRenderer.renderProductCard(product);
            container.appendChild(card);
        });
    }
    
    static initFavoritesPage() {
        const favoritesList = document.querySelector('.favorites-list');
        if (!favoritesList) return;
        
        console.log('Инициализация страницы избранного...');
        
        // Показываем заглушку
        favoritesList.innerHTML = '<div class="empty-favorites">Загрузка избранного...</div>';
        
        // Загружаем товары перед рендерингом
        DataLoader.loadProducts().then(() => {
            this.renderFavorites(favoritesList);
        }).catch(error => {
            console.error('Ошибка загрузки товаров для избранного:', error);
            favoritesList.innerHTML = '<div class="empty-favorites">Ошибка загрузки избранного</div>';
        });
        
        // Handle remove and add to cart buttons
        favoritesList.addEventListener('click', this.handleFavoritesListClick.bind(this));
    }
    
    static renderFavorites(container) {
        container.innerHTML = '';
        
        if (appState.favorites.length === 0) {
            container.innerHTML = '<div class="empty-favorites">Ваш список избранного пуст</div>';
            return;
        }
        
        appState.favorites.forEach(product => {
            const item = ProductRenderer.renderFavoriteItem(product);
            container.appendChild(item);
        });
    }
    
    static initCartPage() {
        const cartItemsContainer = document.querySelector('.cart-items');
        const checkoutBtn = document.querySelector('.checkout-btn');
        
        if (!cartItemsContainer) return;
        
        console.log('Инициализация страницы корзины...');
        
        // Показываем заглушку
        cartItemsContainer.innerHTML = '<div class="empty-cart">Загрузка корзины...</div>';
        
        // Загружаем товары перед рендерингом
        DataLoader.loadProducts().then(() => {
            this.renderCart(cartItemsContainer);
            this.updateCartSummary();
        }).catch(error => {
            console.error('Ошибка загрузки товаров для корзины:', error);
            cartItemsContainer.innerHTML = '<div class="empty-cart">Ошибка загрузки корзины</div>';
        });
        
        // Handle cart interactions
        cartItemsContainer.addEventListener('click', this.handleCartClick.bind(this));
        
        // Checkout button
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                if (appState.cart.length === 0) {
                    appState.showNotification('Корзина пуста', 'error');
                    return;
                }
                window.location.href = 'checkout.html';
            });
            
            // Disable if cart is empty
            checkoutBtn.disabled = appState.cart.length === 0;
        }
    }
    
    static renderCart(container) {
        container.innerHTML = '';
        
        if (appState.cart.length === 0) {
            container.innerHTML = `
                <div class="empty-cart">
                    <p>Ваша корзина пуста</p>
                    <a href="catalog.html" class="btn-primary">Перейти в каталог</a>
                </div>
            `;
            return;
        }
        
        appState.cart.forEach(item => {
            const cartItem = ProductRenderer.renderCartItem(item);
            container.appendChild(cartItem);
        });
    }
    
    static updateCartSummary() {
        const subtotalEl = document.querySelector('.summary-row .subtotal');
        const deliveryEl = document.querySelector('.delivery-cost');
        const totalEl = document.querySelector('.total-price');
        const checkoutBtn = document.querySelector('.checkout-btn');
        
        if (!subtotalEl || !deliveryEl || !totalEl) return;
        
        const subtotal = appState.cart.reduce((sum, item) => {
            const product = appState.products.find(p => p.id === item.id) || item;
            return sum + (product.price * item.quantity);
        }, 0);
        
        // Delivery is free for orders over 30000
        const delivery = subtotal >= 30000 ? 0 : 500;
        const total = subtotal + delivery;
        
        subtotalEl.textContent = DOMUtils.formatPrice(subtotal);
        deliveryEl.textContent = delivery === 0 ? 'Бесплатно' : DOMUtils.formatPrice(delivery);
        totalEl.textContent = DOMUtils.formatPrice(total);
        
        // Update checkout button
        if (checkoutBtn) {
            checkoutBtn.disabled = appState.cart.length === 0;
        }
    }
    
    // ОБРАБОТЧИКИ СОБЫТИЙ
    static handleProductGridClick(e) {
        const wishlistBtn = e.target.closest('.wishlist-btn');
        const addToCartBtn = e.target.closest('.add-to-cart-btn');
        
        if (wishlistBtn) {
            e.preventDefault();
            e.stopPropagation();
            
            const productId = parseInt(wishlistBtn.dataset.productId);
            const product = appState.products.find(p => p.id === productId);
            if (product) {
                const isNowFavorite = appState.toggleFavorite(product);
                wishlistBtn.classList.toggle('active', isNowFavorite);
                wishlistBtn.querySelector('svg').setAttribute('fill', isNowFavorite ? 'currentColor' : 'none');
            }
        }
        
        if (addToCartBtn) {
            e.preventDefault();
            e.stopPropagation();
            
            const productId = parseInt(addToCartBtn.dataset.productId);
            const size = parseInt(addToCartBtn.dataset.size) || 42;
            const product = appState.products.find(p => p.id === productId);
            
            if (product) {
                appState.addToCart(product, size);
                
                // Визуальная обратная связь
                addToCartBtn.textContent = '✓ В КОРЗИНЕ';
                addToCartBtn.style.backgroundColor = 'var(--color-success)';
                addToCartBtn.disabled = true;
                
                // Обновляем счетчик
                appState.updateCartCount();
            }
        }
    }
    
    static handleFavoritesListClick(e) {
        const removeBtn = e.target.closest('.favorite-remove');
        const addToCartBtn = e.target.closest('.add-to-cart-from-favorite');
        const favoritesList = e.currentTarget;
        
        if (removeBtn) {
            e.preventDefault();
            e.stopPropagation();
            
            const productId = parseInt(removeBtn.dataset.productId);
            const product = appState.products.find(p => p.id === productId);
            if (product) {
                appState.toggleFavorite(product);
                this.renderFavorites(favoritesList);
                appState.updateFavoritesCount();
            }
        }
        
        if (addToCartBtn && !addToCartBtn.disabled) {
            e.preventDefault();
            e.stopPropagation();
            
            const productId = parseInt(addToCartBtn.dataset.productId);
            const product = appState.products.find(p => p.id === productId);
            
            if (product) {
                // Получаем выбранный размер
                const favoriteItem = addToCartBtn.closest('.favorite-item');
                const sizeSelect = favoriteItem?.querySelector('.size-select');
                const selectedSize = sizeSelect ? parseInt(sizeSelect.value) : (product.sizes ? product.sizes[0] : product.size || 42);
                
                // Добавляем в корзину и удаляем из избранного
                appState.addToCartFromFavorite(product, selectedSize);
                
                // Обновляем отображение
                this.renderFavorites(favoritesList);
                appState.updateCartCount();
                appState.updateFavoritesCount();
            }
        }
    }
    
    static handleCartClick(e) {
        const removeBtn = e.target.closest('.cart-item-remove');
        const minusBtn = e.target.closest('.qty-btn.minus');
        const plusBtn = e.target.closest('.qty-btn.plus');
        const cartItemsContainer = e.currentTarget;
        
        if (removeBtn) {
            const productId = parseInt(removeBtn.dataset.productId);
            const size = parseInt(removeBtn.dataset.size);
            appState.removeFromCart(productId, size);
            this.renderCart(cartItemsContainer);
            this.updateCartSummary();
            appState.updateCartCount();
        }
        
        if (minusBtn || plusBtn) {
            const productId = parseInt((minusBtn || plusBtn).dataset.productId);
            const size = parseInt((minusBtn || plusBtn).dataset.size);
            const item = appState.cart.find(item => item.id === productId && item.size === size);
            
            if (item) {
                let newQuantity = item.quantity;
                if (minusBtn) newQuantity--;
                if (plusBtn) newQuantity++;
                
                appState.updateCartQuantity(productId, size, newQuantity);
                this.renderCart(cartItemsContainer);
                this.updateCartSummary();
                appState.updateCartCount();
            }
        }
    }
}

// ========================
// COMMON FUNCTIONALITY
// ========================
class CommonFunctionality {
    static initMobileMenu() {
        const menuBtn = document.getElementById('menuBtn');
        const mobileMenu = document.getElementById('mobileMenu');
        const closeMenu = document.getElementById('closeMenu');
        
        if (menuBtn && mobileMenu && closeMenu) {
            menuBtn.addEventListener('click', () => {
                mobileMenu.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
            
            closeMenu.addEventListener('click', () => {
                mobileMenu.classList.remove('active');
                document.body.style.overflow = 'auto';
            });
            
            mobileMenu.addEventListener('click', (e) => {
                if (e.target === mobileMenu) {
                    mobileMenu.classList.remove('active');
                    document.body.style.overflow = 'auto';
                }
            });
        }
    }
    
    static initDeliveryAccordion() {
        const accordions = document.querySelectorAll('.delivery-accordion');
        
        accordions.forEach(accordion => {
            accordion.addEventListener('click', () => {
                const content = accordion.nextElementSibling;
                const isActive = accordion.classList.contains('active');
                
                // Close all accordions
                accordions.forEach(acc => {
                    acc.classList.remove('active');
                    const accContent = acc.nextElementSibling;
                    if (accContent) {
                        accContent.style.display = 'none';
                    }
                });
                
                // Open clicked accordion if it wasn't active
                if (!isActive) {
                    accordion.classList.add('active');
                    content.style.display = 'block';
                }
            });
        });
        
        // Open first accordion by default
        if (accordions.length > 0 && accordions[0]) {
            accordions[0].classList.add('active');
            const firstContent = accordions[0].nextElementSibling;
            if (firstContent) {
                firstContent.style.display = 'block';
            }
        }
    }
    
    static initSearch() {
        const searchBtn = document.querySelector('.search-btn');
        
        if (searchBtn) {
            searchBtn.addEventListener('click', () => {
                const searchQuery = prompt('Введите название обуви или размер:');
                if (searchQuery) {
                    appState.showNotification(`Поиск обуви: "${searchQuery}"`, 'warning');
                }
            });
        }
    }
    
    static initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                if (href === '#') {
                    e.preventDefault();
                    return;
                }
                
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }
    
    static initActiveNav() {
        const currentPath = window.location.pathname;
        const currentPage = currentPath.split('/').pop() || 'index.html';
        
        // Set active state in main nav
        document.querySelectorAll('.main-nav a').forEach(link => {
            const linkHref = link.getAttribute('href');
            if (linkHref === currentPage || (currentPage === '' && linkHref === 'index.html')) {
                link.classList.add('active');
            }
        });
        
        // Set active state in mobile nav
        document.querySelectorAll('.mobile-nav a').forEach(link => {
            const linkHref = link.getAttribute('href');
            if (linkHref === currentPage || (currentPage === '' && linkHref === 'index.html')) {
                link.classList.add('active');
            }
        });
        
        // Set active state in header buttons
        if (currentPage === 'favorites.html') {
            const favoritesBtn = document.querySelector('.favorites-btn');
            if (favoritesBtn) favoritesBtn.classList.add('active');
        }
        
        if (currentPage === 'cart.html') {
            const cartBtn = document.querySelector('.cart-btn');
            if (cartBtn) cartBtn.classList.add('active');
        }
    }
}

// ========================
// INITIALIZATION
// ========================
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM загружен, инициализация приложения...');
    
    // Initialize common functionality
    CommonFunctionality.initMobileMenu();
    CommonFunctionality.initDeliveryAccordion();
    CommonFunctionality.initSearch();
    CommonFunctionality.initSmoothScroll();
    CommonFunctionality.initActiveNav();
    
    // Initialize page-specific functionality
    const currentPath = window.location.pathname;
    const currentPage = currentPath.split('/').pop() || 'index.html';
    
    console.log(`Текущая страница: ${currentPage}`);
    
    switch (currentPage) {
        case 'catalog.html':
            PageController.initCatalogPage();
            break;
        case 'favorites.html':
            PageController.initFavoritesPage();
            break;
        case 'cart.html':
            PageController.initCartPage();
            break;
        case 'checkout.html':
            // PageController.initCheckoutPage();
            break;
        case 'index.html':
        case '':
            PageController.initHomePage().catch(error => {
                console.error('Ошибка инициализации главной страницы:', error);
                const productGrid = document.querySelector('.product-grid');
                if (productGrid) {
                    productGrid.innerHTML = `
                        <div class="no-products-message">
                            <p>Ошибка загрузки коллекции</p>
                            <p style="font-size: 0.9rem; margin-top: 1rem;">Попробуйте обновить страницу</p>
                        </div>
                    `;
                }
            });
            break;
    }
    
    // Add CSS animations and styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeIn {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        .fade-in {
            animation: fadeIn 0.5s ease;
        }
        
        .no-products-message {
            grid-column: 1 / -1;
            text-align: center;
            padding: 4rem;
            color: var(--color-text-light);
            font-size: 1.125rem;
        }
        
        .empty-favorites {
            text-align: center;
            padding: 4rem 0;
            color: var(--color-text-light);
            font-size: 1.125rem;
        }
        
        .empty-cart {
            text-align: center;
            padding: 4rem 0;
            color: var(--color-text-light);
            font-size: 1.125rem;
        }
        
        .empty-cart .btn-primary {
            margin-top: 1rem;
        }
    `;
    document.head.appendChild(style);
    
    console.log('CERCA TROVA - Магазин премиальной обуви инициализирован!');
});
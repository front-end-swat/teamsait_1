// file name: about.js
// Инициализация страницы "О нас"

document.addEventListener('DOMContentLoaded', function() {
    console.log('Инициализация страницы "О нас"...');
    
    // Инициализируем мобильное меню
    initMobileMenu();
    
    // Инициализируем поиск
    initSearch();
    
    // Обновляем счетчик корзины
    updateCartCount();
    
    // Инициализируем счетчик избранного
    updateFavoritesCount();
    
    // Анимация для production steps
    initProductionStepsAnimation();
});

function initMobileMenu() {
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

function initSearch() {
    const searchBtn = document.querySelector('.search-btn');
    
    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            const searchQuery = prompt('Введите название обуви или размер:');
            if (searchQuery) {
                showNotification(`Поиск обуви: "${searchQuery}"`, 'warning');
            }
        });
    }
}

function updateCartCount() {
    try {
        const cart = JSON.parse(localStorage.getItem('cerca-trova-cart')) || [];
        const totalItems = cart.reduce((sum, item) => {
            if (item && typeof item.quantity === 'number') {
                return sum + item.quantity;
            }
            return sum + 1;
        }, 0);
        
        document.querySelectorAll('.cart-count').forEach(el => {
            if (el) {
                el.textContent = totalItems;
            }
        });
    } catch (error) {
        console.error('Ошибка обновления счетчика корзины:', error);
    }
}

function updateFavoritesCount() {
    try {
        const favorites = JSON.parse(localStorage.getItem('cerca-trova-favorites')) || [];
        const totalFavorites = favorites.length;
        
        document.querySelectorAll('.favorites-btn').forEach(btn => {
            if (btn) {
                btn.setAttribute('data-count', totalFavorites);
                
                if (totalFavorites > 0) {
                    let badge = btn.querySelector('.favorites-count-badge');
                    if (!badge) {
                        badge = document.createElement('span');
                        badge.className = 'favorites-count-badge';
                        btn.appendChild(badge);
                    }
                    badge.textContent = totalFavorites;
                } else {
                    const badge = btn.querySelector('.favorites-count-badge');
                    if (badge) badge.remove();
                }
            }
        });
    } catch (error) {
        console.error('Ошибка обновления счетчика избранного:', error);
    }
}

function initProductionStepsAnimation() {
    // Анимация для шагов производства
    const productionSteps = document.querySelectorAll('.production-step');
    
    if (productionSteps.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animated');
                }
            });
        }, {
            threshold: 0.5
        });
        
        productionSteps.forEach(step => {
            observer.observe(step);
        });
    }
}

function showNotification(message, type = 'success') {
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

// Добавляем CSS стили для страницы "О нас"
const aboutStyles = document.createElement('style');
aboutStyles.textContent = `
    /* Герой секция */
    .about-hero {
        padding: 6rem 0 4rem;
        background-color: var(--color-secondary);
        text-align: center;
    }
    
    .about-hero-title {
        font-family: var(--font-secondary);
        font-size: 3.5rem;
        font-weight: 700;
        letter-spacing: 3px;
        color: var(--color-primary);
        margin-bottom: 1rem;
    }
    
    .about-hero-subtitle {
        font-size: 1.25rem;
        color: var(--color-text-light);
        max-width: 600px;
        margin: 0 auto;
        line-height: 1.6;
    }
    
    /* Основной контент */
    .about-content {
        padding: 4rem 0;
    }
    
    .about-grid {
        display: flex;
        flex-direction: column;
        gap: 4rem;
    }
    
    /* Секции */
    .about-section {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 4rem;
        align-items: center;
    }
    
    .about-section.reverse {
        direction: rtl;
    }
    
    .about-section.reverse > * {
        direction: ltr;
    }
    
    .about-section h2 {
        font-family: var(--font-secondary);
        font-size: 2.5rem;
        margin-bottom: 1.5rem;
        color: var(--color-primary);
    }
    
    .about-section p {
        font-size: 1.125rem;
        line-height: 1.8;
        color: var(--color-text);
        margin-bottom: 1.5rem;
    }
    
    .about-image-placeholder {
        width: 100%;
        height: 400px;
        background: linear-gradient(135deg, var(--color-secondary) 0%, #e0e0e0 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 8px;
        overflow: hidden;
    }
    
    /* Список */
    .about-list {
        list-style: none;
        padding-left: 0;
        margin: 2rem 0;
    }
    
    .about-list li {
        padding: 0.75rem 0;
        padding-left: 2rem;
        position: relative;
        font-size: 1.125rem;
        line-height: 1.6;
    }
    
    .about-list li::before {
        content: '✓';
        position: absolute;
        left: 0;
        color: var(--color-accent);
        font-weight: bold;
        font-size: 1.25rem;
    }
    
    /* Шаги производства */
    .production-steps {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
        margin-top: 2rem;
    }
    
    .production-step {
        display: flex;
        align-items: flex-start;
        gap: 1.5rem;
        padding: 1.5rem;
        background-color: var(--color-secondary);
        border-radius: 8px;
        transition: var(--transition-normal);
        opacity: 0;
        transform: translateY(20px);
        animation: fadeInUp 0.6s ease forwards;
    }
    
    .production-step:nth-child(2) {
        animation-delay: 0.2s;
    }
    
    .production-step:nth-child(3) {
        animation-delay: 0.4s;
    }
    
    .production-step:nth-child(4) {
        animation-delay: 0.6s;
    }
    
    .step-number {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 50px;
        height: 50px;
        background-color: var(--color-accent);
        color: var(--color-white);
        font-size: 1.5rem;
        font-weight: 700;
        border-radius: 50%;
        flex-shrink: 0;
    }
    
    .step-content h4 {
        font-size: 1.25rem;
        font-weight: 600;
        margin-bottom: 0.5rem;
        color: var(--color-primary);
    }
    
    .step-content p {
        font-size: 1rem;
        color: var(--color-text-light);
        margin: 0;
    }
    
    /* Коллекции */
    .about-collections {
        margin-top: 4rem;
    }
    
    .about-collections h2 {
        font-family: var(--font-secondary);
        font-size: 2.5rem;
        text-align: center;
        margin-bottom: 3rem;
        color: var(--color-primary);
    }
    
    .collections-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 2rem;
    }
    
    .collection-item {
        background-color: var(--color-white);
        border: 1px solid var(--color-border);
        border-radius: 8px;
        overflow: hidden;
        transition: var(--transition-normal);
    }
    
    .collection-item:hover {
        transform: translateY(-10px);
        box-shadow: var(--shadow-heavy);
    }
    
    .collection-image {
        width: 100%;
        height: 200px;
        background: linear-gradient(135deg, #f5f5f5 0%, #e0e0e0 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 600;
        color: var(--color-primary);
    }
    
    .collection-content {
        padding: 1.5rem;
    }
    
    .collection-content h3 {
        font-size: 1.25rem;
        font-weight: 600;
        margin-bottom: 1rem;
        color: var(--color-primary);
    }
    
    .collection-content p {
        font-size: 0.875rem;
        color: var(--color-text-light);
        line-height: 1.6;
    }
    
    /* Контакты */
    .about-contacts {
        margin-top: 4rem;
        padding-top: 4rem;
        border-top: 1px solid var(--color-border);
    }
    
    .about-contacts h2 {
        font-family: var(--font-secondary);
        font-size: 2.5rem;
        text-align: center;
        margin-bottom: 3rem;
        color: var(--color-primary);
    }
    
    .contacts-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 2rem;
    }
    
    .contact-item {
        display: flex;
        gap: 1.5rem;
        padding: 2rem;
        background-color: var(--color-secondary);
        border-radius: 8px;
        transition: var(--transition-fast);
    }
    
    .contact-item:hover {
        background-color: #e8e8e8;
        transform: translateY(-5px);
    }
    
    .contact-icon {
        font-size: 2rem;
        flex-shrink: 0;
    }
    
    .contact-content h4 {
        font-size: 1.25rem;
        font-weight: 600;
        margin-bottom: 0.75rem;
        color: var(--color-primary);
    }
    
    .contact-content p {
        font-size: 0.875rem;
        color: var(--color-text);
        margin-bottom: 0.5rem;
        line-height: 1.6;
    }
    
    .contact-content a {
        color: var(--color-accent);
        text-decoration: none;
        transition: var(--transition-fast);
    }
    
    .contact-content a:hover {
        text-decoration: underline;
    }
    
    /* Анимации */
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    /* Адаптивность */
    @media (max-width: 1200px) {
        .about-hero-title {
            font-size: 3rem;
        }
        
        .about-section h2,
        .about-collections h2,
        .about-contacts h2 {
            font-size: 2rem;
        }
    }
    
    @media (max-width: 992px) {
        .about-section {
            grid-template-columns: 1fr;
            gap: 2rem;
        }
        
        .about-section.reverse {
            direction: ltr;
        }
        
        .collections-grid {
            grid-template-columns: repeat(2, 1fr);
        }
        
        .contacts-grid {
            grid-template-columns: 1fr;
        }
        
        .about-hero-title {
            font-size: 2.5rem;
        }
        
        .about-hero-subtitle {
            font-size: 1.125rem;
        }
    }
    
    @media (max-width: 768px) {
        .about-hero {
            padding: 4rem 0 3rem;
        }
        
        .about-hero-title {
            font-size: 2rem;
        }
        
        .collections-grid {
            grid-template-columns: 1fr;
        }
        
        .contact-item {
            flex-direction: column;
            text-align: center;
        }
        
        .production-step {
            flex-direction: column;
            text-align: center;
            align-items: center;
        }
        
        .step-content {
            text-align: center;
        }
    }
    
    @media (max-width: 576px) {
        .about-hero-title {
            font-size: 1.75rem;
        }
        
        .about-hero-subtitle {
            font-size: 1rem;
        }
        
        .about-section h2,
        .about-collections h2,
        .about-contacts h2 {
            font-size: 1.75rem;
        }
        
        .about-section p {
            font-size: 1rem;
        }
    }
`;

document.head.appendChild(aboutStyles);

console.log('✅ About.js успешно загружен!');
// file name: delivery.js
// Инициализация страницы доставки и оплаты

document.addEventListener('DOMContentLoaded', function() {
    console.log('Инициализация страницы доставки и оплаты...');
    
    // Инициализируем мобильное меню
    initMobileMenu();
    
    // Инициализируем поиск
    initSearch();
    
    // Обновляем счетчик корзины
    updateCartCount();
    
    // Обновляем счетчик избранного
    updateFavoritesCount();
    
    // Инициализируем FAQ аккордеон
    initFAQAccordion();
    
    // Инициализируем калькулятор доставки
    initDeliveryCalculator();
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
            const searchQuery = prompt('Введите название обуви или артикул:');
            if (searchQuery) {
                showNotification(`Поиск: "${searchQuery}"`, 'info');
                // В реальном приложении здесь был бы переход на страницу поиска
                setTimeout(() => {
                    window.location.href = `catalog.html?search=${encodeURIComponent(searchQuery)}`;
                }, 500);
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

function initFAQAccordion() {
    const faqQuestions = document.querySelectorAll('.faq-question');
    
    faqQuestions.forEach(question => {
        question.addEventListener('click', function() {
            const item = this.parentElement;
            const answer = this.nextElementSibling;
            const icon = this.querySelector('.faq-icon');
            
            // Закрываем все остальные
            document.querySelectorAll('.faq-item').forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('active');
                    const otherAnswer = otherItem.querySelector('.faq-answer');
                    const otherIcon = otherItem.querySelector('.faq-icon');
                    if (otherAnswer) otherAnswer.style.maxHeight = null;
                    if (otherIcon) otherIcon.textContent = '+';
                }
            });
            
            // Открываем/закрываем текущий
            const isActive = item.classList.contains('active');
            
            if (isActive) {
                item.classList.remove('active');
                answer.style.maxHeight = null;
                icon.textContent = '+';
            } else {
                item.classList.add('active');
                answer.style.maxHeight = answer.scrollHeight + 'px';
                icon.textContent = '−';
            }
        });
    });
    
    // Открываем первый вопрос по умолчанию
    if (faqQuestions.length > 0) {
        setTimeout(() => {
            faqQuestions[0].click();
        }, 500);
    }
}

function initDeliveryCalculator() {
    const calculatorForm = document.getElementById('deliveryCalculator');
    
    if (!calculatorForm) {
        // Если формы нет на странице, создаем ее динамически
        createDeliveryCalculator();
    } else {
        setupCalculatorForm(calculatorForm);
    }
}

function createDeliveryCalculator() {
    // Создаем калькулятор доставки и добавляем его после раздела доставки
    const deliverySection = document.querySelector('.delivery-section');
    
    if (deliverySection) {
        const calculatorHTML = `
            <div class="delivery-calculator">
                <h3 class="calculator-title">Калькулятор стоимости доставки</h3>
                <form id="deliveryCalculatorForm" class="calculator-form">
                    <div class="form-group">
                        <label for="city">Город доставки:</label>
                        <select id="city" name="city" required>
                            <option value="">Выберите город</option>
                            <option value="moscow">Москва</option>
                            <option value="saint-petersburg">Санкт-Петербург</option>
                            <option value="ekaterinburg">Екатеринбург</option>
                            <option value="novosibirsk">Новосибирск</option>
                            <option value="kazan">Казань</option>
                            <option value="other">Другой город</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="orderAmount">Сумма заказа (₽):</label>
                        <input type="number" id="orderAmount" name="orderAmount" 
                               min="0" max="1000000" step="1000" 
                               value="10000" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="deliveryType">Тип доставки:</label>
                        <select id="deliveryType" name="deliveryType" required>
                            <option value="courier">Курьерская доставка</option>
                            <option value="pickup">Самовывоз из шоурума</option>
                            <option value="russia">Доставка по России</option>
                            <option value="home-fitting">Примерка на дом</option>
                        </select>
                    </div>
                    
                    <button type="submit" class="calculate-btn">Рассчитать</button>
                    
                    <div class="calculator-result" id="calculatorResult" style="display: none;">
                        <h4>Результат расчета:</h4>
                        <div class="result-details">
                            <p><strong>Стоимость доставки:</strong> <span id="deliveryCost">0 ₽</span></p>
                            <p><strong>Примерные сроки:</strong> <span id="deliveryTime">1-2 дня</span></p>
                            <p><strong>Итого к оплате:</strong> <span id="totalAmount">0 ₽</span></p>
                        </div>
                    </div>
                </form>
            </div>
        `;
        
        const calculatorContainer = document.createElement('div');
        calculatorContainer.innerHTML = calculatorHTML;
        deliverySection.appendChild(calculatorContainer);
        
        setupCalculatorForm(document.getElementById('deliveryCalculatorForm'));
    }
}

function setupCalculatorForm(form) {
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const city = document.getElementById('city').value;
        const orderAmount = parseInt(document.getElementById('orderAmount').value) || 0;
        const deliveryType = document.getElementById('deliveryType').value;
        
        // Расчет стоимости доставки
        let deliveryCost = 0;
        let deliveryTime = '';
        
        switch(deliveryType) {
            case 'courier':
                deliveryCost = (orderAmount >= 10000) ? 0 : 500;
                deliveryTime = '1-2 рабочих дня';
                break;
            case 'pickup':
                deliveryCost = 0;
                deliveryTime = 'В течение 2 часов после подтверждения';
                break;
            case 'russia':
                deliveryCost = calculateRussiaDelivery(city);
                deliveryTime = '3-7 рабочих дней';
                break;
            case 'home-fitting':
                deliveryCost = 3000;
                deliveryTime = 'По предварительной записи';
                break;
        }
        
        const totalAmount = orderAmount + deliveryCost;
        
        // Показываем результат
        const resultElement = document.getElementById('calculatorResult');
        const deliveryCostElement = document.getElementById('deliveryCost');
        const deliveryTimeElement = document.getElementById('deliveryTime');
        const totalAmountElement = document.getElementById('totalAmount');
        
        if (resultElement && deliveryCostElement && deliveryTimeElement && totalAmountElement) {
            deliveryCostElement.textContent = formatPrice(deliveryCost);
            deliveryTimeElement.textContent = deliveryTime;
            totalAmountElement.textContent = formatPrice(totalAmount);
            resultElement.style.display = 'block';
            
            // Анимация появления
            resultElement.style.opacity = '0';
            resultElement.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                resultElement.style.transition = 'all 0.3s ease';
                resultElement.style.opacity = '1';
                resultElement.style.transform = 'translateY(0)';
            }, 10);
        }
    });
}

function calculateRussiaDelivery(city) {
    const prices = {
        'moscow': 0,
        'saint-petersburg': 500,
        'ekaterinburg': 800,
        'novosibirsk': 1000,
        'kazan': 600,
        'other': 1200
    };
    
    return prices[city] || 1200;
}

function formatPrice(price) {
    return price.toLocaleString('ru-RU') + ' ₽';
}

function showNotification(message, type = 'info') {
    // Удаляем старые уведомления
    document.querySelectorAll('.notification').forEach(el => el.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            ${type === 'success' ? 
                '<path d="M7 10L9 12L13 8M19 10C19 14.9706 14.9706 19 10 19C5.02944 19 1 14.9706 1 10C1 5.02944 5.02944 1 10 1C14.9706 1 19 5.02944 19 10Z" stroke="currentColor" stroke-width="2"/>' :
                type === 'error' ?
                '<path d="M10 11V6M10 14V14.01M19 10C19 14.9706 14.9706 19 10 19C5.02944 19 1 14.9706 1 10C1 5.02944 5.02944 1 10 1C14.9706 1 19 5.02944 19 10Z" stroke="currentColor" stroke-width="2"/>' :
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

// Добавляем CSS стили для страницы доставки
const deliveryStyles = document.createElement('style');
deliveryStyles.textContent = `
    /* Герой секция */
    .delivery-hero {
        padding: 4rem 0 3rem;
        background-color: var(--color-secondary);
        text-align: center;
    }
    
    .delivery-hero-title {
        font-family: var(--font-secondary);
        font-size: 3rem;
        font-weight: 700;
        letter-spacing: 3px;
        color: var(--color-primary);
        margin-bottom: 1rem;
    }
    
    .delivery-hero-subtitle {
        font-size: 1.25rem;
        color: var(--color-text-light);
        max-width: 600px;
        margin: 0 auto;
        line-height: 1.6;
    }
    
    /* Основной контент */
    .delivery-content {
        padding: 3rem 0 5rem;
    }
    
    .delivery-grid {
        display: flex;
        flex-direction: column;
        gap: 4rem;
    }
    
    /* Заголовки секций */
    .delivery-section-title {
        font-family: var(--font-secondary);
        font-size: 2.5rem;
        margin-bottom: 2rem;
        color: var(--color-primary);
    }
    
    /* Карточки доставки */
    .delivery-cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 2rem;
        margin-bottom: 3rem;
    }
    
    .delivery-card {
        background-color: var(--color-white);
        border: 1px solid var(--color-border);
        border-radius: 12px;
        overflow: hidden;
        transition: var(--transition-normal);
    }
    
    .delivery-card:hover {
        transform: translateY(-5px);
        box-shadow: var(--shadow-heavy);
        border-color: var(--color-accent);
    }
    
    .delivery-card-header {
        padding: 1.5rem;
        background-color: var(--color-secondary);
        border-bottom: 1px solid var(--color-border);
        display: flex;
        align-items: center;
        gap: 1rem;
    }
    
    .delivery-icon {
        font-size: 1.5rem;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: var(--color-white);
        border-radius: 50%;
    }
    
    .delivery-card-header h3 {
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--color-primary);
        margin: 0;
    }
    
    .delivery-card-body {
        padding: 1.5rem;
    }
    
    .delivery-info {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        margin-bottom: 1.5rem;
    }
    
    .delivery-info-item {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
    }
    
    .info-label {
        font-weight: 600;
        color: var(--color-primary);
        min-width: 120px;
    }
    
    .info-value {
        color: var(--color-text);
        flex: 1;
    }
    
    .delivery-description {
        font-size: 0.875rem;
        color: var(--color-text-light);
        line-height: 1.6;
        margin: 0;
    }
    
    /* Карточки оплаты */
    .payment-cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 2rem;
        margin-bottom: 3rem;
    }
    
    .payment-card {
        background-color: var(--color-white);
        border: 1px solid var(--color-border);
        border-radius: 12px;
        overflow: hidden;
        transition: var(--transition-normal);
    }
    
    .payment-card:hover {
        transform: translateY(-3px);
        box-shadow: var(--shadow-medium);
    }
    
    .payment-card-header {
        padding: 1.5rem;
        background-color: #f8f9fa;
        border-bottom: 1px solid var(--color-border);
        display: flex;
        align-items: center;
        gap: 1rem;
    }
    
    .payment-icon {
        font-size: 1.5rem;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: var(--color-white);
        border-radius: 50%;
        border: 1px solid var(--color-border);
    }
    
    .payment-card-header h3 {
        font-size: 1.125rem;
        font-weight: 600;
        color: var(--color-primary);
        margin: 0;
    }
    
    .payment-card-body {
        padding: 1.5rem;
    }
    
    .payment-methods {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-bottom: 1rem;
    }
    
    .payment-method {
        font-size: 0.75rem;
        padding: 0.25rem 0.75rem;
        background-color: var(--color-secondary);
        border-radius: 20px;
        color: var(--color-text);
    }
    
    .payment-description {
        font-size: 0.875rem;
        color: var(--color-text-light);
        line-height: 1.6;
        margin: 0;
    }
    
    /* FAQ секция */
    .faq-section {
        padding-top: 2rem;
        border-top: 1px solid var(--color-border);
    }
    
    .faq-list {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }
    
    .faq-item {
        border: 1px solid var(--color-border);
        border-radius: 8px;
        overflow: hidden;
        background-color: var(--color-white);
    }
    
    .faq-question {
        width: 100%;
        padding: 1.5rem;
        background-color: var(--color-secondary);
        border: none;
        text-align: left;
        font-size: 1rem;
        font-weight: 600;
        color: var(--color-primary);
        cursor: pointer;
        display: flex;
        justify-content: space-between;
        align-items: center;
        transition: var(--transition-fast);
    }
    
    .faq-question:hover {
        background-color: #e8e8e8;
    }
    
    .faq-icon {
        font-size: 1.25rem;
        font-weight: bold;
        transition: var(--transition-fast);
    }
    
    .faq-answer {
        max-height: 0;
        overflow: hidden;
        transition: max-height 0.3s ease;
        padding: 0 1.5rem;
        background-color: var(--color-white);
    }
    
    .faq-answer p {
        padding: 1.5rem 0;
        margin: 0;
        color: var(--color-text);
        line-height: 1.6;
        border-top: 1px solid var(--color-border);
    }
    
    .faq-item.active .faq-question {
        background-color: var(--color-accent);
        color: var(--color-white);
    }
    
    .faq-item.active .faq-icon {
        transform: rotate(180deg);
    }
    
    /* Секция возврата */
    .return-section {
        padding-top: 2rem;
        border-top: 1px solid var(--color-border);
    }
    
    .return-info {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 2rem;
        margin-bottom: 2rem;
    }
    
    .return-card {
        background-color: var(--color-white);
        border: 1px solid var(--color-border);
        border-radius: 8px;
        padding: 1.5rem;
    }
    
    .return-card h3 {
        font-size: 1.25rem;
        color: var(--color-primary);
        margin-bottom: 1rem;
    }
    
    .return-list {
        list-style: none;
        padding: 0;
        margin: 0;
    }
    
    .return-list li {
        padding: 0.5rem 0;
        color: var(--color-text);
        position: relative;
        padding-left: 1.5rem;
    }
    
    .return-list li:before {
        content: "•";
        color: var(--color-accent);
        position: absolute;
        left: 0;
    }
    
    .return-process {
        list-style: decimal;
        padding-left: 1.5rem;
        margin: 0;
    }
    
    .return-process li {
        padding: 0.5rem 0;
        color: var(--color-text);
    }
    
    .contact-support {
        background-color: var(--color-secondary);
        padding: 1.5rem;
        border-radius: 8px;
        text-align: center;
    }
    
    .contact-support p {
        margin-bottom: 1rem;
        color: var(--color-text);
    }
    
    .support-phone {
        display: inline-block;
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--color-accent);
        text-decoration: none;
        margin: 0 1rem;
    }
    
    .support-email {
        display: inline-block;
        color: var(--color-text);
        text-decoration: none;
        margin: 0 1rem;
    }
    
    .support-phone:hover,
    .support-email:hover {
        text-decoration: underline;
    }
    
    /* Калькулятор доставки */
    .delivery-calculator {
        background-color: var(--color-white);
        border: 1px solid var(--color-border);
        border-radius: 12px;
        padding: 2rem;
        margin-top: 2rem;
    }
    
    .calculator-title {
        font-size: 1.5rem;
        color: var(--color-primary);
        margin-bottom: 1.5rem;
    }
    
    .calculator-form {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
    }
    
    .calculator-form .form-group {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }
    
    .calculator-form label {
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--color-primary);
    }
    
    .calculator-form input,
    .calculator-form select {
        padding: 0.75rem 1rem;
        border: 1px solid var(--color-border);
        border-radius: 6px;
        font-family: inherit;
        font-size: 1rem;
        transition: var(--transition-fast);
    }
    
    .calculator-form input:focus,
    .calculator-form select:focus {
        outline: none;
        border-color: var(--color-accent);
        box-shadow: 0 0 0 3px rgba(45, 95, 63, 0.1);
    }
    
    .calculate-btn {
        padding: 1rem 2rem;
        background-color: var(--color-accent);
        color: var(--color-white);
        border: none;
        border-radius: 6px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        transition: var(--transition-normal);
    }
    
    .calculate-btn:hover {
        background-color: #234a2f;
        transform: translateY(-2px);
    }
    
    .calculator-result {
        background-color: var(--color-secondary);
        border: 1px solid var(--color-border);
        border-radius: 8px;
        padding: 1.5rem;
        margin-top: 1rem;
    }
    
    .calculator-result h4 {
        font-size: 1.125rem;
        color: var(--color-primary);
        margin-bottom: 1rem;
    }
    
    .result-details {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
    }
    
    .result-details p {
        margin: 0;
        color: var(--color-text);
    }
    
    .result-details strong {
        color: var(--color-primary);
    }
    
    /* Адаптивность */
    @media (max-width: 1200px) {
        .delivery-hero-title {
            font-size: 2.5rem;
        }
        
        .delivery-section-title {
            font-size: 2rem;
        }
    }
    
    @media (max-width: 992px) {
        .delivery-cards,
        .payment-cards,
        .return-info {
            grid-template-columns: 1fr;
        }
        
        .delivery-hero-title {
            font-size: 2.25rem;
        }
        
        .delivery-hero-subtitle {
            font-size: 1.125rem;
        }
    }
    
    @media (max-width: 768px) {
        .delivery-hero {
            padding: 3rem 0 2rem;
        }
        
        .delivery-hero-title {
            font-size: 2rem;
        }
        
        .delivery-content {
            padding: 2rem 0 3rem;
        }
        
        .delivery-calculator {
            padding: 1.5rem;
        }
    }
    
    @media (max-width: 576px) {
        .delivery-hero-title {
            font-size: 1.75rem;
        }
        
        .delivery-hero-subtitle {
            font-size: 1rem;
        }
        
        .delivery-section-title {
            font-size: 1.75rem;
        }
        
        .delivery-card-header {
            flex-direction: column;
            text-align: center;
            gap: 0.75rem;
        }
        
        .delivery-info-item {
            flex-direction: column;
            gap: 0.25rem;
        }
        
        .info-label {
            min-width: auto;
        }
        
        .contact-support {
            padding: 1rem;
        }
        
        .support-phone,
        .support-email {
            display: block;
            margin: 0.5rem 0;
        }
    }
    
    /* Иконка активной кнопки доставки в хедере */
    .delivery-btn.active {
        color: var(--color-accent);
    }
    
    .delivery-btn.active svg {
        stroke: var(--color-accent);
    }
`;

document.head.appendChild(deliveryStyles);

console.log('✅ Delivery.js успешно загружен!');
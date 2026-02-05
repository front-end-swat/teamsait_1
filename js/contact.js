// file name: contact.js
// Инициализация страницы контактов

document.addEventListener('DOMContentLoaded', function() {
    console.log('Инициализация страницы контактов...');
    
    // Инициализируем мобильное меню
    initMobileMenu();
    
    // Инициализируем поиск
    initSearch();
    
    // Обновляем счетчик корзины
    updateCartCount();
    
    // Обновляем счетчик избранного
    updateFavoritesCount();
    
    // Инициализируем форму обратной связи
    initContactForm();
    
    // Инициализируем FAQ аккордеон
    initFAQAccordion();
    
    // Инициализируем интерактивные карты
    initMaps();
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

function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    const formSuccess = document.getElementById('formSuccess');
    const sendAnotherBtn = document.getElementById('sendAnother');
    
    if (!contactForm) return;
    
    // Валидация телефона
    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            
            if (value.length > 0) {
                if (!value.startsWith('7') && !value.startsWith('8')) {
                    value = '7' + value;
                }
                
                let formatted = '+7';
                if (value.length > 1) {
                    formatted += ' (' + value.substring(1, 4);
                }
                if (value.length >= 4) {
                    formatted += ') ' + value.substring(4, 7);
                }
                if (value.length >= 7) {
                    formatted += '-' + value.substring(7, 9);
                }
                if (value.length >= 9) {
                    formatted += '-' + value.substring(9, 11);
                }
                
                e.target.value = formatted;
            }
        });
    }
    
    // Обработка отправки формы
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Собираем данные формы
        const formData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            subject: document.getElementById('subject').value,
            message: document.getElementById('message').value,
            timestamp: new Date().toISOString()
        };
        
        console.log('Отправка формы:', formData);
        
        // В реальном приложении здесь был бы AJAX запрос к серверу
        // Для демонстрации симулируем успешную отправку
        
        // Показываем анимацию загрузки
        const submitBtn = contactForm.querySelector('.submit-btn');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Отправка...';
        submitBtn.disabled = true;
        
        // Симулируем задержку отправки
        setTimeout(() => {
            // Сохраняем данные формы в localStorage (для демонстрации)
            saveFormData(formData);
            
            // Показываем сообщение об успехе
            contactForm.style.display = 'none';
            formSuccess.style.display = 'block';
            
            // Сбрасываем форму
            contactForm.reset();
            
            // Восстанавливаем кнопку
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            
            showNotification('Ваше сообщение успешно отправлено!', 'success');
        }, 1500);
    });
    
    // Кнопка "Отправить еще одно сообщение"
    if (sendAnotherBtn) {
        sendAnotherBtn.addEventListener('click', function() {
            formSuccess.style.display = 'none';
            contactForm.style.display = 'block';
            contactForm.reset();
        });
    }
}

function saveFormData(formData) {
    try {
        // Получаем сохраненные данные из localStorage
        const savedForms = JSON.parse(localStorage.getItem('cerca-trova-contact-forms')) || [];
        
        // Добавляем новую форму
        savedForms.push(formData);
        
        // Сохраняем обратно (максимум 50 форм)
        if (savedForms.length > 50) {
            savedForms.shift(); // Удаляем самую старую
        }
        
        localStorage.setItem('cerca-trova-contact-forms', JSON.stringify(savedForms));
        console.log('Форма сохранена, всего форм:', savedForms.length);
    } catch (error) {
        console.error('Ошибка сохранения формы:', error);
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

function initMaps() {
    // В реальном приложении здесь был бы код для Google Maps или Яндекс.Карт
    // Для демонстрации создаем интерактивные плейсхолдеры
    
    const mapImages = document.querySelectorAll('.map-image');
    
    mapImages.forEach((map, index) => {
        map.addEventListener('click', function() {
            const location = index === 0 ? 'Москва, ул. Тверская, 12' : 'Санкт-Петербург, Невский проспект, 45';
            const mapUrl = `https://www.google.com/maps/search/${encodeURIComponent(location)}`;
            
            // Открываем в новом окне (в реальном приложении можно было бы встроить карту)
            window.open(mapUrl, '_blank');
            
            showNotification(`Открывается карта: ${location}`, 'info');
        });
        
        // Добавляем эффект при наведении
        map.style.cursor = 'pointer';
        map.addEventListener('mouseenter', function() {
            this.style.opacity = '0.8';
        });
        map.addEventListener('mouseleave', function() {
            this.style.opacity = '1';
        });
    });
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
                type === 'info' ?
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

// Добавляем CSS стили для страницы контактов
const contactStyles = document.createElement('style');
contactStyles.textContent = `
    /* Герой секция */
    .contact-hero {
        padding: 4rem 0 3rem;
        background-color: var(--color-secondary);
        text-align: center;
    }
    
    .contact-hero-title {
        font-family: var(--font-secondary);
        font-size: 3rem;
        font-weight: 700;
        letter-spacing: 3px;
        color: var(--color-primary);
        margin-bottom: 1rem;
    }
    
    .contact-hero-subtitle {
        font-size: 1.25rem;
        color: var(--color-text-light);
        max-width: 600px;
        margin: 0 auto;
        line-height: 1.6;
    }
    
    /* Основной контент */
    .contact-content {
        padding: 3rem 0 5rem;
    }
    
    .contact-grid {
        display: flex;
        flex-direction: column;
        gap: 4rem;
    }
    
    /* Заголовки секций */
    .contact-section-title {
        font-family: var(--font-secondary);
        font-size: 2.5rem;
        margin-bottom: 2rem;
        color: var(--color-primary);
    }
    
    /* Контактные карточки */
    .contact-cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 2rem;
        margin-bottom: 3rem;
    }
    
    .contact-card {
        background-color: var(--color-white);
        border: 1px solid var(--color-border);
        border-radius: 12px;
        overflow: hidden;
        transition: var(--transition-normal);
    }
    
    .contact-card:hover {
        transform: translateY(-5px);
        box-shadow: var(--shadow-heavy);
        border-color: var(--color-accent);
    }
    
    .contact-card-header {
        padding: 1.5rem;
        background-color: var(--color-secondary);
        border-bottom: 1px solid var(--color-border);
        display: flex;
        align-items: center;
        gap: 1rem;
    }
    
    .contact-icon {
        font-size: 1.5rem;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: var(--color-white);
        border-radius: 50%;
    }
    
    .contact-card-header h3 {
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--color-primary);
        margin: 0;
    }
    
    .contact-card-body {
        padding: 1.5rem;
    }
    
    .contact-description {
        font-size: 0.875rem;
        color: var(--color-text-light);
        margin-bottom: 1.5rem;
        line-height: 1.6;
    }
    
    .contact-info {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        margin-bottom: 1.5rem;
    }
    
    .contact-info-item {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
    }
    
    .info-label {
        font-weight: 600;
        color: var(--color-primary);
        min-width: 80px;
    }
    
    .info-value {
        color: var(--color-text);
        flex: 1;
    }
    
    .info-value a {
        color: var(--color-accent);
        text-decoration: none;
        transition: var(--transition-fast);
    }
    
    .info-value a:hover {
        text-decoration: underline;
    }
    
    /* Карты */
    .map-placeholder {
        margin-top: 1.5rem;
    }
    
    .map-image {
        width: 100%;
        height: 200px;
        background: linear-gradient(135deg, #f5f5f5 0%, #e0e0e0 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 8px;
        cursor: pointer;
        transition: var(--transition-fast);
    }
    
    .map-image:hover {
        opacity: 0.9;
    }
    
    /* Форма обратной связи */
    .contact-form-section {
        background-color: var(--color-secondary);
        padding: 2.5rem;
        border-radius: 12px;
    }
    
    .form-description {
        font-size: 1rem;
        color: var(--color-text-light);
        margin-bottom: 2rem;
        line-height: 1.6;
    }
    
    .contact-form {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
    }
    
    .form-group {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }
    
    .form-group label {
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--color-primary);
    }
    
    .form-group input,
    .form-group select,
    .form-group textarea {
        padding: 0.875rem 1rem;
        border: 1px solid var(--color-border);
        border-radius: 8px;
        font-family: inherit;
        font-size: 1rem;
        transition: var(--transition-fast);
        background-color: var(--color-white);
    }
    
    .form-group input:focus,
    .form-group select:focus,
    .form-group textarea:focus {
        outline: none;
        border-color: var(--color-accent);
        box-shadow: 0 0 0 3px rgba(45, 95, 63, 0.1);
    }
    
    .checkbox-group {
        flex-direction: row;
        align-items: flex-start;
        gap: 0.75rem;
    }
    
    .checkbox-group input[type="checkbox"] {
        width: 20px;
        height: 20px;
        margin-top: 0.25rem;
        accent-color: var(--color-accent);
    }
    
    .checkbox-group label {
        font-size: 0.875rem;
        color: var(--color-text);
        font-weight: normal;
        line-height: 1.5;
    }
    
    .privacy-link {
        color: var(--color-accent);
        text-decoration: none;
    }
    
    .privacy-link:hover {
        text-decoration: underline;
    }
    
    .submit-btn {
        padding: 1rem 2rem;
        background-color: var(--color-accent);
        color: var(--color-white);
        border: none;
        border-radius: 8px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        transition: var(--transition-normal);
        text-transform: uppercase;
        letter-spacing: 1px;
    }
    
    .submit-btn:hover:not(:disabled) {
        background-color: #234a2f;
        transform: translateY(-2px);
        box-shadow: var(--shadow-medium);
    }
    
    .submit-btn:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
    
    /* Сообщение об успехе */
    .form-success {
        text-align: center;
        padding: 3rem 2rem;
        background-color: rgba(45, 95, 63, 0.1);
        border-radius: 12px;
        border: 1px solid var(--color-success);
    }
    
    .success-icon {
        width: 60px;
        height: 60px;
        background-color: var(--color-success);
        color: var(--color-white);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 2rem;
        font-weight: bold;
        margin: 0 auto 1.5rem;
    }
    
    .form-success h3 {
        font-size: 1.5rem;
        color: var(--color-success);
        margin-bottom: 1rem;
    }
    
    .form-success p {
        color: var(--color-text);
        margin-bottom: 2rem;
        line-height: 1.6;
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
    
    /* Социальные сети */
    .social-section {
        padding-top: 2rem;
        border-top: 1px solid var(--color-border);
    }
    
    .social-description {
        font-size: 1rem;
        color: var(--color-text-light);
        margin-bottom: 2rem;
        line-height: 1.6;
    }
    
    .social-links {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
    }
    
    .social-link {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 1.5rem;
        background-color: var(--color-secondary);
        border-radius: 8px;
        text-decoration: none;
        color: var(--color-text);
        transition: var(--transition-normal);
        border: 1px solid transparent;
    }
    
    .social-link:hover {
        transform: translateY(-5px);
        box-shadow: var(--shadow-medium);
        border-color: var(--color-accent);
    }
    
    .social-link.instagram:hover {
        background-color: rgba(225, 48, 108, 0.1);
        border-color: #e1306c;
    }
    
    .social-link.vk:hover {
        background-color: rgba(76, 117, 163, 0.1);
        border-color: #4c75a3;
    }
    
    .social-link.telegram:hover {
        background-color: rgba(0, 136, 204, 0.1);
        border-color: #0088cc;
    }
    
    .social-link.youtube:hover {
        background-color: rgba(255, 0, 0, 0.1);
        border-color: #ff0000;
    }
    
    .social-icon {
        font-size: 2rem;
        margin-bottom: 0.75rem;
    }
    
    .social-name {
        font-weight: 600;
        margin-bottom: 0.25rem;
        color: var(--color-primary);
    }
    
    .social-handle {
        font-size: 0.875rem;
        color: var(--color-text-light);
    }
    
    /* Адаптивность */
    @media (max-width: 1200px) {
        .contact-hero-title {
            font-size: 2.5rem;
        }
        
        .contact-section-title {
            font-size: 2rem;
        }
    }
    
    @media (max-width: 992px) {
        .contact-cards {
            grid-template-columns: 1fr;
        }
        
        .social-links {
            grid-template-columns: repeat(2, 1fr);
        }
        
        .contact-hero-title {
            font-size: 2.25rem;
        }
        
        .contact-hero-subtitle {
            font-size: 1.125rem;
        }
    }
    
    @media (max-width: 768px) {
        .contact-hero {
            padding: 3rem 0 2rem;
        }
        
        .contact-hero-title {
            font-size: 2rem;
        }
        
        .contact-form-section {
            padding: 2rem;
        }
        
        .social-links {
            grid-template-columns: 1fr;
        }
    }
    
    @media (max-width: 576px) {
        .contact-hero-title {
            font-size: 1.75rem;
        }
        
        .contact-hero-subtitle {
            font-size: 1rem;
        }
        
        .contact-section-title {
            font-size: 1.75rem;
        }
        
        .contact-card-header {
            flex-direction: column;
            text-align: center;
            gap: 0.75rem;
        }
        
        .contact-info-item {
            flex-direction: column;
            gap: 0.25rem;
        }
        
        .checkbox-group {
            flex-direction: column;
            align-items: flex-start;
        }
    }
`;

document.head.appendChild(contactStyles);

console.log('✅ Contact.js успешно загружен!');
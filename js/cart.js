// file name: cart.js
// Инициализация страницы корзины

document.addEventListener('DOMContentLoaded', function() {
    console.log('Инициализация страницы корзины...');
    
    // Проверяем, есть ли контейнер корзины
    const cartItems = document.querySelector('.cart-items');
    if (!cartItems) {
        console.error('Контейнер корзины не найден!');
        return;
    }
    
    // Показываем сообщение о загрузке
    cartItems.innerHTML = '<div class="empty-cart">Загрузка корзины...</div>';
    
    // Загружаем и инициализируем корзину
    initializeCart();
    
    // Инициализируем мобильное меню
    initMobileMenu();
});

async function initializeCart() {
    try {
        console.log('Загрузка данных корзины...');
        
        // Получаем корзину из localStorage
        let cart = JSON.parse(localStorage.getItem('cerca-trova-cart')) || [];
        
        console.log('Загружена корзина из localStorage:', cart);
        console.log(`Загружено ${cart.length} товаров в корзине`);
        
        // Если корзина пустая
        if (!cart || !Array.isArray(cart) || cart.length === 0) {
            renderEmptyCart();
            updateCartCount({ cart: [] });
            return;
        }
        
        // Загружаем полные данные товаров
        let productsData = await loadProductsData();
        
        // Создаем состояние
        const state = {
            cart: cart,
            products: productsData || []
        };
        
        // Отрисовываем корзину
        renderCart(state);
        updateCartSummary(state);
        setupEventListeners(state);
        updateCartCount(state);
        
    } catch (error) {
        console.error('Ошибка инициализации корзины:', error);
        showError('Не удалось загрузить корзину. Попробуйте обновить страницу.');
    }
}

async function loadProductsData() {
    try {
        const response = await fetch('tovary.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const productsData = await response.json();
        console.log('Данные товаров загружены из tovary.json:', productsData.length, 'товаров');
        return productsData;
    } catch (error) {
        console.warn('Не удалось загрузить tovary.json:', error.message);
        
        // Используем тестовые данные
        return getTestProductsData();
    }
}

function getTestProductsData() {
    return [
  {
    "id": 1,
    "name": "Кожаные оксфорды Brunello Cucinelli",
    "category": "derbi",
    "price": 2500,
    "description": "Ручной работы из итальянской кожи, классические оксфорды для бизнес-среды",
    "image": "../products/1.jpg",
    "brand": "Brunello Cucinelli",
    "material": "Итальянская кожа",
    "color": "Черный",
    "sizes": [40, 41, 42, 43, 44],
    "in_stock": true,
    "rating": 4.9,
    "reviews": 42
  },
  {
    "id": 2,
    "name": "Замшевые лоферы Gucci",
    "category": "lofery",
    "price": 1200,
    "description": "Стильные лоферы с металлической пряжкой, идеальны для smart casual",
    "image": "../products/2.jpg",
    "brand": "Gucci",
    "material": "Замша",
    "color": "Коричневый",
    "sizes": [39, 40, 41, 42, 43],
    "in_stock": true,
    "rating": 4.7,
    "reviews": 28
  },
  {
    "id": 3,
    "name": "Черные кожаные лоферы Tod's",
    "category": "lofery",
    "price": 950,
    "description": "Элегантные лоферы ручной работы с кисточкой, комфортная посадка",
    "image": "../products/3.jpg",
    "brand": "Tod's",
    "material": "Гладкая кожа",
    "color": "Черный",
    "sizes": [40, 41, 42, 43],
    "in_stock": true,
    "rating": 4.6,
    "reviews": 31
  },
  {
    "id": 4,
    "name": "Красные лоферы с кисточкой Bally",
    "category": "lofery",
    "price": 1100,
    "description": "Яркие лоферы премиум-класса с фирменной кисточкой",
    "image": "../products/4.jpg",
    "brand": "Bally",
    "material": "Полированная кожа",
    "color": "Бордовый",
    "sizes": [41, 42, 43, 44],
    "in_stock": false,
    "rating": 4.8,
    "reviews": 19
  },
  {
    "id": 5,
    "name": "Коричневые мокасины из нубука Santoni",
    "category": "makasiny",
    "price": 850,
    "description": "Мягкие мокасины ручной работы для повседневной носки",
    "image": "../products/5.jpg",
    "brand": "Santoni",
    "material": "Нубук",
    "color": "Коричневый",
    "sizes": [40, 41, 42, 43, 44],
    "in_stock": true,
    "rating": 4.5,
    "reviews": 37
  },
  {
    "id": 6,
    "name": "Синие текстильные мокасины Tom Ford",
    "category": "makasiny",
    "price": 1400,
    "description": "Летние мокасины премиум-класса из технологичного текстиля",
    "image": "../products/6.jpg",
    "brand": "Tom Ford",
    "material": "Технический текстиль",
    "color": "Темно-синий",
    "sizes": [39, 40, 41, 42],
    "in_stock": true,
    "rating": 4.4,
    "reviews": 22
  },
  {
    "id": 7,
    "name": "Черные кожаные мокасины Prada",
    "category": "makasiny",
    "price": 1300,
    "description": "Современные мокасины с минималистичным дизайном",
    "image": "../products/7.jpg",
    "brand": "Prada",
    "material": "Матовая кожа",
    "color": "Черный",
    "sizes": [40, 41, 42, 43, 44],
    "in_stock": true,
    "rating": 4.7,
    "reviews": 41
  },
  {
    "id": 8,
    "name": "Коричневые броги с перфорацией Church's",
    "category": "brogi",
    "price": 1600,
    "description": "Классические броги ручной сборки с узорчатым мыском",
    "image": "../products/8.jpg",
    "brand": "Church's",
    "material": "Вельветовая кожа",
    "color": "Коричневый",
    "sizes": [40, 41, 42, 43],
    "in_stock": true,
    "rating": 4.9,
    "reviews": 54
  },
  {
    "id": 9,
    "name": "Черные броги двойной подошвы John Lobb",
    "category": "brogi",
    "price": 3200,
    "description": "Эксклюзивные броги ручной работы на двойной подошве",
    "image": "../products/9.jpg",
    "brand": "John Lobb",
    "material": "Кожа теленка",
    "color": "Черный",
    "sizes": [41, 42, 43, 44, 45],
    "in_stock": true,
    "rating": 5.0,
    "reviews": 27
  },
  {
    "id": 10,
    "name": "Бордовые броги с кисточкой Carmina",
    "category": "brogi",
    "price": 1200,
    "description": "Элегантные броги необычного цвета с декоративной кисточкой",
    "image": "../products/10.jpg",
    "brand": "Carmina",
    "material": "Кожа кордован",
    "color": "Бордовый",
    "sizes": [39, 40, 41, 42, 43],
    "in_stock": false,
    "rating": 4.8,
    "reviews": 33
  },
  {
    "id": 11,
    "name": "Черные дерби на резинке Hugo Boss",
    "category": "derbi",
    "price": 750,
    "description": "Удобные дерби с боковой резинкой для повседневной носки",
    "image": "../products/11.jpg",
    "brand": "Hugo Boss",
    "material": "Гладкая кожа",
    "color": "Черный",
    "sizes": [40, 41, 42, 43, 44],
    "in_stock": true,
    "rating": 4.3,
    "reviews": 48
  },
  {
    "id": 12,
    "name": "Коричневые дерби с отделкой Burberry",
    "category": "derbi",
    "price": 1800,
    "description": "Стильные дерби с контрастной отделкой и фирменным принтом",
    "image": "../products/12.jpg",
    "brand": "Burberry",
    "material": "Вощеная кожа",
    "color": "Коричневый",
    "sizes": [41, 42, 43, 44],
    "in_stock": true,
    "rating": 4.6,
    "reviews": 25
  },
  {
    "id": 13,
    "name": "Лоферы с тиснением Dolce & Gabbana",
    "category": "lofery",
    "price": 1350,
    "description": "Эксклюзивные лоферы с крокодиловым тиснением и золотой фурнитурой",
    "image": "../products/13.jpg",
    "brand": "Dolce & Gabbana",
    "material": "Тисненая кожа",
    "color": "Темно-коричневый",
    "sizes": [39, 40, 41, 42, 43],
    "in_stock": true,
    "rating": 4.7,
    "reviews": 18
  },
  {
    "id": 14,
    "name": "Серые лоферы из замши Salvatore Ferragamo",
    "category": "lofery",
    "price": 1450,
    "description": "Лоферы из мягкой замши с фирменной пряжкой Gancini",
    "image": "../products/14.jpg",
    "brand": "Salvatore Ferragamo",
    "material": "Замша",
    "color": "Серый",
    "sizes": [40, 41, 42, 43],
    "in_stock": true,
    "rating": 4.8,
    "reviews": 32
  },
  {
    "id": 15,
    "name": "Белые лоферы для лета Versace",
    "category": "lofery",
    "price": 1600,
    "description": "Светлые лоферы с медальоном Medusa для теплого сезона",
    "image": "../products/15.jpg",
    "brand": "Versace",
    "material": "Белая кожа",
    "color": "Белый",
    "sizes": [40, 41, 42, 43, 44],
    "in_stock": true,
    "rating": 4.6,
    "reviews": 27
  },
  {
    "id": 16,
    "name": "Зеленые вельветовые лоферы Ralph Lauren",
    "category": "lofery",
    "price": 1150,
    "description": "Необычные лоферы из вельвета с контрастной подошвой",
    "image": "../products/16.jpg",
    "brand": "Ralph Lauren",
    "material": "Вельвет",
    "color": "Оливковый",
    "sizes": [39, 40, 41, 42],
    "in_stock": false,
    "rating": 4.5,
    "reviews": 14
  },
  {
    "id": 17,
    "name": "Лоферы с кисточкой из нубука Zegna",
    "category": "lofery",
    "price": 1250,
    "description": "Классические лоферы с двойной кисточкой из итальянского нубука",
    "image": "../products/17.jpg",
    "brand": "Ermenegildo Zegna",
    "material": "Нубук",
    "color": "Синий",
    "sizes": [40, 41, 42, 43, 44],
    "in_stock": true,
    "rating": 4.7,
    "reviews": 29
  },
  {
    "id": 18,
    "name": "Лоферы с принтом Louis Vuitton",
    "category": "lofery",
    "price": 2200,
    "description": "Лоферы с монограммой LV и золотистой пряжкой",
    "image": "../products/18.jpg",
    "brand": "Louis Vuitton",
    "material": "Кожа с принтом",
    "color": "Коричневый",
    "sizes": [41, 42, 43, 44],
    "in_stock": true,
    "rating": 4.9,
    "reviews": 36
  },
  {
    "id": 19,
    "name": "Мокасины из оленьей кожи Loro Piana",
    "category": "makasiny",
    "price": 1950,
    "description": "Невероятно мягкие мокасины из кожи оленя ручной работы",
    "image": "../products/19.jpg",
    "brand": "Loro Piana",
    "material": "Кожа оленя",
    "color": "Бежевый",
    "sizes": [40, 41, 42, 43, 44],
    "in_stock": true,
    "rating": 4.9,
    "reviews": 41
  },
  {
    "id": 20,
    "name": "Мокасины с бахромой Fendi",
    "category": "makasiny",
    "price": 1700,
    "description": "Мокасины с декоративной бахромой и фирменным логотипом",
    "image": "../products/20.jpg",
    "brand": "Fendi",
    "material": "Гладкая кожа",
    "color": "Черный",
    "sizes": [39, 40, 41, 42],
    "in_stock": true,
    "rating": 4.6,
    "reviews": 23
  },
  {
    "id": 21,
    "name": "Желтые текстильные мокасины Armani",
    "category": "makasiny",
    "price": 950,
    "description": "Яркие летние мокасины из дышащего текстиля",
    "image": "../products/21.jpg",
    "brand": "Armani",
    "material": "Хлопковый текстиль",
    "color": "Желтый",
    "sizes": [40, 41, 42, 43, 44],
    "in_stock": true,
    "rating": 4.3,
    "reviews": 31
  },
  {
    "id": 22,
    "name": "Мокасины с вышивкой Valentino",
    "category": "makasiny",
    "price": 1850,
    "description": "Роскошные мокасины с ручной вышивкой и кристаллами",
    "image": "../products/22.jpg",
    "brand": "Valentino",
    "material": "Вышитая кожа",
    "color": "Бордовый",
    "sizes": [41, 42, 43, 44],
    "in_stock": false,
    "rating": 4.8,
    "reviews": 17
  },
  {
    "id": 23,
    "name": "Кожаные мокасины с перфорацией Canali",
    "category": "makasiny",
    "price": 1100,
    "description": "Дышащие мокасины с перфорацией для комфортной носки",
    "image": "../products/23.jpg",
    "brand": "Canali",
    "material": "Перфорированная кожа",
    "color": "Коричневый",
    "sizes": [40, 41, 42, 43],
    "in_stock": true,
    "rating": 4.5,
    "reviews": 28
  },
  {
    "id": 24,
    "name": "Мокасины из экокожи Moschino",
    "category": "makasiny",
    "price": 900,
    "description": "Современные мокасины из экологичной кожи с игривым дизайном",
    "image": "../products/24.jpg",
    "brand": "Moschino",
    "material": "Экокожа",
    "color": "Красный",
    "sizes": [39, 40, 41, 42, 43],
    "in_stock": true,
    "rating": 4.2,
    "reviews": 35
  },
  {
    "id": 25,
    "name": "Мокасины-лодочки для яхтинга Hermès",
    "category": "makasiny",
    "price": 2100,
    "description": "Классические мокасины для морского стиля с белой подошвой",
    "image": "../products/25.jpg",
    "brand": "Hermès",
    "material": "Водоотталкивающая кожа",
    "color": "Темно-синий",
    "sizes": [40, 41, 42, 43, 44],
    "in_stock": true,
    "rating": 4.9,
    "reviews": 39
  },
  {
    "id": 26,
    "name": "Броги Wingtip Allen Edmonds",
    "category": "brogi",
    "price": 1400,
    "description": "Американские броги с традиционным wingtip узором",
    "image": "../products/26.jpg",
    "brand": "Allen Edmonds",
    "material": "Кожа теленка",
    "color": "Вишневый",
    "sizes": [40, 41, 42, 43, 44, 45],
    "in_stock": true,
    "rating": 4.8,
    "reviews": 47
  },
  {
    "id": 27,
    "name": "Синие замшевые броги Crockett & Jones",
    "category": "brogi",
    "price": 1550,
    "description": "Броги из мягкой замши необычного синего оттенка",
    "image": "../products/27.jpg",
    "brand": "Crockett & Jones",
    "material": "Замша",
    "color": "Синий",
    "sizes": [39, 40, 41, 42, 43],
    "in_stock": true,
    "rating": 4.7,
    "reviews": 33
  },
  {
    "id": 28,
    "name": "Двухцветные броги Barker",
    "category": "brogi",
    "price": 1350,
    "description": "Элегантные броги в стиле spectator с контрастными цветами",
    "image": "../products/28.jpg",
    "brand": "Barker",
    "material": "Гладкая кожа",
    "color": "Коричневый/бежевый",
    "sizes": [40, 41, 42, 43],
    "in_stock": true,
    "rating": 4.6,
    "reviews": 25
  },
  {
    "id": 29,
    "name": "Броги с зигзагообразной перфорацией Berwick",
    "category": "brogi",
    "price": 950,
    "description": "Броги с уникальным узором перфорации и резиновой подошвой",
    "image": "../products/29.jpg",
    "brand": "Berwick",
    "material": "Перфорированная кожа",
    "color": "Черный",
    "sizes": [40, 41, 42, 43, 44],
    "in_stock": false,
    "rating": 4.4,
    "reviews": 19
  },
  {
    "id": 30,
    "name": "Полуброги из кордовской кожи Alden",
    "category": "brogi",
    "price": 1800,
    "description": "Полуброги из испанской кордовской кожи ручной окраски",
    "image": "../products/30.jpg",
    "brand": "Alden",
    "material": "Кожа кордован",
    "color": "Темно-коричневый",
    "sizes": [41, 42, 43, 44, 45],
    "in_stock": true,
    "rating": 4.9,
    "reviews": 42
  },
  {
    "id": 31,
    "name": "Спортивные броги на подошве Commando Tricker's",
    "category": "brogi",
    "price": 1650,
    "description": "Прочные броги на подошве Commando для casual стиля",
    "image": "../products/31.jpg",
    "brand": "Tricker's",
    "material": "Вощеная кожа",
    "color": "Зеленый",
    "sizes": [40, 41, 42, 43, 44],
    "in_stock": true,
    "rating": 4.7,
    "reviews": 38
  },
  {
    "id": 32,
    "name": "Английские броги Cheaney",
    "category": "brogi",
    "price": 1450,
    "description": "Классические английские броги Goodyear Welted конструкции",
    "image": "../products/32.jpg",
    "brand": "Cheaney",
    "material": "Английская кожа",
    "color": "Коричневый",
    "sizes": [39, 40, 41, 42, 43],
    "in_stock": true,
    "rating": 4.8,
    "reviews": 51
  },
  {
    "id": 33,
    "name": "Белые броги для свадьбы Magnanni",
    "category": "brogi",
    "price": 1250,
    "description": "Элегантные белые броги для торжественных мероприятий",
    "image": "../products/33.jpg",
    "brand": "Magnanni",
    "material": "Белая кожа",
    "color": "Белый",
    "sizes": [40, 41, 42, 43],
    "in_stock": true,
    "rating": 4.5,
    "reviews": 22
  },
  {
    "id": 34,
    "name": "Дерби из нубука Scarosso",
    "category": "derbi",
    "price": 800,
    "description": "Минималистичные дерби из итальянского нубука",
    "image": "../products/34.jpg",
    "brand": "Scarosso",
    "material": "Нубук",
    "color": "Серый",
    "sizes": [39, 40, 41, 42, 43],
    "in_stock": true,
    "rating": 4.6,
    "reviews": 29
  },
  {
    "id": 35,
    "name": "Черные дерби с шипами Balenciaga",
    "category": "derbi",
    "price": 1950,
    "description": "Ультрасовременные дерби с декоративными шипами",
    "image": "../products/35.jpg",
    "brand": "Balenciaga",
    "material": "Гладкая кожа",
    "color": "Черный",
    "sizes": [40, 41, 42, 43, 44],
    "in_stock": true,
    "rating": 4.7,
    "reviews": 34
  },
  {
    "id": 36,
    "name": "Коричневые дерби со шнуровкой Monk Strap Stefano Bemer",
    "category": "derbi",
    "price": 2200,
    "description": "Дерби с ремешковой застежкой вместо шнурков ручной работы",
    "image": "../products/36.jpg",
    "brand": "Stefano Bemer",
    "material": "Итальянская кожа",
    "color": "Коричневый",
    "sizes": [41, 42, 43, 44],
    "in_stock": true,
    "rating": 4.9,
    "reviews": 26
  },
  {
    "id": 37,
    "name": "Дерби на платформе Givenchy",
    "category": "derbi",
    "price": 1750,
    "description": "Дерби на массивной подошве в уличном стиле",
    "image": "../products/37.jpg",
    "brand": "Givenchy",
    "material": "Гладкая кожа",
    "color": "Белый",
    "sizes": [40, 41, 42, 43, 44],
    "in_stock": true,
    "rating": 4.5,
    "reviews": 41
  },
  {
    "id": 38,
    "name": "Дерби из вощеной кожи Red Wing",
    "category": "derbi",
    "price": 950,
    "description": "Прочные дерби из вощеной кожи для активного образа жизни",
    "image": "../products/38.jpg",
    "brand": "Red Wing",
    "material": "Вощеная кожа",
    "color": "Медовый",
    "sizes": [40, 41, 42, 43, 44, 45],
    "in_stock": true,
    "rating": 4.8,
    "reviews": 63
  },
  {
    "id": 39,
    "name": "Кожаные дерби с контрастной строчкой Loewe",
    "category": "derbi",
    "price": 1850,
    "description": "Дерби с контрастной желтой строчкой и минималистичным дизайном",
    "image": "../products/39.jpg",
    "brand": "Loewe",
    "material": "Гладкая кожа",
    "color": "Черный",
    "sizes": [39, 40, 41, 42, 43],
    "in_stock": true,
    "rating": 4.7,
    "reviews": 31
  },
  {
    "id": 40,
    "name": "Дерби с открытой шнуровкой Saint Laurent",
    "category": "derbi",
    "price": 2100,
    "description": "Узкие дерби с открытой шнуровкой в стиле рок-н-ролл",
    "image": "../products/40.jpg",
    "brand": "Saint Laurent",
    "material": "Лакированная кожа",
    "color": "Черный",
    "sizes": [40, 41, 42, 43],
    "in_stock": true,
    "rating": 4.8,
    "reviews": 45
  },
  {
    "id": 41,
    "name": "Замшевые дерби Sandro",
    "category": "derbi",
    "price": 1150,
    "description": "Мягкие дерби из французской замши для повседневной носки",
    "image": "../products/41.jpg",
    "brand": "Sandro",
    "material": "Замша",
    "color": "Синий",
    "sizes": [40, 41, 42, 43, 44],
    "in_stock": true,
    "rating": 4.5,
    "reviews": 37
  },
  {
    "id": 42,
    "name": "Дерби с перфорацией по бокам Marni",
    "category": "derbi",
    "price": 1450,
    "description": "Дерби с декоративной перфорацией по боковым поверхностям",
    "image": "../products/42.jpg",
    "brand": "Marni",
    "material": "Перфорированная кожа",
    "color": "Коричневый",
    "sizes": [39, 40, 41, 42],
    "in_stock": false,
    "rating": 4.6,
    "reviews": 28
  },
  {
    "id": 43,
    "name": "Дерби из экзотической кожи Brioni",
    "category": "derbi",
    "price": 4500,
    "description": "Эксклюзивные дерби из кожи ската с платиновой фурнитурой",
    "image": "../products/43.jpg",
    "brand": "Brioni",
    "material": "Кожа ската",
    "color": "Серый",
    "sizes": [41, 42, 43, 44],
    "in_stock": true,
    "rating": 5.0,
    "reviews": 12
  },
  {
    "id": 44,
    "name": "Дерби для гольфа FootJoy",
    "category": "derbi",
    "price": 650,
    "description": "Специализированные дерби для игры в гольф с шипами",
    "image": "../products/44.jpg",
    "brand": "FootJoy",
    "material": "Водоотталкивающая кожа",
    "color": "Белый/синий",
    "sizes": [40, 41, 42, 43, 44, 45],
    "in_stock": true,
    "rating": 4.4,
    "reviews": 56
  },
  {
    "id": 45,
    "name": "Дерби со скрытой шнуровкой Bottega Veneta",
    "category": "derbi",
    "price": 1950,
    "description": "Интеллектуальные дерби со скрытой шнуровкой и тонким силуэтом",
    "image": "../products/45.jpg",
    "brand": "Bottega Veneta",
    "material": "Мягкая кожа",
    "color": "Темно-синий",
    "sizes": [40, 41, 42, 43],
    "in_stock": true,
    "rating": 4.8,
    "reviews": 39
  },
  {
    "id": 46,
    "name": "Темно-зеленые дерби Drake's",
    "category": "derbi",
    "price": 1250,
    "description": "Дерби насыщенного зеленого цвета с кожаной подошвой",
    "image": "../products/46.jpg",
    "brand": "Drake's",
    "material": "Гладкая кожа",
    "color": "Темно-зеленый",
    "sizes": [39, 40, 41, 42, 43],
    "in_stock": true,
    "rating": 4.7,
    "reviews": 33
  },
  {
    "id": 47,
    "name": "Дерби с металлическим акцентом Off-White",
    "category": "derbi",
    "price": 1800,
    "description": "Дерби с фирменной молнией и промышленным дизайном",
    "image": "../products/47.jpg",
    "brand": "Off-White",
    "material": "Гладкая кожа",
    "color": "Черный",
    "sizes": [40, 41, 42, 43, 44],
    "in_stock": true,
    "rating": 4.6,
    "reviews": 47
  },
  {
    "id": 48,
    "name": "Классические черные дерби Church's Consul",
    "category": "derbi",
    "price": 1650,
    "description": "Вечные черные дерби для делового гардероба",
    "image": "../products/48.jpg",
    "brand": "Church's",
    "material": "Полированная кожа",
    "color": "Черный",
    "sizes": [40, 41, 42, 43, 44],
    "in_stock": true,
    "rating": 4.9,
    "reviews": 58
  }
];
}

function renderEmptyCart() {
    const cartItems = document.querySelector('.cart-items');
    const checkoutBtn = document.querySelector('.checkout-btn');
    
    if (cartItems) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <p>Ваша корзина пуста</p>
                <p style="font-size: 0.9rem; margin: 1rem 0;">Добавьте товары в корзину, чтобы оформить заказ</p>
                <a href="catalog.html" class="btn-primary">Перейти в каталог</a>
            </div>
        `;
    }
    
    // Делаем кнопку оформления заказа неактивной
    if (checkoutBtn) {
        checkoutBtn.disabled = true;
        checkoutBtn.textContent = 'КОРЗИНА ПУСТА';
    }
    
    // Обновляем итоговую сумму
    updateSummaryForEmptyCart();
}

function updateSummaryForEmptyCart() {
    const subtotalEl = document.querySelector('.summary-row .subtotal');
    const deliveryEl = document.querySelector('.delivery-cost');
    const totalEl = document.querySelector('.total-price');
    
    if (subtotalEl) subtotalEl.textContent = '0 ₽';
    if (deliveryEl) deliveryEl.textContent = 'Бесплатно';
    if (totalEl) totalEl.textContent = '0 ₽';
}

function renderCart(state) {
    const cartItems = document.querySelector('.cart-items');
    const checkoutBtn = document.querySelector('.checkout-btn');
    
    if (!cartItems) return;
    
    // Очищаем корзину
    cartItems.innerHTML = '';
    
    // Проверяем, есть ли товары в корзине
    if (!state.cart || state.cart.length === 0) {
        renderEmptyCart();
        return;
    }
    
    console.log('Отрисовка корзины:', state.cart.length, 'товаров');
    
    // Активируем кнопку оформления заказа
    if (checkoutBtn) {
        checkoutBtn.disabled = false;
        checkoutBtn.textContent = 'ОФОРМИТЬ ЗАКАЗ';
    }
    
    // Создаем элементы для каждого товара в корзине
    state.cart.forEach(cartItem => {
        // Находим полные данные товара
        const product = state.products.find(p => p.id === cartItem.id) || cartItem;
        const totalPrice = (product.price || cartItem.price || 0) * cartItem.quantity;
        
        const cartItemElement = document.createElement('div');
        cartItemElement.className = 'cart-item fade-in';
        cartItemElement.dataset.productId = cartItem.id;
        cartItemElement.dataset.size = cartItem.size;
        
        cartItemElement.innerHTML = `
            <div class="cart-item-image">
                <div class="image-placeholder-text">
                    <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; padding: 1rem;">
                        <div style="font-size: 0.9rem; font-weight: 600; color: var(--color-primary);">${product.brand || 'CERCA TROVA'}</div>
                    </div>
                </div>
            </div>
            
            <div class="cart-item-details">
                <h3 class="cart-item-title">${product.name || product.title || `Обувь ${product.id}`}</h3>
                <p class="cart-item-size">РАЗМЕР: ${cartItem.size} | ЦВЕТ: ${product.color || 'Черный'}</p>
                <p class="cart-item-brand">БРЕНД: ${product.brand || 'CERCA TROVA'}</p>
            </div>
            
            <div class="cart-item-quantity">
                <button class="qty-btn minus" data-product-id="${cartItem.id}" data-size="${cartItem.size}">−</button>
                <span class="qty-value">${cartItem.quantity}</span>
                <button class="qty-btn plus" data-product-id="${cartItem.id}" data-size="${cartItem.size}">+</button>
            </div>
            
            <div class="cart-item-price">${formatPrice(totalPrice)}</div>
            
            <button class="cart-item-remove" data-product-id="${cartItem.id}" data-size="${cartItem.size}">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M5 5L15 15M5 15L15 5" stroke="currentColor" stroke-width="1.5"/>
                </svg>
            </button>
        `;
        
        cartItems.appendChild(cartItemElement);
    });
}

function updateCartSummary(state) {
    const subtotalEl = document.querySelector('.summary-row .subtotal');
    const deliveryEl = document.querySelector('.delivery-cost');
    const totalEl = document.querySelector('.total-price');
    const checkoutBtn = document.querySelector('.checkout-btn');
    
    if (!subtotalEl || !deliveryEl || !totalEl) return;
    
    // Рассчитываем итоговую стоимость
    const subtotal = state.cart.reduce((sum, cartItem) => {
        const product = state.products.find(p => p.id === cartItem.id) || cartItem;
        const price = product.price || cartItem.price || 0;
        const quantity = cartItem.quantity || 1;
        return sum + (price * quantity);
    }, 0);
    
    // Доставка бесплатна от 30000 рублей
    const delivery = subtotal >= 30000 ? 0 : 500;
    const total = subtotal + delivery;
    
    // Обновляем значения
    subtotalEl.textContent = formatPrice(subtotal);
    deliveryEl.textContent = delivery === 0 ? 'Бесплатно' : formatPrice(delivery);
    totalEl.textContent = formatPrice(total);
    
    // Обновляем кнопку оформления заказа
    if (checkoutBtn) {
        checkoutBtn.disabled = state.cart.length === 0;
        checkoutBtn.textContent = state.cart.length === 0 ? 
            'КОРЗИНА ПУСТА' : 
            `ОФОРМИТЬ ЗАКАЗ - ${formatPrice(total)}`;
    }
}

function setupEventListeners(state) {
    // Удаление товара из корзины
    document.addEventListener('click', function(e) {
        if (e.target.closest('.cart-item-remove')) {
            const btn = e.target.closest('.cart-item-remove');
            const productId = parseInt(btn.dataset.productId);
            const size = parseInt(btn.dataset.size);
            
            removeFromCart(productId, size, state);
        }
        
        // Увеличение количества
        if (e.target.closest('.qty-btn.plus')) {
            const btn = e.target.closest('.qty-btn.plus');
            const productId = parseInt(btn.dataset.productId);
            const size = parseInt(btn.dataset.size);
            
            updateQuantity(productId, size, 1, state);
        }
        
        // Уменьшение количества
        if (e.target.closest('.qty-btn.minus')) {
            const btn = e.target.closest('.qty-btn.minus');
            const productId = parseInt(btn.dataset.productId);
            const size = parseInt(btn.dataset.size);
            
            updateQuantity(productId, size, -1, state);
        }
        
        // Оформление заказа
        if (e.target.closest('.checkout-btn')) {
            const btn = e.target.closest('.checkout-btn');
            if (btn.disabled) return;
            
            proceedToCheckout(state);
        }
        
        // Применение промокода
        if (e.target.closest('.apply-promo')) {
            const btn = e.target.closest('.apply-promo');
            const promoInput = btn.previousElementSibling;
            applyPromoCode(promoInput.value, state);
        }
    });
}

function removeFromCart(productId, size, state) {
    console.log('Удаление из корзины:', productId, 'размер:', size);
    
    // Удаляем товар из корзины
    state.cart = state.cart.filter(item => !(item.id === productId && item.size === size));
    
    // Сохраняем в localStorage
    localStorage.setItem('cerca-trova-cart', JSON.stringify(state.cart));
    
    // Обновляем отображение
    if (state.cart.length === 0) {
        renderEmptyCart();
    } else {
        renderCart(state);
        updateCartSummary(state);
    }
    
    // Обновляем счетчик
    updateCartCount(state);
    
    // Показываем уведомление
    showNotification('Товар удален из корзины', 'success');
}

function updateQuantity(productId, size, change, state) {
    // Находим товар в корзине
    const cartItemIndex = state.cart.findIndex(item => item.id === productId && item.size === size);
    
    if (cartItemIndex === -1) {
        console.error('Товар не найден в корзине:', productId, size);
        return;
    }
    
    // Обновляем количество
    const newQuantity = state.cart[cartItemIndex].quantity + change;
    
    // Если количество стало 0 или меньше, удаляем товар
    if (newQuantity <= 0) {
        removeFromCart(productId, size, state);
        return;
    }
    
    // Обновляем количество
    state.cart[cartItemIndex].quantity = newQuantity;
    
    // Сохраняем в localStorage
    localStorage.setItem('cerca-trova-cart', JSON.stringify(state.cart));
    
    // Обновляем отображение
    renderCart(state);
    updateCartSummary(state);
    updateCartCount(state);
    
    // Показываем уведомление при увеличении количества
    if (change > 0) {
        const product = state.products.find(p => p.id === productId);
        if (product) {
            showNotification(`Количество "${product.name || product.title}" увеличено до ${newQuantity}`, 'success');
        }
    }
}

function proceedToCheckout(state) {
    if (state.cart.length === 0) {
        showNotification('Корзина пуста. Добавьте товары для оформления заказа.', 'error');
        return;
    }
    
    console.log('Переход к оформлению заказа:', state.cart.length, 'товаров');
    
    // Переходим на страницу оформления заказа
    window.location.href = 'checkout.html';
}

function applyPromoCode(code, state) {
    if (!code || code.trim() === '') {
        showNotification('Введите промокод', 'error');
        return;
    }
    
    // Проверяем промокод
    const validPromoCodes = {
        'CERCA10': 0.1,    // 10% скидка
        'WELCOME15': 0.15, // 15% скидка
        'FIRSTORDER': 0.2  // 20% скидка
    };
    
    const discount = validPromoCodes[code.toUpperCase()];
    
    if (discount) {
        showNotification(`Промокод "${code}" применен! Скидка ${discount * 100}%`, 'success');
        
        // Применяем скидку к итоговой сумме
        const subtotalEl = document.querySelector('.summary-row .subtotal');
        const deliveryEl = document.querySelector('.delivery-cost');
        const totalEl = document.querySelector('.total-price');
        
        if (subtotalEl && deliveryEl && totalEl) {
            // Получаем текущую сумму
            const subtotalText = subtotalEl.textContent;
            const subtotalValue = parseFloat(subtotalText.replace(/[^\d]/g, '')) || 0;
            
            // Рассчитываем скидку
            const discountAmount = subtotalValue * discount;
            const newSubtotal = subtotalValue - discountAmount;
            
            // Обновляем значения
            const delivery = newSubtotal >= 30000 ? 0 : 500;
            const total = newSubtotal + delivery;
            
            subtotalEl.innerHTML = `${formatPrice(newSubtotal)} <span style="color: var(--color-success); font-size: 0.9rem;">-${formatPrice(discountAmount)}</span>`;
            deliveryEl.textContent = delivery === 0 ? 'Бесплатно' : formatPrice(delivery);
            totalEl.textContent = formatPrice(total);
            
            // Обновляем кнопку
            const checkoutBtn = document.querySelector('.checkout-btn');
            if (checkoutBtn) {
                checkoutBtn.textContent = `ОФОРМИТЬ ЗАКАЗ - ${formatPrice(total)}`;
            }
        }
    } else {
        showNotification('Неверный промокод', 'error');
    }
}

function updateCartCount(state) {
    const totalItems = state.cart.reduce((sum, item) => {
        // Проверяем, что item существует и имеет quantity
        if (item && typeof item.quantity === 'number') {
            return sum + item.quantity;
        }
        return sum + 1; // Если quantity нет, считаем как 1 товар
    }, 0);
    
    console.log('Обновление счетчика корзины на странице корзины:', totalItems);
    
    // Обновляем все элементы с классом cart-count
    document.querySelectorAll('.cart-count').forEach(el => {
        if (el) {
            el.textContent = totalItems;
        }
    });
}

function formatPrice(price) {
    return price.toLocaleString('ru-RU') + ' ₽';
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

function showError(message) {
    const cartItems = document.querySelector('.cart-items');
    if (cartItems) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <p>${message}</p>
                <button class="btn-primary" onclick="location.reload()">Обновить страницу</button>
            </div>
        `;
    }
}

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

// Добавляем CSS анимации
const cartStyles = document.createElement('style');
cartStyles.textContent = `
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
    
    .empty-cart {
        text-align: center;
        padding: 4rem 0;
        color: var(--color-text-light);
        font-size: 1.125rem;
        grid-column: 1 / -1;
    }
    
    .empty-cart .btn-primary {
        margin-top: 1rem;
    }
    
    .cart-item-brand {
        font-size: 0.875rem;
        color: var(--color-text-light);
        margin-top: 0.25rem;
    }
    
    .qty-btn {
        width: 30px;
        height: 30px;
        border: 1px solid var(--color-border);
        background-color: var(--color-white);
        border-radius: 4px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        transition: var(--transition-fast);
    }
    
    .qty-btn:hover {
        background-color: var(--color-primary);
        color: var(--color-white);
        border-color: var(--color-primary);
    }
    
    .qty-value {
        min-width: 40px;
        text-align: center;
        font-weight: 600;
    }
`;

document.head.appendChild(cartStyles);

console.log('Cart.js загружен!');
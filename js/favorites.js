// file name: favorites.js
// Инициализация страницы избранного

document.addEventListener('DOMContentLoaded', function() {
    console.log('Инициализация страницы избранного...');
    
    // Проверяем, есть ли контейнер для избранного
    const favoritesList = document.querySelector('.favorites-list');
    if (!favoritesList) {
        console.error('Контейнер избранного не найден!');
        return;
    }
    
    // Показываем сообщение о загрузке
    favoritesList.innerHTML = '<div class="empty-favorites">Загрузка избранного...</div>';
    
    // Загружаем и инициализируем избранное
    initializeFavorites();
    
    // Инициализируем мобильное меню
    initMobileMenu();
});

async function initializeFavorites() {
    try {
        console.log('=== ЗАГРУЗКА ДАННЫХ ИЗБРАННОГО ===');
        
        // Получаем избранное из localStorage
        let favorites = JSON.parse(localStorage.getItem('cerca-trova-favorites')) || [];
        
        console.log('Сырые данные избранного из localStorage:', favorites);
        
        // Нормализуем данные избранного
        favorites = favorites.map(fav => {
            if (typeof fav === 'object' && fav !== null) {
                // Если это объект, возвращаем как есть
                return fav;
            } else if (typeof fav === 'number') {
                // Если это число, создаем объект с id
                return { id: fav };
            } else if (typeof fav === 'string') {
                // Если это строка, пытаемся преобразовать в число
                const id = parseInt(fav);
                return isNaN(id) ? { id: fav } : { id: id };
            }
            return fav;
        }).filter(fav => fav && (fav.id !== undefined || fav.productId !== undefined));
        
        console.log('Нормализованные избранные:', favorites);
        
        // Если избранное пустое
        if (!favorites || !Array.isArray(favorites) || favorites.length === 0) {
            console.log('Избранное пустое');
            renderEmptyFavorites();
            updateFavoritesCount({ favorites: [] });
            return;
        }
        
        console.log(`Нормализовано ${favorites.length} товаров в избранном`);
        
        // Загружаем полные данные товаров
        let productsData = await loadProductsData();
        console.log('Загружено товаров из tovary.json:', productsData ? productsData.length : 0);
        
        // Если не удалось загрузить продукты, создаем минимальные данные из избранного
        if (!productsData || productsData.length === 0) {
            console.warn('Не удалось загрузить данные товаров, создаем базовые данные');
            productsData = favorites.map(fav => ({
                id: fav.id || fav.productId,
                name: fav.name || `Товар ${fav.id || fav.productId}`,
                price: fav.price || 1000,
                brand: fav.brand || 'CERCA TROVA',
                color: fav.color || 'Черный',
                material: fav.material || 'Кожа',
                sizes: fav.sizes || [40, 41, 42, 43, 44],
                image: fav.image || ''
            }));
        }
        
        // Получаем корзину
        let cart = JSON.parse(localStorage.getItem('cerca-trova-cart')) || [];
        console.log('Товаров в корзине:', cart.length);
        
        // Создаем состояние
        const state = {
            favorites: favorites,
            products: productsData,
            cart: cart
        };
        
        console.log('Состояние создано:', {
            favorites: state.favorites.length,
            products: state.products.length,
            cart: state.cart.length
        });
        
        // Отрисовываем избранное
        renderFavorites(state);
        setupEventListeners(state);
        updateCartCount(state);
        updateFavoritesCount(state);
        
    } catch (error) {
        console.error('Ошибка инициализации избранного:', error);
        showError('Не удалось загрузить избранное. Попробуйте обновить страницу.');
    }
}

async function loadProductsData() {
    try {
        const response = await fetch('tovary.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const productsData = await response.json();
        console.log('✅ Данные товаров успешно загружены из tovary.json');
        return productsData;
    } catch (error) {
        console.warn('⚠️ Не удалось загрузить tovary.json:', error.message);
        
        // Используем тестовые данные
        console.log('Используем тестовые данные');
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

function renderEmptyFavorites() {
    const favoritesList = document.querySelector('.favorites-list');
    if (favoritesList) {
        favoritesList.innerHTML = `
            <div class="empty-favorites">
                <p>Ваш список избранного пуст</p>
                <p style="font-size: 0.9rem; margin: 1rem 0;">Добавляйте понравившиеся товары в избранное, чтобы не потерять их</p>
                <a href="catalog.html" class="btn-primary">Перейти в каталог</a>
            </div>
        `;
    }
}

function renderFavorites(state) {
    const favoritesList = document.querySelector('.favorites-list');
    if (!favoritesList) return;
    
    // Очищаем список
    favoritesList.innerHTML = '';
    
    // Проверяем, есть ли избранные товары
    if (!state.favorites || state.favorites.length === 0) {
        renderEmptyFavorites();
        return;
    }
    
    console.log('=== ОТРИСОВКА ИЗБРАННОГО ===');
    console.log('Количество товаров:', state.favorites.length);
    
    // Создаем элементы для каждого избранного товара
    state.favorites.forEach((favorite, index) => {
        console.log(`Товар ${index + 1}:`, favorite);
        
        // Находим полные данные товара
        const product = findProductInData(favorite, state.products);
        
        if (!product) {
            console.warn(`⚠️ Товар ${index} не найден в данных:`, favorite);
            // Создаем минимальный объект товара для отображения
            const fallbackProduct = {
                id: favorite.id || favorite.productId || favorite,
                name: favorite.name || `Товар ${favorite.id || favorite}`,
                price: favorite.price || 1000,
                brand: favorite.brand || 'CERCA TROVA',
                color: favorite.color || 'Черный',
                material: favorite.material || 'Кожа',
                sizes: favorite.sizes || [40, 41, 42, 43, 44],
                size: favorite.size || 42,
                image: favorite.image || ''
            };
            console.log('Создан fallback продукт:', fallbackProduct);
            renderFavoriteItem(fallbackProduct, state);
            return;
        }
        
        console.log(`✅ Товар ${index + 1} найден:`, product.name || product.title);
        renderFavoriteItem(product, state);
    });
}

function findProductInData(favorite, products) {
    console.log('Поиск товара в данных...');
    console.log('Избранное:', favorite);
    console.log('Все товары:', products);
    
    let favoriteId;
    
    // Определяем ID избранного товара
    if (typeof favorite === 'object' && favorite !== null) {
        favoriteId = favorite.id || favorite.productId;
    } else if (typeof favorite === 'number') {
        favoriteId = favorite;
    } else if (typeof favorite === 'string') {
        const id = parseInt(favorite);
        favoriteId = isNaN(id) ? favorite : id;
    }
    
    console.log('Ищем товар с ID:', favoriteId);
    
    if (favoriteId === undefined || favoriteId === null) {
        console.error('❌ Не удалось определить ID товара');
        return null;
    }
    
    // Ищем товар в данных
    const foundProduct = products.find(p => {
        const pId = p.id || p.productId;
        console.log(`Сравниваем: ${pId} === ${favoriteId}?`, pId == favoriteId);
        return pId == favoriteId; // Используем нестрогое равенство для сравнения строк и чисел
    });
    
    if (foundProduct) {
        console.log('✅ Товар найден:', foundProduct.name || foundProduct.title);
    } else {
        console.error('❌ Товар не найден в данных продуктов');
        console.log('Доступные ID:', products.map(p => p.id || p.productId));
    }
    
    return foundProduct || favorite;
}

function renderFavoriteItem(product, state) {
    const favoritesList = document.querySelector('.favorites-list');
    if (!favoritesList) return;
    
    const productId = product.id || product.productId;
    const isInCart = isProductInCart(productId, state.cart);
    const defaultSize = product.sizes && product.sizes.length > 0 ? product.sizes[0] : (product.size || 42);
    
    console.log(`Создание элемента для товара ${productId}:`, {
        name: product.name || product.title,
        inCart: isInCart,
        size: defaultSize
    });
    
    const favoriteItem = document.createElement('div');
    favoriteItem.className = 'favorite-item fade-in';
    favoriteItem.dataset.productId = productId;
    
    favoriteItem.innerHTML = `
        <div class="favorite-image-placeholder">
            <div class="image-placeholder-text">
                <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; padding: 1rem;">
                    <div style="font-size: 0.9rem; font-weight: 600; color: var(--color-primary);">${product.brand || 'CERCA TROVA'}</div>
                </div>
            </div>
        </div>
        
        <div class="favorite-details">
            <h3 class="favorite-title">${product.name || product.title || `Товар ${productId}`}</h3>
            <p class="favorite-code">БРЕНД: ${product.brand || 'CERCA TROVA'}</p>
            <p class="favorite-code">ЦВЕТ: ${product.color || 'Черный'} | МАТЕРИАЛ: ${product.material || 'Кожа'}</p>
            
            <div class="favorite-size">
                <span>Размер:</span>
                <select class="size-select" data-product-id="${productId}">
                    ${(product.sizes || [40, 41, 42, 43, 44]).map(size => 
                        `<option value="${size}" ${size === defaultSize ? 'selected' : ''}>${size}</option>`
                    ).join('')}
                </select>
            </div>
        </div>
        
        <div class="favorite-price">
            <p class="price">${formatPrice(product.price || 0)}</p>
        </div>
        
        <div class="favorite-actions">
            <button class="add-to-cart-from-favorite ${isInCart ? 'in-cart' : ''}" 
                    data-product-id="${productId}"
                    ${isInCart ? 'disabled' : ''}>
                ${isInCart ? '✓ В КОРЗИНЕ' : 'В КОРЗИНУ'}
            </button>
            <button class="favorite-remove" data-product-id="${productId}">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M5 5L15 15M5 15L15 5" stroke="currentColor" stroke-width="1.5"/>
                </svg>
            </button>
        </div>
    `;
    
    favoritesList.appendChild(favoriteItem);
}

function isProductInCart(productId, cart) {
    const result = cart.some(item => {
        const itemId = item.id || item.productId;
        // Используем нестрогое равенство для сравнения строк и чисел
        return itemId == productId;
    });
    console.log(`Проверка товара ${productId} в корзине:`, result);
    return result;
}

function setupEventListeners(state) {
    console.log('Настройка обработчиков событий...');
    
    // Удаление из избранного
    document.addEventListener('click', function(e) {
        if (e.target.closest('.favorite-remove')) {
            const btn = e.target.closest('.favorite-remove');
            const productId = parseInt(btn.dataset.productId);
            
            console.log('🎯 Клик по удалению из избранного, productId:', productId);
            removeFromFavorites(productId, state);
        }
        
        // Добавление в корзину из избранного
        if (e.target.closest('.add-to-cart-from-favorite')) {
            const btn = e.target.closest('.add-to-cart-from-favorite');
            if (btn.disabled) {
                console.log('Кнопка отключена, пропускаем');
                return;
            }
            
            const productId = parseInt(btn.dataset.productId);
            console.log('🎯 Клик по добавлению в корзину, productId:', productId);
            
            // Добавляем в корзину
            const success = addToCartFromFavorite(productId, state);
            
            if (success) {
                console.log('✅ Товар успешно добавлен в корзину');
                // Обновляем состояние кнопки
                btn.textContent = '✓ В КОРЗИНЕ';
                btn.classList.add('in-cart');
                btn.disabled = true;
                btn.style.backgroundColor = 'var(--color-success)';
                
                // Обновляем счетчики
                updateCartCount(state);
                updateFavoritesCount(state);
            } else {
                console.error('❌ Не удалось добавить товар в корзину');
            }
        }
    });
    
    // Изменение размера
    document.addEventListener('change', function(e) {
        if (e.target.classList.contains('size-select')) {
            const productId = parseInt(e.target.dataset.productId);
            console.log('Размер изменен для товара', productId, ':', e.target.value);
        }
    });
}

function addToCartFromFavorite(productId, state) {
    console.log('=== ДОБАВЛЕНИЕ В КОРЗИНУ ===');
    console.log('productId:', productId);
    console.log('Товары в состоянии:', state.products);
    
    // Находим товар в данных продуктов
    const product = findProductInData({ id: productId }, state.products);
    
    if (!product) {
        console.error('❌ Товар не найден в данных продуктов. ID:', productId);
        console.error('Доступные ID:', state.products.map(p => p.id || p.productId));
        showNotification('Ошибка: товар не найден', 'error');
        return false;
    }
    
    console.log('✅ Найден товар:', product.name || product.title);
    console.log('Полные данные товара:', product);
    
    // Получаем выбранный размер
    const favoriteItem = document.querySelector(`.favorite-item[data-product-id="${productId}"]`);
    const sizeSelect = favoriteItem?.querySelector('.size-select');
    let selectedSize = product.size || 42;
    
    if (sizeSelect) {
        selectedSize = parseInt(sizeSelect.value);
        console.log('Выбран размер из селекта:', selectedSize);
    } else if (product.sizes && product.sizes.length > 0) {
        selectedSize = product.sizes[0];
        console.log('Используем размер по умолчанию:', selectedSize);
    }
    
    // Получаем текущую корзину из localStorage
    let cart = JSON.parse(localStorage.getItem('cerca-trova-cart')) || [];
    console.log('Текущая корзина:', cart);
    
    // Создаем объект товара для корзины
    const cartItem = {
        id: product.id || productId,
        name: product.name || product.title || `Товар ${productId}`,
        price: product.price || 0,
        brand: product.brand || 'CERCA TROVA',
        color: product.color || 'Черный',
        material: product.material || 'Кожа',
        image: product.image || '',
        size: selectedSize,
        quantity: 1
    };
    
    console.log('Создан объект cartItem:', cartItem);
    
    // Проверяем, есть ли уже такой товар в корзине (с таким же размером)
    const existingItemIndex = cart.findIndex(item => 
        (item.id == productId || item.id == (product.id || productId)) && 
        item.size == selectedSize
    );
    
    if (existingItemIndex !== -1) {
        // Увеличиваем количество, если товар уже есть
        cart[existingItemIndex].quantity += 1;
        console.log('✅ Увеличено количество существующего товара');
    } else {
        // Добавляем новый товар
        cart.push(cartItem);
        console.log('✅ Добавлен новый товар в корзину');
    }
    
    // Сохраняем обновленную корзину
    localStorage.setItem('cerca-trova-cart', JSON.stringify(cart));
    console.log('💾 Корзина сохранена в localStorage:', cart);
    
    // Обновляем состояние
    state.cart = cart;
    
    // Удаляем из избранного
    removeFromFavorites(productId, state);
    
    // Обновляем счетчик корзины в хедере
    updateCartCount(state);
    
    // Показываем уведомление
    showNotification(`"${cartItem.name}" добавлен в корзину`, 'success');
    
    return true;
}

function removeFromFavorites(productId, state) {
    console.log('=== УДАЛЕНИЕ ИЗ ИЗБРАННОГО ===');
    console.log('productId:', productId);
    console.log('Текущие избранные:', state.favorites);
    
    // Сохраняем начальную длину
    const initialLength = state.favorites.length;
    
    // Удаляем из избранного
    state.favorites = state.favorites.filter(fav => {
        // Получаем id разными способами в зависимости от типа данных
        let favId;
        if (typeof fav === 'object' && fav !== null) {
            favId = fav.id || fav.productId;
        } else if (typeof fav === 'number') {
            favId = fav;
        } else if (typeof fav === 'string') {
            const id = parseInt(fav);
            favId = isNaN(id) ? fav : id;
        }
        
        // Используем нестрогое равенство для сравнения
        const shouldKeep = favId != productId;
        console.log(`Проверка: ${favId} != ${productId}? ${shouldKeep}`);
        return shouldKeep;
    });
    
    console.log(`Удалено элементов: ${initialLength - state.favorites.length}`);
    console.log('Избранные после удаления:', state.favorites);
    
    // Сохраняем в localStorage
    localStorage.setItem('cerca-trova-favorites', JSON.stringify(state.favorites));
    console.log('💾 Избранное сохранено в localStorage');
    
    // Обновляем отображение
    renderFavorites(state);
    
    // Обновляем счетчик избранного
    updateFavoritesCount(state);
    
    // Если избранное стало пустым, показываем сообщение
    if (state.favorites.length === 0) {
        console.log('Избранное пустое, показываем сообщение');
        setTimeout(() => {
            renderEmptyFavorites();
        }, 500);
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
    
    console.log('🔄 Обновление счетчика корзины:', totalItems, 'товаров');
    
    // Обновляем все элементы с классом cart-count
    document.querySelectorAll('.cart-count').forEach(el => {
        if (el) {
            el.textContent = totalItems;
            console.log('Счетчик обновлен:', totalItems);
        }
    });
    
    // Обновляем глобальный счетчик
    updateGlobalCartCounter(totalItems);
}

function updateFavoritesCount(state) {
    const totalFavorites = state.favorites.length;
    console.log('🔄 Обновление счетчика избранного:', totalFavorites);
    
    // Обновляем все кнопки избранного
    document.querySelectorAll('.favorites-btn').forEach(btn => {
        if (btn) {
            // Обновляем data-count атрибут
            btn.setAttribute('data-count', totalFavorites);
            
            // Если count > 0, показываем бейдж
            if (totalFavorites > 0) {
                // Ищем существующий бейдж
                let badge = btn.querySelector('.favorites-count-badge');
                if (!badge) {
                    badge = document.createElement('span');
                    badge.className = 'favorites-count-badge';
                    btn.appendChild(badge);
                }
                badge.textContent = totalFavorites;
                console.log('Бейдж добавлен/обновлен:', totalFavorites);
            } else {
                // Удаляем бейдж если нет избранного
                const badge = btn.querySelector('.favorites-count-badge');
                if (badge) {
                    badge.remove();
                    console.log('Бейдж удален');
                }
            }
        }
    });
}

function formatPrice(price) {
    return price.toLocaleString('ru-RU') + ' ₽';
}

function showNotification(message, type = 'success') {
    console.log(`📢 Уведомление (${type}):`, message);
    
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
    console.error('❌ Ошибка:', message);
    const favoritesList = document.querySelector('.favorites-list');
    if (favoritesList) {
        favoritesList.innerHTML = `
            <div class="empty-favorites">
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

// Глобальная функция для обновления счетчика корзины на всех страницах
function updateGlobalCartCounter(count) {
    console.log('🌐 Обновление глобального счетчика корзины:', count);
    
    // Обновляем все счетчики на странице
    document.querySelectorAll('.cart-count').forEach(el => {
        if (el) {
            el.textContent = count;
        }
    });
    
    // Также обновляем в других окнах/вкладках через localStorage event
    localStorage.setItem('cart-count-update', JSON.stringify({
        count: count,
        timestamp: Date.now()
    }));
}

// Слушаем события обновления корзины из других вкладок
window.addEventListener('storage', function(e) {
    if (e.key === 'cart-count-update') {
        try {
            const data = JSON.parse(e.newValue);
            if (data && typeof data.count === 'number') {
                console.log('📡 Получено обновление счетчика из другой вкладки:', data.count);
                updateGlobalCartCounter(data.count);
            }
        } catch (error) {
            console.error('Ошибка при обработке события storage:', error);
        }
    }
});

// Добавляем CSS анимации и стили
const favoritesStyles = document.createElement('style');
favoritesStyles.textContent = `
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
    
    .empty-favorites {
        text-align: center;
        padding: 4rem 0;
        color: var(--color-text-light);
        font-size: 1.125rem;
        grid-column: 1 / -1;
    }
    
    .empty-favorites .btn-primary {
        margin-top: 1rem;
    }
    
    .add-to-cart-from-favorite.in-cart {
        background-color: var(--color-success) !important;
        cursor: not-allowed;
        opacity: 0.8;
    }
    
    .add-to-cart-from-favorite:disabled {
        opacity: 0.7;
        cursor: not-allowed;
    }
    
    .favorites-count-badge {
        position: absolute;
        top: -5px;
        right: -5px;
        background-color: var(--color-accent);
        color: var(--color-white);
        font-size: 0.65rem;
        min-width: 18px;
        height: 18px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 600;
        padding: 0 4px;
    }
    
    .favorites-btn {
        position: relative;
    }
    
    /* Анимация для уведомлений */
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
    
    .notification {
        animation: slideIn 0.3s ease;
    }
    
    .notification.hiding {
        animation: slideOut 0.3s ease;
    }
`;

document.head.appendChild(favoritesStyles);

console.log('✅ Favorites.js успешно загружен!');
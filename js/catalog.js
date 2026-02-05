// catalog.js - УПРОЩЕННАЯ РАБОЧАЯ ВЕРСИЯ
document.addEventListener('DOMContentLoaded', function() {
    console.log('Инициализация каталога...');
    
    // Проверяем, есть ли сетка товаров на странице
    const productGrid = document.querySelector('.product-grid-catalog');
    if (!productGrid) {
        console.error('Сетка товаров не найдена!');
        return;
    }
    
    // Показываем сообщение о загрузке
    productGrid.innerHTML = '<div class="no-products-message"><p>Загрузка товаров...</p></div>';
    
    // Загружаем и инициализируем каталог
    initializeCatalog();
});

async function initializeCatalog() {
    try {
        console.log('Загрузка данных из tovary.json...');
        
        // Пробуем разные пути к файлу
        let productsData;
        try {
            // Пытаемся загрузить с относительного пути
            const response = await fetch('tovary.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            productsData = await response.json();
            console.log('Данные загружены с tovary.json');
        } catch (error1) {
            console.warn('Не удалось загрузить tovary.json:', error1.message);
            
            // Используем тестовые данные, если файл не найден
            productsData = getTestProductsData();
            console.log('Используются тестовые данные');
        }
        
        if (!productsData || !Array.isArray(productsData) || productsData.length === 0) {
            throw new Error('Нет данных о товарах');
        }
        
        console.log(`Загружено ${productsData.length} товаров`);
        
        // Инициализируем состояние
        const state = {
            products: productsData.map(convertToProduct),
            filteredProducts: [],
            currentFilter: 'all',
            currentSort: 'popular',
            cart: JSON.parse(localStorage.getItem('cerca-trova-cart')) || [],
            favorites: JSON.parse(localStorage.getItem('cerca-trova-favorites')) || []
        };
        
        // Применяем фильтры и отрисовываем
        applyFilters(state);
        renderProducts(state);
        setupEventListeners(state);
        updateCartCount(state);
        updateFavoritesCount(state);
        
    } catch (error) {
        console.error('Ошибка инициализации каталога:', error);
        showError('Не удалось загрузить товары. Используются демо-данные.');
        
        // Используем демо-данные при ошибке
        useDemoData();
    }
}

function convertToProduct(item, index) {
    return {
        id: item.id || index + 1,
        title: item.name || `Обувь ${index + 1}`,
        price: item.price || 1000 + index * 100,
        category: item.category || 'derbi',
        color: item.color || 'Черный',
        size: (item.sizes && item.sizes[0]) || 42,
        image: item.image || '',
        brand: item.brand || 'CERCA TROVA',
        material: item.material || 'Кожа',
        sizes: item.sizes || [40, 41, 42, 43, 44],
        in_stock: item.in_stock !== false,
        rating: item.rating || 4.5,
        reviews: item.reviews || 10 + index,
        popular: item.rating || 4.5,
        new: index < 3 ? 1 : 0,
        sale: false
    };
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

function useDemoData() {
    const demoProducts = [];
    
    const categories = [
        { id: 'derbi', name: 'Дерби' },
        { id: 'lofery', name: 'Лоферы' },
        { id: 'makasiny', name: 'Мокасины' },
        { id: 'brogi', name: 'Броги' }
    ];
    
    const brands = ['Brunello Cucinelli', 'Gucci', 'Tod\'s', 'Bally', 'Santoni', 'Tom Ford'];
    const colors = ['Черный', 'Коричневый', 'Бордовый', 'Темно-синий', 'Бежевый'];
    const materials = ['Итальянская кожа', 'Замша', 'Гладкая кожа', 'Нубук', 'Текстиль'];
    
    for (let i = 1; i <= 12; i++) {
        const category = categories[i % 4];
        demoProducts.push({
            id: i,
            title: `${category.name} ${brands[i % 6]}`,
            price: 800 + i * 150,
            category: category.id,
            color: colors[i % 5],
            size: 42,
            image: '',
            brand: brands[i % 6],
            material: materials[i % 5],
            sizes: [40, 41, 42, 43, 44],
            in_stock: i % 5 !== 0, // Каждый пятый товар отсутствует
            rating: 4.0 + (i % 10) / 10,
            reviews: 10 + i * 2,
            popular: 4.0 + (i % 10) / 10,
            new: i <= 3 ? 1 : 0,
            sale: i % 4 === 0
        });
    }
    
    const state = {
        products: demoProducts,
        filteredProducts: [...demoProducts],
        currentFilter: 'all',
        currentSort: 'popular',
        cart: JSON.parse(localStorage.getItem('cerca-trova-cart')) || [],
        favorites: JSON.parse(localStorage.getItem('cerca-trova-favorites')) || []
    };
    
    renderProducts(state);
    setupEventListeners(state);
    updateCartCount(state);
    updateFavoritesCount(state);
}

function applyFilters(state) {
    // Фильтрация
    if (state.currentFilter === 'all') {
        state.filteredProducts = [...state.products];
    } else {
        state.filteredProducts = state.products.filter(
            product => product.category === state.currentFilter
        );
    }
    
    // Сортировка
    switch (state.currentSort) {
        case 'price-asc':
            state.filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-desc':
            state.filteredProducts.sort((a, b) => b.price - a.price);
            break;
        case 'new':
            state.filteredProducts.sort((a, b) => b.new - a.new);
            break;
        case 'popular':
        default:
            state.filteredProducts.sort((a, b) => b.rating - a.rating);
            break;
    }
}

function renderProducts(state) {
    const productGrid = document.querySelector('.product-grid-catalog');
    if (!productGrid) return;
    
    if (!state.filteredProducts || state.filteredProducts.length === 0) {
        productGrid.innerHTML = `
            <div class="no-products-message">
                <p>Товары не найдены</p>
                <button class="btn-secondary" id="resetFiltersBtn">Сбросить фильтры</button>
            </div>
        `;
        
        const resetBtn = document.getElementById('resetFiltersBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                state.currentFilter = 'all';
                state.currentSort = 'popular';
                
                document.querySelectorAll('.filter-btn').forEach(btn => {
                    btn.classList.remove('active');
                    if (btn.dataset.filter === 'all') btn.classList.add('active');
                });
                
                const sortSelect = document.querySelector('.filter-select');
                if (sortSelect) sortSelect.value = 'popular';
                
                applyFilters(state);
                renderProducts(state);
            });
        }
        return;
    }
    
    productGrid.innerHTML = '';
    
    state.filteredProducts.forEach(product => {
        const card = createProductCard(product, state);
        if (card) {
            productGrid.appendChild(card);
        }
    });
}

function createProductCard(product, state) {
    const isInStock = product.in_stock;
    const isFavorite = state.favorites.some(fav => fav.id === product.id);
    const isInCart = state.cart.some(item => item.id === product.id);
    const defaultSize = product.sizes[0];
    
    const card = document.createElement('div');
    card.className = 'product-card';
    card.dataset.productId = product.id;
    card.dataset.category = product.category;
    
    // Бейджи
    let badges = '';
    if (!isInStock) {
        badges += '<div class="product-badge" style="background-color: var(--color-error);">НЕТ В НАЛИЧИИ</div>';
    }
    if (product.rating >= 4.8) {
        badges += '<div class="product-badge" style="background-color: var(--color-success); top: 50px;">ХИТ</div>';
    }
    if (product.new) {
        badges += '<div class="product-badge" style="background-color: var(--color-accent); top: ' + (isInStock ? '50px' : '90px') + ';">НОВИНКА</div>';
    }
    if (product.sale) {
        badges += '<div class="product-badge sale" style="top: ' + (isInStock ? '50px' : '90px') + ';">SALE</div>';
    }
    
    card.innerHTML = `
        ${badges}
        
        <div class="product-image-placeholder">
            <div class="image-placeholder-text">
                <div style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 1rem; text-align: center;">
                    <div style="font-size: 0.9rem; font-weight: 600; margin-bottom: 0.5rem; color: var(--color-primary);">${product.brand}</div>
                    <div style="font-size: 0.8rem; color: var(--color-text-light);">${product.title}</div>
                </div>
            </div>
        </div>
        
        <button class="wishlist-btn ${isFavorite ? 'active' : ''}" data-product-id="${product.id}">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="${isFavorite ? 'currentColor' : 'none'}" stroke="currentColor">
                <path d="M10 17.5L8.5 16.2C4 12.1 1 9.4 1 6.1C1 3.4 3.1 1.5 5.8 1.5C7.4 1.5 9 2.3 10 3.5C11 2.3 12.6 1.5 14.2 1.5C16.9 1.5 19 3.4 19 6.1C19 9.4 16 12.1 11.5 16.2L10 17.5Z"/>
            </svg>
        </button>
        
        <div class="product-card-content">
            <h3 class="product-title">${product.title}</h3>
            <p class="product-code">БРЕНД: ${product.brand}</p>
            <p class="product-code">ЦВЕТ: ${product.color} | МАТЕРИАЛ: ${product.material}</p>
            
            <div class="size-selector">
                <span>РАЗМЕРЫ:</span>
                <div class="size-buttons">
                    ${product.sizes.map(size => 
                        `<button class="size-btn ${size === defaultSize ? 'active' : ''}" 
                                data-product-id="${product.id}"
                                data-size="${size}">${size}</button>`
                    ).join('')}
                </div>
            </div>
            
            <div class="product-rating">
                <span class="stars">${'★'.repeat(Math.floor(product.rating))}${'☆'.repeat(5-Math.floor(product.rating))}</span>
                <span class="rating-value">${product.rating.toFixed(1)}</span>
                <span class="reviews-count">(${product.reviews})</span>
            </div>
            
            <p class="product-price">${formatPrice(product.price)}${product.sale ? ' <span style="color: var(--color-sale); font-size: 0.9rem;">SALE</span>' : ''}</p>
            
            <button class="add-to-cart-btn ${isInCart ? 'in-cart' : ''}" 
                    data-product-id="${product.id}" 
                    data-selected-size="${defaultSize}"
                    ${!isInStock ? 'disabled' : ''}>
                ${isInCart ? '✓ В КОРЗИНЕ' : (isInStock ? 'В КОРЗИНУ' : 'НЕТ В НАЛИЧИИ')}
            </button>
        </div>
    `;
    
    return card;
}

function setupEventListeners(state) {
    // Кнопки фильтров
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            state.currentFilter = this.dataset.filter;
            applyFilters(state);
            renderProducts(state);
        });
    });
    
    // Селект сортировки
    const sortSelect = document.querySelector('.filter-select');
    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            state.currentSort = this.value;
            applyFilters(state);
            renderProducts(state);
        });
    }
    
    // Обработка кликов по карточкам
    const productGrid = document.querySelector('.product-grid-catalog');
    if (productGrid) {
        productGrid.addEventListener('click', function(e) {
            const target = e.target;
            
            // Избранное
            if (target.closest('.wishlist-btn')) {
                const btn = target.closest('.wishlist-btn');
                const productId = parseInt(btn.dataset.productId);
                const product = state.products.find(p => p.id === productId);
                
                if (product) {
                    const index = state.favorites.findIndex(fav => fav.id === productId);
                    
                    if (index === -1) {
                        state.favorites.push(product);
                        btn.classList.add('active');
                        btn.querySelector('svg').setAttribute('fill', 'currentColor');
                        showNotification(`"${product.title}" добавлен в избранное`, 'success');
                    } else {
                        state.favorites.splice(index, 1);
                        btn.classList.remove('active');
                        btn.querySelector('svg').setAttribute('fill', 'none');
                        showNotification(`"${product.title}" удален из избранного`, 'success');
                    }
                    
                    localStorage.setItem('cerca-trova-favorites', JSON.stringify(state.favorites));
                    updateFavoritesCount(state);
                }
            }
            
            // Выбор размера
            if (target.closest('.size-btn')) {
                const btn = target.closest('.size-btn');
                const productId = parseInt(btn.dataset.productId);
                const size = parseInt(btn.dataset.size);
                
                const productCard = btn.closest('.product-card');
                if (productCard) {
                    productCard.querySelectorAll('.size-btn').forEach(b => {
                        b.classList.remove('active');
                    });
                    btn.classList.add('active');
                    
                    const addToCartBtn = productCard.querySelector('.add-to-cart-btn');
                    if (addToCartBtn) {
                        addToCartBtn.dataset.selectedSize = size;
                    }
                }
            }
            
            // Добавление в корзину
            if (target.closest('.add-to-cart-btn')) {
                const btn = target.closest('.add-to-cart-btn');
                if (btn.disabled) return;
                
                const productId = parseInt(btn.dataset.productId);
                const size = parseInt(btn.dataset.selectedSize);
                const product = state.products.find(p => p.id === productId);
                
                if (product) {
                    const existingItem = state.cart.find(item => 
                        item.id === productId && item.size === size
                    );
                    
                    if (existingItem) {
                        existingItem.quantity += 1;
                    } else {
                        state.cart.push({
                            ...product,
                            size: size,
                            quantity: 1
                        });
                    }
                    
                    localStorage.setItem('cerca-trova-cart', JSON.stringify(state.cart));
                    updateCartCount(state);
                    showNotification(`"${product.title}" добавлен в корзину`, 'success');
                    
                    btn.textContent = '✓ В КОРЗИНЕ';
                    btn.classList.add('in-cart');
                    btn.style.backgroundColor = 'var(--color-success)';
                    
                    setTimeout(() => {
                        btn.textContent = 'В КОРЗИНУ';
                        btn.classList.remove('in-cart');
                        btn.style.backgroundColor = '';
                    }, 2000);
                }
            }
        });
    }
    
    // Поиск
    const searchBtn = document.querySelector('.search-btn');
    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            const query = prompt('Поиск товаров (название, бренд, цвет):');
            if (!query) return;
            
            const searchTerm = query.toLowerCase();
            state.filteredProducts = state.products.filter(product =>
                product.title.toLowerCase().includes(searchTerm) ||
                product.brand.toLowerCase().includes(searchTerm) ||
                product.color.toLowerCase().includes(searchTerm) ||
                product.material.toLowerCase().includes(searchTerm)
            );
            
            renderProducts(state);
            
            if (state.filteredProducts.length === 0) {
                showNotification('По вашему запросу ничего не найдено', 'warning');
            }
        });
    }
    
    // Мобильное меню
    initMobileMenu();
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

function updateCartCount(state) {
    const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    
    document.querySelectorAll('.cart-count').forEach(el => {
        if (el) el.textContent = totalItems;
    });
}

function updateFavoritesCount(state) {
    const favoritesBtn = document.querySelector('.favorites-btn');
    if (favoritesBtn) {
        favoritesBtn.setAttribute('data-count', state.favorites.length);
    }
}

function formatPrice(price) {
    return price.toLocaleString('ru-RU') + ' ₽';
}

function showNotification(message, type = 'success') {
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
    const productGrid = document.querySelector('.product-grid-catalog');
    if (productGrid) {
        productGrid.innerHTML = `
            <div class="no-products-message">
                <p>${message}</p>
                <button class="btn-secondary" onclick="location.reload()">Обновить страницу</button>
            </div>
        `;
    }
}

// Добавляем CSS стили
const catalogStyles = document.createElement('style');
catalogStyles.textContent = `
    .size-selector {
        margin: 0.75rem 0;
    }
    
    .size-selector span {
        font-size: 0.75rem;
        color: var(--color-text-light);
        margin-bottom: 0.5rem;
        display: block;
    }
    
    .size-buttons {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-bottom: 0.75rem;
    }
    
    .size-btn {
        min-width: 32px;
        height: 32px;
        border: 1px solid var(--color-border);
        background-color: var(--color-white);
        border-radius: 4px;
        font-size: 0.75rem;
        font-weight: 500;
        cursor: pointer;
        transition: var(--transition-fast);
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .size-btn:hover {
        border-color: var(--color-primary);
        background-color: var(--color-secondary);
    }
    
    .size-btn.active {
        background-color: var(--color-primary);
        color: var(--color-white);
        border-color: var(--color-primary);
    }
    
    .product-rating {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 0.75rem;
        font-size: 0.875rem;
    }
    
    .product-rating .stars {
        color: #ffc107;
        font-size: 1rem;
    }
    
    .product-rating .rating-value {
        font-weight: 600;
        color: var(--color-primary);
    }
    
    .product-rating .reviews-count {
        color: var(--color-text-light);
        font-size: 0.75rem;
    }
    
    .add-to-cart-btn.in-cart {
        background-color: var(--color-success) !important;
    }
    
    .add-to-cart-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
    
    .no-products-message {
        grid-column: 1 / -1;
        text-align: center;
        padding: 4rem;
        color: var(--color-text-light);
        font-size: 1.125rem;
    }
    
    .no-products-message button {
        margin-top: 1rem;
    }
    
    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: translateY(10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .product-card {
        animation: fadeIn 0.3s ease;
    }
`;

document.head.appendChild(catalogStyles);

console.log('Catalog.js загружен!');
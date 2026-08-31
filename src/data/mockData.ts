import {
  CafeSettings,
  Station,
  TableZone,
  Staff,
  Ingredient,
  Dish,
  Order,
  PayoutRecord,
  SalesPoint,
  ItemBatch,
  ItemStock,
  ItemMovement
} from '../types';

export const initialSalesPoints: SalesPoint[] = [
  {
    id: 'point-delta',
    name: 'Кофе-точка Grab & Go (БЦ Дельта)',
    type: 'coffee_point',
    address: 'г. Москва, ул. Ленинская Слобода, 26, БЦ «Дельта» (1 этаж)',
    onlineReserveStrategy: 'immediate_deduct',
    defaultSafetyStock: 2,
    autoHideOutOfStockOnline: true,
    alertExpiryHours: 4
  },
  {
    id: 'point-flagship',
    name: 'Craft Grill & Coffee (Флагман Покровка)',
    type: 'cafe_bistro',
    address: 'г. Москва, ул. Большая Покровская, д. 14/2',
    onlineReserveStrategy: 'reserve_first',
    defaultSafetyStock: 1,
    autoHideOutOfStockOnline: true,
    alertExpiryHours: 4
  }
];

export const initialCafeSettings: CafeSettings = {
  id: 'cafe-craft-01',
  name: 'Craft Grill & Coffee Point',
  slogan: 'Спешелти кофе, сочный гриль, свежие сэндвичи и десерты',
  address: 'г. Москва, ул. Большая Покровская, д. 14/2',
  phone: '+7 (495) 789-32-10',
  workHours: 'Пн-Вс: 08:00 - 23:00',
  inn: '772839401923',
  ogrn: '321774600123891',
  bankAccount: '40802810938000012345',
  bik: '044525225',
  bankName: 'ПАО Сбербанк',
  payoutAccount: '40802810938000012345',
  agentName: 'ООО «Платформа Мобильного Заказа» (Агент)',
  agentInn: '7709845120',
  agentFeePercent: 5.0, // 5% fee
  agentFeeFixed: 0,
  autoStopListEnabled: true,
  currency: '₽',
  avgPrepTimesByCategory: {
    'Кофе & Напитки': 3,
    'Выпечка & Десерты': 2,
    'Сэндвичи & Еда': 3,
    'Завтраки & Ланчи': 4,
    'Шаурма': 7,
    'Гриль & Бургеры': 12,
    'Закуски': 6
  }
};

export const initialStations: Station[] = [
  {
    id: 'grill',
    name: 'Станция Гриль',
    iconName: 'Flame',
    description: 'Бургеры, мясо на углях, обжарка котлет и колбасок',
    color: 'from-orange-500 to-red-600'
  },
  {
    id: 'kitchen',
    name: 'Станция Шаурма & Закуски',
    iconName: 'UtensilsCrossed',
    description: 'Сборка и запекание шаурмы, фритюр, салаты',
    color: 'from-amber-500 to-yellow-600'
  },
  {
    id: 'bar',
    name: 'Бар & Напитки',
    iconName: 'Coffee',
    description: 'Кофе, лимонады, чай, холодные напитки',
    color: 'from-emerald-500 to-teal-600'
  },
  {
    id: 'pack',
    name: 'Упаковка & Выдача',
    iconName: 'PackageCheck',
    description: 'Комплектация заказов, чек, передача официанту/клиенту',
    color: 'from-blue-500 to-indigo-600'
  }
];

export const initialTables: TableZone[] = [
  { id: 'takeaway', number: 0, name: 'Самовывоз / У стойки', zone: 'Прилавок', isTakeaway: true },
  { id: 'tbl-1', number: 1, name: 'Стол №1 (У окна)', zone: 'Основной зал' },
  { id: 'tbl-2', number: 2, name: 'Стол №2 (У окна)', zone: 'Основной зал' },
  { id: 'tbl-3', number: 3, name: 'Стол №3 (Диваны)', zone: 'Основной зал' },
  { id: 'tbl-4', number: 4, name: 'Стол №4 (Диваны)', zone: 'Основной зал' },
  { id: 'tbl-5', number: 5, name: 'Стол №5 (Центр)', zone: 'Основной зал' },
  { id: 'tbl-6', number: 6, name: 'Стол №6 (Центр)', zone: 'Основной зал' },
  { id: 'tbl-7', number: 7, name: 'Стол №7 (Летняя веранда)', zone: 'Веранда' },
  { id: 'tbl-8', number: 8, name: 'Стол №8 (Летняя веранда)', zone: 'Веранда' }
];

export const initialStaff: Staff[] = [
  {
    id: 'staff-1',
    name: 'Алексей Смирнов',
    role: 'owner',
    phone: '+7 (916) 111-22-33',
    pin: '1234',
    active: true,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'staff-2',
    name: 'Дамир Хабибов',
    role: 'cook',
    stationId: 'grill',
    phone: '+7 (926) 222-33-44',
    pin: '2222',
    active: true,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'staff-3',
    name: 'Антон Волков',
    role: 'cook',
    stationId: 'kitchen',
    phone: '+7 (903) 333-44-55',
    pin: '3333',
    active: true,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'staff-4',
    name: 'Алина Романова',
    role: 'cook',
    stationId: 'bar',
    phone: '+7 (915) 444-55-66',
    pin: '4444',
    active: true,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'staff-5',
    name: 'Иван Кузнецов',
    role: 'waiter',
    stationId: 'pack',
    phone: '+7 (925) 555-66-77',
    pin: '5555',
    active: true,
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80'
  }
];

export const initialIngredients: Ingredient[] = [
  {
    id: 'ing-lavash',
    name: 'Лаваш тонкий армянский',
    unit: 'шт',
    currentStock: 140,
    minStockThreshold: 30,
    costPerUnit: 12.5,
    storageLocation: 'dry_storage',
    lastReplenishedAt: '2026-08-22T08:00:00Z'
  },
  {
    id: 'ing-chicken',
    name: 'Филе куриное маринованное',
    unit: 'г',
    currentStock: 12500, // 12.5 кг
    minStockThreshold: 3000,
    costPerUnit: 0.38, // 380 р/кг
    storageLocation: 'fridge_plus4',
    lastReplenishedAt: '2026-08-23T06:30:00Z'
  },
  {
    id: 'ing-beef-patty',
    name: 'Котлета из мраморной говядины (150г)',
    unit: 'шт',
    currentStock: 48,
    minStockThreshold: 15,
    costPerUnit: 145.0,
    storageLocation: 'freezer_minus18',
    lastReplenishedAt: '2026-08-22T10:00:00Z'
  },
  {
    id: 'ing-brioche',
    name: 'Булочка Бриошь карамелизованная',
    unit: 'шт',
    currentStock: 52,
    minStockThreshold: 15,
    costPerUnit: 28.0,
    storageLocation: 'dry_storage',
    lastReplenishedAt: '2026-08-23T07:00:00Z'
  },
  {
    id: 'ing-tomato',
    name: 'Помидоры свежие розовые',
    unit: 'г',
    currentStock: 6800,
    minStockThreshold: 1500,
    costPerUnit: 0.22, // 220 р/кг
    storageLocation: 'fridge_plus4',
    lastReplenishedAt: '2026-08-23T07:00:00Z'
  },
  {
    id: 'ing-cabbage',
    name: 'Капуста пекинская хрустящая',
    unit: 'г',
    currentStock: 8500,
    minStockThreshold: 2000,
    costPerUnit: 0.12, // 120 р/кг
    storageLocation: 'fridge_plus4',
    lastReplenishedAt: '2026-08-23T07:00:00Z'
  },
  {
    id: 'ing-pickles',
    name: 'Огурцы маринованные слайс',
    unit: 'г',
    currentStock: 4200,
    minStockThreshold: 1000,
    costPerUnit: 0.19, // 190 р/кг
    storageLocation: 'fridge_plus4',
    lastReplenishedAt: '2026-08-21T09:00:00Z'
  },
  {
    id: 'ing-garlic-sauce',
    name: 'Соус чесночный фирменный с травами',
    unit: 'г',
    currentStock: 5400,
    minStockThreshold: 1200,
    costPerUnit: 0.25,
    storageLocation: 'fridge_plus4',
    lastReplenishedAt: '2026-08-23T07:30:00Z'
  },
  {
    id: 'ing-cheese-mozzarella',
    name: 'Сыр Моцарелла тертый',
    unit: 'г',
    currentStock: 3900,
    minStockThreshold: 1000,
    costPerUnit: 0.55, // 550 р/кг
    storageLocation: 'fridge_plus4',
    lastReplenishedAt: '2026-08-22T08:30:00Z'
  },
  {
    id: 'ing-jalapeno',
    name: 'Перец Халапеньо маринованный',
    unit: 'г',
    currentStock: 2100,
    minStockThreshold: 500,
    costPerUnit: 0.35,
    storageLocation: 'fridge_plus4',
    lastReplenishedAt: '2026-08-20T10:00:00Z'
  },
  {
    id: 'ing-fries',
    name: 'Картофель фри замороженный (9 мм)',
    unit: 'г',
    currentStock: 18000, // 18 кг
    minStockThreshold: 4000,
    costPerUnit: 0.18,
    storageLocation: 'freezer_minus18',
    lastReplenishedAt: '2026-08-22T14:00:00Z'
  },
  {
    id: 'ing-coffee-beans',
    name: 'Кофе зерновой Arabica Specialty 100%',
    unit: 'г',
    currentStock: 4500,
    minStockThreshold: 1000,
    costPerUnit: 1.8, // 1800 р/кг
    storageLocation: 'bar_rack',
    lastReplenishedAt: '2026-08-21T11:00:00Z'
  },
  {
    id: 'ing-milk',
    name: 'Молоко пастеризованное 3.2%',
    unit: 'мл',
    currentStock: 14000, // 14 л
    minStockThreshold: 3000,
    costPerUnit: 0.085, // 85 р/л
    storageLocation: 'fridge_plus4',
    lastReplenishedAt: '2026-08-23T06:00:00Z'
  },
  {
    id: 'ing-syrup-caramel',
    name: 'Сироп Соленая Карамель',
    unit: 'мл',
    currentStock: 1800,
    minStockThreshold: 400,
    costPerUnit: 0.65,
    storageLocation: 'bar_rack',
    lastReplenishedAt: '2026-08-19T12:00:00Z'
  }
];

export const initialDishes: Dish[] = [
  {
    id: 'dish-cappuccino-s',
    name: 'Капучино S (250 мл)',
    category: 'Кофе & Напитки',
    image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=600&auto=format&fit=crop&q=80',
    price: 190,
    costPrice: 42,
    priceHistory: [{ price: 190, date: '2026-08-01', reason: 'Базовая цена стакана S' }],
    stationId: 'bar',
    description: 'Один шот спешелти эспрессо и шелковистая молочная пена. Учет ведется по готовым порциям/стаканам.',
    compositionSummary: 'Спешелти эспрессо, свежее молоко 3.2%',
    allergens: ['Лактоза'],
    portionWeightGrams: 250,
    calories: 110,
    proteins: 5,
    fats: 4.5,
    carbs: 8,
    accountingMode: 'unit_based',
    unit: 'стакан',
    sku: 'COF-CAP-S',
    pointId: 'point-delta',
    minStock: 15,
    safetyStock: 0,
    isAvailableOnline: true,
    isAvailableOffline: true,
    techCard: {
      recipeItems: [],
      preparationSteps: ['Приготовить эспрессо 18г', 'Взбить молоко до 65C', 'Влить в стакан 250 мл'],
      platingRequirements: 'Брендированный бумажный стакан 250 мл с крышкой.',
      shelfLifeHours: 0.5,
      storageCondition: 'Готовится непосредственно при отдаче.'
    },
    modifiers: [
      {
        id: 'mod-milk-s',
        name: 'Выбор молока',
        required: false,
        multiSelect: false,
        options: [
          { id: 'mlk-std', name: 'Обычное 3.2%', priceDelta: 0, isDefault: true },
          { id: 'mlk-oat', name: 'Овсяное Nemoloko (+50₽)', priceDelta: 50 },
          { id: 'mlk-coconut', name: 'Кокосовое (+50₽)', priceDelta: 50 }
        ]
      }
    ],
    isActive: true
  },
  {
    id: 'dish-cappuccino-m',
    name: 'Капучино M (350 мл)',
    category: 'Кофе & Напитки',
    image: 'https://images.unsplash.com/photo-1534778101976-62847782c213?w=600&auto=format&fit=crop&q=80',
    price: 240,
    costPrice: 55,
    priceHistory: [{ price: 240, date: '2026-08-01' }],
    stationId: 'bar',
    description: 'Двойной шот спешелти эспрессо из 100% арабики и нежная микропена.',
    compositionSummary: 'Эспрессо двойной, цельное молоко 3.2%',
    allergens: ['Лактоза'],
    portionWeightGrams: 350,
    calories: 145,
    proteins: 7,
    fats: 6,
    carbs: 11,
    accountingMode: 'unit_based',
    unit: 'стакан',
    sku: 'COF-CAP-M',
    pointId: 'point-delta',
    minStock: 20,
    safetyStock: 0,
    isAvailableOnline: true,
    isAvailableOffline: true,
    techCard: {
      recipeItems: [],
      preparationSteps: ['Двойной эспрессо 36г', 'Взбить 260 мл молока', 'Латте-арт в стакан 350 мл'],
      platingRequirements: 'Эко-стакан 350 мл с капхолдером.',
      shelfLifeHours: 0.5,
      storageCondition: 'Подача свежим.'
    },
    modifiers: [
      {
        id: 'mod-syrup',
        name: 'Сироп',
        required: false,
        multiSelect: false,
        options: [
          { id: 'syr-none', name: 'Без сиропа', priceDelta: 0, isDefault: true },
          { id: 'syr-caramel', name: 'Соленая карамель (+40₽)', priceDelta: 40 },
          { id: 'syr-vanilla', name: 'Мадагаскарская ваниль (+40₽)', priceDelta: 40 }
        ]
      }
    ],
    isActive: true
  },
  {
    id: 'dish-americano',
    name: 'Американо Классик (200 мл)',
    category: 'Кофе & Напитки',
    image: 'https://images.unsplash.com/photo-1551030173-122aabc4489c?w=600&auto=format&fit=crop&q=80',
    price: 170,
    costPrice: 28,
    priceHistory: [{ price: 170, date: '2026-08-01' }],
    stationId: 'bar',
    description: 'Двойной эспрессо, разбавленный горячей фильтрованной водой 92°C.',
    compositionSummary: 'Спешелти эспрессо, горячая вода',
    allergens: [],
    portionWeightGrams: 200,
    calories: 5,
    proteins: 0.2,
    fats: 0.1,
    carbs: 0.8,
    accountingMode: 'unit_based',
    unit: 'стакан',
    sku: 'COF-AME-200',
    pointId: 'point-delta',
    minStock: 10,
    safetyStock: 0,
    isAvailableOnline: true,
    isAvailableOffline: true,
    techCard: {
      recipeItems: [],
      preparationSteps: ['Налить 130 мл горячей воды 92C', 'Экстрагировать двойной эспрессо поверх воды'],
      platingRequirements: 'Стакан 250 мл.',
      shelfLifeHours: 0.5,
      storageCondition: 'Свежезаваренный.'
    },
    modifiers: [],
    isActive: true
  },
  {
    id: 'dish-filter-coffee',
    name: 'Фильтр-кофе Эфиопия Иргачефф (250 мл)',
    category: 'Кофе & Напитки',
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&auto=format&fit=crop&q=80',
    price: 210,
    costPrice: 45,
    priceHistory: [{ price: 210, date: '2026-08-01' }],
    stationId: 'bar',
    description: 'Батч-брю фильтр-кофе свежей обжарки. Ноты бергамота, черного чая и спелого персика.',
    compositionSummary: 'Фильтр-кофе свежей заварки в термосе Moccamaster',
    allergens: [],
    portionWeightGrams: 250,
    calories: 4,
    proteins: 0.3,
    fats: 0,
    carbs: 0.5,
    accountingMode: 'unit_based',
    unit: 'стакан',
    sku: 'COF-FLT-250',
    pointId: 'point-delta',
    minStock: 10,
    safetyStock: 0,
    isAvailableOnline: true,
    isAvailableOffline: true,
    techCard: {
      recipeItems: [],
      preparationSteps: ['Налить из термоса фильтр-кофе 250 мл', 'Подать с крышкой'],
      platingRequirements: 'Стакан 250 мл.',
      shelfLifeHours: 2,
      storageCondition: 'В термосе при 85°C.'
    },
    modifiers: [],
    isActive: true
  },
  {
    id: 'dish-croissant-almond',
    name: 'Круассан с миндальным кремом',
    category: 'Выпечка & Десерты',
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&auto=format&fit=crop&q=80',
    price: 220,
    costPrice: 85,
    priceHistory: [{ price: 220, date: '2026-08-01' }],
    stationId: 'bar',
    description: 'Французский слоеный круассан с начинкой из миндального франжипана и посыпкой лепестками.',
    compositionSummary: 'Слоеное тесто на сливочном масле 82.5%, миндальный крем, лепестки миндаля',
    allergens: ['Глютен', 'Лактоза', 'Орехи (миндаль)'],
    portionWeightGrams: 120,
    calories: 410,
    proteins: 8,
    fats: 22,
    carbs: 45,
    accountingMode: 'batch_ready',
    unit: 'шт',
    sku: 'BAK-CRO-ALM',
    pointId: 'point-delta',
    minStock: 4,
    safetyStock: 1,
    shelfLifeHours: 18,
    isFoodReadyToEat: true,
    isAvailableOnline: true,
    isAvailableOffline: true,
    techCard: {
      recipeItems: [],
      preparationSteps: ['Достать с витрины чистыми щипцами', 'По желанию гостя подогреть 15 сек в гриле'],
      platingRequirements: 'Пергаментный крафт-пакет или тарелочка.',
      shelfLifeHours: 18,
      storageCondition: 'Сухая закрытая витрина +20...+24°C.'
    },
    modifiers: [
      {
        id: 'mod-warm',
        name: 'Разогрев',
        required: false,
        multiSelect: false,
        options: [
          { id: 'w-no', name: 'Не греть', priceDelta: 0, isDefault: true },
          { id: 'w-yes', name: 'Подогреть', priceDelta: 0 }
        ]
      }
    ],
    isActive: true
  },
  {
    id: 'dish-sandwich-chicken',
    name: 'Сэндвич с цыпленком су-вид и песто',
    category: 'Сэндвичи & Еда',
    image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&auto=format&fit=crop&q=80',
    price: 340,
    costPrice: 135,
    priceHistory: [{ price: 340, date: '2026-08-01' }],
    stationId: 'kitchen',
    description: 'Чиабатта, нежное филе цыпленка су-вид, соус песто из базилика, спелые томаты и сыр моцарелла. Хранится в холодильной витрине.',
    compositionSummary: 'Хрустящая чиабатта, цыпленок су-вид, соус песто, моцарелла, томаты, салат руккола',
    allergens: ['Глютен', 'Лактоза', 'Орехи (кедр в песто)'],
    portionWeightGrams: 230,
    calories: 480,
    proteins: 26,
    fats: 19,
    carbs: 48,
    accountingMode: 'batch_ready',
    unit: 'шт',
    sku: 'RTE-SND-CHK',
    pointId: 'point-delta',
    minStock: 4,
    safetyStock: 2, // Страховой остаток 2 шт для офлайн гостей на точке
    shelfLifeHours: 24,
    isFoodReadyToEat: true,
    isAvailableOnline: true,
    isAvailableOffline: true,
    techCard: {
      recipeItems: [],
      preparationSteps: ['Достать готовый упакованный сэндвич из холодильной витрины +4°C', 'При заказе с подогревом: прогреть в гриле 90 сек'],
      platingRequirements: 'Индивидуальная крафтовая упаковка с окном + стикер со сроком годности.',
      shelfLifeHours: 24,
      storageCondition: 'Холодильная витрина +2...+6°C.'
    },
    modifiers: [
      {
        id: 'mod-toast',
        name: 'Подогреть на гриле',
        required: false,
        multiSelect: false,
        options: [
          { id: 't-yes', name: 'Да, поджарить до корочки', priceDelta: 0, isDefault: true },
          { id: 't-no', name: 'Оставить холодным', priceDelta: 0 }
        ]
      }
    ],
    isActive: true
  },
  {
    id: 'dish-cheesecake-ny',
    name: 'Чизкейк Нью-Йорк классический',
    category: 'Выпечка & Десерты',
    image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=600&auto=format&fit=crop&q=80',
    price: 260,
    costPrice: 90,
    priceHistory: [{ price: 260, date: '2026-08-01' }],
    stationId: 'bar',
    description: 'Плотный сливочный десерт на песочной основе из натурального крем-чиза с натуральной бурбонской ванилью.',
    compositionSummary: 'Сливочный сыр Cremette, песочное печенье, сливочное масло, сахар, ваниль',
    allergens: ['Глютен', 'Лактоза', 'Яйца'],
    portionWeightGrams: 140,
    calories: 420,
    proteins: 7,
    fats: 28,
    carbs: 35,
    accountingMode: 'batch_ready',
    unit: 'порция',
    sku: 'DES-CHK-NY',
    pointId: 'point-delta',
    minStock: 3,
    safetyStock: 1,
    shelfLifeHours: 36,
    isFoodReadyToEat: true,
    isAvailableOnline: true,
    isAvailableOffline: true,
    techCard: {
      recipeItems: [],
      preparationSteps: ['Достать охлажденный кусочек из кондитерской витрины', 'Уложить в десертный бокс'],
      platingRequirements: 'Крафт-бокс с прозрачной крышкой + деревянная десертная ложечка.',
      shelfLifeHours: 36,
      storageCondition: 'Кондитерская витрина +2...+6°C.'
    },
    modifiers: [
      {
        id: 'mod-berry',
        name: 'Топпинг',
        required: false,
        multiSelect: false,
        options: [
          { id: 'top-none', name: 'Без топпинга', priceDelta: 0, isDefault: true },
          { id: 'top-raspberry', name: 'Малиновый соус (+30₽)', priceDelta: 30 },
          { id: 'top-mango', name: 'Манго-маракуйя (+30₽)', priceDelta: 30 }
        ]
      }
    ],
    isActive: true
  },
  {
    id: 'dish-ready-breakfast',
    name: 'Готовый сытный завтрак (Омлет, бекон, тост)',
    category: 'Завтраки & Ланчи',
    image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600&auto=format&fit=crop&q=80',
    price: 380,
    costPrice: 140,
    priceHistory: [{ price: 380, date: '2026-08-01' }],
    stationId: 'kitchen',
    description: 'Готовый упакованный ланч-бокс с пышным омлетом, поджаренным беконом, черри и чесночным тостом.',
    compositionSummary: 'Омлет из фермерских яиц со сливками, бекон хрустящий, томаты черри, пшеничный тост',
    allergens: ['Яйца', 'Лактоза', 'Глютен'],
    portionWeightGrams: 280,
    calories: 520,
    proteins: 24,
    fats: 36,
    carbs: 22,
    accountingMode: 'batch_ready',
    unit: 'порция',
    sku: 'RTE-BRK-BOX',
    pointId: 'point-delta',
    minStock: 3,
    safetyStock: 1,
    shelfLifeHours: 14,
    isFoodReadyToEat: true,
    isAvailableOnline: true,
    isAvailableOffline: true,
    techCard: {
      recipeItems: [],
      preparationSteps: ['Достать ланч-бокс', 'Разогреть в СВЧ 60 сек перед выдачей (или выдать охлажденным)'],
      platingRequirements: 'Эко-бокс с приборами и салфеткой.',
      shelfLifeHours: 14,
      storageCondition: 'Холодильник +2...+4°C.'
    },
    modifiers: [
      {
        id: 'mod-brk-warm',
        name: 'Разогрев бокса',
        required: false,
        multiSelect: false,
        options: [
          { id: 'bw-yes', name: 'Разогреть горячим', priceDelta: 0, isDefault: true },
          { id: 'bw-no', name: 'Холодный с собой', priceDelta: 0 }
        ]
      }
    ],
    isActive: true
  },
  {
    id: 'dish-dessert-mango',
    name: 'Десерт «Манго-Маракуйя» в баночке',
    category: 'Выпечка & Десерты',
    image: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=600&auto=format&fit=crop&q=80',
    price: 280,
    costPrice: 95,
    priceHistory: [{ price: 280, date: '2026-08-01' }],
    stationId: 'bar',
    description: 'Нежный тропический мусс с кусочками спелого манго и желе из маракуйи в стеклянной баночке. Хранится в холодильной витрине.',
    compositionSummary: 'Пюре манго, пюре маракуйи, сливки 33%, желатин, кокосовый бисквит, мята',
    allergens: ['Лактоза'],
    portionWeightGrams: 150,
    calories: 290,
    proteins: 4,
    fats: 14,
    carbs: 36,
    accountingMode: 'batch_ready',
    unit: 'шт',
    sku: 'DES-MNG-JAR',
    pointId: 'point-delta',
    minStock: 4,
    safetyStock: 1,
    shelfLifeHours: 48,
    isFoodReadyToEat: true,
    isAvailableOnline: true,
    isAvailableOffline: true,
    techCard: {
      recipeItems: [],
      preparationSteps: ['Достать баночку десерта из кондитерской витрины +4°C', 'Приложить бамбуковую ложечку'],
      platingRequirements: 'Стеклянная баночка с фирменной наклейкой контроля вскрытия.',
      shelfLifeHours: 48,
      storageCondition: 'Витрина +2...+6°C.'
    },
    modifiers: [],
    isActive: true
  },
  {
    id: 'dish-salad-caesar-box',
    name: 'Салат Цезарь с цыпленком Grab & Go',
    category: 'Сэндвичи & Еда',
    image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=600&auto=format&fit=crop&q=80',
    price: 360,
    costPrice: 125,
    priceHistory: [{ price: 360, date: '2026-08-01' }],
    stationId: 'kitchen',
    description: 'Свежие листья романо, слайсы сочного цыпленка су-вид, томаты черри, пармезан, чесночные гренки и соус Цезарь в отдельной баночке.',
    compositionSummary: 'Листья салата Романо, филе цыпленка су-вид, сыр Пармезан, соус Цезарь, сухарики крутоны, томаты черри',
    allergens: ['Глютен', 'Лактоза', 'Рыба (анчоусы)', 'Яйца'],
    portionWeightGrams: 220,
    calories: 380,
    proteins: 28,
    fats: 22,
    carbs: 16,
    accountingMode: 'batch_ready',
    unit: 'шт',
    sku: 'RTE-SLD-CSR',
    pointId: 'point-delta',
    minStock: 4,
    safetyStock: 1,
    shelfLifeHours: 24,
    isFoodReadyToEat: true,
    isAvailableOnline: true,
    isAvailableOffline: true,
    techCard: {
      recipeItems: [],
      preparationSteps: ['Достать салат-бокс из холодильной витрины', 'Проверить герметичность крышки'],
      platingRequirements: 'Эко-бокс с прозрачной крышкой + вилка и салфетка.',
      shelfLifeHours: 24,
      storageCondition: 'Холодильник +2...+4°C.'
    },
    modifiers: [],
    isActive: true
  },
  {
    id: 'dish-orange-juice',
    name: 'Свежевыжатый сок Апельсин (330 мл)',
    category: 'Кофе & Напитки',
    image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=600&auto=format&fit=crop&q=80',
    price: 260,
    costPrice: 90,
    priceHistory: [{ price: 260, date: '2026-08-01' }],
    stationId: 'bar',
    description: '100% натуральный охлажденный фреш из сладких апельсинов в крафтовой бутылочке с опломбированной крышкой.',
    compositionSummary: '100% свежевыжатый сок апельсина без сахара и добавок',
    allergens: [],
    portionWeightGrams: 330,
    calories: 140,
    proteins: 2.5,
    fats: 0.5,
    carbs: 32,
    accountingMode: 'batch_ready',
    unit: 'бут',
    sku: 'DRK-ORG-330',
    pointId: 'point-delta',
    minStock: 5,
    safetyStock: 2,
    shelfLifeHours: 18,
    isFoodReadyToEat: true,
    isAvailableOnline: true,
    isAvailableOffline: true,
    techCard: {
      recipeItems: [],
      preparationSteps: ['Достать бутылочку фреша из витрины-холодильника', 'Подать с трубочкой'],
      platingRequirements: 'Бутылочка 330 мл с контролем первого вскрытия.',
      shelfLifeHours: 18,
      storageCondition: 'Холодильник +2...+5°C.'
    },
    modifiers: [],
    isActive: true
  },
  {
    id: 'dish-matcha-tonic',
    name: 'Матча-Тоник бутилированный (330 мл)',
    category: 'Кофе & Напитки',
    image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=600&auto=format&fit=crop&q=80',
    price: 290,
    costPrice: 95,
    priceHistory: [{ price: 290, date: '2026-08-01' }],
    stationId: 'bar',
    description: 'Освежающий крафтовый напиток на основе церемониального чая матча, тоника и сока юдзу.',
    compositionSummary: 'Чай матча церемониальный, премиальный тоник, сок юдзу, тростниковый сахар',
    allergens: [],
    portionWeightGrams: 330,
    calories: 95,
    proteins: 1,
    fats: 0,
    carbs: 22,
    accountingMode: 'batch_ready',
    unit: 'бут',
    sku: 'DRK-MTC-330',
    pointId: 'point-delta',
    minStock: 4,
    safetyStock: 1,
    shelfLifeHours: 72,
    isFoodReadyToEat: true,
    isAvailableOnline: true,
    isAvailableOffline: true,
    techCard: {
      recipeItems: [],
      preparationSteps: ['Охлажденную бутылочку встряхнуть перед подачей гостю'],
      platingRequirements: 'Стеклянная или ПЭТ бутылочка 330 мл.',
      shelfLifeHours: 72,
      storageCondition: 'Витрина +2...+6°C.'
    },
    modifiers: [],
    isActive: true
  },
  {
    id: 'dish-eclair-caramel',
    name: 'Эклеры с соленой карамелью (2 шт)',
    category: 'Выпечка & Десерты',
    image: 'https://images.unsplash.com/photo-1603532648955-039310d9ed75?w=600&auto=format&fit=crop&q=80',
    price: 240,
    costPrice: 80,
    priceHistory: [{ price: 240, date: '2026-08-01' }],
    stationId: 'bar',
    description: 'Заварные эклеры с нежным кремом патисьер и начинкой из тягучей соленой карамели под глянцевой глазурью.',
    compositionSummary: 'Заварное тесто, сливочный заварной крем, соленая карамель, шоколадная глазурь',
    allergens: ['Глютен', 'Лактоза', 'Яйца'],
    portionWeightGrams: 140,
    calories: 390,
    proteins: 6,
    fats: 20,
    carbs: 46,
    accountingMode: 'batch_ready',
    unit: 'упак',
    sku: 'DES-ECL-CRM',
    pointId: 'point-delta',
    minStock: 4,
    safetyStock: 1,
    shelfLifeHours: 36,
    isFoodReadyToEat: true,
    isAvailableOnline: true,
    isAvailableOffline: true,
    techCard: {
      recipeItems: [],
      preparationSteps: ['Достать коробочку с эклерами из кондитерской витрины'],
      platingRequirements: 'Крафт-коробочка с прозрачным окошком на 2 эклера.',
      shelfLifeHours: 36,
      storageCondition: 'Кондитерская витрина +2...+6°C.'
    },
    modifiers: [],
    isActive: true
  },
  {
    id: 'dish-yogurt-granola',
    name: 'Греческий йогурт с домашней гранолой',
    category: 'Завтраки & Ланчи',
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600&auto=format&fit=crop&q=80',
    price: 250,
    costPrice: 85,
    priceHistory: [{ price: 250, date: '2026-08-01' }],
    stationId: 'bar',
    description: 'Густой фермерский йогурт, хрустящая овсяно-ореховая гранола с медом и свежие ягоды черники в удобном стаканчике.',
    compositionSummary: 'Греческий йогурт 4%, запеченная овсяная гранола, миндаль, цветочный мед, черника',
    allergens: ['Лактоза', 'Орехи (миндаль)', 'Глютен'],
    portionWeightGrams: 200,
    calories: 310,
    proteins: 12,
    fats: 11,
    carbs: 40,
    accountingMode: 'batch_ready',
    unit: 'шт',
    sku: 'BRK-YOG-GRN',
    pointId: 'point-delta',
    minStock: 4,
    safetyStock: 1,
    shelfLifeHours: 24,
    isFoodReadyToEat: true,
    isAvailableOnline: true,
    isAvailableOffline: true,
    techCard: {
      recipeItems: [],
      preparationSteps: ['Достать стаканчик йогурта с гранолой', 'Приложить одноразовую ложечку'],
      platingRequirements: 'Стаканчик с топ-куполом для хрустящей гранолы.',
      shelfLifeHours: 24,
      storageCondition: 'Холодильник +2...+4°C.'
    },
    modifiers: [],
    isActive: true
  },
  {
    id: 'dish-shw-classic',
    name: 'Шаурма Классическая с сочной курицей',
    category: 'Шаурма',
    image: 'https://images.unsplash.com/photo-1561651823-34feb02250e4?w=600&auto=format&fit=crop&q=80',
    price: 360,
    costPrice: 135,
    priceHistory: [
      { price: 340, date: '2026-06-01', reason: 'Базовая цена запуска' },
      { price: 360, date: '2026-08-01', reason: 'Корректировка себестоимости филе' }
    ],
    stationId: 'kitchen',
    description: 'Хрустящий лаваш, сочное куриное филе на гриле, свежие томаты, пекинская капуста, огурчики и фирменный чесночный соус. Учет по сырью и ТТК.',
    compositionSummary: 'Лаваш, курица гриль, томаты, пекинская капуста, огурцы маринованные, фирменный чесночный соус',
    allergens: ['Глютен', 'Лактоза (в соусе)'],
    portionWeightGrams: 380,
    calories: 590,
    proteins: 34,
    fats: 22,
    carbs: 64,
    accountingMode: 'recipe_based',
    unit: 'порция',
    sku: 'KCH-SHW-CLS',
    pointId: 'point-flagship',
    minStock: 5,
    safetyStock: 0,
    isAvailableOnline: true,
    isAvailableOffline: true,
    techCard: {
      recipeItems: [
        { ingredientId: 'ing-lavash', ingredientName: 'Лаваш тонкий', grossWeight: 1, netWeight: 1, wastePercent: 0, unit: 'шт' },
        { ingredientId: 'ing-chicken', ingredientName: 'Филе куриное', grossWeight: 160, netWeight: 140, wastePercent: 12.5, unit: 'г' },
        { ingredientId: 'ing-tomato', ingredientName: 'Помидоры свежие', grossWeight: 55, netWeight: 50, wastePercent: 9.0, unit: 'г' },
        { ingredientId: 'ing-cabbage', ingredientName: 'Капуста пекинская', grossWeight: 60, netWeight: 50, wastePercent: 16.6, unit: 'г' },
        { ingredientId: 'ing-pickles', ingredientName: 'Огурцы маринованные', grossWeight: 40, netWeight: 40, wastePercent: 0, unit: 'г' },
        { ingredientId: 'ing-garlic-sauce', ingredientName: 'Чесночный соус', grossWeight: 60, netWeight: 60, wastePercent: 0, unit: 'г' }
      ],
      preparationSteps: [
        'Развернуть лист лаваша на рабочей поверхности стола сборки.',
        'Равномерно нанести 40 г чесночного соуса по центру листа.',
        'Выложить шинкованную пекинскую капусту и слайсы томатов с огурцами.',
        'Добавить горячее куриное филе прямо с вертела/гриля (140 г нетто).',
        'Полить оставшимися 20 г соуса.',
        'Плотно завернуть конвертом, обжать края.',
        'Запекать в прижимном контактном гриле при 220°C в течение 90 секунд до хрустящей золотистой корочки.'
      ],
      platingRequirements: 'Упаковать в фирменный пергаментный карман, поместить в крафт-пакет салфетками.',
      shelfLifeHours: 1,
      storageCondition: 'В тепловом шкафу при температуре не ниже +65°C не более 20 минут.'
    },
    modifiers: [
      {
        id: 'mod-spice',
        name: 'Острота',
        required: false,
        multiSelect: false,
        options: [
          { id: 'sp-normal', name: 'Обычная (не острая)', priceDelta: 0, isDefault: true },
          { id: 'sp-jalapeno', name: 'Добавить Халапеньо (+25г)', priceDelta: 40, ingredientDeductions: [{ ingredientId: 'ing-jalapeno', amount: 25 }] }
        ]
      },
      {
        id: 'mod-addons',
        name: 'Дополнительно в шаурму',
        required: false,
        multiSelect: true,
        options: [
          { id: 'ad-cheese', name: 'Двойной сыр Моцарелла (+40г)', priceDelta: 60, ingredientDeductions: [{ ingredientId: 'ing-cheese-mozzarella', amount: 40 }] },
          { id: 'ad-meat', name: 'Двойная курица (+60г)', priceDelta: 90, ingredientDeductions: [{ ingredientId: 'ing-chicken', amount: 65 }] }
        ]
      }
    ],
    isActive: true
  },
  {
    id: 'dish-shw-cheese',
    name: 'Шаурма Сырный Взрыв (4 Сыра)',
    category: 'Шаурма',
    image: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600&auto=format&fit=crop&q=80',
    price: 430,
    costPrice: 165,
    priceHistory: [{ price: 430, date: '2026-07-01' }],
    stationId: 'kitchen',
    description: 'Максимум тягучего сыра моцарелла, куриное филе, томаты, сырный крем и хрустящий поджаренный лаваш.',
    compositionSummary: 'Лаваш, курица гриль, моцарелла, сырный соус, томаты',
    allergens: ['Глютен', 'Лактоза'],
    portionWeightGrams: 410,
    calories: 720,
    proteins: 41,
    fats: 32,
    carbs: 60,
    accountingMode: 'recipe_based',
    unit: 'порция',
    sku: 'KCH-SHW-CHS',
    pointId: 'point-flagship',
    minStock: 5,
    safetyStock: 0,
    isAvailableOnline: true,
    isAvailableOffline: true,
    techCard: {
      recipeItems: [
        { ingredientId: 'ing-lavash', ingredientName: 'Лаваш тонкий', grossWeight: 1, netWeight: 1, wastePercent: 0, unit: 'шт' },
        { ingredientId: 'ing-chicken', ingredientName: 'Филе куриное', grossWeight: 150, netWeight: 130, wastePercent: 13, unit: 'г' },
        { ingredientId: 'ing-cheese-mozzarella', ingredientName: 'Сыр Моцарелла', grossWeight: 90, netWeight: 90, wastePercent: 0, unit: 'г' },
        { ingredientId: 'ing-tomato', ingredientName: 'Помидоры', grossWeight: 45, netWeight: 40, wastePercent: 11, unit: 'г' },
        { ingredientId: 'ing-garlic-sauce', ingredientName: 'Соус', grossWeight: 50, netWeight: 50, wastePercent: 0, unit: 'г' }
      ],
      preparationSteps: [
        'Лаваш смазать соусом, выложить 45 г сыра.',
        'Добавить горячую курицу, томаты и еще 45 г моцареллы поверх мяса.',
        'Завернуть и прогревать в гриле 2 минуты до полного расплавления сыра.'
      ],
      platingRequirements: 'Подается горячей в фирменном крафт-конверте.',
      shelfLifeHours: 1,
      storageCondition: 'Не подлежит хранению после остывания.'
    },
    modifiers: [],
    isActive: true
  },
  {
    id: 'dish-burger-angus',
    name: 'Крафт-Бургер Black Angus',
    category: 'Гриль & Бургеры',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
    price: 490,
    costPrice: 195,
    priceHistory: [{ price: 490, date: '2026-06-01' }],
    stationId: 'grill',
    description: 'Сочная котлета из мраморной говядины medium-well, карамелизованная булочка бриошь, сыр моцарелла, маринованные огурчики и соус BBQ.',
    compositionSummary: 'Булочка Бриошь, котлета говяжья 150г, сыр моцарелла, томаты, огурцы маринованные, соус чесночно-перечный',
    allergens: ['Глютен', 'Лактоза', 'Кунжут'],
    portionWeightGrams: 350,
    calories: 680,
    proteins: 38,
    fats: 36,
    carbs: 48,
    accountingMode: 'recipe_based',
    unit: 'порция',
    sku: 'GRL-BGR-ANG',
    pointId: 'point-flagship',
    minStock: 5,
    safetyStock: 0,
    isAvailableOnline: true,
    isAvailableOffline: true,
    techCard: {
      recipeItems: [
        { ingredientId: 'ing-beef-patty', ingredientName: 'Котлета говяжья 150г', grossWeight: 1, netWeight: 1, wastePercent: 0, unit: 'шт' },
        { ingredientId: 'ing-brioche', ingredientName: 'Булочка Бриошь', grossWeight: 1, netWeight: 1, wastePercent: 0, unit: 'шт' },
        { ingredientId: 'ing-cheese-mozzarella', ingredientName: 'Сыр Моцарелла', grossWeight: 40, netWeight: 40, wastePercent: 0, unit: 'г' },
        { ingredientId: 'ing-pickles', ingredientName: 'Огурцы маринованные', grossWeight: 30, netWeight: 30, wastePercent: 0, unit: 'г' },
        { ingredientId: 'ing-tomato', ingredientName: 'Томаты свежие', grossWeight: 40, netWeight: 35, wastePercent: 12.5, unit: 'г' },
        { ingredientId: 'ing-garlic-sauce', ingredientName: 'Соус', grossWeight: 35, netWeight: 35, wastePercent: 0, unit: 'г' }
      ],
      preparationSteps: [
        'Обжарить котлету на открытом гриле по 2.5 мин с каждой стороны.',
        'Положить слайс сыра на котлету за 40 сек до готовности для расплавления.',
        'Карамелизовать половинки булочки бриошь на сливочном масле на плоском гриле.',
        'Собрать бургер: нижняя булочка -> соус -> огурчики -> котлета с сыром -> томат -> соус -> верхняя булочка.'
      ],
      platingRequirements: 'Скрепить бамбуковой шпажкой, уложить в брендированный картонный бокс.',
      shelfLifeHours: 1,
      storageCondition: '+65°C в тепловой витрине.'
    },
    modifiers: [],
    isActive: true
  },
  {
    id: 'dish-fries',
    name: 'Картофель Фри хрустящий',
    category: 'Закуски',
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&auto=format&fit=crop&q=80',
    price: 190,
    costPrice: 48,
    priceHistory: [{ price: 190, date: '2026-06-01' }],
    stationId: 'kitchen',
    description: 'Золотистый картофель фри с морской солью и чесночным соусом.',
    compositionSummary: 'Картофель фри, растительное масло для фритюра, соль морская, соус чесночный',
    allergens: ['Лактоза (в соусе)'],
    portionWeightGrams: 160,
    calories: 340,
    proteins: 4,
    fats: 16,
    carbs: 45,
    accountingMode: 'recipe_based',
    unit: 'порция',
    sku: 'SNK-FRS-160',
    pointId: 'point-flagship',
    minStock: 10,
    safetyStock: 0,
    isAvailableOnline: true,
    isAvailableOffline: true,
    techCard: {
      recipeItems: [
        { ingredientId: 'ing-fries', ingredientName: 'Картофель фри заморозка', grossWeight: 170, netWeight: 150, wastePercent: 11.7, unit: 'г' },
        { ingredientId: 'ing-garlic-sauce', ingredientName: 'Соус фирменный', grossWeight: 30, netWeight: 30, wastePercent: 0, unit: 'г' }
      ],
      preparationSteps: [
        'Погрузить 170 г замороженного картофеля во фритюрницу при 175°C на 3.5 минуты.',
        'Дать стечь маслу в течение 20 секунд.',
        'Посолить 2 г морской соли и перемешать.',
        'Подать в стаканчике для фри вместе с соусником 30г.'
      ],
      platingRequirements: 'Картонный рожок с порционным соусом.',
      shelfLifeHours: 0.5,
      storageCondition: 'Подавать немедленно после приготовления.'
    },
    modifiers: [],
    isActive: true
  }
];

// Initial Item Batches for batch_ready (Food & Grab-and-Go items)
const todayStr = new Date().toISOString().split('T')[0];
const nowTs = new Date();

export const initialItemBatches: ItemBatch[] = [
  {
    id: 'batch-cr-01',
    itemId: 'dish-croissant-almond',
    itemName: 'Круассан с миндальным кремом',
    pointId: 'point-delta',
    acceptedAt: `${todayStr}T07:30:00Z`,
    quantityReceived: 10,
    quantityLeft: 6,
    expiresAt: new Date(nowTs.getTime() + 10 * 3600 * 1000).toISOString(),
    status: 'active',
    comment: 'Утренняя свежая выпечка из пекарни «Французский Багет»',
    supplierCostPerUnit: 85
  },
  {
    id: 'batch-sw-01',
    itemId: 'dish-sandwich-chicken',
    itemName: 'Сэндвич с цыпленком су-вид и песто',
    pointId: 'point-delta',
    acceptedAt: `${todayStr}T06:30:00Z`,
    quantityReceived: 8,
    quantityLeft: 2,
    // Expiring in ~2.5 hours -> expiring_soon!
    expiresAt: new Date(nowTs.getTime() + 2.5 * 3600 * 1000).toISOString(),
    status: 'expiring_soon',
    comment: 'Партия №1 витрина охлаждаемая +4°C (Продать в первую очередь по FIFO)',
    supplierCostPerUnit: 135
  },
  {
    id: 'batch-sw-02',
    itemId: 'dish-sandwich-chicken',
    itemName: 'Сэндвич с цыпленком су-вид и песто',
    pointId: 'point-delta',
    acceptedAt: `${todayStr}T11:00:00Z`,
    quantityReceived: 10,
    quantityLeft: 10,
    expiresAt: new Date(nowTs.getTime() + 22 * 3600 * 1000).toISOString(),
    status: 'active',
    comment: 'Партия №2 дневная довозка с центральной фабрики-кухни',
    supplierCostPerUnit: 135
  },
  {
    id: 'batch-ck-01',
    itemId: 'dish-cheesecake-ny',
    itemName: 'Чизкейк Нью-Йорк классический',
    pointId: 'point-delta',
    acceptedAt: `${todayStr}T08:00:00Z`,
    quantityReceived: 12,
    quantityLeft: 7,
    expiresAt: new Date(nowTs.getTime() + 30 * 3600 * 1000).toISOString(),
    status: 'active',
    comment: 'Нарезанный торт 12 порций, кондитерская «Сладкий Час»',
    supplierCostPerUnit: 90
  },
  {
    id: 'batch-br-01',
    itemId: 'dish-ready-breakfast',
    itemName: 'Готовый сытный завтрак (Омлет, бекон, тост)',
    pointId: 'point-delta',
    acceptedAt: `${todayStr}T07:15:00Z`,
    quantityReceived: 6,
    quantityLeft: 3,
    expiresAt: new Date(nowTs.getTime() + 8 * 3600 * 1000).toISOString(),
    status: 'active',
    comment: 'Утренние ланч-боксы, готовые к быстрому разогреву',
    supplierCostPerUnit: 140
  },
  {
    id: 'batch-mng-01',
    itemId: 'dish-dessert-mango',
    itemName: 'Десерт «Манго-Маракуйя» в баночке',
    pointId: 'point-delta',
    acceptedAt: `${todayStr}T08:30:00Z`,
    quantityReceived: 8,
    quantityLeft: 8,
    expiresAt: new Date(nowTs.getTime() + 42 * 3600 * 1000).toISOString(),
    status: 'active',
    comment: 'Свежая партия десертов в баночках от кондитерской',
    supplierCostPerUnit: 95
  },
  {
    id: 'batch-csr-01',
    itemId: 'dish-salad-caesar-box',
    itemName: 'Салат Цезарь с цыпленком Grab & Go',
    pointId: 'point-delta',
    acceptedAt: `${todayStr}T07:45:00Z`,
    quantityReceived: 6,
    quantityLeft: 5,
    expiresAt: new Date(nowTs.getTime() + 18 * 3600 * 1000).toISOString(),
    status: 'active',
    comment: 'Салат-боксы с фабрики-кухни',
    supplierCostPerUnit: 125
  },
  {
    id: 'batch-org-01',
    itemId: 'dish-orange-juice',
    itemName: 'Свежевыжатый сок Апельсин (330 мл)',
    pointId: 'point-delta',
    acceptedAt: `${todayStr}T09:00:00Z`,
    quantityReceived: 10,
    quantityLeft: 9,
    expiresAt: new Date(nowTs.getTime() + 15 * 3600 * 1000).toISOString(),
    status: 'active',
    comment: 'Утренний свежий отжим фреш-бара',
    supplierCostPerUnit: 90
  },
  {
    id: 'batch-mtc-01',
    itemId: 'dish-matcha-tonic',
    itemName: 'Матча-Тоник бутилированный (330 мл)',
    pointId: 'point-delta',
    acceptedAt: `${todayStr}T08:00:00Z`,
    quantityReceived: 12,
    quantityLeft: 10,
    expiresAt: new Date(nowTs.getTime() + 68 * 3600 * 1000).toISOString(),
    status: 'active',
    comment: 'Крафтовый розлив бутилированной матчи',
    supplierCostPerUnit: 95
  },
  {
    id: 'batch-ecl-01',
    itemId: 'dish-eclair-caramel',
    itemName: 'Эклеры с соленой карамелью (2 шт)',
    pointId: 'point-delta',
    acceptedAt: `${todayStr}T08:15:00Z`,
    quantityReceived: 6,
    quantityLeft: 4,
    expiresAt: new Date(nowTs.getTime() + 32 * 3600 * 1000).toISOString(),
    status: 'active',
    comment: 'Кондитерский цех, эклеры в крафт-упаковке',
    supplierCostPerUnit: 80
  },
  {
    id: 'batch-yog-01',
    itemId: 'dish-yogurt-granola',
    itemName: 'Греческий йогурт с домашней гранолой',
    pointId: 'point-delta',
    acceptedAt: `${todayStr}T07:30:00Z`,
    quantityReceived: 8,
    quantityLeft: 6,
    expiresAt: new Date(nowTs.getTime() + 20 * 3600 * 1000).toISOString(),
    status: 'active',
    comment: 'Утренняя партия фермерских йогуртов',
    supplierCostPerUnit: 85
  }
];

// Initial Point Item Stocks (Physical, Reserved, Safety, Available)
export const initialItemStocks: Record<string, ItemStock> = {
  'dish-cappuccino-s': {
    itemId: 'dish-cappuccino-s',
    pointId: 'point-delta',
    physicalStock: 45,
    reservedStock: 0,
    safetyStock: 0,
    availableStock: 45,
    minStock: 15,
    updatedAt: new Date().toISOString()
  },
  'dish-cappuccino-m': {
    itemId: 'dish-cappuccino-m',
    pointId: 'point-delta',
    physicalStock: 60,
    reservedStock: 0,
    safetyStock: 0,
    availableStock: 60,
    minStock: 20,
    updatedAt: new Date().toISOString()
  },
  'dish-americano': {
    itemId: 'dish-americano',
    pointId: 'point-delta',
    physicalStock: 30,
    reservedStock: 0,
    safetyStock: 0,
    availableStock: 30,
    minStock: 10,
    updatedAt: new Date().toISOString()
  },
  'dish-filter-coffee': {
    itemId: 'dish-filter-coffee',
    pointId: 'point-delta',
    physicalStock: 18,
    reservedStock: 0,
    safetyStock: 0,
    availableStock: 18,
    minStock: 10,
    updatedAt: new Date().toISOString()
  },
  'dish-croissant-almond': {
    itemId: 'dish-croissant-almond',
    pointId: 'point-delta',
    physicalStock: 6,
    reservedStock: 0,
    safetyStock: 1, // 1 шт резерв для офлайн витрины
    availableStock: 5, // 6 - 0 - 1 = 5
    minStock: 4,
    updatedAt: new Date().toISOString()
  },
  'dish-sandwich-chicken': {
    itemId: 'dish-sandwich-chicken',
    pointId: 'point-delta',
    physicalStock: 12, // 2 (batch-sw-01) + 10 (batch-sw-02)
    reservedStock: 0,
    safetyStock: 2, // 2 шт резерв для офлайн витрины
    availableStock: 10, // 12 - 0 - 2 = 10
    minStock: 4,
    updatedAt: new Date().toISOString()
  },
  'dish-cheesecake-ny': {
    itemId: 'dish-cheesecake-ny',
    pointId: 'point-delta',
    physicalStock: 7,
    reservedStock: 0,
    safetyStock: 1,
    availableStock: 6, // 7 - 0 - 1 = 6
    minStock: 3,
    updatedAt: new Date().toISOString()
  },
  'dish-ready-breakfast': {
    itemId: 'dish-ready-breakfast',
    pointId: 'point-delta',
    physicalStock: 3,
    reservedStock: 0,
    safetyStock: 1,
    availableStock: 2, // 3 - 0 - 1 = 2
    minStock: 3,
    updatedAt: new Date().toISOString()
  },
  'dish-dessert-mango': {
    itemId: 'dish-dessert-mango',
    pointId: 'point-delta',
    physicalStock: 8,
    reservedStock: 0,
    safetyStock: 1,
    availableStock: 7,
    minStock: 4,
    updatedAt: new Date().toISOString()
  },
  'dish-salad-caesar-box': {
    itemId: 'dish-salad-caesar-box',
    pointId: 'point-delta',
    physicalStock: 5,
    reservedStock: 0,
    safetyStock: 1,
    availableStock: 4,
    minStock: 4,
    updatedAt: new Date().toISOString()
  },
  'dish-orange-juice': {
    itemId: 'dish-orange-juice',
    pointId: 'point-delta',
    physicalStock: 9,
    reservedStock: 0,
    safetyStock: 2,
    availableStock: 7,
    minStock: 5,
    updatedAt: new Date().toISOString()
  },
  'dish-matcha-tonic': {
    itemId: 'dish-matcha-tonic',
    pointId: 'point-delta',
    physicalStock: 10,
    reservedStock: 0,
    safetyStock: 1,
    availableStock: 9,
    minStock: 4,
    updatedAt: new Date().toISOString()
  },
  'dish-eclair-caramel': {
    itemId: 'dish-eclair-caramel',
    pointId: 'point-delta',
    physicalStock: 4,
    reservedStock: 0,
    safetyStock: 1,
    availableStock: 3,
    minStock: 4,
    updatedAt: new Date().toISOString()
  },
  'dish-yogurt-granola': {
    itemId: 'dish-yogurt-granola',
    pointId: 'point-delta',
    physicalStock: 6,
    reservedStock: 0,
    safetyStock: 1,
    availableStock: 5,
    minStock: 4,
    updatedAt: new Date().toISOString()
  }
};

// Initial Item Movements Journal
export const initialItemMovements: ItemMovement[] = [
  {
    id: 'mov-item-01',
    itemId: 'dish-sandwich-chicken',
    itemName: 'Сэндвич с цыпленком су-вид и песто',
    batchId: 'batch-sw-01',
    pointId: 'point-delta',
    type: 'acceptance',
    quantity: 8,
    stockBefore: 0,
    stockAfter: 8,
    source: 'manual',
    employeeName: 'Алина Романова',
    reason: 'Приемка утренней партии готовой еды',
    createdAt: `${todayStr}T06:30:00Z`
  },
  {
    id: 'mov-item-02',
    itemId: 'dish-croissant-almond',
    itemName: 'Круассан с миндальным кремом',
    batchId: 'batch-cr-01',
    pointId: 'point-delta',
    type: 'acceptance',
    quantity: 10,
    stockBefore: 0,
    stockAfter: 10,
    source: 'manual',
    employeeName: 'Алина Романова',
    reason: 'Приемка выпечки от поставщика',
    createdAt: `${todayStr}T07:30:00Z`
  },
  {
    id: 'mov-item-03',
    itemId: 'dish-cappuccino-m',
    itemName: 'Капучино M (350 мл)',
    pointId: 'point-delta',
    type: 'online_writeoff',
    quantity: 1,
    stockBefore: 61,
    stockAfter: 60,
    source: 'online',
    sourceEntityType: 'order',
    sourceEntityId: 'ord-101',
    employeeName: 'Система (Онлайн-заказ)',
    reason: 'Списание по онлайн-заказу #101',
    createdAt: `${todayStr}T08:15:00Z`
  },
  {
    id: 'mov-item-04',
    itemId: 'dish-sandwich-chicken',
    itemName: 'Сэндвич с цыпленком су-вид и песто',
    batchId: 'batch-sw-01',
    pointId: 'point-delta',
    type: 'online_writeoff',
    quantity: 2,
    stockBefore: 8,
    stockAfter: 6,
    source: 'online',
    sourceEntityType: 'order',
    sourceEntityId: 'ord-102',
    employeeName: 'Система (Онлайн-заказ)',
    reason: 'Списание по онлайн-заказу #102 (FIFO batch-sw-01)',
    createdAt: `${todayStr}T08:45:00Z`
  },
  {
    id: 'mov-item-05',
    itemId: 'dish-sandwich-chicken',
    itemName: 'Сэндвич с цыпленком су-вид и песто',
    batchId: 'batch-sw-02',
    pointId: 'point-delta',
    type: 'acceptance',
    quantity: 10,
    stockBefore: 6,
    stockAfter: 16,
    source: 'manual',
    employeeName: 'Алексей Смирнов',
    reason: 'Дневная поставка партии №2',
    createdAt: `${todayStr}T11:00:00Z`
  }
];

export const initialOrders: Order[] = [
  {
    id: 'ord-101',
    orderNumber: 101,
    cafeId: 'cafe-craft-01',
    clientName: 'Михаил К.',
    clientPhone: '+7 (903) 123-45-67',
    tableId: 'tbl-3',
    tableName: 'Стол №3 (Диваны)',
    isTakeaway: false,
    items: [
      {
        id: 'item-101-1',
        dishId: 'dish-shw-classic',
        name: 'Шаурма Классическая с сочной курицей',
        price: 400,
        quantity: 1,
        stationId: 'kitchen',
        itemStatus: 'cooking',
        modifiers: [
          { groupId: 'mod-spice', groupName: 'Острота', optionId: 'sp-jalapeno', optionName: 'Добавить Халапеньо (+25г)', priceDelta: 40 }
        ],
        comment: 'Посильнее поджарить лаваш, пожалуйста',
        allergens: ['Глютен', 'Лактоза (в соусе)']
      },
      {
        id: 'item-101-2',
        dishId: 'dish-cappuccino-xl',
        name: 'Капучино XL (350 мл)',
        price: 280,
        quantity: 1,
        stationId: 'bar',
        itemStatus: 'ready',
        modifiers: [
          { groupId: 'mod-syrup', groupName: 'Сироп', optionId: 'syr-caramel', optionName: 'Соленая карамель (+20 мл)', priceDelta: 40 }
        ],
        allergens: ['Лактоза'],
        readyAt: '2026-08-23T10:04:00Z'
      }
    ],
    totalAmount: 680,
    cogsAmount: 182, // Food cost
    agentFeeAmount: 34, // 5% of 680
    netCafeAmount: 646,
    status: 'cooking',
    paymentMethod: 'sbp',
    paymentStatus: 'paid',
    createdAt: '2026-08-23T09:58:00Z',
    acceptedAt: '2026-08-23T09:59:15Z',
    cookingStartedAt: '2026-08-23T10:00:00Z',
    prepEstimatedMinutes: 8,
    auditLog: [
      { timestamp: '2026-08-23T09:58:00Z', actorName: 'Клиент (PWA QR)', role: 'client', action: 'Оформление и онлайн-оплата заказа через СБП' },
      { timestamp: '2026-08-23T09:59:15Z', actorName: 'Антон Волков', role: 'cook', action: 'Заказ принят в работу станцией Кухня' },
      { timestamp: '2026-08-23T10:04:00Z', actorName: 'Алина Романова', role: 'cook', action: 'Позиция «Капучино XL» готова на баре' }
    ]
  },
  {
    id: 'ord-102',
    orderNumber: 102,
    cafeId: 'cafe-craft-01',
    clientName: 'Екатерина В.',
    clientPhone: '+7 (916) 987-65-43',
    tableId: 'takeaway',
    tableName: 'Самовывоз / У стойки',
    isTakeaway: true,
    items: [
      {
        id: 'item-102-1',
        dishId: 'dish-burger-angus',
        name: 'Крафт-Бургер Black Angus',
        price: 490,
        quantity: 1,
        stationId: 'grill',
        itemStatus: 'ready',
        modifiers: [
          { groupId: 'mod-patty', groupName: 'Котлета', optionId: 'patty-1', optionName: 'Одинарная (150г)', priceDelta: 0 }
        ],
        allergens: ['Глютен', 'Лактоза', 'Кунжут'],
        readyAt: '2026-08-23T10:02:00Z'
      },
      {
        id: 'item-102-2',
        dishId: 'dish-fries',
        name: 'Картофель Фри хрустящий',
        price: 190,
        quantity: 1,
        stationId: 'kitchen',
        itemStatus: 'ready',
        modifiers: [],
        allergens: ['Лактоза (в соусе)'],
        readyAt: '2026-08-23T10:02:00Z'
      }
    ],
    totalAmount: 680,
    cogsAmount: 235,
    agentFeeAmount: 34,
    netCafeAmount: 646,
    status: 'ready',
    paymentMethod: 'card_online',
    paymentStatus: 'paid',
    createdAt: '2026-08-23T09:48:00Z',
    acceptedAt: '2026-08-23T09:49:00Z',
    cookingStartedAt: '2026-08-23T09:50:00Z',
    readyAt: '2026-08-23T10:02:00Z',
    prepEstimatedMinutes: 12,
    auditLog: [
      { timestamp: '2026-08-23T09:48:00Z', actorName: 'Клиент (PWA QR)', role: 'client', action: 'Оформление самовывоза' },
      { timestamp: '2026-08-23T09:49:00Z', actorName: 'Дамир Хабибов', role: 'cook', action: 'Принят в работу на гриле' },
      { timestamp: '2026-08-23T10:02:00Z', actorName: 'Дамир Хабибов', role: 'cook', action: 'Все позиции готовы, заказ передан в зону выдачи' }
    ]
  },
  {
    id: 'ord-103',
    orderNumber: 103,
    cafeId: 'cafe-craft-01',
    clientName: 'Сергей Т.',
    clientPhone: '+7 (925) 333-11-22',
    tableId: 'tbl-1',
    tableName: 'Стол №1 (У окна)',
    isTakeaway: false,
    items: [
      {
        id: 'item-103-1',
        dishId: 'dish-shw-cheese',
        name: 'Шаурма Сырный Взрыв (4 Сыра)',
        price: 430,
        quantity: 2,
        stationId: 'kitchen',
        itemStatus: 'pending',
        modifiers: [],
        allergens: ['Глютен', 'Лактоза']
      }
    ],
    totalAmount: 860,
    cogsAmount: 260,
    agentFeeAmount: 43,
    netCafeAmount: 817,
    status: 'new',
    paymentMethod: 'sbp',
    paymentStatus: 'paid',
    createdAt: '2026-08-23T10:04:30Z',
    prepEstimatedMinutes: 7,
    auditLog: [
      { timestamp: '2026-08-23T10:04:30Z', actorName: 'Клиент (PWA QR)', role: 'client', action: 'Создан новый заказ со стола №1' }
    ]
  },
  // Completed historic orders for realistic analytics & agent calculations
  {
    id: 'ord-99',
    orderNumber: 99,
    cafeId: 'cafe-craft-01',
    clientName: 'Артем Д.',
    clientPhone: '+7 (977) 123-00-11',
    tableId: 'tbl-5',
    tableName: 'Стол №5 (Центр)',
    isTakeaway: false,
    items: [
      {
        id: 'item-99-1',
        dishId: 'dish-burger-angus',
        name: 'Крафт-Бургер Black Angus',
        price: 490,
        quantity: 2,
        stationId: 'grill',
        itemStatus: 'ready',
        modifiers: [],
        allergens: ['Глютен', 'Лактоза']
      },
      {
        id: 'item-99-2',
        dishId: 'dish-cappuccino-xl',
        name: 'Капучино XL (350 мл)',
        price: 240,
        quantity: 2,
        stationId: 'bar',
        itemStatus: 'ready',
        modifiers: [],
        allergens: ['Лактоза']
      }
    ],
    totalAmount: 1460,
    cogsAmount: 480,
    agentFeeAmount: 73,
    netCafeAmount: 1387,
    status: 'completed',
    paymentMethod: 'card_online',
    paymentStatus: 'paid',
    createdAt: '2026-08-23T08:30:00Z',
    acceptedAt: '2026-08-23T08:31:00Z',
    cookingStartedAt: '2026-08-23T08:32:00Z',
    readyAt: '2026-08-23T08:44:00Z',
    completedAt: '2026-08-23T08:45:00Z',
    prepEstimatedMinutes: 12,
    auditLog: [
      { timestamp: '2026-08-23T08:30:00Z', actorName: 'Клиент', role: 'client', action: 'Оплата картой онлайн' },
      { timestamp: '2026-08-23T08:45:00Z', actorName: 'Иван Кузнецов', role: 'waiter', action: 'Заказ выдан гостю, фискальный чек сформирован' }
    ],
    fiscalReceipt: {
      receiptNumber: 'ЧЕК-0099',
      fpd: '2983741829',
      fnNumber: '996044030192831',
      kktNumber: '00048291039841',
      shiftNumber: 42,
      issuedAt: '2026-08-23T08:45:00Z',
      qrPayload: 't=20260823T0845&s=1460.00&fn=996044030192831&i=99&fp=2983741829&n=1',
      total: 1460,
      agentFee: 73,
      cafeRevenue: 1387,
      taxSystem: 'УСН Доходы (6%)',
      cafeInn: '772839401923',
      cafeName: 'Craft Grill & Shawarma',
      agentName: 'ООО «Платформа Мобильного Заказа»'
    }
  },
  {
    id: 'ord-100',
    orderNumber: 100,
    cafeId: 'cafe-craft-01',
    clientName: 'Ольга П.',
    clientPhone: '+7 (903) 555-12-88',
    tableId: 'tbl-2',
    tableName: 'Стол №2 (У окна)',
    isTakeaway: false,
    items: [
      {
        id: 'item-100-1',
        dishId: 'dish-shw-classic',
        name: 'Шаурма Классическая с сочной курицей',
        price: 360,
        quantity: 1,
        stationId: 'kitchen',
        itemStatus: 'ready',
        modifiers: [],
        allergens: ['Глютен']
      },
      {
        id: 'item-100-2',
        dishId: 'dish-fries',
        name: 'Картофель Фри хрустящий',
        price: 190,
        quantity: 1,
        stationId: 'kitchen',
        itemStatus: 'ready',
        modifiers: [],
        allergens: ['Лактоза (в соусе)']
      }
    ],
    totalAmount: 550,
    cogsAmount: 145,
    agentFeeAmount: 27.5,
    netCafeAmount: 522.5,
    status: 'completed',
    paymentMethod: 'sbp',
    paymentStatus: 'paid',
    createdAt: '2026-08-23T09:10:00Z',
    acceptedAt: '2026-08-23T09:10:30Z',
    cookingStartedAt: '2026-08-23T09:11:00Z',
    readyAt: '2026-08-23T09:18:00Z',
    completedAt: '2026-08-23T09:19:00Z',
    prepEstimatedMinutes: 8,
    auditLog: [
      { timestamp: '2026-08-23T09:10:00Z', actorName: 'Клиент', role: 'client', action: 'Оплата через СБП' },
      { timestamp: '2026-08-23T09:19:00Z', actorName: 'Иван Кузнецов', role: 'waiter', action: 'Заказ выдан гостю' }
    ],
    fiscalReceipt: {
      receiptNumber: 'ЧЕК-0100',
      fpd: '3819203810',
      fnNumber: '996044030192831',
      kktNumber: '00048291039841',
      shiftNumber: 42,
      issuedAt: '2026-08-23T09:19:00Z',
      qrPayload: 't=20260823T0919&s=550.00&fn=996044030192831&i=100&fp=3819203810&n=1',
      total: 550,
      agentFee: 27.5,
      cafeRevenue: 522.5,
      taxSystem: 'УСН Доходы (6%)',
      cafeInn: '772839401923',
      cafeName: 'Craft Grill & Shawarma',
      agentName: 'ООО «Платформа Мобильного Заказа»'
    }
  }
];

export const initialPayouts: PayoutRecord[] = [
  {
    id: 'pay-201',
    date: '2026-08-22',
    amount: 18500,
    status: 'completed',
    paymentDocNumber: 'ПП-2026/08/22-491',
    recipientAccount: '40802810938000012345 (ПАО Сбербанк)',
    note: 'Выплата задолженности агента за период 15.08 - 21.08.2026'
  },
  {
    id: 'pay-202',
    date: '2026-08-15',
    amount: 24300,
    status: 'completed',
    paymentDocNumber: 'ПП-2026/08/15-312',
    recipientAccount: '40802810938000012345 (ПАО Сбербанк)',
    note: 'Выплата задолженности агента за период 08.08 - 14.08.2026'
  }
];

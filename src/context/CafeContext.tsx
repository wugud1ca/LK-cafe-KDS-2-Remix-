import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  CafeSettings,
  Station,
  TableZone,
  Staff,
  Ingredient,
  Dish,
  Order,
  OrderItem,
  OrderStatus,
  ItemStatus,
  PayoutRecord,
  StockMovement,
  UserRole,
  PaymentMethod,
  FiscalReceipt,
  AgentPeriodicReport,
  StationId,
  SalesPoint,
  ItemBatch,
  ItemStock,
  ItemMovement,
  ItemMovementType,
  MovementSourceEntityType,
  AccountingMode,
  UndoableAction
} from '../types';
import {
  initialCafeSettings,
  initialStations,
  initialTables,
  initialStaff,
  initialIngredients,
  initialDishes,
  initialOrders,
  initialPayouts,
  initialSalesPoints,
  initialItemBatches,
  initialItemStocks,
  initialItemMovements
} from '../data/mockData';
import { playNewOrderSound, playOrderReadySound } from '../utils/audio';

interface CafeContextType {
  // Current user & role context
  currentUser: Staff;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  setCurrentUser: (staff: Staff) => void;
  currentTab: 'overview' | 'menu' | 'finance' | 'archive' | 'settings' | 'staff';
  setCurrentTab: (tab: 'overview' | 'menu' | 'finance' | 'archive' | 'settings' | 'staff') => void;

  // Theme management
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  toggleTheme: () => void;

  // Sound settings & notifications
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  selectedStationFilter: StationId | 'all';
  setSelectedStationFilter: (st: StationId | 'all') => void;

  // Sales points & Multi-Point support
  salesPoints: SalesPoint[];
  selectedPointId: string;
  setSelectedPointId: (id: string) => void;

  // Data state
  settings: CafeSettings;
  updateSettings: (newSettings: Partial<CafeSettings>) => void;
  stations: Station[];
  tables: TableZone[];
  addTable: (table: Omit<TableZone, 'id'>) => void;
  removeTable: (id: string) => void;
  staffList: Staff[];
  addStaff: (member: Omit<Staff, 'id'>) => void;
  updateStaff: (id: string, member: Partial<Staff>) => void;
  
  // Menu & Warehouse (Raw ingredients & Tech cards)
  ingredients: Ingredient[];
  stockMovements: StockMovement[];
  replenishIngredient: (ingredientId: string, amount: number, costPerUnit: number, reason: string) => void;
  dishes: Dish[];
  createDish: (dish: Omit<Dish, 'id' | 'priceHistory'>) => void;
  updateDish: (id: string, updated: Partial<Dish>, priceChangeReason?: string) => void;
  toggleDishActive: (id: string) => void;
  getDishStopListStatus: (dish: Dish) => { isAvailable: boolean; missingIngredientName?: string };

  // Simplified Inventory (Unit-based & Batch-ready FIFO & Quick small business stock sync)
  itemBatches: ItemBatch[];
  itemStocks: Record<string, ItemStock>;
  itemMovements: ItemMovement[];
  quickAdjustStock: (dishId: string, delta: number, reason?: string, channel?: string) => void;
  setExactStock: (dishId: string, exactAmount: number, reason?: string) => void;
  quickAcceptance: (params: {
    pointId: string;
    items: { itemId: string; quantity: number; expiresAt?: string; supplierCostPerUnit?: number; comment?: string }[];
    performedBy?: string;
  }) => void;
  quickWriteoff: (params: {
    pointId: string;
    itemId: string;
    batchId?: string;
    quantity: number;
    type: 'spoilage' | 'expiry_writeoff' | 'manual_adjustment';
    reason: string;
    performedBy?: string;
  }) => void;
  reconcileShiftStock: (params: {
    pointId: string;
    actualStocks: Record<string, number>;
    notes?: string;
    performedBy?: string;
  }) => void;
  updateDishStockConfig: (params: {
    dishId: string;
    minStock?: number;
    safetyStock?: number;
    accountingMode?: AccountingMode;
    costPrice?: number;
    isAvailableOnline?: boolean;
    isAvailableOffline?: boolean;
  }) => void;
  getDishAvailability: (
    dish: Dish,
    pointId?: string
  ) => {
    isAvailable: boolean;
    reason?: string;
    availableStock: number;
    physicalStock: number;
    safetyStock: number;
    isExpiringSoon: boolean;
  };
  fifoDeductBatchReadyItem: (
    itemId: string,
    quantity: number,
    pointId: string,
    movementType: ItemMovementType,
    movementReason: string,
    source: 'online' | 'shift_check' | 'manual' | 'batch',
    orderNumber?: number,
    sourceEntityType?: MovementSourceEntityType,
    sourceEntityId?: string
  ) => void;
  unitDeductItem: (
    itemId: string,
    quantity: number,
    pointId: string,
    movementType: ItemMovementType,
    movementReason: string,
    source: 'online' | 'shift_check' | 'manual' | 'batch',
    orderNumber?: number,
    sourceEntityType?: MovementSourceEntityType,
    sourceEntityId?: string
  ) => void;

  // Orders, KDS & Integrated Expeditor
  orders: Order[];
  activeOrders: Order[];
  completedOrders: Order[];
  undoHistory: UndoableAction[];
  undoLastAction: () => boolean;
  massCompleteReadyOrders: (orderIds?: string[], staffName?: string) => number;
  scanAndHighlightOrder: (query: string) => Order | null;
  activeStaffId: string;
  setActiveStaffId: (id: string) => void;
  assignOrderStaff: (orderId: string, staffId: string, staffName: string) => void;
  placeClientOrder: (params: {
    clientName: string;
    clientPhone: string;
    tableId?: string;
    isTakeaway: boolean;
    items: { dishId: string; quantity: number; selectedModifiers: { groupId: string; optionId: string }[]; comment?: string }[];
    paymentMethod: PaymentMethod;
  }) => Order;
  updateOrderStatus: (orderId: string, newStatus: OrderStatus, note?: string) => void;
  updateOrderItemStatus: (orderId: string, itemId: string, newStatus: ItemStatus) => void;
  completeAndFiscalizeOrder: (orderId: string) => void;
  simulateIncomingOrder: () => void;

  // Finances & Agent scheme
  payouts: PayoutRecord[];
  recordPayout: (amount: number, docNumber: string, note?: string) => void;
  financialMetrics: {
    grossRevenue: number;
    totalOrdersCount: number;
    agentFeeTotal: number;
    totalPayouts: number;
    agentDebtToCafe: number; // Gross - AgentFee - Payouts
    totalCogs: number;
    totalProfit: number;
    marginPercent: number;
    todayRevenue: number;
    todayOrdersCount: number;
    todayAgentDebt: number;
  };
  generateAgentReport: (periodType: 'day' | 'week' | 'month') => AgentPeriodicReport;
  exportArchiveCsv: () => void;
  export1CReportCsv: () => void;
}

const CafeContext = createContext<CafeContextType | null>(null);

const STORAGE_KEYS = {
  SETTINGS: 'cafe_kds_settings_v1',
  STATIONS: 'cafe_kds_stations_v1',
  TABLES: 'cafe_kds_tables_v1',
  STAFF: 'cafe_kds_staff_v1',
  INGREDIENTS: 'cafe_kds_ingredients_v1',
  MOVEMENTS: 'cafe_kds_movements_v1',
  DISHES: 'cafe_kds_dishes_v1',
  ORDERS: 'cafe_kds_orders_v1',
  PAYOUTS: 'cafe_kds_payouts_v1',
  SALES_POINTS: 'cafe_kds_sales_points_v1',
  ITEM_BATCHES: 'cafe_kds_item_batches_v1',
  ITEM_STOCKS: 'cafe_kds_item_stocks_v1',
  ITEM_MOVEMENTS: 'cafe_kds_item_movements_v1'
};

export const CafeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load initial from localStorage or defaults
  const [settings, setSettings] = useState<CafeSettings>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return saved ? JSON.parse(saved) : initialCafeSettings;
  });

  const [salesPoints, setSalesPoints] = useState<SalesPoint[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SALES_POINTS);
    return saved ? JSON.parse(saved) : initialSalesPoints;
  });

  const [selectedPointId, setSelectedPointId] = useState<string>('point-delta');

  const [itemBatches, setItemBatches] = useState<ItemBatch[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ITEM_BATCHES);
      const parsed: ItemBatch[] = saved ? JSON.parse(saved) : [];
      const batchMap = new Map<string, ItemBatch>();
      initialItemBatches.forEach(b => batchMap.set(b.id, b));
      parsed.forEach(b => batchMap.set(b.id, b));
      
      const nowMs = Date.now();
      return Array.from(batchMap.values()).map(b => {
        if (b.quantityLeft <= 0) return { ...b, status: 'depleted' as const };
        if (b.expiresAt) {
          const diff = new Date(b.expiresAt).getTime() - nowMs;
          if (diff <= 0) return { ...b, status: 'expired' as const };
          if (diff <= 4 * 3600 * 1000) return { ...b, status: 'expiring_soon' as const };
        }
        return { ...b, status: 'active' as const };
      });
    } catch {
      return initialItemBatches;
    }
  });

  const [itemStocks, setItemStocks] = useState<Record<string, ItemStock>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ITEM_STOCKS);
      const parsed: Record<string, ItemStock> = saved ? JSON.parse(saved) : {};
      const merged: Record<string, ItemStock> = { ...initialItemStocks, ...parsed };
      
      // Ensure all dishes have valid available stock calculation
      Object.keys(merged).forEach(k => {
        const item = merged[k];
        merged[k] = {
          ...item,
          availableStock: Math.max(0, item.physicalStock - (item.reservedStock || 0) - (item.safetyStock || 0))
        };
      });
      return merged;
    } catch {
      return initialItemStocks;
    }
  });

  const [itemMovements, setItemMovements] = useState<ItemMovement[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ITEM_MOVEMENTS);
      return saved ? JSON.parse(saved) : initialItemMovements;
    } catch {
      return initialItemMovements;
    }
  });

  const [stations] = useState<Station[]>(initialStations);

  const [tables, setTables] = useState<TableZone[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TABLES);
    return saved ? JSON.parse(saved) : initialTables;
  });

  const [staffList, setStaffList] = useState<Staff[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.STAFF);
    return saved ? JSON.parse(saved) : initialStaff;
  });

  const [ingredients, setIngredients] = useState<Ingredient[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.INGREDIENTS);
    return saved ? JSON.parse(saved) : initialIngredients;
  });

  const [stockMovements, setStockMovements] = useState<StockMovement[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MOVEMENTS);
    return saved ? JSON.parse(saved) : [];
  });

  const [dishes, setDishes] = useState<Dish[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.DISHES);
      if (!saved) return initialDishes;
      const parsed: Dish[] = JSON.parse(saved);
      const dishMap = new Map<string, Dish>();
      
      // Load initial dishes first as template
      initialDishes.forEach(d => dishMap.set(d.id, d));
      
      // Merge saved dishes over initial
      parsed.forEach(savedDish => {
        const initDish = dishMap.get(savedDish.id);
        if (initDish) {
          dishMap.set(savedDish.id, {
            ...initDish,
            ...savedDish,
            // Ensure accountingMode & unit are never undefined or lost
            accountingMode: savedDish.accountingMode || initDish.accountingMode || 'recipe_based',
            unit: savedDish.unit || initDish.unit || 'шт',
            minStock: savedDish.minStock ?? initDish.minStock ?? 3,
            safetyStock: savedDish.safetyStock ?? initDish.safetyStock ?? 1,
            costPrice: savedDish.costPrice ?? initDish.costPrice ?? 100,
            shelfLifeHours: savedDish.shelfLifeHours ?? initDish.shelfLifeHours ?? 24,
            isFoodReadyToEat: savedDish.isFoodReadyToEat ?? initDish.isFoodReadyToEat ?? false,
            isAvailableOnline: savedDish.isAvailableOnline ?? initDish.isAvailableOnline ?? true,
            isAvailableOffline: savedDish.isAvailableOffline ?? initDish.isAvailableOffline ?? true,
            image: savedDish.image || initDish.image,
            description: savedDish.description || initDish.description,
            techCard: savedDish.techCard || initDish.techCard
          });
        } else {
          dishMap.set(savedDish.id, {
            ...savedDish,
            accountingMode: savedDish.accountingMode || 'recipe_based',
            unit: savedDish.unit || 'шт'
          });
        }
      });
      return Array.from(dishMap.values());
    } catch {
      return initialDishes;
    }
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
    return saved ? JSON.parse(saved) : initialOrders;
  });

  const [payouts, setPayouts] = useState<PayoutRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PAYOUTS);
    return saved ? JSON.parse(saved) : initialPayouts;
  });

  // Current session role & active staff member
  const [currentRole, setCurrentRole] = useState<UserRole>('owner');
  const [currentUser, setCurrentUser] = useState<Staff>(initialStaff[0]);
  const [currentTab, setCurrentTab] = useState<'overview' | 'menu' | 'finance' | 'archive' | 'settings' | 'staff'>('overview');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [selectedStationFilter, setSelectedStationFilter] = useState<StationId | 'all'>('all');
  const [activeStaffId, setActiveStaffId] = useState<string>(() => initialStaff[1]?.id || 'staff-2');
  const [undoHistory, setUndoHistory] = useState<UndoableAction[]>([]);

  // Theme state (Dark / Light) with system preference fallback
  const [theme, setThemeState] = useState<'dark' | 'light'>(() => {
    try {
      const savedTheme = localStorage.getItem('cafe_theme');
      if (savedTheme === 'dark' || savedTheme === 'light') {
        return savedTheme;
      }
      if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    } catch {
      // fallback
    }
    return 'dark';
  });

  const setTheme = (newTheme: 'dark' | 'light') => {
    setThemeState(newTheme);
  };

  const toggleTheme = () => {
    setThemeState(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Sync theme to DOM and localStorage
  useEffect(() => {
    try {
      localStorage.setItem('cafe_theme', theme);
      document.documentElement.setAttribute('data-theme', theme);
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch {
      // ignore
    }
  }, [theme]);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SALES_POINTS, JSON.stringify(salesPoints));
  }, [salesPoints]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ITEM_BATCHES, JSON.stringify(itemBatches));
  }, [itemBatches]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ITEM_STOCKS, JSON.stringify(itemStocks));
  }, [itemStocks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ITEM_MOVEMENTS, JSON.stringify(itemMovements));
  }, [itemMovements]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TABLES, JSON.stringify(tables));
  }, [tables]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STAFF, JSON.stringify(staffList));
  }, [staffList]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.INGREDIENTS, JSON.stringify(ingredients));
  }, [ingredients]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MOVEMENTS, JSON.stringify(stockMovements));
  }, [stockMovements]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DISHES, JSON.stringify(dishes));
  }, [dishes]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PAYOUTS, JSON.stringify(payouts));
  }, [payouts]);

  // Cross-tab synchronization via BroadcastChannel
  useEffect(() => {
    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel('cafe_kds_realtime_sync');
      bc.onmessage = (event) => {
        if (event.data?.type === 'ORDER_CREATED') {
          if (soundEnabled) playNewOrderSound();
          const savedOrders = localStorage.getItem(STORAGE_KEYS.ORDERS);
          if (savedOrders) setOrders(JSON.parse(savedOrders));
        } else if (event.data?.type === 'ORDER_STATUS_CHANGED') {
          if (event.data?.newStatus === 'ready' && soundEnabled) {
            playOrderReadySound();
          }
          const savedOrders = localStorage.getItem(STORAGE_KEYS.ORDERS);
          if (savedOrders) setOrders(JSON.parse(savedOrders));
        }
      };
    } catch {
      // BroadcastChannel fallback
    }

    return () => {
      if (bc) bc.close();
    };
  }, [soundEnabled]);

  // Check if dish is available or in stop-list due to warehouse ingredient shortage or batch/stock shortage
  const getDishStopListStatus = useCallback((dish: Dish) => {
    if (!settings.autoStopListEnabled) {
      return { isAvailable: dish.isActive };
    }
    if (!dish.isActive) {
      return { isAvailable: false, missingIngredientName: 'Отключено администратором' };
    }

    if (dish.accountingMode === 'recipe_based') {
      for (const recipeItem of dish.techCard.recipeItems) {
        const ing = ingredients.find(i => i.id === recipeItem.ingredientId);
        if (!ing || ing.currentStock < recipeItem.grossWeight) {
          return {
            isAvailable: false,
            missingIngredientName: ing ? `${ing.name} (остаток: ${ing.currentStock} ${ing.unit})` : 'Ингредиент не найден'
          };
        }
      }
    } else if (dish.accountingMode === 'unit_based' || dish.accountingMode === 'batch_ready') {
      const stock = itemStocks[dish.id];
      if (stock) {
        // availableStock = physical - reserved - safetyStock
        const available = Math.max(0, stock.physicalStock - stock.reservedStock - stock.safetyStock);
        if (available <= 0) {
          return {
            isAvailable: false,
            missingIngredientName: stock.physicalStock <= 0 
              ? 'Товар закончился' 
              : `Остаток зарезервирован для витрины (${stock.safetyStock} ${dish.unit} неснижаемый запас)`
          };
        }
      }
    }

    return { isAvailable: true };
  }, [ingredients, itemStocks, settings.autoStopListEnabled]);

  // Detailed dish stock availability inspector
  const getDishAvailability = useCallback((dish: Dish, pointId?: string) => {
    const targetPointId = pointId || selectedPointId;
    const isAvailableOnline = dish.isAvailableOnline !== false;

    if (dish.accountingMode === 'recipe_based') {
      let maxPortions = 999;
      let missingReason = '';
      for (const rItem of dish.techCard.recipeItems) {
        const ing = ingredients.find(i => i.id === rItem.ingredientId);
        if (!ing || ing.currentStock < rItem.grossWeight) {
          maxPortions = 0;
          missingReason = ing ? `Недостаточно: ${ing.name}` : 'Ингредиент не найден';
          break;
        } else {
          const possible = Math.floor(ing.currentStock / rItem.grossWeight);
          if (possible < maxPortions) maxPortions = possible;
        }
      }
      return {
        isAvailable: dish.isActive && maxPortions > 0,
        reason: missingReason,
        availableStock: maxPortions === 999 ? 50 : maxPortions,
        physicalStock: maxPortions === 999 ? 50 : maxPortions,
        safetyStock: 0,
        isExpiringSoon: false
      };
    }

    const stock = itemStocks[dish.id] || {
      itemId: dish.id,
      pointId: targetPointId,
      physicalStock: 0,
      reservedStock: 0,
      availableStock: 0,
      safetyStock: dish.safetyStock || 0,
      minStock: dish.minStock || 3,
      updatedAt: new Date().toISOString()
    };

    const available = Math.max(0, stock.physicalStock - stock.reservedStock - stock.safetyStock);

    // Check for expiring batches
    const now = new Date();
    const alertThresholdMs = (salesPoints.find(p => p.id === targetPointId)?.alertExpiryHours || 4) * 3600 * 1000;
    const hasExpiringBatches = itemBatches.some(b => {
      if (b.itemId !== dish.id || b.quantityLeft <= 0 || !b.expiresAt) return false;
      const timeLeft = new Date(b.expiresAt).getTime() - now.getTime();
      return timeLeft > 0 && timeLeft <= alertThresholdMs;
    });

    return {
      isAvailable: dish.isActive && isAvailableOnline && available > 0,
      reason: available <= 0 
        ? (stock.physicalStock <= 0 ? 'Закончилось' : `Зарезервировано ${stock.safetyStock} ${dish.unit} для витрины`) 
        : undefined,
      availableStock: available,
      physicalStock: stock.physicalStock,
      safetyStock: stock.safetyStock,
      isExpiringSoon: hasExpiringBatches
    };
  }, [ingredients, itemStocks, itemBatches, selectedPointId, salesPoints]);

  // FIFO deduction engine for batch-ready items
  const fifoDeductBatchReadyItem = useCallback((
    itemId: string,
    quantity: number,
    pointId: string,
    movementType: ItemMovementType,
    movementReason: string,
    source: 'online' | 'shift_check' | 'manual' | 'batch',
    orderNumber?: number,
    sourceEntityType: MovementSourceEntityType = 'system',
    sourceEntityId?: string
  ) => {
    let remainingToDeduct = quantity;
    const dish = dishes.find(d => d.id === itemId);
    const itemName = dish ? dish.name : itemId;

    // Deduct batches FIFO (oldest expiry date first)
    setItemBatches(prevBatches => {
      const activeBatches = prevBatches
        .filter(b => b.itemId === itemId && b.quantityLeft > 0)
        .sort((a, b) => {
          if (a.expiresAt && b.expiresAt) return new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime();
          return new Date(a.acceptedAt).getTime() - new Date(b.acceptedAt).getTime();
        });

      const batchIdsToUpdate: Record<string, number> = {};
      for (const batch of activeBatches) {
        if (remainingToDeduct <= 0) break;
        const take = Math.min(batch.quantityLeft, remainingToDeduct);
        batchIdsToUpdate[batch.id] = take;
        remainingToDeduct -= take;
      }

      return prevBatches.map(b => {
        const take = batchIdsToUpdate[b.id];
        if (take) {
          const nextLeft = Math.max(0, b.quantityLeft - take);
          return {
            ...b,
            quantityLeft: nextLeft,
            status: nextLeft === 0 ? ('depleted' as const) : b.status
          };
        }
        return b;
      });
    });

    // Deduct from item stock
    let prevStock = 0;
    let newStock = 0;
    setItemStocks(prevStocks => {
      const current = prevStocks[itemId] || {
        itemId,
        pointId,
        physicalStock: 0,
        reservedStock: 0,
        availableStock: 0,
        safetyStock: dish?.safetyStock || 0,
        minStock: dish?.minStock || 3,
        updatedAt: new Date().toISOString()
      };

      prevStock = current.physicalStock;
      newStock = Math.max(0, current.physicalStock - quantity);
      const newAvailable = Math.max(0, newStock - current.reservedStock - current.safetyStock);

      return {
        ...prevStocks,
        [itemId]: {
          ...current,
          physicalStock: newStock,
          availableStock: newAvailable,
          updatedAt: new Date().toISOString()
        }
      };
    });

    // Record movement in journal
    const movement: ItemMovement = {
      id: `imov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      itemId,
      itemName,
      pointId,
      type: movementType,
      quantity,
      stockBefore: prevStock,
      stockAfter: newStock,
      source,
      sourceEntityType,
      sourceEntityId,
      employeeName: currentUser.name,
      reason: movementReason,
      orderNumber,
      createdAt: new Date().toISOString()
    };

    setItemMovements(prev => [movement, ...prev]);
  }, [dishes, currentUser.name]);

  // Unit deduction engine for simple countable items
  const unitDeductItem = useCallback((
    itemId: string,
    quantity: number,
    pointId: string,
    movementType: ItemMovementType,
    movementReason: string,
    source: 'online' | 'shift_check' | 'manual' | 'batch',
    orderNumber?: number,
    sourceEntityType: MovementSourceEntityType = 'system',
    sourceEntityId?: string
  ) => {
    const dish = dishes.find(d => d.id === itemId);
    const itemName = dish ? dish.name : itemId;
    let prevStock = 0;
    let newStock = 0;

    setItemStocks(prevStocks => {
      const current = prevStocks[itemId] || {
        itemId,
        pointId,
        physicalStock: 0,
        reservedStock: 0,
        availableStock: 0,
        safetyStock: dish?.safetyStock || 0,
        minStock: dish?.minStock || 3,
        updatedAt: new Date().toISOString()
      };

      prevStock = current.physicalStock;
      newStock = Math.max(0, current.physicalStock - quantity);
      const newAvailable = Math.max(0, newStock - current.reservedStock - current.safetyStock);

      return {
        ...prevStocks,
        [itemId]: {
          ...current,
          physicalStock: newStock,
          availableStock: newAvailable,
          updatedAt: new Date().toISOString()
        }
      };
    });

    const movement: ItemMovement = {
      id: `imov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      itemId,
      itemName,
      pointId,
      type: movementType,
      quantity,
      stockBefore: prevStock,
      stockAfter: newStock,
      source,
      sourceEntityType,
      sourceEntityId,
      employeeName: currentUser.name,
      reason: movementReason,
      orderNumber,
      createdAt: new Date().toISOString()
    };

    setItemMovements(prev => [movement, ...prev]);
  }, [dishes, currentUser.name]);

  // Quick Acceptance of Goods for Small Points
  const quickAcceptance = useCallback((params: {
    pointId: string;
    items: { itemId: string; quantity: number; expiresAt?: string; supplierCostPerUnit?: number; comment?: string }[];
    performedBy?: string;
  }) => {
    const now = new Date().toISOString();
    const actor = params.performedBy || currentUser.name;
    const newBatches: ItemBatch[] = [];
    const newMovements: ItemMovement[] = [];

    setItemStocks(prevStocks => {
      const updated = { ...prevStocks };

      params.items.forEach(item => {
        const dish = dishes.find(d => d.id === item.itemId);
        if (!dish || item.quantity <= 0) return;

        const current = updated[item.itemId] || {
          itemId: item.itemId,
          pointId: params.pointId,
          physicalStock: 0,
          reservedStock: 0,
          availableStock: 0,
          safetyStock: dish.safetyStock || 0,
          minStock: dish.minStock || 3,
          updatedAt: now
        };

        const prevPhys = current.physicalStock;
        const newPhys = prevPhys + item.quantity;
        const newAvail = Math.max(0, newPhys - current.reservedStock - current.safetyStock);

        updated[item.itemId] = {
          ...current,
          physicalStock: newPhys,
          availableStock: newAvail,
          updatedAt: now
        };

        // If batch-ready, register batch
        let batchId: string | undefined;
        if (dish.accountingMode === 'batch_ready') {
          batchId = `batch-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
          newBatches.push({
            id: batchId,
            itemId: dish.id,
            itemName: dish.name,
            pointId: params.pointId,
            acceptedAt: now,
            quantityReceived: item.quantity,
            quantityLeft: item.quantity,
            expiresAt: item.expiresAt,
            status: 'active',
            comment: item.comment || 'Приемка поставки готовой продукции',
            supplierCostPerUnit: item.supplierCostPerUnit || dish.costPrice
          });
        }

        // Log movement
        newMovements.push({
          id: `imov-acc-${Date.now()}-${dish.id}`,
          itemId: dish.id,
          itemName: dish.name,
          batchId,
          pointId: params.pointId,
          type: 'acceptance',
          quantity: item.quantity,
          stockBefore: prevPhys,
          stockAfter: newPhys,
          source: 'manual',
          sourceEntityType: 'batch',
          sourceEntityId: batchId,
          employeeName: actor,
          reason: item.comment || `Приемка товара (${item.quantity} ${dish.unit})`,
          createdAt: now
        });
      });

      return updated;
    });

    if (newBatches.length > 0) {
      setItemBatches(prev => [...newBatches, ...prev]);
    }
    if (newMovements.length > 0) {
      setItemMovements(prev => [...newMovements, ...prev]);
    }
  }, [dishes, currentUser.name]);

  // Quick Spoilage / Expiry / Manual Write-off
  const quickWriteoff = useCallback((params: {
    pointId: string;
    itemId: string;
    batchId?: string;
    quantity: number;
    type: 'spoilage' | 'expiry_writeoff' | 'manual_adjustment';
    reason: string;
    performedBy?: string;
  }) => {
    const dish = dishes.find(d => d.id === params.itemId);
    if (!dish || params.quantity <= 0) return;

    if (dish.accountingMode === 'batch_ready') {
      fifoDeductBatchReadyItem(dish.id, params.quantity, params.pointId, params.type, params.reason, 'manual', undefined, 'manual_action');
    } else {
      unitDeductItem(dish.id, params.quantity, params.pointId, params.type, params.reason, 'manual', undefined, 'manual_action');
    }
  }, [dishes, fifoDeductBatchReadyItem, unitDeductItem]);

  // Shift Stock Reconciliation / Inventory Check
  const reconcileShiftStock = useCallback((params: {
    pointId: string;
    actualStocks: Record<string, number>;
    notes?: string;
    performedBy?: string;
  }) => {
    const now = new Date().toISOString();
    const actor = params.performedBy || currentUser.name;
    const newMovements: ItemMovement[] = [];

    setItemStocks(prevStocks => {
      const updated = { ...prevStocks };

      Object.entries(params.actualStocks).forEach(([itemId, actualCount]) => {
        const dish = dishes.find(d => d.id === itemId);
        if (!dish) return;

        const current = updated[itemId] || {
          itemId,
          pointId: params.pointId,
          physicalStock: 0,
          reservedStock: 0,
          availableStock: 0,
          safetyStock: dish.safetyStock || 0,
          minStock: dish.minStock || 3,
          updatedAt: now
        };

        const prevPhys = current.physicalStock;
        const diff = actualCount - prevPhys;
        const newAvail = Math.max(0, actualCount - current.reservedStock - current.safetyStock);

        updated[itemId] = {
          ...current,
          physicalStock: actualCount,
          availableStock: newAvail,
          updatedAt: now
        };

        if (diff !== 0) {
          newMovements.push({
            id: `imov-rec-${Date.now()}-${itemId}`,
            itemId,
            itemName: dish.name,
            pointId: params.pointId,
            type: 'inventory_correction',
            quantity: Math.abs(diff),
            stockBefore: prevPhys,
            stockAfter: actualCount,
            source: 'shift_check',
            employeeName: actor,
            reason: params.notes || (diff < 0 ? `Недостача при пересчете смены (${diff} ${dish.unit})` : `Излишек при пересчете смены (+${diff} ${dish.unit})`),
            createdAt: now
          });
        }
      });

      return updated;
    });

    if (newMovements.length > 0) {
      setItemMovements(prev => [...newMovements, ...prev]);
    }
  }, [dishes, currentUser.name]);

  // Update Dish Stock & Safety Stock configuration
  const updateDishStockConfig = useCallback((params: {
    dishId: string;
    minStock?: number;
    safetyStock?: number;
    accountingMode?: AccountingMode;
    costPrice?: number;
    isAvailableOnline?: boolean;
    isAvailableOffline?: boolean;
  }) => {
    setDishes(prev => prev.map(d => {
      if (d.id === params.dishId) {
        return {
          ...d,
          ...(params.minStock !== undefined ? { minStock: params.minStock } : {}),
          ...(params.safetyStock !== undefined ? { safetyStock: params.safetyStock } : {}),
          ...(params.accountingMode !== undefined ? { accountingMode: params.accountingMode } : {}),
          ...(params.costPrice !== undefined ? { costPrice: params.costPrice } : {}),
          ...(params.isAvailableOnline !== undefined ? { isAvailableOnline: params.isAvailableOnline } : {}),
          ...(params.isAvailableOffline !== undefined ? { isAvailableOffline: params.isAvailableOffline } : {})
        };
      }
      return d;
    }));

    setItemStocks(prevStocks => {
      const current = prevStocks[params.dishId];
      if (!current) return prevStocks;

      const newSafety = params.safetyStock !== undefined ? params.safetyStock : current.safetyStock;
      const newMin = params.minStock !== undefined ? params.minStock : current.minStock;
      const newAvailable = Math.max(0, current.physicalStock - current.reservedStock - newSafety);

      return {
        ...prevStocks,
        [params.dishId]: {
          ...current,
          safetyStock: newSafety,
          minStock: newMin,
          availableStock: newAvailable,
          updatedAt: new Date().toISOString()
        }
      };
    });
  }, []);

  // Quick small business stock sync (e.g. barista taps +5 shawarma / -1 sandwich offline or synced from aggregator)
  const quickAdjustStock = useCallback((dishId: string, delta: number, reason?: string, channel?: string) => {
    const now = new Date().toISOString();
    const dish = dishes.find(d => d.id === dishId);
    if (!dish) return;

    let before = 0;
    let after = 0;

    setItemStocks(prev => {
      const current = prev[dishId] || {
        itemId: dishId,
        pointId: selectedPointId,
        physicalStock: dish.stockQuantity ?? 10,
        reservedStock: 0,
        availableStock: 0,
        safetyStock: dish.safetyStock ?? 1,
        minStock: dish.minStock ?? 3,
        updatedAt: now
      };
      before = current.physicalStock;
      after = Math.max(0, before + delta);
      const avail = Math.max(0, after - (current.reservedStock || 0) - (current.safetyStock || 0));

      return {
        ...prev,
        [dishId]: {
          ...current,
          physicalStock: after,
          availableStock: avail,
          updatedAt: now
        }
      };
    });

    setDishes(prev => prev.map(d => d.id === dishId ? { ...d, stockQuantity: after } : d));

    const mov: ItemMovement = {
      id: `imov-adj-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      itemId: dishId,
      itemName: dish.name,
      pointId: selectedPointId,
      type: 'manual_adjustment',
      quantity: Math.abs(delta),
      stockBefore: before,
      stockAfter: after,
      source: 'manual',
      employeeName: currentUser.name,
      reason: reason || (delta > 0 ? `Пополнение/Приемка остатка (+${delta} ${dish.unit || 'шт'})` : `Списание/Офлайн продажа (${delta} ${dish.unit || 'шт'}) ${channel ? `[Канал: ${channel}]` : ''}`),
      createdAt: now
    };

    setItemMovements(prev => [mov, ...prev]);
  }, [dishes, selectedPointId, currentUser.name]);

  const setExactStock = useCallback((dishId: string, exactAmount: number, reason?: string) => {
    const now = new Date().toISOString();
    const dish = dishes.find(d => d.id === dishId);
    if (!dish) return;

    let before = 0;
    const after = Math.max(0, exactAmount);

    setItemStocks(prev => {
      const current = prev[dishId] || {
        itemId: dishId,
        pointId: selectedPointId,
        physicalStock: 0,
        reservedStock: 0,
        availableStock: 0,
        safetyStock: dish.safetyStock ?? 1,
        minStock: dish.minStock ?? 3,
        updatedAt: now
      };
      before = current.physicalStock;
      const avail = Math.max(0, after - (current.reservedStock || 0) - (current.safetyStock || 0));

      return {
        ...prev,
        [dishId]: {
          ...current,
          physicalStock: after,
          availableStock: avail,
          updatedAt: now
        }
      };
    });

    setDishes(prev => prev.map(d => d.id === dishId ? { ...d, stockQuantity: after } : d));

    const mov: ItemMovement = {
      id: `imov-set-${Date.now()}`,
      itemId: dishId,
      itemName: dish.name,
      pointId: selectedPointId,
      type: 'manual_adjustment',
      quantity: Math.abs(after - before),
      stockBefore: before,
      stockAfter: after,
      source: 'manual',
      employeeName: currentUser.name,
      reason: reason || `Инвентаризация: остаток задан вручную (${after} ${dish.unit || 'шт'})`,
      createdAt: now
    };

    setItemMovements(prev => [mov, ...prev]);
  }, [dishes, selectedPointId, currentUser.name]);

  // Settings update
  const updateSettings = useCallback((newSettings: Partial<CafeSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  // Tables management
  const addTable = useCallback((table: Omit<TableZone, 'id'>) => {
    const id = `tbl-${Date.now()}`;
    setTables(prev => [...prev, { ...table, id }]);
  }, []);

  const removeTable = useCallback((id: string) => {
    setTables(prev => prev.filter(t => t.id !== id));
  }, []);

  // Staff management
  const addStaff = useCallback((member: Omit<Staff, 'id'>) => {
    const id = `staff-${Date.now()}`;
    setStaffList(prev => [...prev, { ...member, id }]);
  }, []);

  const updateStaff = useCallback((id: string, updated: Partial<Staff>) => {
    setStaffList(prev => prev.map(s => s.id === id ? { ...s, ...updated } : s));
  }, []);

  // Warehouse replenishment (Raw ingredients)
  const replenishIngredient = useCallback((ingredientId: string, amount: number, costPerUnit: number, reason: string) => {
    let ingName = '';
    let prev = 0;
    let next = 0;
    let unit = '';

    setIngredients(prevIngs => prevIngs.map(ing => {
      if (ing.id === ingredientId) {
        ingName = ing.name;
        prev = ing.currentStock;
        next = Number((prev + amount).toFixed(2));
        unit = ing.unit;
        return {
          ...ing,
          currentStock: next,
          costPerUnit: costPerUnit > 0 ? costPerUnit : ing.costPerUnit,
          lastReplenishedAt: new Date().toISOString()
        };
      }
      return ing;
    }));

    // Record stock movement
    const movement: StockMovement = {
      id: `mov-${Date.now()}`,
      ingredientId,
      ingredientName: ingName,
      type: 'incoming',
      amount,
      unit,
      prevStock: prev,
      newStock: next,
      reason: reason || 'Пополнение запаса / Приход на склад',
      timestamp: new Date().toISOString(),
      performedBy: currentUser.name
    };

    setStockMovements(prev => [movement, ...prev]);
  }, [currentUser.name]);

  // Dish management
  const createDish = useCallback((dishData: Omit<Dish, 'id' | 'priceHistory'>) => {
    const newDish: Dish = {
      ...dishData,
      id: `dish-${Date.now()}`,
      priceHistory: [{ price: dishData.price, date: new Date().toISOString().split('T')[0], reason: 'Создание позиции меню' }]
    };
    setDishes(prev => [...prev, newDish]);
  }, []);

  const updateDish = useCallback((id: string, updated: Partial<Dish>, priceChangeReason?: string) => {
    setDishes(prev => prev.map(d => {
      if (d.id === id) {
        let priceHistory = d.priceHistory;
        if (updated.price !== undefined && updated.price !== d.price) {
          priceHistory = [
            ...priceHistory,
            {
              price: updated.price,
              date: new Date().toISOString().split('T')[0],
              reason: priceChangeReason || 'Изменение цены'
            }
          ];
        }
        return {
          ...d,
          ...updated,
          priceHistory
        };
      }
      return d;
    }));
  }, []);

  const toggleDishActive = useCallback((id: string) => {
    setDishes(prev => prev.map(d => d.id === id ? { ...d, isActive: !d.isActive } : d));
  }, []);

  // Place order from Client PWA (Multi-mode deduction)
  const placeClientOrder = useCallback((params: {
    clientName: string;
    clientPhone: string;
    tableId?: string;
    isTakeaway: boolean;
    items: { dishId: string; quantity: number; selectedModifiers: { groupId: string; optionId: string }[]; comment?: string }[];
    paymentMethod: PaymentMethod;
  }): Order => {
    const tableObj = tables.find(t => t.id === params.tableId);
    let totalAmount = 0;
    let totalCogs = 0;
    let maxPrepTime = 5;

    // Calculate max order number
    const maxNumber = orders.reduce((max, o) => Math.max(max, o.orderNumber), 100);
    const newOrderNumber = maxNumber + 1;

    const orderItems: OrderItem[] = params.items.map((itemParams, idx) => {
      const dish = dishes.find(d => d.id === itemParams.dishId)!;
      let itemPrice = dish.price;
      const orderModifiers: { groupId: string; groupName: string; optionId: string; optionName: string; priceDelta: number }[] = [];

      // Modifiers calculation
      itemParams.selectedModifiers.forEach(sel => {
        const group = dish.modifiers.find(g => g.id === sel.groupId);
        if (group) {
          const opt = group.options.find(o => o.id === sel.optionId);
          if (opt) {
            itemPrice += opt.priceDelta;
            orderModifiers.push({
              groupId: group.id,
              groupName: group.name,
              optionId: opt.id,
              optionName: opt.name,
              priceDelta: opt.priceDelta
            });
          }
        }
      });

      // Cost calculation based on accounting mode
      let dishCogs = 0;
      if (dish.accountingMode === 'recipe_based') {
        dish.techCard.recipeItems.forEach(rItem => {
          const ing = ingredients.find(i => i.id === rItem.ingredientId);
          if (ing) {
            dishCogs += rItem.grossWeight * ing.costPerUnit;
          }
        });
      } else {
        dishCogs = dish.costPrice || (dish.price * 0.35);
      }

      totalAmount += itemPrice * itemParams.quantity;
      totalCogs += dishCogs * itemParams.quantity;

      const catPrepTime = settings.avgPrepTimesByCategory[dish.category] || 8;
      if (catPrepTime > maxPrepTime) {
        maxPrepTime = catPrepTime;
      }

      // Execute deduction based on mode
      const pointId = dish.pointId || selectedPointId;
      if (dish.accountingMode === 'batch_ready') {
        fifoDeductBatchReadyItem(dish.id, itemParams.quantity, pointId, 'online_writeoff', `Списание по онлайн-заказу #${newOrderNumber}`, 'online', newOrderNumber, 'order', `ord-${newOrderNumber}`);
      } else if (dish.accountingMode === 'unit_based') {
        unitDeductItem(dish.id, itemParams.quantity, pointId, 'online_writeoff', `Списание по онлайн-заказу #${newOrderNumber}`, 'online', newOrderNumber, 'order', `ord-${newOrderNumber}`);
      }

      return {
        id: `item-${Date.now()}-${idx}`,
        dishId: dish.id,
        name: dish.name,
        price: itemPrice,
        quantity: itemParams.quantity,
        stationId: dish.stationId,
        itemStatus: 'pending' as ItemStatus,
        modifiers: orderModifiers,
        comment: itemParams.comment,
        allergens: dish.allergens
      };
    });

    // Auto deduct warehouse raw ingredients for recipe_based dishes
    const stockDeductions: Record<string, number> = {};
    params.items.forEach(itemParams => {
      const dish = dishes.find(d => d.id === itemParams.dishId);
      if (dish && dish.accountingMode === 'recipe_based') {
        dish.techCard.recipeItems.forEach(rItem => {
          stockDeductions[rItem.ingredientId] = (stockDeductions[rItem.ingredientId] || 0) + (rItem.grossWeight * itemParams.quantity);
        });

        // Deduct from modifier options if defined
        itemParams.selectedModifiers.forEach(sel => {
          const group = dish.modifiers.find(g => g.id === sel.groupId);
          const opt = group?.options.find(o => o.id === sel.optionId);
          if (opt?.ingredientDeductions) {
            opt.ingredientDeductions.forEach(ded => {
              stockDeductions[ded.ingredientId] = (stockDeductions[ded.ingredientId] || 0) + (ded.amount * itemParams.quantity);
            });
          }
        });
      }
    });

    // Apply raw recipe inventory deduction
    if (Object.keys(stockDeductions).length > 0) {
      const movementsToAdd: StockMovement[] = [];
      setIngredients(prevIngs => prevIngs.map(ing => {
        const needed = stockDeductions[ing.id];
        if (needed) {
          const prevStock = ing.currentStock;
          const newStock = Math.max(0, Number((prevStock - needed).toFixed(2)));
          movementsToAdd.push({
            id: `mov-ded-${Date.now()}-${ing.id}`,
            ingredientId: ing.id,
            ingredientName: ing.name,
            type: 'order_deduction',
            amount: needed,
            unit: ing.unit,
            prevStock,
            newStock,
            reason: `Автоматическое списание по техкарте заказа #${newOrderNumber}`,
            timestamp: new Date().toISOString(),
            performedBy: 'Система (Автосписание)',
            orderNumber: newOrderNumber
          });
          return {
            ...ing,
            currentStock: newStock
          };
        }
        return ing;
      }));

      if (movementsToAdd.length > 0) {
        setStockMovements(prev => [...movementsToAdd, ...prev]);
      }
    }

    // Agent fee calculations
    const agentFeeAmount = Number(((totalAmount * (settings.agentFeePercent / 100)) + settings.agentFeeFixed).toFixed(2));
    const netCafeAmount = Number((totalAmount - agentFeeAmount).toFixed(2));

    const pickupCode = String(100 + (newOrderNumber % 900));
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: newOrderNumber,
      clientPickupCode: pickupCode,
      clientQrPayload: `ORDER:${newOrderNumber}:${pickupCode}`,
      cafeId: settings.id,
      clientName: params.clientName || 'Гость',
      clientPhone: params.clientPhone || '',
      tableId: params.tableId,
      tableName: tableObj ? tableObj.name : (params.isTakeaway ? 'Самовывоз / У стойки' : 'Стол'),
      isTakeaway: params.isTakeaway,
      items: orderItems,
      totalAmount,
      cogsAmount: Number(totalCogs.toFixed(2)),
      agentFeeAmount,
      netCafeAmount,
      status: 'new',
      paymentMethod: params.paymentMethod,
      paymentStatus: 'paid',
      createdAt: new Date().toISOString(),
      prepEstimatedMinutes: maxPrepTime,
      auditLog: [
        {
          timestamp: new Date().toISOString(),
          actorName: `${params.clientName || 'Клиент'} (PWA)`,
          role: 'client',
          action: `Заказ #${newOrderNumber} оформлен и оплачен через ${params.paymentMethod === 'sbp' ? 'СБП' : 'карту'}`
        }
      ]
    };

    setOrders(prev => [newOrder, ...prev]);

    if (soundEnabled) {
      playNewOrderSound();
    }

    try {
      const bc = new BroadcastChannel('cafe_kds_realtime_sync');
      bc.postMessage({ type: 'ORDER_CREATED', orderNumber: newOrderNumber });
      bc.close();
    } catch {
      // Fallback
    }

    return newOrder;
  }, [tables, dishes, ingredients, orders, settings, soundEnabled, selectedPointId, fifoDeductBatchReadyItem, unitDeductItem]);

  const pushUndoAction = useCallback((action: UndoableAction) => {
    setUndoHistory(prev => [action, ...prev.slice(0, 15)]);
  }, []);

  const undoLastAction = useCallback((): boolean => {
    if (undoHistory.length === 0) return false;

    const actionToUndo = undoHistory[0];
    setUndoHistory(prev => prev.slice(1));

    if (actionToUndo.type === 'status_change' || actionToUndo.type === 'handover' || actionToUndo.type === 'mark_ready') {
      setOrders(prev => prev.map(o => {
        if (o.id !== actionToUndo.orderId) return o;
        const now = new Date().toISOString();
        const updatedAudit = [
          ...o.auditLog,
          {
            timestamp: now,
            actorName: currentUser.name,
            role: currentUser.role,
            action: `↩️ Действие отменено (Undo): Возврат из «${actionToUndo.newStatus}» в статус «${actionToUndo.prevStatus}»`
          }
        ];

        return {
          ...o,
          status: actionToUndo.prevStatus,
          readyAt: actionToUndo.prevStatus === 'cooking' || actionToUndo.prevStatus === 'accepted' ? undefined : o.readyAt,
          completedAt: actionToUndo.prevStatus !== 'completed' ? undefined : o.completedAt,
          auditLog: updatedAudit
        };
      }));
      return true;
    } else if (actionToUndo.type === 'mass_handover') {
      const orderIdsToRevert = actionToUndo.orderIds || [];
      setOrders(prev => prev.map(o => {
        if (!orderIdsToRevert.includes(o.id)) return o;
        const now = new Date().toISOString();
        const updatedAudit = [
          ...o.auditLog,
          {
            timestamp: now,
            actorName: currentUser.name,
            role: currentUser.role,
            action: '↩️ Массовая выдача отменена (Undo): Возврат в статус «Готов к выдаче»'
          }
        ];
        return {
          ...o,
          status: 'ready' as OrderStatus,
          completedAt: undefined,
          auditLog: updatedAudit
        };
      }));
      return true;
    }
    return false;
  }, [undoHistory, currentUser]);

  const massCompleteReadyOrders = useCallback((orderIds?: string[], staffName?: string): number => {
    const now = new Date().toISOString();
    const actor = staffName || currentUser.name;
    let targetOrders: Order[] = [];

    setOrders(prev => {
      targetOrders = prev.filter(o => {
        if (orderIds && orderIds.length > 0) {
          return orderIds.includes(o.id) && o.status === 'ready';
        }
        return o.status === 'ready';
      });

      if (targetOrders.length === 0) return prev;

      return prev.map(order => {
        const isTarget = targetOrders.some(t => t.id === order.id);
        if (!isTarget) return order;

        const fnNumber = '996044030192831';
        const kktNumber = '00048291039841';
        const fpd = Math.floor(1000000000 + Math.random() * 9000000000).toString();
        const receiptNumber = `ЧЕК-${String(order.orderNumber).padStart(4, '0')}`;
        const qrPayload = `t=${now.replace(/[-:]/g, '').slice(0, 15)}&s=${order.totalAmount.toFixed(2)}&fn=${fnNumber}&i=${order.orderNumber}&fp=${fpd}&n=1`;

        const fiscalReceipt: FiscalReceipt = {
          receiptNumber,
          fpd,
          fnNumber,
          kktNumber,
          shiftNumber: 42,
          issuedAt: now,
          qrPayload,
          total: order.totalAmount,
          agentFee: order.agentFeeAmount,
          cafeRevenue: order.netCafeAmount,
          taxSystem: 'УСН Доходы (6%)',
          cafeInn: settings.inn,
          cafeName: settings.name,
          agentName: settings.agentName
        };

        const updatedAudit = [
          ...order.auditLog,
          {
            timestamp: now,
            actorName: actor,
            role: currentUser.role,
            action: `⚡ Экспресс-выдача (массовая). Фискальный чек ${receiptNumber} сформирован`
          }
        ];

        return {
          ...order,
          status: 'completed' as OrderStatus,
          completedAt: now,
          auditLog: updatedAudit,
          fiscalReceipt
        };
      });
    });

    if (targetOrders.length > 0) {
      pushUndoAction({
        id: `undo-${Date.now()}`,
        type: 'mass_handover',
        prevStatus: 'ready',
        newStatus: 'completed',
        timestamp: Date.now(),
        description: `Массовая выдача ${targetOrders.length} готовых заказов`,
        orderIds: targetOrders.map(t => t.id)
      });
      if (soundEnabled) playOrderReadySound();
    }

    return targetOrders.length;
  }, [currentUser, settings, pushUndoAction, soundEnabled]);

  const scanAndHighlightOrder = useCallback((query: string): Order | null => {
    const clean = query.trim().toUpperCase().replace(/^#|^ORD-/, '');
    if (!clean) return null;

    let matched: Order | null = null;
    orders.forEach(o => {
      if (String(o.orderNumber) === clean) matched = o;
      else if (o.clientPickupCode && String(o.clientPickupCode) === clean) matched = o;
      else if (o.id.toUpperCase().includes(clean)) matched = o;
      else if (o.clientName.toUpperCase().includes(clean)) matched = o;
      else if (o.clientPhone && o.clientPhone.includes(clean)) matched = o;
      else if (o.clientQrPayload && o.clientQrPayload.includes(clean)) matched = o;
    });

    if (matched) {
      const foundOrder: Order = matched;
      // Glow order for 8 seconds
      setOrders(prev => prev.map(o => o.id === foundOrder.id ? { ...o, highlightedUntil: Date.now() + 8000 } : o));
      if (soundEnabled) playOrderReadySound();
      return foundOrder;
    }
    return null;
  }, [orders, soundEnabled]);

  const assignOrderStaff = useCallback((orderId: string, staffId: string, staffName: string) => {
    setOrders(prev => prev.map(o => {
      if (o.id !== orderId) return o;
      return {
        ...o,
        assignedStaffId: staffId,
        assignedStaffName: staffName,
        auditLog: [
          ...o.auditLog,
          {
            timestamp: new Date().toISOString(),
            actorName: staffName,
            role: 'cook',
            action: `Заказ взят в работу: ${staffName}`
          }
        ]
      };
    }));
  }, []);

  // Update whole order status
  const updateOrderStatus = useCallback((orderId: string, newStatus: OrderStatus, note?: string) => {
    setOrders(prevOrders => {
      const target = prevOrders.find(o => o.id === orderId);
      if (target && target.status !== newStatus) {
        pushUndoAction({
          id: `undo-${Date.now()}`,
          type: newStatus === 'ready' ? 'mark_ready' : newStatus === 'completed' ? 'handover' : 'status_change',
          orderId,
          orderNumber: target.orderNumber,
          prevStatus: target.status,
          newStatus,
          timestamp: Date.now(),
          description: `Заказ #${target.orderNumber}: ${target.status} ➔ ${newStatus}`
        });
      }

      return prevOrders.map(order => {
        if (order.id !== orderId) return order;

        const now = new Date().toISOString();
        const updatedAudit = [
          ...order.auditLog,
          {
            timestamp: now,
            actorName: currentUser.name,
            role: currentUser.role,
            action: `Смена статуса на «${newStatus === 'accepted' ? 'Принят в работу' : newStatus === 'cooking' ? 'Готовится' : newStatus === 'ready' ? 'Готов к выдаче' : newStatus === 'completed' ? 'Выдан клиенту' : newStatus}»`,
            prevStatus: order.status,
            newStatus: newStatus,
            note
          }
        ];

        let acceptedAt = order.acceptedAt;
        let cookingStartedAt = order.cookingStartedAt;
        let readyAt = order.readyAt;
        let completedAt = order.completedAt;

        if (newStatus === 'accepted' && !acceptedAt) acceptedAt = now;
        if (newStatus === 'cooking' && !cookingStartedAt) cookingStartedAt = now;
        if (newStatus === 'ready' && !readyAt) {
          readyAt = now;
          if (soundEnabled) playOrderReadySound();
        }
        if (newStatus === 'completed' && !completedAt) completedAt = now;

        // Update all items status to cooking/ready accordingly if mass changing
        const updatedItems = order.items.map(item => {
          if (newStatus === 'cooking' && item.itemStatus === 'pending') {
            return { ...item, itemStatus: 'cooking' as ItemStatus };
          }
          if (newStatus === 'ready') {
            return { ...item, itemStatus: 'ready' as ItemStatus, readyAt: item.readyAt || now };
          }
          return item;
        });

        return {
          ...order,
          status: newStatus,
          acceptedAt,
          cookingStartedAt,
          readyAt,
          completedAt,
          items: updatedItems,
          auditLog: updatedAudit
        };
      });
    });

    try {
      const bc = new BroadcastChannel('cafe_kds_realtime_sync');
      bc.postMessage({ type: 'ORDER_STATUS_CHANGED', orderId, newStatus });
      bc.close();
    } catch {
      // Fallback
    }
  }, [currentUser, soundEnabled, pushUndoAction]);

  // Update item-level status
  const updateOrderItemStatus = useCallback((orderId: string, itemId: string, newItemStatus: ItemStatus) => {
    setOrders(prevOrders => prevOrders.map(order => {
      if (order.id !== orderId) return order;

      const now = new Date().toISOString();
      let modifiedItemName = '';

      const updatedItems = order.items.map(item => {
        if (item.id === itemId) {
          modifiedItemName = item.name;
          return {
            ...item,
            itemStatus: newItemStatus,
            readyAt: newItemStatus === 'ready' ? now : undefined
          };
        }
        return item;
      });

      const allItemsReady = updatedItems.every(i => i.itemStatus === 'ready');
      const anyCooking = updatedItems.some(i => i.itemStatus === 'cooking' || i.itemStatus === 'ready');

      let newOrderStatus = order.status;
      let readyAt = order.readyAt;
      let cookingStartedAt = order.cookingStartedAt;

      if (allItemsReady && order.status !== 'ready' && order.status !== 'completed') {
        newOrderStatus = 'ready';
        readyAt = now;
        if (soundEnabled) playOrderReadySound();
      } else if (anyCooking && order.status === 'new') {
        newOrderStatus = 'cooking';
        cookingStartedAt = cookingStartedAt || now;
      }

      const updatedAudit = [
        ...order.auditLog,
        {
          timestamp: now,
          actorName: currentUser.name,
          role: currentUser.role,
          action: `Позиция «${modifiedItemName}» переведена в статус «${newItemStatus === 'ready' ? 'Готово' : newItemStatus === 'cooking' ? 'Готовится' : 'Ожидание'}»`
        }
      ];

      return {
        ...order,
        items: updatedItems,
        status: newOrderStatus,
        cookingStartedAt,
        readyAt,
        auditLog: updatedAudit
      };
    }));
  }, [currentUser, soundEnabled]);

  // Hand-off order to client & issue official fiscal receipt
  const completeAndFiscalizeOrder = useCallback((orderId: string) => {
    setOrders(prevOrders => {
      const target = prevOrders.find(o => o.id === orderId);
      if (target) {
        pushUndoAction({
          id: `undo-${Date.now()}`,
          type: 'handover',
          orderId,
          orderNumber: target.orderNumber,
          prevStatus: target.status,
          newStatus: 'completed',
          timestamp: Date.now(),
          description: `Выдача заказа #${target.orderNumber}`
        });
      }

      return prevOrders.map(order => {
        if (order.id !== orderId) return order;

        const now = new Date().toISOString();
        const fnNumber = '996044030192831';
        const kktNumber = '00048291039841';
        const fpd = Math.floor(1000000000 + Math.random() * 9000000000).toString();
        const receiptNumber = `ЧЕК-${String(order.orderNumber).padStart(4, '0')}`;
        const qrPayload = `t=${now.replace(/[-:]/g, '').slice(0, 15)}&s=${order.totalAmount.toFixed(2)}&fn=${fnNumber}&i=${order.orderNumber}&fp=${fpd}&n=1`;

        const fiscalReceipt: FiscalReceipt = {
          receiptNumber,
          fpd,
          fnNumber,
          kktNumber,
          shiftNumber: 42,
          issuedAt: now,
          qrPayload,
          total: order.totalAmount,
          agentFee: order.agentFeeAmount,
          cafeRevenue: order.netCafeAmount,
          taxSystem: 'УСН Доходы (6%)',
          cafeInn: settings.inn,
          cafeName: settings.name,
          agentName: settings.agentName
        };

        const updatedAudit = [
          ...order.auditLog,
          {
            timestamp: now,
            actorName: currentUser.name,
            role: currentUser.role,
            action: `Заказ выдан клиенту. Сформирован фискальный чек ${receiptNumber} (ФПД: ${fpd})`
          }
        ];

        return {
          ...order,
          status: 'completed' as OrderStatus,
          completedAt: now,
          auditLog: updatedAudit,
          fiscalReceipt
        };
      });
    });
  }, [currentUser, settings, pushUndoAction]);

  // Record Agent Payout
  const recordPayout = useCallback((amount: number, docNumber: string, note?: string) => {
    const newPayout: PayoutRecord = {
      id: `pay-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      amount,
      status: 'completed',
      paymentDocNumber: docNumber || `ПП-${new Date().toISOString().split('T')[0]}-${Math.floor(Math.random() * 900 + 100)}`,
      recipientAccount: `${settings.bankAccount} (${settings.bankName})`,
      note: note || 'Перечисление выручки принципалу за вычетом комиссии платформы'
    };

    setPayouts(prev => [newPayout, ...prev]);
  }, [settings]);

  // Quick Demo Simulator
  const simulateIncomingOrder = useCallback(() => {
    const sampleNames = ['Александр Б.', 'Елена С.', 'Дмитрий В.', 'Мария К.', 'Илья О.'];
    const randomName = sampleNames[Math.floor(Math.random() * sampleNames.length)];
    const randomTable = tables[Math.floor(Math.random() * tables.length)];
    const randomDish1 = dishes[Math.floor(Math.random() * dishes.length)];
    const randomDish2 = dishes[Math.floor(Math.random() * dishes.length)];

    placeClientOrder({
      clientName: randomName,
      clientPhone: `+7 (9${Math.floor(Math.random() * 90 + 10)}) ${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 90 + 10)}-${Math.floor(Math.random() * 90 + 10)}`,
      tableId: randomTable.id,
      isTakeaway: randomTable.isTakeaway || false,
      items: [
        { dishId: randomDish1.id, quantity: 1, selectedModifiers: [] },
        { dishId: randomDish2.id, quantity: 1, selectedModifiers: [] }
      ],
      paymentMethod: Math.random() > 0.5 ? 'sbp' : 'card_online'
    });
  }, [placeClientOrder, tables, dishes]);

  // Financial Metrics computation
  const financialMetrics = useMemo(() => {
    const paidOrders = orders.filter(o => o.paymentStatus === 'paid' && o.status !== 'cancelled');
    const grossRevenue = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const agentFeeTotal = paidOrders.reduce((sum, o) => sum + o.agentFeeAmount, 0);
    const totalCogs = paidOrders.reduce((sum, o) => sum + o.cogsAmount, 0);
    const totalPayouts = payouts.reduce((sum, p) => p.status === 'completed' ? sum + p.amount : sum, 0);

    // Agent debt to cafe: Gross revenue - Agent fee - Already paid out to cafe
    const agentDebtToCafe = Math.max(0, Number((grossRevenue - agentFeeTotal - totalPayouts).toFixed(2)));
    const totalProfit = Number((grossRevenue - agentFeeTotal - totalCogs).toFixed(2));
    const marginPercent = grossRevenue > 0 ? Number(((totalProfit / grossRevenue) * 100).toFixed(1)) : 0;

    // Today's metrics
    const todayStr = new Date().toISOString().split('T')[0];
    const todayOrders = paidOrders.filter(o => o.createdAt.startsWith(todayStr));
    const todayRevenue = todayOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const todayAgentFee = todayOrders.reduce((sum, o) => sum + o.agentFeeAmount, 0);
    const todayAgentDebt = Number((todayRevenue - todayAgentFee).toFixed(2));

    return {
      grossRevenue,
      totalOrdersCount: paidOrders.length,
      agentFeeTotal,
      totalPayouts,
      agentDebtToCafe,
      totalCogs,
      totalProfit,
      marginPercent,
      todayRevenue,
      todayOrdersCount: todayOrders.length,
      todayAgentDebt
    };
  }, [orders, payouts]);

  // Generate Periodic Agent Report
  const generateAgentReport = useCallback((periodType: 'day' | 'week' | 'month'): AgentPeriodicReport => {
    const now = new Date();
    let startDate = new Date();

    if (periodType === 'day') {
      startDate.setHours(0, 0, 0, 0);
    } else if (periodType === 'week') {
      startDate.setDate(now.getDate() - 7);
    } else if (periodType === 'month') {
      startDate.setMonth(now.getMonth() - 1);
    }

    const filtered = orders.filter(o => o.paymentStatus === 'paid' && new Date(o.createdAt) >= startDate);
    const grossRevenue = filtered.reduce((s, o) => s + o.totalAmount, 0);
    const totalAgentFee = filtered.reduce((s, o) => s + o.agentFeeAmount, 0);
    const totalPayoutsPeriod = payouts.reduce((s, p) => s + p.amount, 0);

    return {
      id: `rep-${Date.now()}`,
      periodType,
      startDate: startDate.toISOString().split('T')[0],
      endDate: now.toISOString().split('T')[0],
      totalOrdersCount: filtered.length,
      grossRevenue,
      totalAgentFee,
      totalPayouts: totalPayoutsPeriod,
      netOwedDebt: Math.max(0, grossRevenue - totalAgentFee - totalPayoutsPeriod),
      generatedAt: now.toISOString(),
      transactions: filtered.map(o => ({
        orderNumber: o.orderNumber,
        date: o.createdAt,
        totalAmount: o.totalAmount,
        agentFee: o.agentFeeAmount,
        cafeShare: o.netCafeAmount,
        paymentMethod: o.paymentMethod === 'sbp' ? 'СБП' : 'Банковская карта'
      }))
    };
  }, [orders, payouts]);

  // 1C & Excel CSV Exporters with UTF-8 BOM for 1C:Предприятие
  const exportArchiveCsv = useCallback(() => {
    const headers = ['Номер заказа', 'Дата создания', 'Клиент', 'Стол / Самовывоз', 'Сумма (руб)', 'Комиссия агента', 'Выручка точки', 'Себестоимость', 'Статус', 'Способ оплаты', 'Время готовности'];
    const rows = orders.map(o => [
      o.orderNumber,
      new Date(o.createdAt).toLocaleString('ru-RU'),
      o.clientName,
      o.tableName,
      o.totalAmount,
      o.agentFeeAmount,
      o.netCafeAmount,
      o.cogsAmount,
      o.status,
      o.paymentMethod,
      o.readyAt ? new Date(o.readyAt).toLocaleTimeString('ru-RU') : '-'
    ]);

    const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `orders_archive_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }, [orders]);

  const export1CReportCsv = useCallback(() => {
    const headers = ['КодОперации', 'НомерДокумента', 'Дата', 'Принципал_ИНН', 'Принципал_Наименование', 'Агент_ИНН', 'Агент_Наименование', 'СуммаВзаиморасчетов', 'ВознаграждениеАгента', 'СуммаКВыплатеПринципалу', 'СтатусОплаты'];
    const paidOrders = orders.filter(o => o.paymentStatus === 'paid');
    const rows = paidOrders.map(o => [
      'AGENT_RETAIL_PAYMENT',
      `ORD-${o.orderNumber}`,
      new Date(o.createdAt).toISOString(),
      settings.inn,
      `"${settings.name}"`,
      settings.agentInn,
      `"${settings.agentName}"`,
      o.totalAmount.toFixed(2),
      o.agentFeeAmount.toFixed(2),
      o.netCafeAmount.toFixed(2),
      'PAID'
    ]);

    const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `1C_Agent_Settlement_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }, [orders, settings]);

  const activeOrders = useMemo(() => {
    return orders.filter(o => o.status === 'new' || o.status === 'accepted' || o.status === 'cooking' || o.status === 'ready');
  }, [orders]);

  const completedOrders = useMemo(() => {
    return orders.filter(o => o.status === 'completed' || o.status === 'cancelled');
  }, [orders]);

  return (
    <CafeContext.Provider
      value={{
        currentUser,
        currentRole,
        setCurrentRole,
        setCurrentUser,
        currentTab,
        setCurrentTab,
        theme,
        setTheme,
        toggleTheme,
        soundEnabled,
        setSoundEnabled,
        selectedStationFilter,
        setSelectedStationFilter,
        settings,
        updateSettings,
        stations,
        tables,
        addTable,
        removeTable,
        staffList,
        addStaff,
        updateStaff,
        ingredients,
        stockMovements,
        replenishIngredient,
        salesPoints,
        selectedPointId,
        setSelectedPointId,
        itemBatches,
        itemStocks,
        itemMovements,
        quickAdjustStock,
        setExactStock,
        getDishAvailability,
        fifoDeductBatchReadyItem,
        unitDeductItem,
        quickAcceptance,
        quickWriteoff,
        reconcileShiftStock,
        updateDishStockConfig,
        dishes,
        createDish,
        updateDish,
        toggleDishActive,
        getDishStopListStatus,
        orders,
        activeOrders,
        completedOrders,
        undoHistory,
        undoLastAction,
        massCompleteReadyOrders,
        scanAndHighlightOrder,
        activeStaffId,
        setActiveStaffId,
        assignOrderStaff,
        placeClientOrder,
        updateOrderStatus,
        updateOrderItemStatus,
        completeAndFiscalizeOrder,
        simulateIncomingOrder,
        payouts,
        recordPayout,
        financialMetrics,
        generateAgentReport,
        exportArchiveCsv,
        export1CReportCsv
      }}
    >
      {children}
    </CafeContext.Provider>
  );
};

export const useCafe = () => {
  const context = useContext(CafeContext);
  if (!context) {
    throw new Error('useCafe must be used within a CafeProvider');
  }
  return context;
};

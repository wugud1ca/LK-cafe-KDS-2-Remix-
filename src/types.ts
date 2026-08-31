export type UserRole = 'owner' | 'manager' | 'cook' | 'waiter' | 'client';

export type AccountingMode = 'recipe_based' | 'unit_based' | 'batch_ready' | 'no_stock';

export type ItemUnit = 'шт' | 'стакан' | 'порция' | 'бутылка' | 'бут' | 'упаковка' | 'упак' | 'г' | 'мл' | 'кг' | 'л';

export type BatchStatus = 'active' | 'expiring_soon' | 'expired' | 'depleted' | 'hidden';

export type ItemMovementType =
  | 'acceptance'
  | 'online_reserve'
  | 'online_writeoff'
  | 'reserve_release'
  | 'spoilage'
  | 'expiry_writeoff'
  | 'manual_adjustment'
  | 'inventory_correction';

export type MovementSourceEntityType = 'order' | 'batch' | 'inventory' | 'manual_action' | 'system';

export type StationId = 'kitchen' | 'grill' | 'bar' | 'pack';

export type OrderStatus = 'new' | 'accepted' | 'cooking' | 'ready' | 'completed' | 'cancelled';

export type ItemStatus = 'pending' | 'cooking' | 'ready';

export type PaymentMethod = 'sbp' | 'card_online' | 'cash';

export type PaymentStatus = 'paid' | 'pending_cash' | 'refunded';

export type StorageLocation = 'fridge_plus4' | 'freezer_minus18' | 'dry_storage' | 'bar_rack' | 'showcase_ambient' | 'showcase_chilled';

export type MovementType = 'incoming' | 'order_deduction' | 'manual_adjustment' | 'write_off';

export interface SalesPoint {
  id: string;
  name: string;
  type: 'coffee_point' | 'grab_and_go' | 'cafe_bistro' | 'bakery_island';
  address: string;
  onlineReserveStrategy: 'immediate_deduct' | 'reserve_first';
  defaultSafetyStock: number;
  autoHideOutOfStockOnline: boolean;
  alertExpiryHours: number;
}

export interface ItemBatch {
  id: string;
  itemId: string;
  itemName: string;
  pointId: string;
  acceptedAt: string;
  quantityReceived: number;
  quantityLeft: number;
  expiresAt?: string;
  status: BatchStatus;
  comment?: string;
  supplierCostPerUnit?: number;
}

export interface ItemStock {
  itemId: string;
  pointId: string;
  physicalStock: number;
  reservedStock: number;
  availableStock: number; // Formula: physicalStock - reservedStock - safetyStock (clamped >= 0)
  safetyStock: number;
  minStock: number;
  updatedAt: string;
}

export interface ItemMovement {
  id: string;
  itemId: string;
  itemName: string;
  batchId?: string;
  pointId: string;
  type: ItemMovementType;
  quantity: number;
  stockBefore: number;
  stockAfter: number;
  sourceEntityType?: MovementSourceEntityType;
  sourceEntityId?: string;
  source?: 'online' | 'shift_check' | 'manual' | 'batch';
  employeeId?: string;
  employeeName: string;
  reason?: string;
  orderNumber?: number;
  createdAt: string;
}

export interface CafeSettings {
  id: string;
  name: string;
  slogan: string;
  address: string;
  phone: string;
  workHours: string;
  inn: string;
  ogrn: string;
  bankAccount: string;
  bik: string;
  bankName: string;
  payoutAccount: string;
  agentName: string;
  agentInn: string;
  agentFeePercent: number; // e.g. 5.0 (%)
  agentFeeFixed: number;   // e.g. 0 (руб)
  autoStopListEnabled: boolean;
  currency: string;
  avgPrepTimesByCategory: Record<string, number>; // in minutes
}

export interface Station {
  id: StationId;
  name: string;
  iconName: string;
  description: string;
  color: string;
}

export interface TableZone {
  id: string;
  number: number;
  name: string;
  zone: string;
  isTakeaway?: boolean;
}

export interface Staff {
  id: string;
  name: string;
  role: UserRole;
  stationId?: StationId;
  phone: string;
  pin: string;
  active: boolean;
  avatar?: string;
}

export interface Ingredient {
  id: string;
  name: string;
  unit: 'г' | 'мл' | 'шт' | 'кг' | 'л';
  currentStock: number;
  minStockThreshold: number;
  costPerUnit: number; // cost in rubles per unit
  storageLocation: StorageLocation;
  lastReplenishedAt: string;
}

export interface StockMovement {
  id: string;
  ingredientId: string;
  ingredientName: string;
  type: MovementType;
  amount: number;
  unit: string;
  prevStock: number;
  newStock: number;
  reason: string;
  timestamp: string;
  performedBy: string;
  orderNumber?: number;
}

export interface TechCardItem {
  ingredientId: string;
  ingredientName: string;
  grossWeight: number; // Брутто (в единицах ингредиента)
  netWeight: number;   // Нетто (после очистки/обработки)
  wastePercent: number; // % отходов
  unit: string;
}

export interface ModifierOption {
  id: string;
  name: string;
  priceDelta: number;
  isDefault?: boolean;
  ingredientDeductions?: { ingredientId: string; amount: number }[];
}

export interface SelectedModifier {
  groupId: string;
  groupName: string;
  optionId: string;
  name: string;
  price: number;
}

export interface CartItem {
  id: string;
  dish: Dish;
  quantity: number;
  selectedModifiers: SelectedModifier[];
  totalPrice: number;
  comment?: string;
}


export interface ModifierGroup {
  id: string;
  name: string;
  required: boolean;
  multiSelect: boolean;
  options: ModifierOption[];
}

export interface Dish {
  id: string;
  name: string;
  category: string;
  image: string;
  price: number;
  priceHistory: { price: number; date: string; reason?: string }[];
  stationId: StationId;
  description: string;
  compositionSummary: string;
  compositionText?: string; // Состав блюда простым текстом (как в Яндекс.Еде)
  allergens: string[];
  isExcise?: boolean; // Подакцизный или маркированный товар (Честный ЗНАК / ЕГАИС / Вода / Энергетики)
  exciseCategory?: 'energy_drink' | 'water' | 'tobacco' | 'craft_beer' | 'syrup' | 'other';
  portionWeightGrams: number;
  calories: number;
  proteins: number;
  fats: number;
  carbs: number;
  accountingMode: AccountingMode;
  unit: ItemUnit;
  sku?: string;
  pointId?: string;
  minStock?: number;
  safetyStock?: number;
  shelfLifeHours?: number;
  costPrice?: number;
  isAvailableOnline: boolean;
  isAvailableOffline: boolean;
  isFoodReadyToEat?: boolean;
  stockQuantity?: number; // Прямой остаток номенклатуры (для малого бизнеса)
  techCard: {
    recipeItems: TechCardItem[];
    preparationSteps: string[];
    platingRequirements: string;
    shelfLifeHours: number;
    storageCondition: string;
  };
  modifiers: ModifierGroup[];
  isActive: boolean;
}

export interface OrderItemModifier {
  groupId: string;
  groupName: string;
  optionId: string;
  optionName: string;
  priceDelta: number;
}

export interface OrderItem {
  id: string;
  dishId: string;
  name: string;
  price: number;
  quantity: number;
  stationId: StationId;
  itemStatus: ItemStatus;
  modifiers: OrderItemModifier[];
  comment?: string;
  allergens: string[];
  readyAt?: string;
}

export interface FiscalReceipt {
  receiptNumber: string;
  fpd: string;
  fnNumber: string;
  kktNumber: string;
  shiftNumber: number;
  issuedAt: string;
  qrPayload: string;
  total: number;
  agentFee: number;
  cafeRevenue: number;
  taxSystem: string;
  cafeInn: string;
  cafeName: string;
  agentName: string;
}

export interface StatusLogEntry {
  timestamp: string;
  actorName: string;
  role: string;
  action: string;
  prevStatus?: string;
  newStatus?: string;
  note?: string;
}

export interface UndoableAction {
  id: string;
  orderId: string;
  orderNumber: number;
  description: string;
  prevStatus: OrderStatus;
  newStatus: OrderStatus;
  timestamp: number;
  assignedStaffName?: string;
}

export interface Order {
  id: string;
  orderNumber: number;
  cafeId: string;
  clientName: string;
  clientPhone: string;
  clientPickupCode?: string; // Пин/код выдачи (например: 492)
  clientQrPayload?: string; // QR токен заказа
  tableId?: string;
  tableName?: string;
  isTakeaway: boolean;
  items: OrderItem[];
  totalAmount: number;
  cogsAmount: number; // Себестоимость по техкартам
  agentFeeAmount: number; // Комиссия агента
  netCafeAmount: number;  // Чистая выручка точки
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  createdAt: string;
  acceptedAt?: string;
  cookingStartedAt?: string;
  readyAt?: string;
  completedAt?: string;
  prepEstimatedMinutes: number;
  assignedStaffId?: string;
  assignedStaffName?: string;
  highlightedUntil?: number; // Временная метка для подсветки сканированного заказа
  auditLog: StatusLogEntry[];
  fiscalReceipt?: FiscalReceipt;
}

export interface PayoutRecord {
  id: string;
  date: string;
  amount: number;
  status: 'completed' | 'processing' | 'rejected';
  paymentDocNumber: string;
  recipientAccount: string;
  note?: string;
}

export interface AgentPeriodicReport {
  id: string;
  periodType: 'day' | 'week' | 'month' | 'custom';
  startDate: string;
  endDate: string;
  totalOrdersCount: number;
  grossRevenue: number;
  totalAgentFee: number;
  totalPayouts: number;
  netOwedDebt: number;
  generatedAt: string;
  transactions: {
    orderNumber: number;
    date: string;
    totalAmount: number;
    agentFee: number;
    cafeShare: number;
    paymentMethod: string;
  }[];
}

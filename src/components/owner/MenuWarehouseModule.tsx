import React, { useState } from 'react';
import { useCafe } from '../../context/CafeContext';
import { Dish, Ingredient, StationId, TechCardItem, AccountingMode, ItemUnit } from '../../types';
import {
  UtensilsCrossed,
  Plus,
  Edit2,
  Trash2,
  History,
  Warehouse,
  Search,
  X,
  Layers,
  Clock,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  Package,
  ArrowDownRight,
  ArrowUpRight,
  TrendingDown,
  Inbox,
  FileText,
  CheckCheck,
  Printer,
  ClipboardList,
  RotateCcw,
  Sparkles,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  Eye,
  Tag,
  Calendar,
  Building2,
  UserCheck,
  Check,
  ArrowRight,
  Filter,
  LayoutGrid,
  List
} from 'lucide-react';

interface DraftDocItem {
  dishId: string;
  quantity: number;
  costPrice: number;
  expiryHours: number;
  comment: string;
}

interface DraftDocument {
  type: 'acceptance' | 'writeoff' | 'reconciliation';
  docNumber: string;
  supplier: string;
  responsiblePerson: string;
  generalComment: string;
  defaultExpiryHours: number;
  items: DraftDocItem[];
}

export const MenuWarehouseModule: React.FC = () => {
  const {
    dishes,
    ingredients,
    stockMovements,
    itemMovements,
    stations,
    itemStocks,
    itemBatches,
    selectedPointId,
    getDishAvailability,
    createDish,
    updateDish,
    toggleDishActive,
    replenishIngredient,
    getDishStopListStatus,
    quickAcceptance,
    quickWriteoff,
    quickAdjustStock,
    setExactStock,
    reconcileShiftStock
  } = useCafe();

  const [activeTab, setActiveTab] = useState<'menu' | 'warehouse' | 'batch_stock' | 'movements'>('menu');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStationFilter, setSelectedStationFilter] = useState<string>('all');
  const [movementSubTab, setMovementSubTab] = useState<'all' | 'ready' | 'raw'>('all');

  // Ready Goods Showcase Search & Filter State
  const [readySearchQuery, setReadySearchQuery] = useState('');
  const [readyCategoryFilter, setReadyCategoryFilter] = useState('all');
  const [readyAccountingFilter, setReadyAccountingFilter] = useState<'all' | 'batch_ready' | 'unit_based'>('all');
  const [readyStockFilter, setReadyStockFilter] = useState<'all' | 'low' | 'in_stock' | 'zero'>('all');
  const [readyViewMode, setReadyViewMode] = useState<'responsive' | 'cards' | 'table'>('responsive');

  // Draft Batch Document State (Комплексный документ приёмки / списания)
  const [draftDoc, setDraftDoc] = useState<DraftDocument>({
    type: 'acceptance',
    docNumber: `ПР-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-01`,
    supplier: 'Кондитерский цех «Сладкий Час»',
    responsiblePerson: 'Смена кухни / Бариста',
    generalComment: 'Утренняя партия готовой продукции на витрину',
    defaultExpiryHours: 24,
    items: []
  });
  const [docToastMessage, setDocToastMessage] = useState<string | null>(null);
  const [isDocSectionExpanded, setIsDocSectionExpanded] = useState<boolean>(true);
  const [isPrintDocModalOpen, setIsPrintDocModalOpen] = useState<boolean>(false);

  // Acceptance Modal State
  const [isAcceptanceModalOpen, setIsAcceptanceModalOpen] = useState(false);
  const [acceptanceDishId, setAcceptanceDishId] = useState<string>('');
  const [acceptanceQuantity, setAcceptanceQuantity] = useState<number>(10);
  const [acceptanceCostPrice, setAcceptanceCostPrice] = useState<number>(100);
  const [acceptanceExpiryHours, setAcceptanceExpiryHours] = useState<number>(24);
  const [acceptanceSupplier, setAcceptanceSupplier] = useState<string>('Собственное производство');

  // Writeoff Modal State
  const [isWriteoffModalOpen, setIsWriteoffModalOpen] = useState(false);
  const [writeoffDishId, setWriteoffDishId] = useState<string>('');
  const [writeoffQuantity, setWriteoffQuantity] = useState<number>(1);
  const [writeoffType, setWriteoffType] = useState<'spoilage' | 'expiry_writeoff' | 'manual_adjustment'>('spoilage');
  const [writeoffReason, setWriteoffReason] = useState<string>('Брак при транспортировке');

  // Restock modal state
  const [selectedIngredientForRestock, setSelectedIngredientForRestock] = useState<Ingredient | null>(null);
  const [restockAmount, setRestockAmount] = useState<number>(1000);
  const [restockCost, setRestockCost] = useState<number>(0);
  const [restockReason, setRestockReason] = useState('Поступление от поставщика');

  // Dish TechCard Edit Modal State
  const [editingDish, setEditingDish] = useState<Dish | null>(null);
  const [isCreatingNewDish, setIsCreatingNewDish] = useState(false);

  // New Dish Form State
  const [dishFormName, setDishFormName] = useState('');
  const [dishFormCategory, setDishFormCategory] = useState('Шаурма');
  const [dishFormPrice, setDishFormPrice] = useState(350);
  const [dishFormStation, setDishFormStation] = useState<StationId>('kitchen');
  const [dishFormImage, setDishFormImage] = useState('https://images.unsplash.com/photo-1561651823-34feb02250e4?w=600&auto=format&fit=crop&q=80');
  const [dishFormDesc, setDishFormDesc] = useState('');
  const [dishFormWeight, setDishFormWeight] = useState(350);
  const [dishFormCalories, setDishFormCalories] = useState(550);
  const [dishFormProteins, setDishFormProteins] = useState(25);
  const [dishFormFats, setDishFormFats] = useState(20);
  const [dishFormCarbs, setDishFormCarbs] = useState(50);
  const [dishFormAllergens, setDishFormAllergens] = useState<string[]>(['Глютен']);
  const [dishRecipeItems, setDishRecipeItems] = useState<TechCardItem[]>([]);
  const [dishPrepSteps, setDishPrepSteps] = useState<string[]>(['Подготовить ингредиенты', 'Запечь на гриле']);
  const [dishPlating, setDishPlating] = useState('Подача в фирменной упаковке');
  const [dishShelfLife, setDishShelfLife] = useState(1);
  const [dishStorageCond, setDishStorageCond] = useState('+65°C в тепловой витрине');

  // Simplified inventory / ready-goods & Yandex.Eats style composition fields
  const [dishFormAccountingMode, setDishFormAccountingMode] = useState<AccountingMode>('recipe_based');
  const [dishFormSafetyStock, setDishFormSafetyStock] = useState<number>(2);
  const [dishFormMinStock, setDishFormMinStock] = useState<number>(5);
  const [dishFormCostPrice, setDishFormCostPrice] = useState<number>(120);
  const [dishFormUnit, setDishFormUnit] = useState<ItemUnit>('шт');
  const [dishFormCompositionText, setDishFormCompositionText] = useState<string>('');
  const [dishFormIsExcise, setDishFormIsExcise] = useState<boolean>(false);
  const [dishFormExciseCategory, setDishFormExciseCategory] = useState<string>('');
  const [dishFormStockQuantity, setDishFormStockQuantity] = useState<number>(10);

  // Handle opening Dish Modal for Edit
  const handleOpenEditDish = (dish: Dish) => {
    setEditingDish(dish);
    setDishFormName(dish.name);
    setDishFormCategory(dish.category);
    setDishFormPrice(dish.price);
    setDishFormStation(dish.stationId);
    setDishFormImage(dish.image);
    setDishFormDesc(dish.description);
    setDishFormWeight(dish.portionWeightGrams);
    setDishFormCalories(dish.calories);
    setDishFormProteins(dish.proteins);
    setDishFormFats(dish.fats);
    setDishFormCarbs(dish.carbs);
    setDishFormAllergens(dish.allergens);
    setDishRecipeItems(dish.techCard.recipeItems);
    setDishPrepSteps(dish.techCard.preparationSteps);
    setDishPlating(dish.techCard.platingRequirements);
    setDishShelfLife(dish.techCard.shelfLifeHours);
    setDishStorageCond(dish.techCard.storageCondition);
    setDishFormAccountingMode(dish.accountingMode || 'recipe_based');
    setDishFormSafetyStock(dish.safetyStock || 0);
    setDishFormMinStock(dish.minStock || 3);
    setDishFormCostPrice(dish.costPrice || 100);
    setDishFormUnit(dish.unit || 'шт');
    setDishFormCompositionText(dish.compositionText || dish.compositionSummary || '');
    setDishFormIsExcise(dish.isExcise || false);
    setDishFormExciseCategory(dish.exciseCategory || '');
    setDishFormStockQuantity(dish.stockQuantity ?? (itemStocks[dish.id]?.physicalStock || 10));
    setIsCreatingNewDish(false);
  };

  // Handle opening Dish Modal for Create
  const handleOpenCreateDish = () => {
    setEditingDish(null);
    setDishFormName('');
    setDishFormCategory('Шаурма');
    setDishFormPrice(380);
    setDishFormStation('kitchen');
    setDishFormImage('https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600&auto=format&fit=crop&q=80');
    setDishFormDesc('Фирменное блюдо от шеф-повара');
    setDishFormWeight(380);
    setDishFormCalories(600);
    setDishFormProteins(30);
    setDishFormFats(22);
    setDishFormCarbs(55);
    setDishFormAllergens(['Глютен']);
    setDishRecipeItems([
      { ingredientId: ingredients[0]?.id || 'ing-lavash', ingredientName: ingredients[0]?.name || 'Лаваш', grossWeight: 1, netWeight: 1, wastePercent: 0, unit: 'шт' }
    ]);
    setDishPrepSteps(['Сборка и прогрев на гриле']);
    setDishPlating('Фирменный крафт-пакет');
    setDishShelfLife(1);
    setDishStorageCond('+65°C');
    setDishFormAccountingMode('recipe_based');
    setDishFormSafetyStock(2);
    setDishFormMinStock(5);
    setDishFormCostPrice(120);
    setDishFormUnit('шт');
    setDishFormCompositionText('Филе цыпленка гриль, тонкий лаваш, хрустящий огурец, томаты, свежая зелень, фирменный чесночный соус');
    setDishFormIsExcise(false);
    setDishFormExciseCategory('');
    setDishFormStockQuantity(10);
    setIsCreatingNewDish(true);
  };

  // Save Dish (Create or Update)
  const handleSaveDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dishFormName.trim()) return;

    const dishPayload = {
      name: dishFormName,
      category: dishFormCategory,
      image: dishFormImage,
      price: dishFormPrice,
      stationId: dishFormStation,
      description: dishFormDesc,
      compositionText: dishFormCompositionText,
      compositionSummary: dishFormCompositionText || dishRecipeItems.map(i => i.ingredientName).join(', '),
      allergens: dishFormAllergens,
      portionWeightGrams: dishFormWeight,
      calories: dishFormCalories,
      proteins: dishFormProteins,
      fats: dishFormFats,
      carbs: dishFormCarbs,
      accountingMode: dishFormAccountingMode,
      unit: dishFormUnit,
      safetyStock: dishFormSafetyStock,
      minStock: dishFormMinStock,
      costPrice: dishFormCostPrice,
      isExcise: dishFormIsExcise,
      exciseCategory: dishFormIsExcise ? dishFormExciseCategory : undefined,
      stockQuantity: dishFormStockQuantity,
      techCard: {
        recipeItems: dishRecipeItems,
        preparationSteps: dishPrepSteps,
        platingRequirements: dishPlating,
        shelfLifeHours: dishShelfLife,
        storageCondition: dishStorageCond
      },
      modifiers: editingDish ? editingDish.modifiers : [],
      isActive: true
    };

    if (editingDish) {
      updateDish(editingDish.id, dishPayload, 'Обновление параметров блюда и режима учета');
      if (dishFormStockQuantity !== undefined) {
        setExactStock(editingDish.id, dishFormStockQuantity, 'Обновление остатка из карточки товара');
      }
    } else {
      createDish(dishPayload);
    }

    setEditingDish(null);
    setIsCreatingNewDish(false);
  };

  // Restock Submit
  const handleRestockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIngredientForRestock || restockAmount <= 0) return;
    replenishIngredient(
      selectedIngredientForRestock.id,
      restockAmount,
      restockCost > 0 ? restockCost : selectedIngredientForRestock.costPerUnit,
      restockReason
    );
    setSelectedIngredientForRestock(null);
  };

  // Helper to select dish for acceptance with auto-filled defaults
  const selectDishForAcceptance = (dishId: string) => {
    setAcceptanceDishId(dishId);
    const target = dishes.find(d => d.id === dishId);
    if (target) {
      if (target.costPrice) setAcceptanceCostPrice(target.costPrice);
      const hours = target.shelfLifeHours || target.techCard?.shelfLifeHours || 24;
      setAcceptanceExpiryHours(hours);
      
      if (target.category === 'Выпечка & Десерты') {
        setAcceptanceSupplier('Кондитерский цех «Сладкий Час»');
      } else if (target.category === 'Кофе & Напитки') {
        setAcceptanceSupplier('Крафтовый розлив & Фреш-бар');
      } else if (target.category === 'Сэндвичи & Еда' || target.category === 'Завтраки & Ланчи') {
        setAcceptanceSupplier('Фабрика-кухня (Холодный цех)');
      } else {
        setAcceptanceSupplier('Собственное производство');
      }
    }
  };

  // Helper to open acceptance with guaranteed selection
  const openAcceptanceModal = (dishId?: string) => {
    const ready = dishes.filter(d => d.accountingMode === 'batch_ready' || d.accountingMode === 'unit_based');
    const targetId = dishId || acceptanceDishId || ready[0]?.id || dishes[0]?.id;
    if (targetId) {
      selectDishForAcceptance(targetId);
    }
    setIsAcceptanceModalOpen(true);
  };

  // Helper to open writeoff with guaranteed selection
  const openWriteoffModal = (dishId?: string) => {
    const ready = dishes.filter(d => d.accountingMode === 'batch_ready' || d.accountingMode === 'unit_based');
    const targetId = dishId || writeoffDishId || ready[0]?.id || dishes[0]?.id;
    if (targetId) {
      selectDishForWriteoff(targetId);
    }
    setIsWriteoffModalOpen(true);
  };

  // Helper to select dish for writeoff
  const selectDishForWriteoff = (dishId: string) => {
    setWriteoffDishId(dishId);
    setWriteoffQuantity(1);
    setWriteoffReason('Брак витрины / повреждение упаковки');
  };

  // Acceptance Submit for Ready Batch
  const handleAcceptanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const readyDishes = dishes.filter(d => d.accountingMode === 'batch_ready' || d.accountingMode === 'unit_based');
    const effectiveDishId = acceptanceDishId || readyDishes[0]?.id || dishes[0]?.id;
    if (!effectiveDishId || acceptanceQuantity <= 0) return;
    const targetDish = dishes.find(d => d.id === effectiveDishId);
    if (!targetDish) return;
    
    // Auto convert to batch_ready if needed
    if (targetDish.accountingMode !== 'batch_ready' && targetDish.accountingMode !== 'unit_based') {
      updateDish(targetDish.id, {
        accountingMode: 'batch_ready',
        costPrice: acceptanceCostPrice,
        minStock: targetDish.minStock || 3,
        safetyStock: targetDish.safetyStock || 1
      });
    }

    const expiresAtIso = acceptanceExpiryHours > 0
      ? new Date(Date.now() + acceptanceExpiryHours * 3600 * 1000).toISOString()
      : undefined;

    quickAcceptance({
      pointId: selectedPointId,
      items: [{
        itemId: effectiveDishId,
        quantity: acceptanceQuantity,
        expiresAt: expiresAtIso,
        supplierCostPerUnit: acceptanceCostPrice,
        comment: `Поставка: ${acceptanceSupplier || 'Фабрика-кухня'} (${acceptanceQuantity} ${targetDish.unit || 'шт'})`
      }],
      performedBy: 'Управляющий'
    });
    setIsAcceptanceModalOpen(false);
  };

  // Writeoff Submit for Ready Goods
  const handleWriteoffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const readyDishes = dishes.filter(d => d.accountingMode === 'batch_ready' || d.accountingMode === 'unit_based');
    const effectiveDishId = writeoffDishId || readyDishes[0]?.id || dishes[0]?.id;
    if (!effectiveDishId || writeoffQuantity <= 0) return;
    const targetDish = dishes.find(d => d.id === effectiveDishId);
    if (!targetDish) return;

    quickWriteoff({
      pointId: selectedPointId,
      itemId: effectiveDishId,
      quantity: writeoffQuantity,
      type: writeoffType,
      reason: writeoffReason || `Списание ${targetDish.name}`,
      performedBy: 'Управляющий'
    });
    setIsWriteoffModalOpen(false);
  };

  // ----------------------------------------------------
  // DRAFT BATCH DOCUMENT (Общий документ приёмки / списания)
  // ----------------------------------------------------
  const showDocToast = (msg: string) => {
    setDocToastMessage(msg);
    setTimeout(() => {
      setDocToastMessage(prev => prev === msg ? null : prev);
    }, 3200);
  };

  const addItemToDraftDoc = (dishId: string, deltaQty: number = 1) => {
    const targetDish = dishes.find(d => d.id === dishId);
    if (!targetDish) return;

    setDraftDoc(prev => {
      const existingIdx = prev.items.findIndex(i => i.dishId === dishId);
      let nextItems: DraftDocItem[];
      if (existingIdx >= 0) {
        nextItems = prev.items.map((it, idx) =>
          idx === existingIdx
            ? { ...it, quantity: Math.max(1, it.quantity + deltaQty) }
            : it
        );
      } else {
        const defaultCost = targetDish.costPrice || Math.round(targetDish.price * 0.4) || 100;
        const defaultExp = targetDish.shelfLifeHours || targetDish.techCard?.shelfLifeHours || prev.defaultExpiryHours || 24;
        let defaultComment = '';
        if (prev.type === 'acceptance') {
          defaultComment = `Свежая партия «${targetDish.name}»`;
        } else if (prev.type === 'writeoff') {
          defaultComment = 'Списание с витрины (брак/порча)';
        } else {
          defaultComment = 'Сверка фактического остатка';
        }
        nextItems = [
          ...prev.items,
          {
            dishId,
            quantity: Math.max(1, deltaQty),
            costPrice: defaultCost,
            expiryHours: defaultExp,
            comment: defaultComment
          }
        ];
      }
      return { ...prev, items: nextItems };
    });

    showDocToast(`«${targetDish.name}» добавлен в документ (${draftDoc.type === 'acceptance' ? 'приёмка' : draftDoc.type === 'writeoff' ? 'списание' : 'сверка'})`);
  };

  const removeItemFromDraftDoc = (dishId: string) => {
    setDraftDoc(prev => ({
      ...prev,
      items: prev.items.filter(i => i.dishId !== dishId)
    }));
  };

  const updateDraftDocItem = (dishId: string, fields: Partial<DraftDocItem>) => {
    setDraftDoc(prev => ({
      ...prev,
      items: prev.items.map(i => i.dishId === dishId ? { ...i, ...fields } : i)
    }));
  };

  const clearDraftDoc = () => {
    setDraftDoc(prev => ({ ...prev, items: [] }));
    showDocToast('Черновик документа очищен');
  };

  const quickFillCategoryIntoDoc = (catName: string) => {
    const catDishes = dishes.filter(d =>
      (d.accountingMode === 'batch_ready' || d.accountingMode === 'unit_based') &&
      (catName === 'all' || d.category === catName)
    );
    if (catDishes.length === 0) {
      showDocToast('В этой категории нет готовой продукции');
      return;
    }
    catDishes.forEach(d => addItemToDraftDoc(d.id, 5));
    showDocToast(`Добавлено ${catDishes.length} позиций по 5 шт в документ`);
  };

  const submitDraftDoc = () => {
    if (draftDoc.items.length === 0) {
      showDocToast('Документ пуст! Добавьте позиции из таблицы или поиска');
      return;
    }

    if (draftDoc.type === 'acceptance') {
      const acceptanceItems = draftDoc.items.map(it => {
        const targetDish = dishes.find(d => d.id === it.dishId);
        
        // Auto convert to batch_ready if needed
        if (targetDish && targetDish.accountingMode !== 'batch_ready' && targetDish.accountingMode !== 'unit_based') {
          updateDish(targetDish.id, {
            accountingMode: 'batch_ready',
            costPrice: it.costPrice,
            minStock: targetDish.minStock || 3,
            safetyStock: targetDish.safetyStock || 1
          });
        }

        const expiresAtIso = it.expiryHours > 0
          ? new Date(Date.now() + it.expiryHours * 3600 * 1000).toISOString()
          : undefined;

        return {
          itemId: it.dishId,
          quantity: it.quantity,
          expiresAt: expiresAtIso,
          supplierCostPerUnit: it.costPrice,
          comment: `Накладная ${draftDoc.docNumber} [${draftDoc.supplier}]: ${it.comment || draftDoc.generalComment || 'Приемка партии'}`
        };
      });

      quickAcceptance({
        pointId: selectedPointId,
        items: acceptanceItems,
        performedBy: draftDoc.responsiblePerson || 'Управляющий'
      });

      const totalItemsCount = draftDoc.items.reduce((s, i) => s + i.quantity, 0);
      const totalSum = draftDoc.items.reduce((s, i) => s + (i.quantity * i.costPrice), 0);

      showDocToast(`✓ Документ приёмки ${draftDoc.docNumber} успешно проведён! Оприходовано ${totalItemsCount} шт на сумму ${totalSum.toLocaleString('ru-RU')} ₽`);
    } else if (draftDoc.type === 'writeoff') {
      draftDoc.items.forEach(it => {
        const targetDish = dishes.find(d => d.id === it.dishId);
        quickWriteoff({
          pointId: selectedPointId,
          itemId: it.dishId,
          quantity: it.quantity,
          type: 'spoilage',
          reason: `Акт списания ${draftDoc.docNumber}: ${it.comment || draftDoc.generalComment || 'Списание с витрины'}`,
          performedBy: draftDoc.responsiblePerson || 'Управляющий'
        });
      });

      showDocToast(`✓ Акт списания ${draftDoc.docNumber} проведён для ${draftDoc.items.length} позиций`);
    } else if (draftDoc.type === 'reconciliation') {
      const actualStocksMap: Record<string, number> = {};
      draftDoc.items.forEach(it => {
        actualStocksMap[it.dishId] = it.quantity;
      });

      reconcileShiftStock({
        pointId: selectedPointId,
        actualStocks: actualStocksMap,
        notes: `Сверка по ведомости ${draftDoc.docNumber}: ${draftDoc.generalComment}`,
        performedBy: draftDoc.responsiblePerson || 'Управляющий'
      });

      showDocToast(`✓ Сверка остатков по ведомости ${draftDoc.docNumber} проведена`);
    }

    // Reset doc items and increment doc number
    const nextNum = Math.floor(Math.random() * 90 + 10);
    setDraftDoc(prev => ({
      ...prev,
      docNumber: `${prev.type === 'acceptance' ? 'ПР' : prev.type === 'writeoff' ? 'СП' : 'СВ'}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${nextNum}`,
      items: []
    }));
  };

  // Filtered dishes for Menu tab
  const filteredDishes = dishes.filter(d => {
    if (selectedStationFilter !== 'all' && d.stationId !== selectedStationFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return d.name.toLowerCase().includes(q) || d.category.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto transition-colors duration-200">
      
      {/* Top Sub-Navigation Tabs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 sm:p-2.5 rounded-2xl flex flex-wrap items-center justify-between gap-2 shadow-sm transition-colors duration-200">
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('menu')}
            className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap flex-grow sm:flex-grow-0 justify-center sm:justify-start ${
              activeTab === 'menu'
                ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30'
                : 'bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <UtensilsCrossed className="w-4 h-4" />
            <span>Блюда и Меню ({dishes.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('warehouse')}
            className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap flex-grow sm:flex-grow-0 justify-center sm:justify-start ${
              activeTab === 'warehouse'
                ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30'
                : 'bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Warehouse className="w-4 h-4" />
            <span>Склад сырья ({ingredients.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('batch_stock')}
            className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap flex-grow sm:flex-grow-0 justify-center sm:justify-start ${
              activeTab === 'batch_stock'
                ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                : 'bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Layers className="w-4 h-4 text-amber-400" />
            <span>Готовая продукция & FIFO-витрина</span>
          </button>

          <button
            onClick={() => setActiveTab('movements')}
            className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap flex-grow sm:flex-grow-0 justify-center sm:justify-start ${
              activeTab === 'movements'
                ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30'
                : 'bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Журнал списаний и прихода ({stockMovements.length})</span>
          </button>
        </div>

        {activeTab === 'menu' && (
          <button
            onClick={handleOpenCreateDish}
            className="flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-md shadow-emerald-600/30 active:scale-95 w-full sm:w-auto"
          >
            <Plus className="w-4 h-4" />
            <span>+ Добавить позицию</span>
          </button>
        )}
      </div>

      {/* TAB 1: MENU & TECH CARDS */}
      {activeTab === 'menu' && (
        <div className="space-y-4">
          
          {/* Filter & Search Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Поиск по меню..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-orange-500"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">Станция:</span>
              <button
                onClick={() => setSelectedStationFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  selectedStationFilter === 'all'
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-400'
                }`}
              >
                Все
              </button>
              {stations.map(st => (
                <button
                  key={st.id}
                  onClick={() => setSelectedStationFilter(st.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                    selectedStationFilter === st.id
                      ? 'bg-orange-600 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-400'
                  }`}
                >
                  {st.name}
                </button>
              ))}
            </div>
          </div>

          {/* Dishes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDishes.map(dish => {
              const stopStatus = getDishStopListStatus(dish);
              const isBatchOrUnit = dish.accountingMode === 'batch_ready' || dish.accountingMode === 'unit_based';
              const availability = getDishAvailability(dish, selectedPointId);
              
              // Calculate food cost from tech card or direct cost
              const dishCogs = dish.accountingMode === 'recipe_based'
                ? dish.techCard.recipeItems.reduce((acc, r) => {
                    const ing = ingredients.find(i => i.id === r.ingredientId);
                    return acc + (r.grossWeight * (ing?.costPerUnit || 0));
                  }, 0)
                : (dish.costPrice || 0);

              const marginPercent = dish.price > 0 ? ((dish.price - dishCogs) / dish.price * 100).toFixed(1) : '0';

              return (
                <div
                  key={dish.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between transition-colors duration-200"
                >
                  {/* Photo & Header */}
                  <div className="relative h-36 bg-slate-100 dark:bg-slate-800">
                    <img src={dish.image} alt={dish.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                    
                    {/* Status badge & Accounting mode badge */}
                    <div className="absolute top-3 right-3 flex flex-col items-end gap-1">
                      {stopStatus.isAvailable ? (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-500 text-white dark:text-slate-950 text-[10px] font-extrabold shadow">
                          В меню (Активно)
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-red-600 text-white text-[10px] font-extrabold shadow">
                          Стоп-лист
                        </span>
                      )}

                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold shadow ${
                        dish.accountingMode === 'batch_ready'
                          ? 'bg-amber-500/90 text-slate-950'
                          : dish.accountingMode === 'unit_based'
                          ? 'bg-cyan-500/90 text-slate-950'
                          : 'bg-slate-900/80 text-slate-200'
                      }`}>
                        {dish.accountingMode === 'batch_ready' ? 'FIFO Партии (Витрина)' : dish.accountingMode === 'unit_based' ? 'Штучный учет' : 'По техкарте'}
                      </span>
                    </div>

                    <div className="absolute bottom-2 left-3 text-xs font-bold text-white">
                      {dish.category} • {dish.portionWeightGrams} г
                    </div>
                  </div>

                  {/* Body Info */}
                  <div className="p-4 space-y-3 flex-1">
                    <div>
                      <h4 className="font-bold text-base text-slate-900 dark:text-white">{dish.name}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">{dish.description}</p>
                    </div>

                    {/* Ready stock indicator if batch or unit based */}
                    {isBatchOrUnit && (
                      <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300 font-bold">
                          <Package className="w-3.5 h-3.5" />
                          <span>На витрине: {availability.physicalStock} {dish.unit || 'шт'}</span>
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">
                          Онлайн: <span className="font-bold text-emerald-600 dark:text-emerald-400">{availability.availableStock}</span> (буфер {dish.safetyStock || 0})
                        </div>
                      </div>
                    )}

                    {/* Economics */}
                    <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800/80 text-xs">
                      <div>
                        <div className="text-slate-500 text-[10px]">Цена продажи</div>
                        <div className="font-black text-slate-900 dark:text-white">{dish.price} ₽</div>
                      </div>
                      <div>
                        <div className="text-slate-500 text-[10px]">Себестоимость</div>
                        <div className="font-bold text-orange-600 dark:text-orange-400">{dishCogs.toFixed(1)} ₽</div>
                      </div>
                      <div>
                        <div className="text-slate-500 text-[10px]">Маржа</div>
                        <div className="font-extrabold text-emerald-600 dark:text-emerald-400">{marginPercent}%</div>
                      </div>
                    </div>

                    {/* Tech Card or Batch summary */}
                    <div className="text-xs space-y-1">
                      {dish.accountingMode === 'recipe_based' ? (
                        <>
                          <div className="font-bold text-slate-700 dark:text-slate-400 flex items-center justify-between">
                            <span>Сырье по техкарте ({dish.techCard.recipeItems.length} поз.):</span>
                            <span className="text-[10px] text-slate-500">{dish.calories} ккал / БЖУ {dish.proteins}/{dish.fats}/{dish.carbs}</span>
                          </div>
                          <div className="text-[11px] text-slate-700 dark:text-slate-300 line-clamp-1 bg-slate-50 dark:bg-slate-950/60 p-1.5 rounded-lg border border-slate-200 dark:border-slate-800/60">
                            {dish.techCard.recipeItems.map(r => `${r.ingredientName} (${r.grossWeight}${r.unit})`).join(', ')}
                          </div>
                        </>
                      ) : (
                        <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 text-[11px] flex items-center justify-between">
                          <span>Мин. порог: <b>{dish.minStock || 3} {dish.unit || 'шт'}</b></span>
                          <span>Буфер витрины: <b>{dish.safetyStock || 0} {dish.unit || 'шт'}</b></span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="p-3 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <button
                      onClick={() => toggleDishActive(dish.id)}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${
                        dish.isActive
                          ? 'text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30'
                          : 'text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30'
                      }`}
                    >
                      {dish.isActive ? 'Скрыть из меню' : 'Включить'}
                    </button>

                    <button
                      onClick={() => handleOpenEditDish(dish)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Параметры & Учет</span>
                    </button>
                  </div>

                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* TAB 2: WAREHOUSE INVENTORY */}
      {activeTab === 'warehouse' && (
        <div className="space-y-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm transition-colors duration-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Остатки сырья на складе</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Автоматическое списание при продаже по техкартам блюд</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-3">Ингредиент</th>
                  <th className="py-3 px-3">Зона хранения</th>
                  <th className="py-3 px-3">Текущий остаток</th>
                  <th className="py-3 px-3">Мин. порог</th>
                  <th className="py-3 px-3">Себестоимость</th>
                  <th className="py-3 px-3">Статус</th>
                  <th className="py-3 px-3 text-right">Действие</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {ingredients.map(ing => {
                  const isLow = ing.currentStock <= ing.minStockThreshold;
                  const storageLabel =
                    ing.storageLocation === 'fridge_plus4' ? 'Холодильник (+4°C)' :
                    ing.storageLocation === 'freezer_minus18' ? 'Морозилка (-18°C)' :
                    ing.storageLocation === 'bar_rack' ? 'Барная стойка' : 'Сухой склад';

                  return (
                    <tr key={ing.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition">
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-slate-100">
                        {ing.name}
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-400">
                        {storageLabel}
                      </td>
                      <td className="py-3 px-3 font-black text-sm text-slate-900 dark:text-slate-100">
                        {ing.currentStock} {ing.unit}
                      </td>
                      <td className="py-3 px-3 text-slate-500">
                        {ing.minStockThreshold} {ing.unit}
                      </td>
                      <td className="py-3 px-3 text-slate-700 dark:text-slate-300 font-mono">
                        {ing.costPerUnit} ₽/{ing.unit}
                      </td>
                      <td className="py-3 px-3">
                        {isLow ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-red-500/15 text-red-700 dark:text-red-400 border border-red-500/30">
                            Требует закупки
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                            В норме
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => {
                            setSelectedIngredientForRestock(ing);
                            setRestockAmount(ing.unit === 'шт' ? 20 : 2000);
                            setRestockCost(ing.costPerUnit);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold transition shadow-sm active:scale-95"
                        >
                          + Пополнить
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: BATCH READY STOCK & SHOWCASE */}
      {activeTab === 'batch_stock' && (() => {
        const readyDishes = dishes.filter(d => d.accountingMode === 'batch_ready' || d.accountingMode === 'unit_based');
        const activeBatchesCount = itemBatches.filter(b => b.quantityLeft > 0).length;
        const expiringCount = itemBatches.filter(b => b.status === 'expiring_soon' && b.quantityLeft > 0).length;

        // Categories from ready dishes
        const availableCategories = ['all', ...Array.from(new Set(readyDishes.map(d => d.category)))];

        // Filtered dishes for showcase
        const filteredReadyDishes = readyDishes.filter(dish => {
          // Category filter
          if (readyCategoryFilter !== 'all' && dish.category !== readyCategoryFilter) return false;
          // Accounting mode filter
          if (readyAccountingFilter !== 'all' && dish.accountingMode !== readyAccountingFilter) return false;
          
          // Stock filter
          const avail = getDishAvailability(dish, selectedPointId);
          if (readyStockFilter === 'low' && avail.availableStock > (dish.safetyStock || 1)) return false;
          if (readyStockFilter === 'in_stock' && avail.availableStock <= 0) return false;
          if (readyStockFilter === 'zero' && avail.availableStock > 0) return false;

          // Search query
          if (readySearchQuery.trim()) {
            const q = readySearchQuery.toLowerCase();
            const matchesName = dish.name.toLowerCase().includes(q);
            const matchesCat = dish.category.toLowerCase().includes(q);
            const matchesDesc = (dish.description || '').toLowerCase().includes(q);
            const matchesComp = (dish.compositionText || '').toLowerCase().includes(q);
            const matchesSku = (dish.sku || dish.id).toLowerCase().includes(q);
            return matchesName || matchesCat || matchesDesc || matchesComp || matchesSku;
          }
          return true;
        });

        const draftItemsCount = draftDoc.items.reduce((s, i) => s + i.quantity, 0);
        const draftTotalCost = draftDoc.items.reduce((s, i) => s + (i.quantity * i.costPrice), 0);

        return (
          <div className="space-y-6">
            
            {/* Non-disruptive Toast Notification */}
            {docToastMessage && (
              <div className="p-3.5 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 rounded-2xl font-bold text-xs shadow-lg shadow-amber-500/20 flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 shrink-0 text-slate-950" />
                  <span>{docToastMessage}</span>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href="#batch-draft-document"
                    className="px-2.5 py-1 rounded-lg bg-slate-950 text-amber-400 text-[11px] font-black hover:bg-slate-900 transition"
                  >
                    К документу ↓
                  </a>
                  <button
                    type="button"
                    onClick={() => setDocToastMessage(null)}
                    className="p-1 hover:bg-black/10 rounded-lg text-slate-950"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Action Header & Primary Controls */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Готовая продукция & FIFO-витрина</h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                    Упрощенный склад
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Оперативный учет остатков для кофеен и стритфуда без сложных техкарт сырья. Формирование общих накладных приёмки и актов списания.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <a
                  href="#batch-draft-document"
                  className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition shadow-sm active:scale-95 ${
                    draftDoc.items.length > 0
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20 ring-2 ring-amber-400/40'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>
                    {draftDoc.items.length > 0
                      ? `Накладная (${draftDoc.items.length} поз. • ${draftItemsCount} шт)`
                      : 'Оформить накладную ↓'}
                  </span>
                </a>

                <button
                  type="button"
                  onClick={() => openAcceptanceModal()}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs transition active:scale-95"
                  title="Быстрая единичная приёмка"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-500" />
                  <span>+ Экспресс-приёмка</span>
                </button>

                <button
                  type="button"
                  onClick={() => openWriteoffModal()}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-red-500/20 text-slate-800 dark:text-slate-200 hover:text-red-600 dark:hover:text-red-400 font-bold text-xs transition active:scale-95"
                  title="Быстрое единичное списание"
                >
                  <TrendingDown className="w-3.5 h-3.5 text-red-500" />
                  <span>Списание</span>
                </button>
              </div>
            </div>

            {/* Summary KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="text-slate-500 text-xs font-bold flex items-center justify-between">
                  <span>Готовые SKU</span>
                  <Package className="w-3.5 h-3.5 text-slate-400" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
                  {readyDishes.length}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">В каталоге витрины</div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="text-slate-500 text-xs font-bold flex items-center justify-between">
                  <span>Партии в наличии (FIFO)</span>
                  <Layers className="w-3.5 h-3.5 text-amber-500" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-amber-500 mt-1">
                  {activeBatchesCount}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">С контролем срока годности</div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="text-slate-500 text-xs font-bold flex items-center justify-between">
                  <span>Истекают скоро</span>
                  <Clock className="w-3.5 h-3.5 text-red-500" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-red-500 mt-1">
                  {expiringCount}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">Менее 24 часов до конца</div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="text-slate-500 text-xs font-bold flex items-center justify-between">
                  <span>Черновик накладной</span>
                  <ClipboardList className="w-3.5 h-3.5 text-emerald-500" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-emerald-500 mt-1">
                  {draftDoc.items.length > 0 ? `${draftItemsCount} шт` : '0 шт'}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {draftDoc.items.length > 0 ? `${draftTotalCost.toLocaleString('ru-RU')} ₽` : 'Черновик пуст'}
                </div>
              </div>
            </div>

            {/* Nomenclature Search & Filters Toolbar */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-sm space-y-3">
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                
                {/* Search Bar */}
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={readySearchQuery}
                    onChange={e => setReadySearchQuery(e.target.value)}
                    placeholder="Поиск по номенклатуре (название, категория, состав, артикул SKU)..."
                    className="w-full pl-10 pr-9 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  />
                  {readySearchQuery && (
                    <button
                      type="button"
                      onClick={() => setReadySearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Filters & View Switcher */}
                <div className="flex flex-wrap items-center gap-2">
                  
                  {/* Stock Status Selector */}
                  <select
                    value={readyStockFilter}
                    onChange={e => setReadyStockFilter(e.target.value as any)}
                    className="px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-300 font-medium focus:outline-none"
                  >
                    <option value="all">Все остатки</option>
                    <option value="low">⚠️ Мало (≤ буфера)</option>
                    <option value="in_stock">✓ В наличии (&gt;0)</option>
                    <option value="zero">✕ Нет в наличии (0)</option>
                  </select>

                  {/* Accounting Mode Selector */}
                  <select
                    value={readyAccountingFilter}
                    onChange={e => setReadyAccountingFilter(e.target.value as any)}
                    className="px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-300 font-medium focus:outline-none"
                  >
                    <option value="all">Все режимы учета</option>
                    <option value="batch_ready">Только FIFO партии</option>
                    <option value="unit_based">Только штучный учет</option>
                  </select>

                  {/* View Mode Toggle (Responsive / Cards / Table) */}
                  <div className="flex items-center bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setReadyViewMode('responsive')}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold transition ${
                        readyViewMode === 'responsive'
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                      title="Адаптивно: карточки на планшете/телефоне, таблица на ПК"
                    >
                      Авто
                    </button>
                    <button
                      type="button"
                      onClick={() => setReadyViewMode('cards')}
                      className={`p-1.5 rounded-lg transition ${
                        readyViewMode === 'cards'
                          ? 'bg-white dark:bg-slate-800 text-amber-600 dark:text-amber-400 shadow-sm'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                      title="Режим карточек"
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setReadyViewMode('table')}
                      className={`p-1.5 rounded-lg transition ${
                        readyViewMode === 'table'
                          ? 'bg-white dark:bg-slate-800 text-amber-600 dark:text-amber-400 shadow-sm'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                      title="Режим таблицы"
                    >
                      <List className="w-3.5 h-3.5" />
                    </button>
                  </div>

                </div>
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-0.5 scrollbar-none text-xs">
                {availableCategories.map(cat => {
                  const count = cat === 'all'
                    ? readyDishes.length
                    : readyDishes.filter(d => d.category === cat).length;

                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setReadyCategoryFilter(cat)}
                      className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap text-xs flex items-center gap-1.5 shrink-0 ${
                        readyCategoryFilter === cat
                          ? 'bg-amber-600 text-white shadow-sm'
                          : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      <span>{cat === 'all' ? 'Все категории' : cat}</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                        readyCategoryFilter === cat ? 'bg-amber-800 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                      }`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Live Filter Counter & Quick Add Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/60 text-xs text-slate-500 dark:text-slate-400">
                <div>
                  Отображается: <b className="text-slate-800 dark:text-slate-200">{filteredReadyDishes.length}</b> из {readyDishes.length} позиций номенклатуры
                  {readySearchQuery && <span className="ml-1 text-amber-600 dark:text-amber-400">по запросу «{readySearchQuery}»</span>}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 hidden sm:inline">Быстрое добавление в документ:</span>
                  <button
                    type="button"
                    onClick={() => quickFillCategoryIntoDoc(readyCategoryFilter === 'all' ? 'Десерты' : readyCategoryFilter)}
                    className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Добавить все из текущей категории (+5 шт)</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Ready Goods Showcase List / Grid / Table */}
            <div className="space-y-4">
              {filteredReadyDishes.length === 0 ? (
                <div className="text-center py-12 px-4 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 space-y-3">
                  <Package className="w-12 h-12 mx-auto text-amber-500/80 mb-2" />
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    {readySearchQuery ? `По запросу «${readySearchQuery}» ничего не найдено` : 'Список готовой продукции пуст'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                    {readySearchQuery
                      ? 'Попробуйте изменить поисковый запрос или сбросить фильтры категорий'
                      : 'Добавьте блюда в меню с режимом «Готовая продукция (FIFO)» или «Штучный учет».'}
                  </p>
                  {readySearchQuery ? (
                    <button
                      type="button"
                      onClick={() => { setReadySearchQuery(''); setReadyCategoryFilter('all'); setReadyStockFilter('all'); }}
                      className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs hover:bg-slate-200 transition"
                    >
                      Сбросить поиск и фильтры
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openAcceptanceModal()}
                      className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 transition active:scale-95"
                    >
                      + Оприходовать первую партию
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* MOBILE & TABLET ERGONOMIC CARDS (Visible on < lg screens, or when viewMode === 'cards') */}
                  <div className={`grid grid-cols-1 md:grid-cols-2 gap-3.5 ${readyViewMode === 'table' ? 'hidden' : readyViewMode === 'cards' ? 'grid' : 'grid lg:hidden'}`}>
                    {filteredReadyDishes.map(dish => {
                      const avail = getDishAvailability(dish, selectedPointId);
                      const batches = itemBatches.filter(b => b.itemId === dish.id && b.quantityLeft > 0);
                      const reservedQty = itemStocks[dish.id]?.reservedStock || 0;
                      const inDraftItem = draftDoc.items.find(i => i.dishId === dish.id);

                      return (
                        <div
                          key={dish.id}
                          className={`bg-white dark:bg-slate-900 border rounded-2xl p-4 shadow-sm transition flex flex-col justify-between gap-3 ${
                            inDraftItem
                              ? 'border-amber-500/60 bg-amber-500/[0.02] ring-1 ring-amber-500/30'
                              : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                          }`}
                        >
                          {/* Card Header */}
                          <div className="flex items-start gap-3">
                            {dish.image ? (
                              <img
                                src={dish.image}
                                alt={dish.name}
                                className="w-14 h-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <div className="w-14 h-14 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
                                <Package className="w-6 h-6 text-amber-500" />
                              </div>
                            )}

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1.5">
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                  {dish.name}
                                </h4>
                                <span className="px-2 py-0.5 rounded-lg text-[10px] font-black bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
                                  {dish.accountingMode === 'batch_ready' ? 'FIFO' : 'Штучный'}
                                </span>
                              </div>

                              <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                                <span>{dish.category}</span>
                                <span>•</span>
                                <span>SKU: {dish.sku || dish.id.slice(0, 8)}</span>
                              </div>

                              {dish.isExcise && (
                                <span className="inline-block mt-1 px-1.5 py-0.2 rounded text-[9px] font-black bg-purple-500/20 text-purple-600 dark:text-purple-300 border border-purple-500/30">
                                  Маркировка / Честный ЗНАК
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Composition & description snippet */}
                          {(dish.compositionText || dish.description) && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 bg-slate-50 dark:bg-slate-950/60 p-2 rounded-xl border border-slate-100 dark:border-slate-800/80">
                              {dish.compositionText || dish.description}
                            </p>
                          )}

                          {/* 4-Metric Ergonomic Grid */}
                          <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-950/80 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800">
                            
                            {/* 1. Physical Stock with Steppers */}
                            <div className="space-y-1">
                              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Физ. остаток</div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-base font-black text-slate-900 dark:text-white">
                                  {avail.physicalStock} {dish.unit || 'шт'}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 pt-0.5">
                                <button
                                  type="button"
                                  onClick={() => quickAdjustStock(dish.id, -1, 'Корректировка бариста (-1)')}
                                  className="w-6 h-6 flex items-center justify-center rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold hover:bg-red-500 hover:text-white text-xs transition active:scale-95"
                                  title="Уменьшить на 1"
                                >
                                  -
                                </button>
                                <button
                                  type="button"
                                  onClick={() => quickAdjustStock(dish.id, 1, 'Быстрый приход (+1)')}
                                  className="w-6 h-6 flex items-center justify-center rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold hover:bg-emerald-500 hover:text-white text-xs transition active:scale-95"
                                  title="Добавить +1"
                                >
                                  +
                                </button>
                                <button
                                  type="button"
                                  onClick={() => quickAdjustStock(dish.id, 5, 'Быстрый приход (+5)')}
                                  className="px-1.5 h-6 flex items-center justify-center rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold hover:bg-emerald-500 hover:text-white text-[10px] transition active:scale-95"
                                  title="Добавить +5"
                                >
                                  +5
                                </button>
                              </div>
                            </div>

                            {/* 2. Available Online */}
                            <div className="space-y-1">
                              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Доступно онлайн</div>
                              <div>
                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-black ${
                                  avail.availableStock > 0
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                                    : 'bg-red-500/15 text-red-700 dark:text-red-400 border border-red-500/30'
                                }`}>
                                  {avail.availableStock > 0 ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                  ) : (
                                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                  )}
                                  <span>{avail.availableStock} {dish.unit || 'шт'}</span>
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-400">
                                Резерв: <b className="text-amber-600 dark:text-amber-400">{reservedQty}</b> • Буфер: <b>{avail.safetyStock}</b>
                              </div>
                            </div>

                          </div>

                          {/* Active Batches FIFO Strip */}
                          {batches.length > 0 && (
                            <div className="space-y-1 pt-1 border-t border-slate-100 dark:border-slate-800">
                              <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                                <Clock className="w-3 h-3 text-amber-500" />
                                <span>Партии FIFO ({batches.length}):</span>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {batches.map(b => (
                                  <span
                                    key={b.id}
                                    className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold border ${
                                      b.status === 'expiring_soon'
                                        ? 'bg-red-500/15 border-red-500/40 text-red-600 dark:text-red-400'
                                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                                    }`}
                                  >
                                    {b.quantityLeft} {dish.unit || 'шт'} • до {b.expiresAt ? new Date(b.expiresAt).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : 'бессрочно'}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Card Bottom Actions */}
                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                            {inDraftItem ? (
                              <div className="flex items-center gap-1 bg-amber-500/20 p-1 rounded-xl border border-amber-500/40 flex-1">
                                <button
                                  type="button"
                                  onClick={() => addItemToDraftDoc(dish.id, -1)}
                                  className="w-7 h-7 flex items-center justify-center rounded-lg bg-amber-500 text-slate-950 font-black text-xs hover:bg-amber-400 transition"
                                >
                                  -
                                </button>
                                <span className="flex-1 text-center font-black text-xs text-amber-700 dark:text-amber-300">
                                  В документе: {inDraftItem.quantity} {dish.unit || 'шт'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => addItemToDraftDoc(dish.id, 1)}
                                  className="w-7 h-7 flex items-center justify-center rounded-lg bg-amber-500 text-slate-950 font-black text-xs hover:bg-amber-400 transition"
                                >
                                  +
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => addItemToDraftDoc(dish.id, 5)}
                                className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500 text-amber-700 hover:text-slate-950 dark:text-amber-300 font-bold text-xs transition active:scale-95"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>+ В документ (+5)</span>
                              </button>
                            )}

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => openAcceptanceModal(dish.id)}
                                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition"
                                title="Единичная приёмка партии"
                              >
                                Приход
                              </button>
                              <button
                                type="button"
                                onClick={() => openWriteoffModal(dish.id)}
                                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-red-500/20 text-slate-700 dark:text-slate-300 hover:text-red-600 text-xs font-bold transition"
                                title="Списать позицию"
                              >
                                Списать
                              </button>
                            </div>
                          </div>

                        </div>
                      );
                    })}
                  </div>

                  {/* DESKTOP HIGH-PRECISION TABLE VIEW (Visible on lg+ screens when not forced to cards) */}
                  <div className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm ${readyViewMode === 'cards' ? 'hidden' : readyViewMode === 'table' ? 'block' : 'hidden lg:block'}`}>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                            <th className="py-3 px-3">Товар / Блюдо</th>
                            <th className="py-3 px-3">Режим</th>
                            <th className="py-3 px-3">Физический остаток</th>
                            <th className="py-3 px-3">Резерв онлайн</th>
                            <th className="py-3 px-3">Буфер</th>
                            <th className="py-3 px-3">Доступно онлайн</th>
                            <th className="py-3 px-3">Активные партии FIFO</th>
                            <th className="py-3 px-3 text-center">В черновике</th>
                            <th className="py-3 px-3 text-right">Действия</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                          {filteredReadyDishes.map(dish => {
                            const avail = getDishAvailability(dish, selectedPointId);
                            const batches = itemBatches.filter(b => b.itemId === dish.id && b.quantityLeft > 0);
                            const reservedQty = itemStocks[dish.id]?.reservedStock || 0;
                            const inDraftItem = draftDoc.items.find(i => i.dishId === dish.id);

                            return (
                              <tr key={dish.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition">
                                <td className="py-3 px-3 font-bold text-slate-900 dark:text-slate-100">
                                  <div className="flex items-center gap-2.5">
                                    {dish.image && (
                                      <img
                                        src={dish.image}
                                        alt={dish.name}
                                        className="w-9 h-9 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                                        referrerPolicy="no-referrer"
                                      />
                                    )}
                                    <div>
                                      <div className="flex items-center gap-1.5">
                                        <span>{dish.name}</span>
                                        {dish.isExcise && (
                                          <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-purple-500/20 text-purple-600 dark:text-purple-300 border border-purple-500/30">
                                            Маркировка
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-[10px] text-slate-400 font-normal truncate max-w-[200px]">
                                        {dish.compositionText || dish.description || `${dish.category} • SKU: ${dish.sku || dish.id}`}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-3 px-3">
                                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                                    {dish.accountingMode === 'batch_ready' ? 'FIFO' : 'Штучный'}
                                  </span>
                                </td>
                                <td className="py-3 px-3">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-black text-sm text-slate-900 dark:text-white">
                                      {avail.physicalStock} {dish.unit || 'шт'}
                                    </span>
                                    <div className="flex items-center gap-0.5 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg">
                                      <button
                                        type="button"
                                        onClick={() => quickAdjustStock(dish.id, -1, 'Корректировка остатка (-1)')}
                                        className="w-5 h-5 flex items-center justify-center rounded bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold hover:bg-red-500 hover:text-white text-xs transition"
                                        title="Уменьшить на 1"
                                      >
                                        -
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => quickAdjustStock(dish.id, 1, 'Приход (+1)')}
                                        className="w-5 h-5 flex items-center justify-center rounded bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold hover:bg-emerald-500 hover:text-white text-xs transition"
                                        title="Добавить +1"
                                      >
                                        +
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => quickAdjustStock(dish.id, 5, 'Приход (+5)')}
                                        className="px-1 h-5 flex items-center justify-center rounded bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold hover:bg-emerald-500 hover:text-white text-[10px] transition"
                                        title="Добавить +5 шт"
                                      >
                                        +5
                                      </button>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-3 px-3 text-amber-600 dark:text-amber-400 font-bold">
                                  {reservedQty} {dish.unit || 'шт'}
                                </td>
                                <td className="py-3 px-3 text-slate-500">
                                  {avail.safetyStock} {dish.unit || 'шт'}
                                </td>
                                <td className="py-3 px-3">
                                  <span className={`px-2 py-1 rounded-lg text-xs font-black ${
                                    avail.availableStock > 0
                                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                                      : 'bg-red-500/15 text-red-700 dark:text-red-400'
                                  }`}>
                                    {avail.availableStock} {dish.unit || 'шт'}
                                  </span>
                                </td>
                                <td className="py-3 px-3">
                                  {batches.length === 0 ? (
                                    <span className="text-slate-400 text-[11px]">Нет активных партий</span>
                                  ) : (
                                    <div className="flex flex-wrap gap-1">
                                      {batches.map(b => (
                                        <span
                                          key={b.id}
                                          className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                                            b.status === 'expiring_soon'
                                              ? 'bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400'
                                              : 'bg-slate-100 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                                          }`}
                                        >
                                          {b.quantityLeft} {dish.unit || 'шт'} • до {b.expiresAt ? new Date(b.expiresAt).toLocaleDateString('ru-RU') : 'бессрочно'}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </td>
                                <td className="py-3 px-3 text-center">
                                  {inDraftItem ? (
                                    <span className="px-2 py-1 rounded-lg text-xs font-black bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                                      {inDraftItem.quantity} {dish.unit || 'шт'}
                                    </span>
                                  ) : (
                                    <span className="text-slate-300 dark:text-slate-700 text-xs">—</span>
                                  )}
                                </td>
                                <td className="py-3 px-3 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => addItemToDraftDoc(dish.id, 5)}
                                      className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500 text-amber-700 hover:text-slate-950 dark:text-amber-300 font-bold text-[11px] transition flex items-center gap-1"
                                      title="Добавить позицию в черновик накладной"
                                    >
                                      <Plus className="w-3 h-3" />
                                      <span>В документ</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => openAcceptanceModal(dish.id)}
                                      className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium text-[11px] transition"
                                      title="Принять одну позицию"
                                    >
                                      Приход
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => openWriteoffModal(dish.id)}
                                      className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-red-500/20 text-slate-600 dark:text-slate-300 hover:text-red-600 font-medium text-[11px] transition"
                                      title="Списать позицию"
                                    >
                                      Списать
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* ---------------------------------------------------------------- */}
            {/* DRAFT BATCH MOVEMENT & RECONCILIATION DOCUMENT PANEL (AT BOTTOM) */}
            {/* ---------------------------------------------------------------- */}
            <div
              id="batch-draft-document"
              className="bg-white dark:bg-slate-900 border-2 border-amber-500/40 dark:border-amber-500/30 rounded-3xl p-5 sm:p-7 shadow-lg space-y-6 transition"
            >
              {/* Document Header & Type Tabs */}
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-amber-500" />
                    <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      Комплексный документ склада & витрины
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-slate-950">
                      Черновик
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Сформируйте партию, укажите поставщика, особенности и срок годности, сличите остатки и проведите всё одним действием.
                  </p>
                </div>

                {/* Document Type Switcher */}
                <div className="flex items-center bg-slate-100 dark:bg-slate-950 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs w-full md:w-auto">
                  <button
                    type="button"
                    onClick={() => setDraftDoc(prev => ({ ...prev, type: 'acceptance' }))}
                    className={`flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition ${
                      draftDoc.type === 'acceptance'
                        ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Приёмка (Приход)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDraftDoc(prev => ({ ...prev, type: 'writeoff' }))}
                    className={`flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition ${
                      draftDoc.type === 'writeoff'
                        ? 'bg-red-500 text-white shadow-md font-black'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <TrendingDown className="w-3.5 h-3.5" />
                    <span>Списание (Акт)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDraftDoc(prev => ({ ...prev, type: 'reconciliation' }))}
                    className={`flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition ${
                      draftDoc.type === 'reconciliation'
                        ? 'bg-blue-600 text-white shadow-md font-black'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Сверка (Инвентарь)</span>
                  </button>
                </div>
              </div>

              {/* Document Metadata Form */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 bg-slate-50 dark:bg-slate-950/60 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800/80 text-xs">
                
                {/* 1. Document Number */}
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5 text-slate-400" />
                    <span>Номер накладной / акта:</span>
                  </label>
                  <input
                    type="text"
                    value={draftDoc.docNumber}
                    onChange={e => setDraftDoc(prev => ({ ...prev, docNumber: e.target.value }))}
                    placeholder="ПР-20260831-01"
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-bold"
                  />
                </div>

                {/* 2. Supplier / Production Source */}
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>{draftDoc.type === 'acceptance' ? 'Поставщик / Цех:' : 'Основание / Причина:'}</span>
                  </label>
                  <input
                    type="text"
                    value={draftDoc.supplier}
                    onChange={e => setDraftDoc(prev => ({ ...prev, supplier: e.target.value }))}
                    placeholder="Кондитерский цех «Сладкий Час»"
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-medium"
                  />
                  {/* Quick Preset Tags for Supplier */}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {['Кондитерский цех', 'Фабрика-кухня', 'Пекарня', 'Фреш-бар'].map(preset => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setDraftDoc(prev => ({ ...prev, supplier: preset }))}
                        className="px-2 py-0.5 rounded text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-amber-500/20 hover:text-amber-700 transition"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Responsible Person */}
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                    <span>Ответственный сотрудник:</span>
                  </label>
                  <input
                    type="text"
                    value={draftDoc.responsiblePerson}
                    onChange={e => setDraftDoc(prev => ({ ...prev, responsiblePerson: e.target.value }))}
                    placeholder="Смена кухни / Бариста"
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-medium"
                  />
                </div>

                {/* 4. Batch Shelf Life / Expiration */}
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Срок годности партии (по умолч.):</span>
                  </label>
                  <select
                    value={draftDoc.defaultExpiryHours}
                    onChange={e => {
                      const h = parseInt(e.target.value) || 24;
                      setDraftDoc(prev => ({
                        ...prev,
                        defaultExpiryHours: h,
                        items: prev.items.map(it => ({ ...it, expiryHours: h }))
                      }));
                    }}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-medium"
                  >
                    <option value="12">12 часов (свежий розлив)</option>
                    <option value="24">24 часа (суточный выпек)</option>
                    <option value="48">48 часов (2 суток)</option>
                    <option value="72">72 часа (3 суток)</option>
                    <option value="168">7 дней (неделя)</option>
                    <option value="720">30 дней (фасовка)</option>
                    <option value="0">Бессрочно / долговечный</option>
                  </select>
                </div>

              </div>

              {/* General Document Comments */}
              <div className="space-y-1.5 text-xs">
                <label className="font-bold text-slate-700 dark:text-slate-300">
                  Комментарий и особенности партии к общему документу:
                </label>
                <input
                  type="text"
                  value={draftDoc.generalComment}
                  onChange={e => setDraftDoc(prev => ({ ...prev, generalComment: e.target.value }))}
                  placeholder="Например: Утренняя поставка к открытию, проверена целостность упаковки, температура доставки +4°C..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-slate-900 dark:text-white"
                />
              </div>

              {/* Staged Items List & Reconciliation (Сличение и состав накладной) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-amber-500" />
                    <span>Позиции в документе ({draftDoc.items.length})</span>
                  </h4>

                  {draftDoc.items.length > 0 && (
                    <button
                      type="button"
                      onClick={clearDraftDoc}
                      className="text-xs text-red-500 hover:text-red-600 font-bold flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Очистить всё</span>
                    </button>
                  )}
                </div>

                {draftDoc.items.length === 0 ? (
                  <div className="text-center py-10 px-4 bg-slate-50 dark:bg-slate-950/40 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800">
                    <Inbox className="w-10 h-10 mx-auto text-slate-400 mb-2" />
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      В документе пока нет позиций
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1 mb-4">
                      Нажмите кнопку <b>«+ В документ»</b> на любой карточке или строке таблицы выше, либо выберите позицию из быстрого селектора ниже.
                    </p>
                    
                    {/* Quick Add Presets */}
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => quickFillCategoryIntoDoc('Десерты')}
                        className="px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold text-xs hover:bg-amber-500/25 transition"
                      >
                        + Все десерты (+5 шт)
                      </button>
                      <button
                        type="button"
                        onClick={() => quickFillCategoryIntoDoc('Сэндвичи')}
                        className="px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold text-xs hover:bg-amber-500/25 transition"
                      >
                        + Все сэндвичи (+5 шт)
                      </button>
                      <button
                        type="button"
                        onClick={() => quickFillCategoryIntoDoc('all')}
                        className="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-300 transition"
                      >
                        + Вся готовая продукция (+5 шт)
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100/80 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400">
                        <tr>
                          <th className="py-2.5 px-3">Товар / Номенклатура</th>
                          <th className="py-2.5 px-3">Текущий остаток</th>
                          <th className="py-2.5 px-3 text-center">Количество</th>
                          <th className="py-2.5 px-3">Сличение (Будет)</th>
                          <th className="py-2.5 px-3">Закупка (₽/ед)</th>
                          <th className="py-2.5 px-3">Сумма</th>
                          <th className="py-2.5 px-3">Особенность партии</th>
                          <th className="py-2.5 px-3 text-right">Удалить</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-slate-900">
                        {draftDoc.items.map(item => {
                          const targetDish = dishes.find(d => d.id === item.dishId);
                          if (!targetDish) return null;

                          const avail = getDishAvailability(targetDish, selectedPointId);
                          const currentStock = avail.physicalStock;
                          const futureStock = draftDoc.type === 'acceptance'
                            ? currentStock + item.quantity
                            : draftDoc.type === 'writeoff'
                            ? Math.max(0, currentStock - item.quantity)
                            : item.quantity;

                          const lineTotal = item.quantity * item.costPrice;

                          return (
                            <tr key={item.dishId} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                              
                              {/* Dish Info */}
                              <td className="py-3 px-3">
                                <div className="flex items-center gap-2">
                                  {targetDish.image && (
                                    <img
                                      src={targetDish.image}
                                      alt={targetDish.name}
                                      className="w-8 h-8 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                                      referrerPolicy="no-referrer"
                                    />
                                  )}
                                  <div>
                                    <div className="font-bold text-slate-900 dark:text-white">
                                      {targetDish.name}
                                    </div>
                                    <div className="text-[10px] text-slate-400">
                                      {targetDish.category} • SKU: {targetDish.sku || targetDish.id}
                                    </div>
                                  </div>
                                </div>
                              </td>

                              {/* Current Stock */}
                              <td className="py-3 px-3 font-semibold text-slate-600 dark:text-slate-300">
                                {currentStock} {targetDish.unit || 'шт'}
                              </td>

                              {/* Quantity Stepper & Input */}
                              <td className="py-3 px-3 text-center">
                                <div className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                                  <button
                                    type="button"
                                    onClick={() => updateDraftDocItem(item.dishId, { quantity: Math.max(1, item.quantity - 1) })}
                                    className="w-6 h-6 flex items-center justify-center rounded-lg bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold hover:bg-red-500 hover:text-white text-xs transition"
                                  >
                                    -
                                  </button>
                                  <input
                                    type="number"
                                    min="1"
                                    value={item.quantity}
                                    onChange={e => updateDraftDocItem(item.dishId, { quantity: Math.max(1, parseInt(e.target.value) || 1) })}
                                    className="w-12 text-center bg-transparent font-black text-slate-900 dark:text-white text-xs focus:outline-none"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => updateDraftDocItem(item.dishId, { quantity: item.quantity + 1 })}
                                    className="w-6 h-6 flex items-center justify-center rounded-lg bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold hover:bg-emerald-500 hover:text-white text-xs transition"
                                  >
                                    +
                                  </button>
                                </div>
                              </td>

                              {/* Reconciliation Preview */}
                              <td className="py-3 px-3">
                                <span className={`px-2 py-0.5 rounded-lg text-xs font-black ${
                                  draftDoc.type === 'acceptance'
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                                    : draftDoc.type === 'writeoff'
                                    ? 'bg-red-500/15 text-red-700 dark:text-red-400'
                                    : 'bg-blue-500/15 text-blue-700 dark:text-blue-400'
                                }`}>
                                  {currentStock} ➔ <b>{futureStock} {targetDish.unit || 'шт'}</b>
                                  {draftDoc.type === 'acceptance' && ` (+${item.quantity})`}
                                  {draftDoc.type === 'writeoff' && ` (-${item.quantity})`}
                                </span>
                              </td>

                              {/* Unit Cost */}
                              <td className="py-3 px-3">
                                <div className="flex items-center gap-1">
                                  <input
                                    type="number"
                                    min="0"
                                    value={item.costPrice}
                                    onChange={e => updateDraftDocItem(item.dishId, { costPrice: Math.max(0, parseFloat(e.target.value) || 0) })}
                                    className="w-16 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-slate-900 dark:text-white font-bold"
                                  />
                                  <span className="text-slate-400">₽</span>
                                </div>
                              </td>

                              {/* Line Total */}
                              <td className="py-3 px-3 font-black text-slate-900 dark:text-white">
                                {lineTotal.toLocaleString('ru-RU')} ₽
                              </td>

                              {/* Item Note */}
                              <td className="py-3 px-3">
                                <input
                                  type="text"
                                  value={item.comment}
                                  onChange={e => updateDraftDocItem(item.dishId, { comment: e.target.value })}
                                  placeholder="Особенность партии (напр. Свежий выпек, масло 82%)..."
                                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-slate-900 dark:text-white text-[11px]"
                                />
                              </td>

                              {/* Remove */}
                              <td className="py-3 px-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => removeItemFromDraftDoc(item.dishId)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition"
                                  title="Удалить из накладной"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>

                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Quick Add Dropdown inside Document footer */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <span className="text-xs font-bold text-slate-500 shrink-0">+ Добавить позицию:</span>
                    <select
                      onChange={e => {
                        if (e.target.value) {
                          addItemToDraftDoc(e.target.value, 5);
                          e.target.value = '';
                        }
                      }}
                      defaultValue=""
                      className="flex-1 sm:flex-initial px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-300 font-medium focus:outline-none"
                    >
                      <option value="" disabled>-- Выберите блюдо из каталога --</option>
                      {readyDishes.map(d => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.category})
                        </option>
                      ))}
                    </select>
                  </div>

                  {draftDoc.items.length > 0 && (
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Всего в накладной: <b className="text-slate-900 dark:text-white">{draftDoc.items.length}</b> поз. / <b className="text-amber-600 dark:text-amber-400">{draftItemsCount} {draftDoc.items[0]?.dishId ? dishes.find(d => d.id === draftDoc.items[0].dishId)?.unit || 'шт' : 'шт'}</b>
                    </div>
                  )}
                </div>

              </div>

              {/* Document Totals & Action Controls */}
              {draftDoc.items.length > 0 && (
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-4 rounded-2xl">
                  
                  <div className="space-y-0.5">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Итого к проводке по документу <b>«{draftDoc.docNumber}»</b>:
                    </div>
                    <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                      <span>{draftTotalCost.toLocaleString('ru-RU')} ₽</span>
                      <span className="text-xs font-semibold text-slate-400">
                        ({draftDoc.items.length} поз. • {draftItemsCount} шт)
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => setIsPrintDocModalOpen(true)}
                      className="px-3.5 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs transition flex items-center gap-1.5"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Печать накладной</span>
                    </button>

                    <button
                      type="button"
                      onClick={submitDraftDoc}
                      className={`flex-1 sm:flex-initial px-5 py-2.5 rounded-xl font-black text-xs transition shadow-lg flex items-center justify-center gap-2 active:scale-95 ${
                        draftDoc.type === 'acceptance'
                          ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/30'
                          : draftDoc.type === 'writeoff'
                          ? 'bg-red-500 hover:bg-red-400 text-white shadow-red-500/30'
                          : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/30'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                      <span>
                        {draftDoc.type === 'acceptance' && `✓ Провести приёмку (${draftItemsCount} шт)`}
                        {draftDoc.type === 'writeoff' && `✓ Провести акт списания (${draftItemsCount} шт)`}
                        {draftDoc.type === 'reconciliation' && `✓ Зафиксировать сверку витрины`}
                      </span>
                    </button>
                  </div>

                </div>
              )}

            </div>

          </div>
        );
      })()}

      {/* TAB 4: STOCK MOVEMENTS AUDIT LOG */}
      {activeTab === 'movements' && (
        <div className="space-y-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm transition-colors duration-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Журнал движения запасов (Аудит списаний и приходов)</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Полный журнал всех операций: онлайн-заказы клиентов, приемка партий, списания сырья и готовой продукции</p>
            </div>

            {/* Sub-tab Filter */}
            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
              <button
                onClick={() => setMovementSubTab('all')}
                className={`px-3 py-1 rounded-lg font-bold transition ${
                  movementSubTab === 'all'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Все
              </button>
              <button
                onClick={() => setMovementSubTab('ready')}
                className={`px-3 py-1 rounded-lg font-bold transition ${
                  movementSubTab === 'ready'
                    ? 'bg-white dark:bg-slate-800 text-amber-600 dark:text-amber-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Готовая продукция ({itemMovements.length})
              </button>
              <button
                onClick={() => setMovementSubTab('raw')}
                className={`px-3 py-1 rounded-lg font-bold transition ${
                  movementSubTab === 'raw'
                    ? 'bg-white dark:bg-slate-800 text-orange-600 dark:text-orange-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Сырье по техкартам ({stockMovements.length})
              </button>
            </div>
          </div>

          {/* Table: Ready Goods Movements */}
          {(movementSubTab === 'all' || movementSubTab === 'ready') && (
            <div className="space-y-2">
              <div className="text-xs font-black text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-amber-500" />
                <span>Движения готовой продукции и списания по заказам</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 px-3">Время</th>
                      <th className="py-2.5 px-3">Товар / Блюдо</th>
                      <th className="py-2.5 px-3">Тип операции</th>
                      <th className="py-2.5 px-3">Количество</th>
                      <th className="py-2.5 px-3">Остаток до → после</th>
                      <th className="py-2.5 px-3">Источник / Сущность</th>
                      <th className="py-2.5 px-3">Основание / Причина</th>
                      <th className="py-2.5 px-3">Автор</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {itemMovements.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-6 text-center text-slate-500">
                          Движений готовой продукции пока нет.
                        </td>
                      </tr>
                    ) : (
                      itemMovements.map(m => {
                        const isPlus = m.type === 'acceptance' || m.type === 'reserve_release';
                        return (
                          <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition">
                            <td className="py-2 px-3 text-slate-500 dark:text-slate-400 font-mono">
                              {new Date(m.createdAt).toLocaleTimeString('ru-RU')}
                            </td>
                            <td className="py-2 px-3 font-bold text-slate-900 dark:text-slate-200">
                              {m.itemName}
                            </td>
                            <td className="py-2 px-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                m.type === 'acceptance'
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                                  : m.type === 'online_writeoff'
                                  ? 'bg-sky-500/15 text-sky-700 dark:text-sky-400'
                                  : m.type === 'spoilage' || m.type === 'expiry_writeoff'
                                  ? 'bg-red-500/15 text-red-700 dark:text-red-400'
                                  : 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                              }`}>
                                {m.type === 'acceptance' ? 'Приемка партии' :
                                 m.type === 'online_writeoff' ? 'Онлайн-заказ' :
                                 m.type === 'spoilage' ? 'Брак/Порча' :
                                 m.type === 'expiry_writeoff' ? 'Истечение срока' :
                                 m.type === 'online_reserve' ? 'Резерв онлайн' :
                                 m.type === 'reserve_release' ? 'Снятие резерва' : 'Корректировка'}
                              </span>
                            </td>
                            <td className="py-2 px-3 font-black text-slate-900 dark:text-slate-100">
                              {isPlus ? `+${m.quantity}` : `-${m.quantity}`} {m.unit}
                            </td>
                            <td className="py-2 px-3 text-slate-500 dark:text-slate-400 font-mono">
                              {m.stockBefore} → {m.stockAfter} {m.unit}
                            </td>
                            <td className="py-2 px-3 text-slate-600 dark:text-slate-400">
                              {m.sourceEntityType === 'order' ? (
                                <span className="font-bold text-sky-600 dark:text-sky-400">Заказ #{m.sourceEntityId?.slice(0, 10)}</span>
                              ) : m.sourceEntityType === 'batch' ? (
                                <span className="font-medium text-amber-600 dark:text-amber-400">Партия #{m.sourceEntityId?.slice(0, 10)}</span>
                              ) : (
                                <span className="text-slate-500">{m.sourceEntityType || 'система'}</span>
                              )}
                            </td>
                            <td className="py-2 px-3 text-slate-700 dark:text-slate-300">
                              {m.reason}
                            </td>
                            <td className="py-2 px-3 text-slate-500 dark:text-slate-400">
                              {m.employeeName || 'Система'}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Table: Raw Ingredients Movements */}
          {(movementSubTab === 'all' || movementSubTab === 'raw') && (
            <div className="space-y-2 pt-4">
              <div className="text-xs font-black text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Warehouse className="w-3.5 h-3.5 text-orange-500" />
                <span>Движения сырья по техкартам и поставкам</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 px-3">Время</th>
                      <th className="py-2.5 px-3">Ингредиент</th>
                      <th className="py-2.5 px-3">Тип операции</th>
                      <th className="py-2.5 px-3">Количество</th>
                      <th className="py-2.5 px-3">Остаток до → после</th>
                      <th className="py-2.5 px-3">Основание / Причина</th>
                      <th className="py-2.5 px-3">Кто провел</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {stockMovements.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-6 text-center text-slate-500">
                          Движения сырья пока не зафиксированы.
                        </td>
                      </tr>
                    ) : (
                      stockMovements.map(m => (
                        <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition">
                          <td className="py-2 px-3 text-slate-500 dark:text-slate-400 font-mono">
                            {new Date(m.timestamp).toLocaleTimeString('ru-RU')}
                          </td>
                          <td className="py-2 px-3 font-bold text-slate-900 dark:text-slate-200">
                            {m.ingredientName}
                          </td>
                          <td className="py-2 px-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              m.type === 'incoming'
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                                : 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                            }`}>
                              {m.type === 'incoming' ? 'Приход сырья' : 'Списание по техкарте'}
                            </span>
                          </td>
                          <td className="py-2 px-3 font-black text-slate-900 dark:text-slate-100">
                            {m.type === 'incoming' ? `+${m.amount}` : `-${m.amount}`} {m.unit}
                          </td>
                          <td className="py-2 px-3 text-slate-500 dark:text-slate-400 font-mono">
                            {m.prevStock} → {m.newStock} {m.unit}
                          </td>
                          <td className="py-2 px-3 text-slate-700 dark:text-slate-300">
                            {m.reason}
                          </td>
                          <td className="py-2 px-3 text-slate-500 dark:text-slate-400">
                            {m.performedBy}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      )}      {/* Ready Goods Acceptance Modal */}
      {isAcceptanceModalOpen && (() => {
        const readyDishes = dishes.filter(d => d.accountingMode === 'batch_ready' || d.accountingMode === 'unit_based');
        const displayList = readyDishes.length > 0 ? readyDishes : dishes;
        const currentDish = dishes.find(d => d.id === acceptanceDishId) || displayList[0];
        const effectiveDishId = currentDish?.id || '';
        const currentStock = currentDish ? (itemStocks[currentDish.id]?.physicalStock || 0) : 0;
        const totalCost = (acceptanceQuantity || 0) * (acceptanceCostPrice || 0);
        const expiryDate = acceptanceExpiryHours > 0 ? new Date(Date.now() + acceptanceExpiryHours * 3600 * 1000) : null;
        
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in overflow-y-auto">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl w-full max-w-xl p-6 shadow-2xl space-y-5 transition-colors duration-200 my-8">
              
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-black">
                    <Plus className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white">Приемка партии готовой продукции</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Оприходование на точку (FIFO партия и учет сроков годности)</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAcceptanceModalOpen(false)}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Quick Demo Nomenclature Pills */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span>Быстрый выбор демо-номенклатуры:</span>
                  <span className="text-[11px] text-amber-600 dark:text-amber-400 font-normal">кликните для автозаполнения</span>
                </label>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-1 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200/80 dark:border-slate-800">
                  {displayList.map(d => {
                    const isSelected = d.id === effectiveDishId;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => selectDishForAcceptance(d.id)}
                        className={`px-2.5 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                          isSelected
                            ? 'bg-amber-500 text-slate-950 font-black shadow-sm'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-amber-400 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <span>{d.name.split(' ')[0]} {d.name.split(' ')[1] || ''}</span>
                        <span className={`text-[10px] px-1 rounded ${isSelected ? 'bg-amber-600/40 text-slate-950' : 'text-slate-400'}`}>
                          {d.shelfLifeHours || 24}ч
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={handleAcceptanceSubmit} className="space-y-4">
                
                {/* Select Dropdown & Visual Card */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Номенклатура товара:</label>
                  <select
                    value={effectiveDishId}
                    onChange={e => selectDishForAcceptance(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 text-xs text-slate-900 dark:text-white font-bold"
                    required
                  >
                    {readyDishes.length > 0 && (
                      <optgroup label="Готовая продукция и витрина (FIFO / Штучный)">
                        {readyDishes.map(d => (
                          <option key={d.id} value={d.id}>
                            {d.name} ({d.category}) — {d.price} ₽ [{d.unit || 'шт'}]
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {dishes.filter(d => d.accountingMode !== 'batch_ready' && d.accountingMode !== 'unit_based').length > 0 && (
                      <optgroup label="Другие позиции меню (будет включен FIFO/штучный учет)">
                        {dishes.filter(d => d.accountingMode !== 'batch_ready' && d.accountingMode !== 'unit_based').map(d => (
                          <option key={d.id} value={d.id}>
                            {d.name} ({d.category}) — {d.price} ₽
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </div>

                {/* Selected Item Preview Card */}
                {currentDish && (
                  <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {currentDish.image && (
                        <img
                          src={currentDish.image}
                          alt={currentDish.name}
                          className="w-12 h-12 rounded-xl object-cover border border-amber-500/30"
                          referrerPolicy="no-referrer"
                        />
                      )}
                      <div>
                        <div className="text-xs font-black text-slate-900 dark:text-white">{currentDish.name}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {currentDish.category} • Розница: <span className="font-bold text-slate-900 dark:text-slate-200">{currentDish.price} ₽</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Текущий остаток:</div>
                      <div className="text-xs font-black text-amber-600 dark:text-amber-400">
                        {currentStock} {currentDish.unit || 'шт'}
                      </div>
                    </div>
                  </div>
                )}

                {/* Quantity & Unit Cost */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  
                  {/* Quantity with quick buttons */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Количество ({currentDish?.unit || 'шт'}):
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={acceptanceQuantity}
                      onChange={e => setAcceptanceQuantity(parseInt(e.target.value) || 1)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white font-bold"
                    />
                    <div className="flex gap-1 pt-0.5">
                      {[5, 10, 20, 50].map(n => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setAcceptanceQuantity(n)}
                          className="px-2 py-0.5 text-[10px] font-bold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-amber-500/20 hover:text-amber-700 dark:hover:text-amber-300 transition"
                        >
                          +{n}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Cost Price */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Себестоимость за ед. (₽):
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={acceptanceCostPrice}
                      onChange={e => setAcceptanceCostPrice(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white font-bold"
                    />
                    {currentDish && (
                      <div className="text-[10px] text-slate-400">
                        Маржа: {(((currentDish.price - acceptanceCostPrice) / (currentDish.price || 1)) * 100).toFixed(0)}% (наценка {(currentDish.price - acceptanceCostPrice)} ₽)
                      </div>
                    )}
                  </div>
                </div>

                {/* Expiry Hours & Presets */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Срок годности (часов):
                    </label>
                    {expiryDate && (
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        Истекает: {expiryDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}, {expiryDate.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                  <input
                    type="number"
                    min="0"
                    value={acceptanceExpiryHours}
                    onChange={e => setAcceptanceExpiryHours(parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {[
                      { l: '12 ч', v: 12 },
                      { l: '18 ч', v: 18 },
                      { l: '24 ч (сутки)', v: 24 },
                      { l: '36 ч', v: 36 },
                      { l: '48 ч (2 сут)', v: 48 },
                      { l: '72 ч (3 сут)', v: 72 }
                    ].map(p => (
                      <button
                        key={p.v}
                        type="button"
                        onClick={() => setAcceptanceExpiryHours(p.v)}
                        className={`px-2 py-0.5 text-[10px] font-medium rounded-lg transition ${
                          acceptanceExpiryHours === p.v
                            ? 'bg-amber-500 text-slate-950 font-bold'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {p.l}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Supplier / Source */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Поставщик / Цех-изготовитель:</label>
                  <input
                    type="text"
                    value={acceptanceSupplier}
                    onChange={e => setAcceptanceSupplier(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                    placeholder="Например: Фабрика-кухня, Кондитерский цех"
                  />
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {[
                      'Фабрика-кухня (Холодный цех)',
                      'Кондитерский цех «Сладкий Час»',
                      'Крафтовая пекарня',
                      'Фреш-бар & Розлив',
                      'Собственное производство'
                    ].map(s => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setAcceptanceSupplier(s)}
                        className="px-2 py-0.5 text-[10px] rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Invoice Summary */}
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Сумма накладной партии:</div>
                    <div className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                      {totalCost.toLocaleString('ru-RU')} ₽
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Новый остаток:</div>
                    <div className="text-sm font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
                      {currentStock + (acceptanceQuantity || 0)} {currentDish?.unit || 'шт'}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAcceptanceModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                  >
                    Отмена
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl text-xs font-black bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/30 transition active:scale-95"
                  >
                    Оприходовать партию (+{acceptanceQuantity} {currentDish?.unit || 'шт'})
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* Ready Goods Writeoff Modal */}
      {isWriteoffModalOpen && (() => {
        const readyDishes = dishes.filter(d => d.accountingMode === 'batch_ready' || d.accountingMode === 'unit_based');
        const displayList = readyDishes.length > 0 ? readyDishes : dishes;
        const currentDish = dishes.find(d => d.id === writeoffDishId) || displayList[0];
        const effectiveDishId = currentDish?.id || '';
        const currentStock = currentDish ? (itemStocks[currentDish.id]?.physicalStock || 0) : 0;

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4 transition-colors duration-200">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Списание готовой продукции</h3>
                <button
                  type="button"
                  onClick={() => setIsWriteoffModalOpen(false)}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleWriteoffSubmit} className="space-y-4">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Товар / Блюдо:</label>
                    <span className="text-[10px] text-slate-400">На остатке: <b className="text-amber-500">{currentStock} {currentDish?.unit || 'шт'}</b></span>
                  </div>
                  <select
                    value={effectiveDishId}
                    onChange={e => {
                      setWriteoffDishId(e.target.value);
                    }}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white font-bold"
                    required
                  >
                    {readyDishes.length > 0 && (
                      <optgroup label="Готовая продукция и витрина (FIFO / Штучный)">
                        {readyDishes.map(d => (
                          <option key={d.id} value={d.id}>{d.name} ({d.unit || 'шт'})</option>
                        ))}
                      </optgroup>
                    )}
                    {dishes.filter(d => d.accountingMode !== 'batch_ready' && d.accountingMode !== 'unit_based').length > 0 && (
                      <optgroup label="Другие позиции меню">
                        {dishes.filter(d => d.accountingMode !== 'batch_ready' && d.accountingMode !== 'unit_based').map(d => (
                          <option key={d.id} value={d.id}>{d.name} ({d.unit || 'шт'})</option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Количество ({currentDish?.unit || 'шт'}):</label>
                    <input
                      type="number"
                      min="1"
                      value={writeoffQuantity}
                      onChange={e => setWriteoffQuantity(parseInt(e.target.value) || 0)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Причина списания:</label>
                    <select
                      value={writeoffType}
                      onChange={e => setWriteoffType(e.target.value as any)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                    >
                      <option value="spoilage">Брак / Повреждение</option>
                      <option value="expiry_writeoff">Истек срок годности</option>
                      <option value="manual_adjustment">Инвентаризация / Корректировка</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Комментарий / Основание:</label>
                  <input
                    type="text"
                    value={writeoffReason}
                    onChange={e => setWriteoffReason(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsWriteoffModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                  >
                    Отмена
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-xs font-black bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-600/30 transition active:scale-95"
                  >
                    Списать товар
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* Restock Modal */}
      {selectedIngredientForRestock && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4 transition-colors duration-200">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Приход на склад: {selectedIngredientForRestock.name}</h3>
              <button onClick={() => setSelectedIngredientForRestock(null)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRestockSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Количество для добавления ({selectedIngredientForRestock.unit}):
                </label>
                <input
                  type="number"
                  step="any"
                  value={restockAmount}
                  onChange={e => setRestockAmount(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Закупочная цена за 1 {selectedIngredientForRestock.unit} (руб):
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={restockCost}
                  onChange={e => setRestockCost(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Основание прихода / Поставщик:</label>
                <input
                  type="text"
                  value={restockReason}
                  onChange={e => setRestockReason(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedIngredientForRestock(null)}
                  className="px-4 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-400"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-orange-600 hover:bg-orange-500 text-white shadow-lg shadow-orange-600/30"
                >
                  Провести приход
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dish TechCard Editor Modal */}
      {(editingDish || isCreatingNewDish) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-6 transition-colors duration-200">
            
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                {editingDish ? `Редактирование техкарты: ${editingDish.name}` : 'Создание нового блюда и техкарты'}
              </h3>
              <button onClick={() => { setEditingDish(null); setIsCreatingNewDish(false); }} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDish} className="space-y-6">
              
              {/* Basic Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Название блюда:</label>
                  <input
                    type="text"
                    value={dishFormName}
                    onChange={e => setDishFormName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white font-bold"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Категория:</label>
                  <input
                    type="text"
                    value={dishFormCategory}
                    onChange={e => setDishFormCategory(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Цена продажи (₽):</label>
                  <input
                    type="number"
                    value={dishFormPrice}
                    onChange={e => setDishFormPrice(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-emerald-700 dark:text-emerald-400 font-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Станция приготовления:</label>
                  <select
                    value={dishFormStation}
                    onChange={e => setDishFormStation(e.target.value as StationId)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                  >
                    {stations.map(st => (
                      <option key={st.id} value={st.id}>{st.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Описание для клиентского меню:</label>
                <textarea
                  value={dishFormDesc}
                  onChange={e => setDishFormDesc(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>

              {/* Nutrition & Portion */}
              <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">Пищевая ценность (БЖУ) и вес порции:</h4>
                <div className="grid grid-cols-5 gap-2 text-xs">
                  <div>
                    <label className="text-[10px] text-slate-500">Выход (г)</label>
                    <input
                      type="number"
                      value={dishFormWeight}
                      onChange={e => setDishFormWeight(parseInt(e.target.value) || 0)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-1.5 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500">Калории</label>
                    <input
                      type="number"
                      value={dishFormCalories}
                      onChange={e => setDishFormCalories(parseInt(e.target.value) || 0)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-1.5 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500">Белки (г)</label>
                    <input
                      type="number"
                      value={dishFormProteins}
                      onChange={e => setDishFormProteins(parseInt(e.target.value) || 0)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-1.5 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500">Жиры (г)</label>
                    <input
                      type="number"
                      value={dishFormFats}
                      onChange={e => setDishFormFats(parseInt(e.target.value) || 0)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-1.5 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500">Углеводы (г)</label>
                    <input
                      type="number"
                      value={dishFormCarbs}
                      onChange={e => setDishFormCarbs(parseInt(e.target.value) || 0)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-1.5 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Accounting Mode & Inventory Configuration */}
              <div className="bg-amber-500/10 dark:bg-amber-500/5 p-4 rounded-2xl border border-amber-500/20 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-amber-500" />
                    <span>Режим учета остатков и витрины:</span>
                  </h4>
                  <span className="text-[10px] text-amber-700 dark:text-amber-400 font-medium">Единый склад для зала и онлайн-заказов</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setDishFormAccountingMode('recipe_based')}
                    className={`p-2.5 rounded-xl text-left border transition text-xs ${
                      dishFormAccountingMode === 'recipe_based'
                        ? 'bg-amber-600 text-white border-amber-600 font-bold shadow-sm'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="font-bold">По техкарте</div>
                    <div className={`text-[10px] ${dishFormAccountingMode === 'recipe_based' ? 'text-amber-100' : 'text-slate-500'}`}>Списание сырья при заказе</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDishFormAccountingMode('batch_ready')}
                    className={`p-2.5 rounded-xl text-left border transition text-xs ${
                      dishFormAccountingMode === 'batch_ready'
                        ? 'bg-amber-600 text-white border-amber-600 font-bold shadow-sm'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="font-bold">FIFO Партии (Витрина)</div>
                    <div className={`text-[10px] ${dishFormAccountingMode === 'batch_ready' ? 'text-amber-100' : 'text-slate-500'}`}>Готовая выпечка, сроки</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDishFormAccountingMode('unit_based')}
                    className={`p-2.5 rounded-xl text-left border transition text-xs ${
                      dishFormAccountingMode === 'unit_based'
                        ? 'bg-amber-600 text-white border-amber-600 font-bold shadow-sm'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="font-bold">Штучный учет</div>
                    <div className={`text-[10px] ${dishFormAccountingMode === 'unit_based' ? 'text-amber-100' : 'text-slate-500'}`}>Напитки, штучные снеки</div>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs">
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400">Единица учета:</label>
                    <select
                      value={dishFormUnit}
                      onChange={e => setDishFormUnit(e.target.value as ItemUnit)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-1.5 text-slate-900 dark:text-white mt-1"
                    >
                      <option value="шт">шт</option>
                      <option value="порция">порция</option>
                      <option value="бутылка">бутылка</option>
                      <option value="стакан">стакан</option>
                      <option value="упаковка">упаковка</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400">Неснижаемый буфер (зал):</label>
                    <input
                      type="number"
                      value={dishFormSafetyStock}
                      onChange={e => setDishFormSafetyStock(parseInt(e.target.value) || 0)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-1.5 text-slate-900 dark:text-white mt-1 font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400">Мин. порог alert:</label>
                    <input
                      type="number"
                      value={dishFormMinStock}
                      onChange={e => setDishFormMinStock(parseInt(e.target.value) || 0)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-1.5 text-slate-900 dark:text-white mt-1"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400">Себестоимость за ед. (₽):</label>
                    <input
                      type="number"
                      value={dishFormCostPrice}
                      onChange={e => setDishFormCostPrice(parseFloat(e.target.value) || 0)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-1.5 text-slate-900 dark:text-white mt-1"
                    />
                  </div>
                </div>

                {/* Direct Initial/Current Stock for Small Businesses */}
                <div className="pt-2 border-t border-amber-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white/60 dark:bg-slate-900/60 p-3 rounded-xl">
                  <div>
                    <div className="text-xs font-black text-slate-800 dark:text-slate-200">Текущий физический остаток на точке ({dishFormUnit}):</div>
                    <div className="text-[11px] text-slate-500">Для кофейни и шаурмичной: сколько готово/в холодильнике прямо сейчас</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      value={dishFormStockQuantity}
                      onChange={e => setDishFormStockQuantity(parseInt(e.target.value) || 0)}
                      className="w-24 bg-white dark:bg-slate-950 border-2 border-amber-500 rounded-xl px-3 py-1.5 text-sm font-black text-amber-600 text-center"
                    />
                    <span className="text-xs font-bold text-slate-500">{dishFormUnit}</span>
                  </div>
                </div>
              </div>

              {/* Composition & Small Business Yandex.Eats Style Info */}
              <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <UtensilsCrossed className="w-4 h-4 text-orange-500" />
                    <span>Состав блюда (как в Яндекс.Еда / Delivery):</span>
                  </h4>
                  <span className="text-[10px] text-slate-500">Понятно гостю и агрегаторам</span>
                </div>
                <textarea
                  value={dishFormCompositionText}
                  onChange={e => setDishFormCompositionText(e.target.value)}
                  placeholder="Например: Обжаренное куриное филе, сочные томаты, маринованные огурцы, свежая зелень, фирменный чесночный соус, хрустящий лаваш"
                  rows={2}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-orange-500"
                />

                {/* Excise & Tobacco / Energy Drink / Craft Marker */}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dishFormIsExcise}
                      onChange={e => setDishFormIsExcise(e.target.checked)}
                      className="w-4 h-4 rounded text-orange-600 focus:ring-orange-500"
                    />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Подакцизный товар (Честный Знак / Маркировка)
                    </span>
                  </label>

                  {dishFormIsExcise && (
                    <select
                      value={dishFormExciseCategory}
                      onChange={e => setDishFormExciseCategory(e.target.value)}
                      className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-900 dark:text-white"
                    >
                      <option value="">Выберите категорию маркировки</option>
                      <option value="tobacco">Табачная продукция / Кальянные смеси</option>
                      <option value="energy_drink">Энергетические безалкогольные напитки</option>
                      <option value="cider_craft">Крафтовый сидр / Медовуха / Пиво</option>
                      <option value="packaged_water">Бутилированная вода</option>
                    </select>
                  )}
                </div>
              </div>

              {/* Recipe Items (TechCard Table) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">Нормы расхода сырья (Брутто / Нетто):</h4>
                  <button
                    type="button"
                    onClick={() => {
                      const firstIng = ingredients[0];
                      if (firstIng) {
                        setDishRecipeItems([
                          ...dishRecipeItems,
                          { ingredientId: firstIng.id, ingredientName: firstIng.name, grossWeight: 50, netWeight: 45, wastePercent: 10, unit: firstIng.unit }
                        ]);
                      }
                    }}
                    className="text-xs font-bold text-orange-600 dark:text-orange-400 hover:text-orange-500"
                  >
                    + Добавить строку сырья
                  </button>
                </div>

                <div className="space-y-2">
                  {dishRecipeItems.map((rItem, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-slate-50 dark:bg-slate-950 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                      <select
                        value={rItem.ingredientId}
                        onChange={e => {
                          const chosen = ingredients.find(i => i.id === e.target.value);
                          if (chosen) {
                            const updated = [...dishRecipeItems];
                            updated[idx] = { ...updated[idx], ingredientId: chosen.id, ingredientName: chosen.name, unit: chosen.unit };
                            setDishRecipeItems(updated);
                          }
                        }}
                        className="flex-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-white"
                      >
                        {ingredients.map(ing => (
                          <option key={ing.id} value={ing.id}>{ing.name} ({ing.unit})</option>
                        ))}
                      </select>

                      <input
                        type="number"
                        placeholder="Брутто"
                        value={rItem.grossWeight}
                        onChange={e => {
                          const updated = [...dishRecipeItems];
                          updated[idx].grossWeight = parseFloat(e.target.value) || 0;
                          setDishRecipeItems(updated);
                        }}
                        className="w-20 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-white"
                      />

                      <span className="text-xs text-slate-500 dark:text-slate-400">{rItem.unit}</span>

                      <button
                        type="button"
                        onClick={() => setDishRecipeItems(dishRecipeItems.filter((_, i) => i !== idx))}
                        className="p-1 text-red-500 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Preparation Steps & Plating */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">Требования к приготовлению и подаче:</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Подача и сервировка"
                    value={dishPlating}
                    onChange={e => setDishPlating(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="Условия хранения (напр. +65°C)"
                    value={dishStorageCond}
                    onChange={e => setDishStorageCond(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => { setEditingDish(null); setIsCreatingNewDish(false); }}
                  className="px-4 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl text-xs font-bold bg-orange-600 hover:bg-orange-500 text-white shadow-lg shadow-orange-600/30"
                >
                  Сохранить техкарту
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* PRINTABLE DOCUMENT MODAL (Товарная накладная / Акт приёмки / Акт списания) */}
      {isPrintDocModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-5 text-slate-900 dark:text-slate-100 print:p-0 print:border-none print:shadow-none">
            
            {/* Header with Print Controls */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 print:hidden">
              <div className="flex items-center gap-2">
                <Printer className="w-5 h-5 text-amber-500" />
                <h3 className="font-black text-sm">Печатная форма документа</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition flex items-center gap-1.5 shadow-sm active:scale-95"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Печать</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPrintDocModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Document Printable Sheet */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-mono space-y-4">
              {/* Org Header */}
              <div className="flex items-start justify-between border-b border-slate-300 dark:border-slate-700 pb-3">
                <div>
                  <div className="font-bold text-sm text-slate-900 dark:text-white">COFFEE & FOOD POINT #1</div>
                  <div className="text-[11px] text-slate-500">Система оперативного FIFO-учета и витрины</div>
                  <div className="text-[11px] text-slate-500">Точка: {selectedPointId === 'point-1' ? 'Центральная кофейня (Зал)' : 'Точка 2 (Фуд-корт)'}</div>
                </div>
                <div className="text-right">
                  <div className="font-black text-sm text-slate-900 dark:text-white uppercase">
                    {draftDoc.type === 'acceptance' && 'Накладная приёмки'}
                    {draftDoc.type === 'writeoff' && 'Акт списания продукции'}
                    {draftDoc.type === 'reconciliation' && 'Акт инвентаризации / сверки'}
                  </div>
                  <div className="font-bold text-amber-600 dark:text-amber-400">№ {draftDoc.docNumber}</div>
                  <div className="text-[11px] text-slate-500">{new Date().toLocaleString('ru-RU')}</div>
                </div>
              </div>

              {/* Meta details */}
              <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <div>
                  <span className="text-slate-500">Источник / Поставщик: </span>
                  <b>{draftDoc.supplier || 'Внутреннее производство'}</b>
                </div>
                <div>
                  <span className="text-slate-500">Ответственный: </span>
                  <b>{draftDoc.responsiblePerson || 'Дежурный администратор'}</b>
                </div>
                <div>
                  <span className="text-slate-500">Срок годности партии: </span>
                  <b>{draftDoc.defaultExpiryHours ? `${draftDoc.defaultExpiryHours} ч` : 'Бессрочно'}</b>
                </div>
                <div>
                  <span className="text-slate-500">Основание / Примечание: </span>
                  <b>{draftDoc.generalComment || 'Оперативный завоз смены'}</b>
                </div>
              </div>

              {/* Items Table */}
              <table className="w-full text-left text-[11px] border-collapse">
                <thead>
                  <tr className="border-b border-slate-300 dark:border-slate-700 font-bold text-slate-600 dark:text-slate-400">
                    <th className="py-1.5 px-1">№</th>
                    <th className="py-1.5 px-1">Номенклатура / SKU</th>
                    <th className="py-1.5 px-1 text-center">Кол-во</th>
                    <th className="py-1.5 px-1 text-right">Закупка</th>
                    <th className="py-1.5 px-1 text-right">Сумма</th>
                    <th className="py-1.5 px-1">Особенность</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {draftDoc.items.map((it, idx) => {
                    const d = dishes.find(dish => dish.id === it.dishId);
                    return (
                      <tr key={it.dishId}>
                        <td className="py-1.5 px-1 text-slate-400">{idx + 1}</td>
                        <td className="py-1.5 px-1 font-bold">
                          {d?.name || it.dishId} <span className="text-[10px] text-slate-400 font-normal">({d?.sku || 'SKU'})</span>
                        </td>
                        <td className="py-1.5 px-1 text-center font-bold">
                          {it.quantity} {d?.unit || 'шт'}
                        </td>
                        <td className="py-1.5 px-1 text-right">{it.costPrice} ₽</td>
                        <td className="py-1.5 px-1 text-right font-black">
                          {(it.quantity * it.costPrice).toLocaleString('ru-RU')} ₽
                        </td>
                        <td className="py-1.5 px-1 text-[10px] text-slate-500">
                          {it.comment || '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-slate-900 dark:border-white font-black text-xs">
                    <td colSpan={2} className="py-2 px-1">ИТОГО ПО ДОКУМЕНТУ:</td>
                    <td className="py-2 px-1 text-center">
                      {draftDoc.items.reduce((s, i) => s + i.quantity, 0)} шт
                    </td>
                    <td className="py-2 px-1 text-right">—</td>
                    <td className="py-2 px-1 text-right text-amber-600 dark:text-amber-400">
                      {draftDoc.items.reduce((s, i) => s + (i.quantity * i.costPrice), 0).toLocaleString('ru-RU')} ₽
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>

              {/* Signatures Block */}
              <div className="pt-6 border-t border-slate-300 dark:border-slate-700 grid grid-cols-2 gap-8 text-[11px]">
                <div className="space-y-4">
                  <div>Сдал (Поставщик / Экспедитор):</div>
                  <div className="border-b border-slate-400 dark:border-slate-600 pt-3 flex justify-between text-[9px] text-slate-400">
                    <span>Подпись / Штамп</span>
                    <span>Ф.И.О.</span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>Принял (Сотрудник точки / Бариста):</div>
                  <div className="border-b border-slate-400 dark:border-slate-600 pt-3 flex justify-between text-[9px] text-slate-400">
                    <span>Подпись</span>
                    <span>{draftDoc.responsiblePerson || 'Дежурный'}</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Bottom Controls */}
            <div className="flex justify-end gap-2 print:hidden pt-2">
              <button
                type="button"
                onClick={() => setIsPrintDocModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold"
              >
                Закрыть
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2 rounded-xl text-xs font-black bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20"
              >
                Распечатать документ
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

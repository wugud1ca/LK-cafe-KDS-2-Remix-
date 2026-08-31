import React, { useState, useMemo } from 'react';
import { useCafe } from '../../context/CafeContext';
import { Dish, CartItem, SelectedModifier } from '../../types';
import { FiscalReceiptModal } from '../common/FiscalReceiptModal';
import {
  ShoppingBag,
  Plus,
  Minus,
  Check,
  CreditCard,
  Receipt,
  X,
  AlertCircle,
  MapPin,
  Clock,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ClientAppProps {
  initialTableId?: string;
}

export const ClientApp: React.FC<ClientAppProps> = ({ initialTableId }) => {
  const {
    dishes,
    tables,
    placeClientOrder,
    getDishStopListStatus,
    orders
  } = useCafe();

  const [selectedTableId, setSelectedTableId] = useState<string>(initialTableId || tables[0]?.id || 'table-1');
  const [activeCategory, setActiveCategory] = useState<string>('Все');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Dish customization modal state
  const [selectedDishForModal, setSelectedDishForModal] = useState<Dish | null>(null);
  const [selectedModifiers, setSelectedModifiers] = useState<Record<string, string[]>>({});
  const [dishComment, setDishComment] = useState('');
  const [itemQuantity, setItemQuantity] = useState(1);

  // Checkout modal state
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'sbp' | 'card_online'>('sbp');
  const [isPaying, setIsPaying] = useState(false);

  // Active placed order tracking
  const [activeClientOrderId, setActiveClientOrderId] = useState<string | null>(null);
  const [showReceiptForActiveOrder, setShowReceiptForActiveOrder] = useState(false);

  // Categories list
  const categories = useMemo(() => {
    const set = new Set<string>();
    set.add('Все');
    dishes.forEach(d => {
      if (d.category) set.add(d.category);
    });
    return Array.from(set);
  }, [dishes]);

  // Filtered dishes
  const filteredDishes = useMemo(() => {
    return dishes.filter(d => {
      if (!d.isActive) return false;
      if (activeCategory !== 'Все' && d.category !== activeCategory) return false;
      return true;
    });
  }, [dishes, activeCategory]);

  // Open Dish Customization Modal
  const handleOpenDishModal = (dish: Dish) => {
    setSelectedDishForModal(dish);
    setItemQuantity(1);
    setDishComment('');

    // Preselect defaults
    const initialMods: Record<string, string[]> = {};
    dish.modifiers.forEach(group => {
      const defaultOpt = group.options.find(o => o.isDefault) || group.options[0];
      if (defaultOpt) {
        initialMods[group.id] = [defaultOpt.id];
      }
    });
    setSelectedModifiers(initialMods);
  };

  // Toggle modifier option
  const handleToggleModifier = (groupId: string, optionId: string, multiSelect: boolean) => {
    setSelectedModifiers(prev => {
      const current = prev[groupId] || [];
      if (multiSelect) {
        if (current.includes(optionId)) {
          return { ...prev, [groupId]: current.filter(id => id !== optionId) };
        } else {
          return { ...prev, [groupId]: [...current, optionId] };
        }
      } else {
        return { ...prev, [groupId]: [optionId] };
      }
    });
  };

  // Calculate current modal total price
  const modalTotalPrice = useMemo(() => {
    if (!selectedDishForModal) return 0;
    let base = selectedDishForModal.price;

    selectedDishForModal.modifiers.forEach(group => {
      const selectedOptionIds = selectedModifiers[group.id] || [];
      group.options.forEach(opt => {
        if (selectedOptionIds.includes(opt.id)) {
          base += opt.priceDelta;
        }
      });
    });

    return base * itemQuantity;
  }, [selectedDishForModal, selectedModifiers, itemQuantity]);

  // Add customized dish to cart
  const handleAddToCart = () => {
    if (!selectedDishForModal) return;

    const formattedMods: SelectedModifier[] = [];
    selectedDishForModal.modifiers.forEach(group => {
      const selectedOptionIds = selectedModifiers[group.id] || [];
      group.options.forEach(opt => {
        if (selectedOptionIds.includes(opt.id)) {
          formattedMods.push({
            groupId: group.id,
            groupName: group.name,
            optionId: opt.id,
            name: opt.name,
            price: opt.priceDelta
          });
        }
      });
    });

    const cartItem: CartItem = {
      id: `cart-${Date.now()}`,
      dish: selectedDishForModal,
      quantity: itemQuantity,
      selectedModifiers: formattedMods,
      totalPrice: modalTotalPrice,
      comment: dishComment.trim() || undefined
    };

    setCart(prev => [...prev, cartItem]);
    setSelectedDishForModal(null);
  };

  // Cart total sum
  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.totalPrice, 0);
  }, [cart]);

  const cartTotalItemsCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  // Submit and pay order
  const handlePayAndPlaceOrder = () => {
    if (cart.length === 0) return;

    setIsPaying(true);
    setTimeout(() => {
      const tableObj = tables.find(t => t.id === selectedTableId);
      const isTakeaway = tableObj ? !!tableObj.isTakeaway : false;

      const order = placeClientOrder({
        clientName: clientName || 'Гость',
        clientPhone: clientPhone || '',
        tableId: selectedTableId,
        isTakeaway,
        items: cart.map(item => ({
          dishId: item.dish.id,
          quantity: item.quantity,
          selectedModifiers: item.selectedModifiers.map(m => ({ groupId: m.groupId, optionId: m.optionId })),
          comment: item.comment
        })),
        paymentMethod
      });

      setIsPaying(false);
      setCart([]);
      setIsCartOpen(false);
      setActiveClientOrderId(order.id);

      // Trigger celebration confetti
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {
        // Fallback
      }
    }, 1200);
  };

  // Currently tracked order (if guest placed one)
  const trackedOrder = useMemo(() => {
    if (!activeClientOrderId) return null;
    return orders.find(o => o.id === activeClientOrderId) || null;
  }, [orders, activeClientOrderId]);

  return (
    <div className="min-h-[calc(100vh-65px)] bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-24 transition-colors duration-200">
      
      {/* Client Header / Location Picker */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-3 sm:p-4 sticky top-[65px] z-30 shadow-sm transition-colors duration-200">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3 flex-wrap">
          
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-orange-500/15 text-orange-600 dark:text-orange-400 flex items-center justify-center font-bold">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
                Ваше место / способ получения:
              </div>
              <select
                value={selectedTableId}
                onChange={e => setSelectedTableId(e.target.value)}
                className="bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs font-bold rounded-lg px-2.5 py-1 focus:outline-none focus:border-orange-500 mt-0.5"
              >
                {tables.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.isTakeaway ? '🛍️ Самовывоз (у стойки)' : `🍽️ ${t.name}`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Active order tracker badge if exists */}
          {trackedOrder && (
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-xs font-bold animate-pulse"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Заказ #{trackedOrder.orderNumber} ({trackedOrder.status === 'ready' ? 'Готов!' : 'Готовится'})</span>
            </button>
          )}

        </div>
      </div>

      <div className="max-w-3xl mx-auto px-3 sm:px-4 py-4 space-y-5 sm:space-y-6">
        
        {/* Active Order Live Tracker Banner */}
        {trackedOrder && (
          <div className="bg-white dark:bg-gradient-to-br dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950 border-2 border-emerald-500/60 dark:border-emerald-500/80 rounded-3xl p-4 sm:p-5 shadow-lg space-y-4 animate-in fade-in transition-colors duration-200">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 flex-wrap gap-2">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">Заказ #{trackedOrder.orderNumber}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                    trackedOrder.status === 'ready'
                      ? 'bg-emerald-500 text-white'
                      : trackedOrder.status === 'completed'
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      : 'bg-amber-500 text-slate-950 animate-pulse'
                  }`}>
                    {trackedOrder.status === 'new' ? 'Оформлен' :
                     trackedOrder.status === 'accepted' ? 'Принят кухней' :
                     trackedOrder.status === 'cooking' ? '🔥 Готовится на кухне' :
                     trackedOrder.status === 'ready' ? '🔔 ГОТОВ К ВЫДАЧЕ!' : '✓ ВЫДАН'}
                  </span>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Место: {trackedOrder.tableName} • {trackedOrder.totalAmount} ₽ (Оплачено)
                </div>
              </div>

              <button
                onClick={() => setShowReceiptForActiveOrder(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold transition border border-slate-300 dark:border-slate-700"
              >
                <Receipt className="w-3.5 h-3.5 text-orange-500" />
                <span>Электронный чек</span>
              </button>
            </div>

            {/* Stepper Progress Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
              <div className={`p-2 rounded-xl border ${
                trackedOrder.status !== 'cancelled'
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-bold'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
              }`}>
                1. Оформлен
              </div>
              <div className={`p-2 rounded-xl border ${
                trackedOrder.status === 'accepted' || trackedOrder.status === 'cooking' || trackedOrder.status === 'ready' || trackedOrder.status === 'completed'
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-bold'
                  : 'bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-400'
              }`}>
                2. Принят
              </div>
              <div className={`p-2 rounded-xl border ${
                trackedOrder.status === 'cooking' || trackedOrder.status === 'ready' || trackedOrder.status === 'completed'
                  ? 'bg-amber-500/15 border-amber-500/30 text-amber-700 dark:text-amber-300 font-bold'
                  : 'bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-400'
              }`}>
                3. Готовится
              </div>
              <div className={`p-2 rounded-xl border ${
                trackedOrder.status === 'ready' || trackedOrder.status === 'completed'
                  ? 'bg-emerald-600 text-white font-black shadow-md shadow-emerald-500/30'
                  : 'bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-400'
              }`}>
                4. {trackedOrder.status === 'completed' ? 'Выдан' : 'Готов!'}
              </div>
            </div>

            {/* Items summary */}
            <div className="bg-slate-50 dark:bg-slate-950/60 p-3 rounded-xl border border-slate-200 dark:border-slate-800/80 text-xs space-y-1">
              <div className="font-bold text-slate-500 dark:text-slate-400 mb-1">Позиции в заказе:</div>
              {trackedOrder.items.map((it, idx) => (
                <div key={idx} className="flex justify-between text-slate-700 dark:text-slate-300">
                  <span>{it.quantity}x {it.name}</span>
                  <span className="text-slate-500 dark:text-slate-400">{it.price * it.quantity} ₽</span>
                </div>
              ))}
            </div>

            {trackedOrder.status === 'ready' && (
              <div className="p-3 bg-emerald-600 text-white rounded-xl font-bold text-xs flex items-center justify-between shadow-md">
                <span>🎉 Ваш заказ готов! Пожалуйста, заберите у стойки выдачи.</span>
              </div>
            )}
          </div>
        )}

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-2xl text-xs font-extrabold whitespace-nowrap transition-all ${
                activeCategory === cat
                  ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30 scale-105'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Dish Catalog Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
          {filteredDishes.map(dish => {
            const stopStatus = getDishStopListStatus(dish);
            const isAvailable = stopStatus.isAvailable;

            return (
              <div
                key={dish.id}
                onClick={() => isAvailable && handleOpenDishModal(dish)}
                className={`bg-white dark:bg-slate-900 border rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between transition-all duration-200 ${
                  isAvailable
                    ? 'border-slate-200 dark:border-slate-800 hover:border-orange-500/60 hover:shadow-orange-500/10 cursor-pointer active:scale-[0.98]'
                    : 'border-red-200 dark:border-red-950 bg-slate-100 dark:bg-slate-900/60 opacity-60 cursor-not-allowed'
                }`}
              >
                {/* Photo & Badges */}
                <div className="relative h-40 sm:h-44 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <img
                    src={dish.image}
                    alt={dish.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  
                  {/* Category Tag */}
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-xl bg-black/60 backdrop-blur text-[11px] font-bold text-white border border-white/20">
                    {dish.category}
                  </span>

                  {/* Weight & Calories */}
                  <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded-lg bg-black/60 backdrop-blur text-[10px] font-medium text-white/90">
                    {dish.portionWeightGrams} г • {dish.calories} ккал
                  </span>

                  {/* Stop-list Badge */}
                  {!isAvailable && (
                    <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center p-4 text-center">
                      <AlertCircle className="w-8 h-8 text-red-400 mb-1" />
                      <span className="text-xs font-bold text-white uppercase tracking-wider">В стоп-листе</span>
                      <span className="text-[10px] text-red-300 mt-1 max-w-[180px]">
                        {stopStatus.missingIngredientName || 'Закончились ингредиенты'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 leading-snug">{dish.name}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                      {dish.description}
                    </p>

                    {/* Allergens tags */}
                    {dish.allergens.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {dish.allergens.map((alg, aIdx) => (
                          <span
                            key={aIdx}
                            className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700"
                          >
                            {alg}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Price & Action */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80">
                    <div>
                      <span className="text-base sm:text-lg font-black text-slate-900 dark:text-white">{dish.price} ₽</span>
                    </div>

                    {isAvailable ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDishModal(dish);
                        }}
                        className="flex items-center gap-1 px-3.5 sm:px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold transition shadow-sm active:scale-95"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Выбрать</span>
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400 font-semibold">Недоступно</span>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>

      </div>

      {/* Floating Bottom Cart Bar */}
      {cart.length > 0 && (
        <div className="fixed bottom-4 inset-x-4 max-w-lg mx-auto z-40">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full bg-gradient-to-r from-orange-600 to-amber-600 text-white p-3.5 sm:p-4 rounded-2xl shadow-xl shadow-orange-600/30 flex items-center justify-between border border-orange-400/30 active:scale-98 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-black/20 flex items-center justify-center font-black">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold uppercase tracking-wider opacity-90">В корзине {cartTotalItemsCount} поз.</div>
                <div className="text-base font-black">{cartTotal} ₽</div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 font-bold text-xs bg-white text-slate-950 px-3.5 sm:px-4 py-2 rounded-xl shadow">
              <span>Оформить заказ</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </button>
        </div>
      )}

      {/* Dish Customization Modal */}
      {selectedDishForModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[85vh] overflow-y-auto shadow-2xl flex flex-col transition-colors duration-200">
            
            {/* Modal Header */}
            <div className="relative h-48 bg-slate-100 dark:bg-slate-800 shrink-0">
              <img
                src={selectedDishForModal.image}
                alt={selectedDishForModal.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <button
                onClick={() => setSelectedDishForModal(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4 sm:space-y-5 flex-1">
              <div>
                <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">{selectedDishForModal.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{selectedDishForModal.description}</p>
                
                {/* Nutritional Info & Composition */}
                <div className="grid grid-cols-4 gap-2 text-center bg-slate-50 dark:bg-slate-950 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 mt-3 text-xs">
                  <div>
                    <div className="text-slate-400 dark:text-slate-500 text-[10px]">Вес</div>
                    <div className="font-bold text-slate-800 dark:text-slate-200">{selectedDishForModal.portionWeightGrams} г</div>
                  </div>
                  <div>
                    <div className="text-slate-400 dark:text-slate-500 text-[10px]">Калории</div>
                    <div className="font-bold text-slate-800 dark:text-slate-200">{selectedDishForModal.calories} ккал</div>
                  </div>
                  <div>
                    <div className="text-slate-400 dark:text-slate-500 text-[10px]">Белки</div>
                    <div className="font-bold text-slate-800 dark:text-slate-200">{selectedDishForModal.proteins} г</div>
                  </div>
                  <div>
                    <div className="text-slate-400 dark:text-slate-500 text-[10px]">Жиры/Углев.</div>
                    <div className="font-bold text-slate-800 dark:text-slate-200">{selectedDishForModal.fats}/{selectedDishForModal.carbs} г</div>
                  </div>
                </div>
              </div>

              {/* Modifiers Selection */}
              {selectedDishForModal.modifiers.map(group => (
                <div key={group.id} className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                    <span>{group.name}</span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">{group.multiSelect ? 'Можно несколько' : 'Выберите один'}</span>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    {group.options.map(opt => {
                      const isSelected = (selectedModifiers[group.id] || []).includes(opt.id);

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleToggleModifier(group.id, opt.id, group.multiSelect)}
                          className={`p-3 rounded-2xl text-xs font-bold flex items-center justify-between border transition ${
                            isSelected
                              ? 'bg-orange-500/15 border-orange-500 text-orange-700 dark:text-orange-300 shadow-sm'
                              : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div className={`w-4 h-4 rounded-${group.multiSelect ? 'md' : 'full'} border flex items-center justify-center ${
                              isSelected ? 'border-orange-500 bg-orange-500 text-white' : 'border-slate-400 dark:border-slate-600'
                            }`}>
                              {isSelected && <Check className="w-3 h-3" />}
                            </div>
                            <span>{opt.name}</span>
                          </div>
                          {opt.priceDelta > 0 && (
                            <span className="text-orange-600 dark:text-orange-400 font-extrabold">+{opt.priceDelta} ₽</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Special Comment */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400">Комментарий повару (опционально):</label>
                <input
                  type="text"
                  placeholder="Например: без лука, поджаристый лаваш..."
                  value={dishComment}
                  onChange={e => setDishComment(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-orange-500"
                />
              </div>

              {/* Quantity & Add button */}
              <div className="flex items-center gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-1">
                  <button
                    onClick={() => setItemQuantity(Math.max(1, itemQuantity - 1))}
                    className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 flex items-center justify-center transition"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center font-extrabold text-sm text-slate-900 dark:text-white">{itemQuantity}</span>
                  <button
                    onClick={() => setItemQuantity(itemQuantity + 1)}
                    className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 flex items-center justify-center transition"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  className="flex-1 py-3.5 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-extrabold text-xs transition shadow-md shadow-orange-600/30 flex items-center justify-center gap-2 active:scale-95"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Добавить • {modalTotalPrice} ₽</span>
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Cart & Checkout Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col transition-colors duration-200">
            
            {/* Header */}
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900 sticky top-0 z-10">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Ваш заказ</h3>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5 sm:space-y-6 flex-1">
              
              {/* Order Items List */}
              <div className="space-y-3 divide-y divide-slate-100 dark:divide-slate-800">
                {cart.map((item, idx) => (
                  <div key={item.id} className="pt-3 first:pt-0 flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="font-bold text-sm text-slate-900 dark:text-slate-100">{item.dish.name}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{item.quantity} x {item.totalPrice / item.quantity} ₽</div>
                      {item.selectedModifiers.length > 0 && (
                        <div className="text-[11px] text-amber-600 dark:text-amber-400">
                          + {item.selectedModifiers.map(m => m.name).join(', ')}
                        </div>
                      )}
                      {item.comment && (
                        <div className="text-[11px] text-slate-400 italic">
                          «{item.comment}»
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-sm text-slate-900 dark:text-white">{item.totalPrice} ₽</span>
                      <button
                        onClick={() => setCart(prev => prev.filter((_, i) => i !== idx))}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Guest Information */}
              <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-300">Данные гостя для чека:</div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Ваше имя"
                    value={clientName}
                    onChange={e => setClientName(e.target.value)}
                    className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-orange-500"
                  />
                  <input
                    type="tel"
                    placeholder="Телефон"
                    value={clientPhone}
                    onChange={e => setClientPhone(e.target.value)}
                    className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-300">Способ оплаты:</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('sbp')}
                    className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                      paymentMethod === 'sbp'
                        ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <span className="text-sm">⚡ СБП</span>
                    <span className="text-[10px] opacity-80">Без комиссии 0%</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card_online')}
                    className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                      paymentMethod === 'card_online'
                        ? 'bg-orange-500/15 border-orange-500 text-orange-700 dark:text-orange-300'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Карта онлайн</span>
                  </button>
                </div>
              </div>

              {/* Final Total & Pay button */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex justify-between items-center text-sm font-bold">
                  <span className="text-slate-500 dark:text-slate-400">Итого к оплате:</span>
                  <span className="text-2xl font-black text-slate-900 dark:text-white">{cartTotal} ₽</span>
                </div>

                <button
                  onClick={handlePayAndPlaceOrder}
                  disabled={isPaying}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-sm transition shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                >
                  {isPaying ? (
                    <span>Обработка платежа...</span>
                  ) : (
                    <>
                      <ShieldCheck className="w-5 h-5" />
                      <span>Оплатить {cartTotal} ₽ и отправить на кухню</span>
                    </>
                  )}
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Electronic Fiscal Check modal */}
      {showReceiptForActiveOrder && trackedOrder && (
        <FiscalReceiptModal
          order={trackedOrder}
          onClose={() => setShowReceiptForActiveOrder(false)}
        />
      )}

    </div>
  );
};

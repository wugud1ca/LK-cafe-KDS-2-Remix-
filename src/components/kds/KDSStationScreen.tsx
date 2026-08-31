import React, { useState, useEffect, useRef } from 'react';
import { useCafe } from '../../context/CafeContext';
import { StationId, ItemStatus } from '../../types';
import { QRScannerModal } from '../common/QRScannerModal';
import {
  Flame,
  UtensilsCrossed,
  Coffee,
  PackageCheck,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Play,
  Layers,
  Search,
  CheckCheck,
  Sparkles,
  QrCode,
  RotateCcw
} from 'lucide-react';

export const KDSStationScreen: React.FC = () => {
  const {
    activeOrders,
    stations,
    selectedStationFilter,
    setSelectedStationFilter,
    updateOrderStatus,
    updateOrderItemStatus,
    completeAndFiscalizeOrder,
    simulateIncomingOrder,
    undoHistory,
    undoLastAction,
    scannedOrderHighlightId
  } = useCafe();

  // Tick for live timer display
  const [now, setNow] = useState<number>(Date.now());
  const [searchQuery, setSearchQuery] = useState('');
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  
  // Refs for station tabs auto-scrolling
  const stationTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto-scroll active station tab into view
  const handleSelectStation = (stationId: StationId | 'all') => {
    setSelectedStationFilter(stationId);
    const element = stationTabRefs.current[stationId];
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest'
      });
    }
  };

  // Filter orders by station and search
  const filteredOrders = activeOrders.filter(order => {
    // Only show active cooking/ready pipeline (not completed)
    if (order.status === 'completed' || order.status === 'cancelled') return false;

    // Station filtering: Does order contain items for selected station?
    if (selectedStationFilter !== 'all') {
      const hasStationItems = order.items.some(i => i.stationId === selectedStationFilter);
      if (!hasStationItems) return false;
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const matchesNum = String(order.orderNumber).includes(query);
      const matchesTable = order.tableName?.toLowerCase().includes(query);
      const matchesClient = order.clientName.toLowerCase().includes(query);
      const matchesItem = order.items.some(i => i.name.toLowerCase().includes(query));
      if (!matchesNum && !matchesTable && !matchesClient && !matchesItem) return false;
    }

    return true;
  });

  // Calculate elapsed minutes
  const getElapsedSeconds = (createdAtStr: string) => {
    const createdTime = new Date(createdAtStr).getTime();
    return Math.max(0, Math.floor((now - createdTime) / 1000));
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="min-h-[calc(100vh-65px)] bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      
      {/* Top Station Control Bar */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-2.5 sm:px-5 lg:px-6 py-2 sm:py-3 sticky top-[49px] sm:top-[65px] z-30 shadow-sm transition-colors duration-200">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2 sm:gap-3">
          
          {/* Station Tabs Container with wrap on mobile so all stations are visible */}
          <div className="flex-1 w-full">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 py-0.5">
              
              {/* All Stations Button */}
              <button
                ref={el => { stationTabRefs.current['all'] = el; }}
                onClick={() => handleSelectStation('all')}
                className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex-grow sm:flex-grow-0 justify-center sm:justify-start ${
                  selectedStationFilter === 'all'
                    ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30 ring-2 ring-orange-500/20'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                <span>Все станции ({activeOrders.length})</span>
              </button>

              {/* Station Specific Tabs */}
              {stations.map(st => {
                const stationTicketsCount = activeOrders.filter(o =>
                  o.items.some(i => i.stationId === st.id)
                ).length;

                const Icon =
                  st.id === 'grill'
                    ? Flame
                    : st.id === 'kitchen'
                    ? UtensilsCrossed
                    : st.id === 'bar'
                    ? Coffee
                    : PackageCheck;

                const isSelected = selectedStationFilter === st.id;

                return (
                  <button
                    key={st.id}
                    ref={el => { stationTabRefs.current[st.id] = el; }}
                    onClick={() => handleSelectStation(st.id)}
                    className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex-grow sm:flex-grow-0 justify-center sm:justify-start ${
                      isSelected
                        ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/30 font-extrabold ring-2 ring-amber-400/30'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                    <span>{st.name}</span>
                    {stationTicketsCount > 0 && (
                      <span
                        className={`ml-1 px-1.5 py-0.2 sm:py-0.5 rounded-full text-[10px] font-black ${
                          isSelected
                            ? 'bg-slate-950/20 text-slate-950'
                            : 'bg-orange-500/20 dark:bg-slate-950/60 text-orange-600 dark:text-orange-400'
                        }`}
                      >
                        {stationTicketsCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Search & Actions */}
          <div className="flex items-center gap-2 w-full lg:w-auto justify-between lg:justify-end flex-shrink-0 flex-wrap">
            <div className="relative flex-1 lg:w-48">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Поиск по чеку #..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-orange-500 transition"
              />
            </div>

            {/* QR Scanner Trigger */}
            <button
              onClick={() => setIsQRScannerOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold active:scale-95 transition"
              title="Сканировать QR / Код выдачи"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">QR</span>
            </button>

            {/* Undo Last Action */}
            {undoHistory[0] && (
              <button
                onClick={undoLastAction}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-bold active:scale-95 transition"
                title={undoHistory[0].description}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Отмена</span>
              </button>
            )}

            <button
              onClick={() => simulateIncomingOrder()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-500/15 text-orange-600 dark:text-orange-400 hover:bg-orange-500/25 border border-orange-500/30 text-xs font-bold whitespace-nowrap active:scale-95 transition flex-shrink-0"
              title="Создать тестовый демо-заказ"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">+ Демо</span>
            </button>
          </div>

        </div>
      </div>

      {/* Main KDS Order Board with Responsive Auto-Fitting Grid */}
      <div className="flex-1 p-3 sm:p-5 lg:p-6 max-w-7xl mx-auto w-full">
        {filteredOrders.length === 0 ? (
          <div className="h-80 sm:h-96 flex flex-col items-center justify-center text-center p-6 sm:p-8 bg-white dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 shadow-sm">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-3 sm:mb-4">
              <CheckCheck className="w-7 h-7 sm:w-8 sm:h-8" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-200">
              Все заказы выполнены!
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mt-1 mb-5">
              На кухне сейчас чисто и спокойно. Новые заказы из QR-меню или приложения клиента появятся здесь автоматически.
            </p>
            <button
              onClick={() => simulateIncomingOrder()}
              className="flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold transition shadow-lg shadow-orange-600/25 active:scale-95"
            >
              <Sparkles className="w-4 h-4" />
              <span>Создать демо-заказ для проверки кухни</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-4 lg:gap-5">
            {filteredOrders.map(order => {
              const elapsedSec = getElapsedSeconds(order.createdAt);
              const estSec = order.prepEstimatedMinutes * 60;
              const isOverdue = elapsedSec > estSec;
              const isNearOverdue = elapsedSec > estSec * 0.75;
              const isNew = order.status === 'new';
              const isReady = order.status === 'ready';
              const isHighlighted = scannedOrderHighlightId === order.id;

              // Filter items if viewing a specific station
              const displayItems =
                selectedStationFilter === 'all'
                  ? order.items
                  : order.items.filter(i => i.stationId === selectedStationFilter);

              return (
                <div
                  key={order.id}
                  className={`flex flex-col rounded-2xl bg-white dark:bg-slate-900 border transition-all duration-300 shadow-md dark:shadow-xl overflow-hidden min-w-0 ${
                    isHighlighted
                      ? 'border-4 border-amber-400 ring-4 ring-amber-400/40 scale-[1.02] animate-pulse'
                      : isNew
                      ? 'border-orange-500 ring-2 ring-orange-500/50 animate-pulse'
                      : isReady
                      ? 'border-emerald-500/80 bg-emerald-50/30 dark:bg-slate-900/90'
                      : isOverdue
                      ? 'border-red-500 ring-2 ring-red-500/30'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  
                  {/* Ticket Header */}
                  <div
                    className={`p-3 sm:p-3.5 border-b flex items-center justify-between gap-2 ${
                      isNew
                        ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white'
                        : isReady
                        ? 'bg-emerald-600 text-white dark:bg-emerald-950/80 dark:border-emerald-800 dark:text-emerald-300'
                        : isOverdue
                        ? 'bg-red-600 text-white dark:bg-red-950/90 dark:border-red-800 dark:text-red-200'
                        : 'bg-slate-100 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                        <span className="text-lg sm:text-xl font-black tracking-tight">
                          #{order.orderNumber}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider ${
                            order.isTakeaway
                              ? 'bg-purple-600/30 text-purple-100 border border-purple-300/40'
                              : 'bg-black/30 text-white'
                          }`}
                        >
                          {order.tableName}
                        </span>
                      </div>
                      <div className="text-[11px] opacity-90 mt-0.5 truncate">
                        Гость: <span className="font-semibold">{order.clientName}</span>
                      </div>
                    </div>

                    {/* Timer Badge (High Contrast WCAG AA) */}
                    <div className="flex flex-col items-end flex-shrink-0">
                      <div
                        className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg font-mono font-bold text-xs shadow-sm ${
                          isOverdue
                            ? 'bg-white text-red-600 dark:bg-red-600 dark:text-white ring-2 ring-red-300 animate-bounce'
                            : isNearOverdue
                            ? 'bg-amber-400 text-slate-950 font-extrabold'
                            : 'bg-slate-200 dark:bg-slate-950/80 text-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-800'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>{formatTimer(elapsedSec)}</span>
                      </div>
                      <span className="text-[10px] opacity-80 mt-0.5 font-medium">
                        План: {order.prepEstimatedMinutes} мин
                      </span>
                    </div>
                  </div>

                  {/* Ticket Status Bar */}
                  <div className="px-3 sm:px-3.5 py-1.5 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Статус:</span>
                    <span
                      className={`font-bold px-2 py-0.5 rounded text-[10px] sm:text-[11px] ${
                        order.status === 'new'
                          ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400 border border-orange-500/30 font-extrabold'
                          : order.status === 'accepted'
                          ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                          : order.status === 'cooking'
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          : order.status === 'ready'
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {order.status === 'new'
                        ? '⚡ НОВЫЙ ЧЕК'
                        : order.status === 'accepted'
                        ? 'ПРИНЯТ'
                        : order.status === 'cooking'
                        ? 'ГОТОВИТСЯ'
                        : order.status === 'ready'
                        ? '✓ ГОТОВ К ВЫДАЧЕ'
                        : order.status}
                    </span>
                  </div>

                  {/* Order Items List (No text overflow, wraps properly) */}
                  <div className="p-3 sm:p-3.5 flex-1 space-y-2.5 divide-y divide-slate-100 dark:divide-slate-800/60 min-w-0">
                    {displayItems.map(item => {
                      const isItemReady = item.itemStatus === 'ready';

                      return (
                        <div
                          key={item.id}
                          className={`pt-2.5 first:pt-0 flex items-start justify-between gap-2 transition ${
                            isItemReady ? 'opacity-40' : 'opacity-100'
                          }`}
                        >
                          <div className="space-y-1 flex-1 min-w-0">
                            <div className="flex items-start gap-1.5 sm:gap-2">
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs border border-slate-200 dark:border-slate-700 flex-shrink-0 mt-0.5">
                                {item.quantity}x
                              </span>
                              <span
                                className={`text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 break-words leading-tight ${
                                  isItemReady ? 'line-through text-slate-400 dark:text-slate-500' : ''
                                }`}
                              >
                                {item.name}
                              </span>
                            </div>

                            {/* Modifiers (Prominent for kitchen staff) */}
                            {item.modifiers.length > 0 && (
                              <div className="flex flex-wrap gap-1 pl-5 sm:pl-6">
                                {item.modifiers.map((m, mIdx) => (
                                  <span
                                    key={mIdx}
                                    className="px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 break-words"
                                  >
                                    + {m.optionName}
                                  </span>
                                ))}
                              </div>
                            )}

                            {/* Kitchen comment */}
                            {item.comment && (
                              <div className="pl-5 sm:pl-6 text-[11px] text-orange-600 dark:text-orange-400 bg-orange-500/10 px-2 py-1 rounded border border-orange-500/20 flex items-center gap-1 font-medium break-words">
                                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                <span>{item.comment}</span>
                              </div>
                            )}

                            {/* Allergens warning */}
                            {item.allergens.length > 0 && (
                              <div className="pl-5 sm:pl-6 text-[10px] text-red-600 dark:text-red-400 flex items-center gap-1 font-semibold break-words">
                                <span>⚠️ Аллергены: {item.allergens.join(', ')}</span>
                              </div>
                            )}
                          </div>

                          {/* Quick item check-off button for cook */}
                          <button
                            onClick={() => {
                              const nextStatus: ItemStatus = isItemReady ? 'pending' : 'ready';
                              updateOrderItemStatus(order.id, item.id, nextStatus);
                            }}
                            className={`p-1.5 sm:p-2 rounded-xl transition flex items-center justify-center shrink-0 ${
                              isItemReady
                                ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-200'
                            }`}
                            title={isItemReady ? 'Вернуть в работу' : 'Отметить позицию готовой'}
                          >
                            <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Action Buttons Footer */}
                  <div className="p-2.5 sm:p-3 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex gap-2">
                    {order.status === 'new' ? (
                      <button
                        onClick={() => updateOrderStatus(order.id, 'cooking')}
                        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-extrabold text-xs uppercase tracking-wider transition shadow-md shadow-orange-600/30 active:scale-95"
                      >
                        <Play className="w-3.5 h-3.5 fill-white" />
                        <span>Принять в работу</span>
                      </button>
                    ) : order.status === 'cooking' || order.status === 'accepted' ? (
                      <div className="flex gap-2 w-full">
                        <button
                          onClick={() => updateOrderStatus(order.id, 'ready')}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs uppercase tracking-wider transition shadow-md shadow-emerald-600/30 active:scale-95"
                        >
                          <CheckCheck className="w-4 h-4" />
                          <span>Готово</span>
                        </button>
                        <button
                          onClick={() => {
                            updateOrderStatus(order.id, 'ready');
                            setTimeout(() => completeAndFiscalizeOrder(order.id), 100);
                          }}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs uppercase tracking-wider transition shadow-md shadow-blue-600/30 active:scale-95"
                          title="Быстрая выдача в 1 клик для малого бизнеса"
                        >
                          <span>⚡ Выдать</span>
                        </button>
                      </div>
                    ) : (
                      <div className="w-full flex items-center justify-between gap-2 py-1.5 px-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold border border-emerald-500/30">
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Готов</span>
                        </span>
                        <button
                          onClick={() => completeAndFiscalizeOrder(order.id)}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-black transition"
                        >
                          Выдать гостю
                        </button>
                      </div>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* QR Scanner Modal */}
      {isQRScannerOpen && (
        <QRScannerModal
          onClose={() => setIsQRScannerOpen(false)}
        />
      )}

    </div>
  );
};

import React, { useState } from 'react';
import { useCafe } from '../../context/CafeContext';
import { Order } from '../../types';
import { FiscalReceiptModal } from '../common/FiscalReceiptModal';
import { QRScannerModal } from '../common/QRScannerModal';
import {
  BellRing,
  PackageCheck,
  CheckCircle2,
  Receipt,
  Sparkles,
  Search,
  QrCode,
  RotateCcw,
  CheckCheck,
  ChefHat,
  Clock,
  Layers,
  UtensilsCrossed,
  UserCheck
} from 'lucide-react';

export const ExpeditorScreen: React.FC = () => {
  const {
    activeOrders,
    completedOrders,
    completeAndFiscalizeOrder,
    simulateIncomingOrder,
    undoHistory,
    undoLastAction,
    massCompleteReadyOrders,
    scannedOrderHighlightId,
    activeStaffId,
    assignOrderStaff,
    updateOrderStatus
  } = useCafe();

  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState<Order | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'ready_only' | 'unified_flow'>('ready_only');

  // Orders that are fully ready in kitchen and awaiting customer handover
  const readyOrders = activeOrders.filter(o => o.status === 'ready');
  
  // Cooking/New orders count for awareness
  const inProgressOrders = activeOrders.filter(
    o => o.status === 'cooking' || o.status === 'new' || o.status === 'accepted'
  );

  // Recently completed orders for quick reprint
  const recentCompleted = completedOrders.slice(0, 8);

  const filteredReadyOrders = readyOrders.filter(o => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      String(o.orderNumber).includes(q) ||
      o.tableName?.toLowerCase().includes(q) ||
      o.clientName.toLowerCase().includes(q) ||
      (o.clientPickupCode && o.clientPickupCode.toLowerCase().includes(q))
    );
  });

  const filteredInProgressOrders = inProgressOrders.filter(o => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      String(o.orderNumber).includes(q) ||
      o.tableName?.toLowerCase().includes(q) ||
      o.clientName.toLowerCase().includes(q)
    );
  });

  const latestUndo = undoHistory[0];

  return (
    <div className="min-h-[calc(100vh-65px)] bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-3 sm:p-5 lg:p-6 max-w-7xl mx-auto flex flex-col gap-5 sm:gap-6 transition-colors duration-200">
      
      {/* Top Banner & Stats */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 sm:gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4 rounded-2xl shadow-sm transition-colors duration-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold flex-shrink-0">
            <BellRing className="w-5 h-5 sm:w-6 sm:h-6 animate-bounce" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-slate-100 flex items-center gap-2 flex-wrap">
              <span>Экспедитор & Выдача заказов</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-xs font-bold border border-emerald-500/30">
                {readyOrders.length} готово к выдаче
              </span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              В одно касание: подтверждение гостю, сканирование QR и автоматическая фискализация ФЗ-54
            </p>
          </div>
        </div>

        {/* View Mode Toggle for Small Businesses (Unified Kitchen + Handover) */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex items-center gap-1 text-xs">
            <button
              onClick={() => setViewMode('ready_only')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                viewMode === 'ready_only'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Только выдача ({readyOrders.length})
            </button>
            <button
              onClick={() => setViewMode('unified_flow')}
              className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1 ${
                viewMode === 'unified_flow'
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <ChefHat className="w-3.5 h-3.5" />
              <span>Кухня + Выдача (для малого бизнеса)</span>
            </button>
          </div>

          {/* Quick Staff Identifier */}
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800/80 px-2.5 py-1 rounded-xl text-xs">
            <UserCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-[11px] text-slate-500">Смена:</span>
            <select
              value={activeStaffId}
              onChange={e => assignOrderStaff(e.target.value)}
              aria-label="Выбор сотрудника на смене"
              className="bg-transparent font-bold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="barista_1" className="bg-white dark:bg-slate-900">Марина (Бариста / Касса)</option>
              <option value="chef_1" className="bg-white dark:bg-slate-900">Алексей (Шеф-повар)</option>
              <option value="owner_1" className="bg-white dark:bg-slate-900">Владелец точки</option>
            </select>
          </div>
        </div>
      </div>

      {/* Action Bar: Search, QR Scanner, Mass-Complete, Undo Action */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Поиск по номеру #, коду гостя или имени..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition shadow-sm"
            />
          </div>

          {/* QR Scanner Trigger */}
          <button
            onClick={() => setIsQRScannerOpen(true)}
            className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black shadow-md shadow-blue-600/25 active:scale-95 transition whitespace-nowrap"
          >
            <QrCode className="w-4 h-4" />
            <span>Сканировать QR / Код</span>
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Mass Handover Button */}
          {readyOrders.length > 1 && (
            <button
              onClick={() => {
                if (window.confirm(`Выдать все ${readyOrders.length} готовых заказов гостям одновременно?`)) {
                  massCompleteReadyOrders('Массовая выдача очереди');
                }
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-black shadow-md shadow-emerald-600/30 active:scale-95 transition whitespace-nowrap"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Выдать все готовые ({readyOrders.length})</span>
            </button>
          )}

          {/* Undo Button */}
          {latestUndo && (
            <button
              onClick={undoLastAction}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-bold active:scale-95 transition"
              title={latestUndo.description}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="truncate max-w-[140px] sm:max-w-[200px]">Отменить: {latestUndo.description}</span>
            </button>
          )}

          {/* Test Order Generator */}
          <button
            onClick={() => simulateIncomingOrder()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold whitespace-nowrap active:scale-95 transition shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">+ Тест-заказ</span>
          </button>
        </div>
      </div>

      {/* Main Ready Orders Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            <span>Очередь готовых к выдаче ({filteredReadyOrders.length})</span>
          </h3>
          <span className="text-xs text-slate-500">
            В процессе на кухне: {inProgressOrders.length}
          </span>
        </div>

        {filteredReadyOrders.length === 0 ? (
          <div className="bg-white dark:bg-slate-900/40 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 p-6 sm:p-8 text-center flex flex-col items-center justify-center shadow-sm">
            <PackageCheck className="w-10 h-10 sm:w-12 sm:h-12 text-slate-400 mb-2" />
            <h4 className="font-bold text-slate-800 dark:text-slate-300 text-sm sm:text-base">
              Сейчас нет заказов, ожидающих выдачи
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mt-1">
              Как только повара на станциях отметят позиции готовыми, билеты появятся здесь с яркой кнопкой подтверждения передачи.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-4">
            {filteredReadyOrders.map(order => {
              const isHighlighted = scannedOrderHighlightId === order.id;

              return (
                <div
                  key={order.id}
                  className={`bg-white dark:bg-slate-900 rounded-2xl shadow-md dark:shadow-xl overflow-hidden flex flex-col justify-between transition-all duration-300 ${
                    isHighlighted
                      ? 'border-4 border-amber-400 ring-4 ring-amber-400/40 scale-[1.02] animate-pulse'
                      : 'border-2 border-emerald-500/70'
                  }`}
                >
                  {/* Header */}
                  <div className="p-3.5 sm:p-4 bg-emerald-50 dark:bg-gradient-to-r dark:from-emerald-950 dark:to-slate-900 border-b border-emerald-200 dark:border-emerald-800/60 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">
                          #{order.orderNumber}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-lg text-xs font-extrabold uppercase tracking-wider ${
                            order.isTakeaway
                              ? 'bg-purple-500/20 text-purple-700 dark:text-purple-200 border border-purple-400/40'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-white'
                          }`}
                        >
                          {order.tableName}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-1">
                        Клиент: <span className="font-bold text-slate-900 dark:text-white">{order.clientName}</span>
                        {order.clientPickupCode && (
                          <span className="ml-2 font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded">
                            Код: {order.clientPickupCode}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-black text-slate-900 dark:text-slate-100">{order.totalAmount} ₽</div>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-500/15 px-2 py-0.5 rounded">
                        Оплачено
                      </span>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="p-3.5 sm:p-4 space-y-2 flex-1">
                    <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                      Содержимое пакета/подноса:
                    </div>
                    {order.items.map((it, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between text-xs py-1 border-b border-slate-100 dark:border-slate-800/60 last:border-0"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <span className="w-5 h-5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold flex items-center justify-center text-[11px] flex-shrink-0">
                            {it.quantity}
                          </span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                            {it.name}
                          </span>
                        </div>
                        {it.modifiers.length > 0 && (
                          <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium truncate max-w-[120px] ml-2">
                            {it.modifiers.map(m => m.optionName).join(', ')}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Handover & Fiscalize Action Button */}
                  <div className="p-3.5 sm:p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2">
                    <button
                      onClick={() => completeAndFiscalizeOrder(order.id)}
                      className="w-full flex items-center justify-center gap-2 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs uppercase tracking-wider transition shadow-md shadow-emerald-600/25 active:scale-95 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Выдать гостю & сформировать чек</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* UNIFIED FLOW: Cooking & Kitchen Orders (For Small Single-Counter Businesses) */}
      {viewMode === 'unified_flow' && (
        <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-orange-600 dark:text-orange-400 flex items-center gap-2">
              <ChefHat className="w-4 h-4" />
              <span>Заказы в приготовлении на кухне / баре ({filteredInProgressOrders.length})</span>
            </h3>
            <span className="text-xs text-slate-500">
              Нажмите «Готово», чтобы перевести в выдачу
            </span>
          </div>

          {filteredInProgressOrders.length === 0 ? (
            <div className="p-4 bg-slate-100 dark:bg-slate-900 rounded-xl text-center text-xs text-slate-500">
              На кухне сейчас нет заказов в приготовлении.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredInProgressOrders.map(order => (
                <div
                  key={order.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 flex flex-col justify-between gap-3 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base font-black text-slate-900 dark:text-white">#{order.orderNumber}</span>
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">
                      {order.status === 'new' ? 'Новый' : 'Готовится'}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs">
                    {order.items.map((it, idx) => (
                      <div key={idx} className="flex items-center justify-between">
                        <span className="font-semibold">{it.quantity}x {it.name}</span>
                        <span className="text-[10px] text-slate-400">{it.stationId}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => updateOrderStatus(order.id, 'ready')}
                      className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition"
                    >
                      ✓ Отметить готовым
                    </button>
                    <button
                      onClick={() => {
                        updateOrderStatus(order.id, 'ready');
                        setTimeout(() => completeAndFiscalizeOrder(order.id), 100);
                      }}
                      className="flex-1 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition"
                      title="Быстрая выдача в 1 клик"
                    >
                      ⚡ Готово & Выдать
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Recently Handed Over Orders (Archive & Receipt Reprints) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <Receipt className="w-4 h-4 text-blue-500" />
            <span>Недавно выданные чеки (Архив смены)</span>
          </h3>
          <span className="text-xs text-slate-500">Всего выдано: {completedOrders.length}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-3">Чек #</th>
                <th className="py-2.5 px-3">Время выдачи</th>
                <th className="py-2.5 px-3">Стол/Зона</th>
                <th className="py-2.5 px-3">Клиент</th>
                <th className="py-2.5 px-3">Сумма</th>
                <th className="py-2.5 px-3">Комиссия агента</th>
                <th className="py-2.5 px-3 text-right">Электронный чек</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {recentCompleted.map(ord => (
                <tr key={ord.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                  <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-slate-100">
                    #{ord.orderNumber}
                  </td>
                  <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400">
                    {ord.completedAt ? new Date(ord.completedAt).toLocaleTimeString('ru-RU') : '-'}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-slate-700 dark:text-slate-300">
                    {ord.tableName}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                    {ord.clientName}
                  </td>
                  <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-slate-100">
                    {ord.totalAmount} ₽
                  </td>
                  <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400">
                    {ord.agentFeeAmount} ₽
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      onClick={() => setSelectedReceiptOrder(ord)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 border border-blue-500/20 text-xs font-semibold transition"
                    >
                      <Receipt className="w-3.5 h-3.5" />
                      <span>Открыть чек</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* QR Scanner Modal */}
      {isQRScannerOpen && (
        <QRScannerModal
          onClose={() => setIsQRScannerOpen(false)}
          onOrderProcessed={(order) => {
            setIsQRScannerOpen(false);
          }}
        />
      )}

      {/* Fiscal Receipt Modal */}
      {selectedReceiptOrder && (
        <FiscalReceiptModal
          order={selectedReceiptOrder}
          onClose={() => setSelectedReceiptOrder(null)}
        />
      )}

    </div>
  );
};

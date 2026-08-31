import React from 'react';
import { useCafe } from '../../context/CafeContext';
import {
  TrendingUp,
  Wallet,
  AlertTriangle,
  Flame,
  Receipt,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  PlusCircle,
  Package,
  FileText
} from 'lucide-react';

interface OverviewTabProps {
  onNavigateTab: (tabId: string) => void;
  onOpenQRTable: (tableId: string) => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({ onNavigateTab }) => {
  const {
    financialMetrics,
    activeOrders,
    ingredients,
    dishes,
    getDishStopListStatus,
    simulateIncomingOrder,
    settings
  } = useCafe();

  // Ingredients with low stock (< threshold)
  const lowStockIngredients = ingredients.filter(i => i.currentStock <= i.minStockThreshold);

  // Dishes in stop-list
  const stopListDishes = dishes.filter(d => !getDishStopListStatus(d).isAvailable);

  return (
    <div className="space-y-4 sm:space-y-6">
      
      {/* Top Banner & Quick Trigger */}
      <div className="bg-gradient-to-r from-orange-500/10 via-amber-500/5 to-transparent dark:from-orange-950/60 dark:via-slate-900 dark:to-slate-900 border border-orange-500/20 dark:border-orange-500/30 p-4 sm:p-5 rounded-3xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-3 sm:gap-4 transition-colors duration-200">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full bg-orange-500/15 text-orange-600 dark:text-orange-400 text-xs font-bold border border-orange-500/30">
              Сводка точки в реальном времени
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              Агентская комиссия: {settings.agentFeePercent}%
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mt-1.5">{settings.name}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{settings.address} • {settings.workHours}</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
          <button
            onClick={() => simulateIncomingOrder()}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold transition shadow-md shadow-orange-600/25 active:scale-95 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="sm:hidden">+ Демо-заказ</span>
            <span className="hidden sm:inline">+ Демо-заказ гостя</span>
          </button>
          <button
            onClick={() => onNavigateTab('finance')}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition border border-slate-200 dark:border-slate-700 whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Отчет агента</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Grid (Responsive 1-2-4 cols) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        
        {/* Metric 1: Today's Gross */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 rounded-3xl shadow-sm relative overflow-hidden transition-colors duration-200">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Выручка сегодня</span>
              <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
                {financialMetrics.todayRevenue.toLocaleString('ru-RU')} ₽
              </div>
            </div>
            <div className="p-2.5 sm:p-3 rounded-2xl bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-2">
            <span>Оплачено чеков: <b className="text-slate-800 dark:text-slate-200">{financialMetrics.todayOrdersCount}</b></span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Всего: {financialMetrics.grossRevenue} ₽</span>
          </div>
        </div>

        {/* Metric 2: Agent Debt to Cafe (CRITICAL) */}
        <div className="bg-emerald-50/50 dark:bg-gradient-to-br dark:from-slate-900 dark:to-emerald-950/50 border-2 border-emerald-500/30 dark:border-emerald-500/40 p-4 sm:p-5 rounded-3xl shadow-sm relative overflow-hidden transition-colors duration-200">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Долг агента перед точкой</span>
              <div className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-300 mt-1">
                {financialMetrics.agentDebtToCafe.toLocaleString('ru-RU')} ₽
              </div>
            </div>
            <div className="p-2.5 sm:p-3 rounded-2xl bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 text-xs text-slate-600 dark:text-slate-300 flex items-center justify-between border-t border-emerald-200/60 dark:border-emerald-900/60 pt-2">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Выручка - Комиссия - Выплаты</span>
            <button
              onClick={() => onNavigateTab('finance')}
              className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
            >
              Выплаты →
            </button>
          </div>
        </div>

        {/* Metric 3: Active Orders & KDS */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 rounded-3xl shadow-sm relative overflow-hidden transition-colors duration-200">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">В работе на кухне</span>
              <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
                {activeOrders.length} заказов
              </div>
            </div>
            <div className="p-2.5 sm:p-3 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              <Flame className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-2">
            <span>Готовы к выдаче: <b className="text-emerald-600 dark:text-emerald-400">{activeOrders.filter(o => o.status === 'ready').length}</b></span>
            <button
              onClick={() => onNavigateTab('orders')}
              className="text-amber-600 dark:text-amber-400 font-bold hover:underline"
            >
              Экран KDS →
            </button>
          </div>
        </div>

        {/* Metric 4: Profit & COGS Margin */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 rounded-3xl shadow-sm relative overflow-hidden transition-colors duration-200">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Маржинальность кухни</span>
              <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
                {financialMetrics.marginPercent}%
              </div>
            </div>
            <div className="p-2.5 sm:p-3 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-2">
            <span>Себестоимость: {financialMetrics.totalCogs} ₽</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">Прибыль: {financialMetrics.totalProfit} ₽</span>
          </div>
        </div>

      </div>

      {/* Alerts Section (Stop-list & Low stock) */}
      {(lowStockIngredients.length > 0 || stopListDishes.length > 0) && (
        <div className="bg-amber-500/10 dark:bg-amber-950/30 border border-amber-500/30 dark:border-amber-500/40 p-3.5 sm:p-4 rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-amber-800 dark:text-amber-200">
                Внимание: остатки сырья требуют пополнения ({lowStockIngredients.length} поз.)
              </h4>
              <p className="text-xs text-amber-700 dark:text-amber-400/80 mt-0.5">
                {lowStockIngredients.map(i => `${i.name} (${i.currentStock} ${i.unit})`).join(' • ')}
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab('menu')}
            className="px-3.5 py-1.5 sm:py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold hover:bg-amber-400 transition whitespace-nowrap shadow-sm"
          >
            Пополнить склад →
          </button>
        </div>
      )}

      {/* Quick Access Tiles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
        
        {/* Tile 1: Menu & Tech Cards */}
        <div
          onClick={() => onNavigateTab('menu')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-orange-500/50 p-4 sm:p-5 rounded-3xl shadow-sm cursor-pointer transition group"
        >
          <div className="flex justify-between items-center mb-3">
            <div className="p-2.5 sm:p-3 rounded-2xl bg-orange-500/10 text-orange-600 dark:text-orange-400 group-hover:scale-110 transition">
              <Package className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-slate-400 group-hover:text-orange-500 transition flex items-center gap-1">
              <span>Управление</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100">Меню, Техкарты и Склад</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {dishes.length} блюд в меню • {ingredients.length} видов сырья на складе
          </p>
        </div>

        {/* Tile 2: Agent Settlements & Payouts */}
        <div
          onClick={() => onNavigateTab('finance')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 p-4 sm:p-5 rounded-3xl shadow-sm cursor-pointer transition group"
        >
          <div className="flex justify-between items-center mb-3">
            <div className="p-2.5 sm:p-3 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition">
              <Receipt className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-slate-400 group-hover:text-emerald-500 transition flex items-center gap-1">
              <span>Финансы</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100">Взаиморасчеты с агентом</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Акты отчетов агента • Выгрузка в 1С • Журнал выплат
          </p>
        </div>

        {/* Tile 3: Onboarding & Stations & QR */}
        <div
          onClick={() => onNavigateTab('settings')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 p-4 sm:p-5 rounded-3xl shadow-sm cursor-pointer transition group"
        >
          <div className="flex justify-between items-center mb-3">
            <div className="p-2.5 sm:p-3 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition">
              <PlusCircle className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-slate-400 group-hover:text-blue-500 transition flex items-center gap-1">
              <span>Настройки</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100">Настройка точки и QR столов</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Реквизиты кафе • Станции кухни • Тейбл-тенты • Персонал
          </p>
        </div>

      </div>

    </div>
  );
};

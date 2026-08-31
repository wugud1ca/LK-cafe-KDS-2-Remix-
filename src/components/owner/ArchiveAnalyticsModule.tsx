import React, { useState, useMemo } from 'react';
import { useCafe } from '../../context/CafeContext';
import { Order } from '../../types';
import { FiscalReceiptModal } from '../common/FiscalReceiptModal';
import {
  BarChart3,
  TrendingUp,
  Download,
  Search,
  Receipt,
  Clock,
  Layers
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export const ArchiveAnalyticsModule: React.FC = () => {
  const { orders, exportArchiveCsv } = useCafe();

  const [activeSubTab, setActiveSubTab] = useState<'archive' | 'analytics'>('analytics');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');
  const [selectedOrderForDetails, setSelectedOrderForDetails] = useState<Order | null>(null);
  const [selectedOrderForReceipt, setSelectedOrderForReceipt] = useState<Order | null>(null);

  // Filtered orders for archive
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      if (selectedStatusFilter !== 'all' && o.status !== selectedStatusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesNum = String(o.orderNumber).includes(q);
        const matchesClient = o.clientName.toLowerCase().includes(q);
        const matchesTable = o.tableName?.toLowerCase().includes(q);
        const matchesItems = o.items.some(i => i.name.toLowerCase().includes(q));
        return matchesNum || matchesClient || matchesTable || matchesItems;
      }
      return true;
    });
  }, [orders, selectedStatusFilter, searchQuery]);

  // Analytics: Hourly breakdown
  const hourlyData = useMemo(() => {
    const hoursMap: Record<number, { hour: string; count: number; revenue: number }> = {};
    for (let h = 9; h <= 22; h++) {
      hoursMap[h] = { hour: `${h}:00`, count: 0, revenue: 0 };
    }

    orders.forEach(o => {
      const h = new Date(o.createdAt).getHours();
      if (hoursMap[h]) {
        hoursMap[h].count += 1;
        hoursMap[h].revenue += o.totalAmount;
      }
    });

    return Object.values(hoursMap);
  }, [orders]);

  // Analytics: Category breakdown
  const categoryData = useMemo(() => {
    const map: Record<string, number> = {
      'Шаурма': 0,
      'Бургеры': 0,
      'Напитки': 0,
      'Закуски': 0
    };

    orders.forEach(o => {
      o.items.forEach(it => {
        if (it.name.toLowerCase().includes('шаурма') || it.name.toLowerCase().includes('донер')) {
          map['Шаурма'] += it.price * it.quantity;
        } else if (it.name.toLowerCase().includes('бургер') || it.name.toLowerCase().includes('чизбургер')) {
          map['Бургеры'] += it.price * it.quantity;
        } else if (it.name.toLowerCase().includes('морс') || it.name.toLowerCase().includes('кофе') || it.name.toLowerCase().includes('чай') || it.name.toLowerCase().includes('кола')) {
          map['Напитки'] += it.price * it.quantity;
        } else {
          map['Закуски'] += it.price * it.quantity;
        }
      });
    });

    const colors = ['#ea580c', '#3b82f6', '#10b981', '#8b5cf6'];
    return Object.entries(map).map(([name, value], idx) => ({
      name,
      value,
      color: colors[idx % colors.length]
    }));
  }, [orders]);

  // Top 5 popular dishes
  const topDishesData = useMemo(() => {
    const countMap: Record<string, { name: string; count: number; revenue: number }> = {};
    orders.forEach(o => {
      o.items.forEach(it => {
        if (!countMap[it.name]) {
          countMap[it.name] = { name: it.name, count: 0, revenue: 0 };
        }
        countMap[it.name].count += it.quantity;
        countMap[it.name].revenue += it.price * it.quantity;
      });
    });

    return Object.values(countMap)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [orders]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto transition-colors duration-200">
      
      {/* Sub-Tab Navigation */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 sm:p-2.5 rounded-2xl flex flex-wrap items-center justify-between gap-2 shadow-sm transition-colors duration-200">
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setActiveSubTab('analytics')}
            className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap flex-grow sm:flex-grow-0 justify-center sm:justify-start ${
              activeSubTab === 'analytics'
                ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30'
                : 'bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Аналитика и графики смены</span>
          </button>

          <button
            onClick={() => setActiveSubTab('archive')}
            className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap flex-grow sm:flex-grow-0 justify-center sm:justify-start ${
              activeSubTab === 'archive'
                ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30'
                : 'bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Архив и таймлайны заказов ({orders.length})</span>
          </button>
        </div>

        <button
          onClick={exportArchiveCsv}
          className="flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition border border-slate-200 dark:border-slate-700 w-full sm:w-auto"
        >
          <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Экспорт архива (CSV)</span>
        </button>
      </div>

      {/* SUB-TAB 1: ANALYTICS & CHARTS */}
      {activeSubTab === 'analytics' && (
        <div className="space-y-6">
          
          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Chart 1: Hourly Load Distribution */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 transition-colors duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">Распределение заказов по часам (Пиковые нагрузки)</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Помогает оптимально планировать смены поваров</p>
                </div>
                <span className="p-2 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400">
                  <TrendingUp className="w-4 h-4" />
                </span>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={hourlyData}>
                    <XAxis dataKey="hour" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'var(--bg-surface, #ffffff)', borderColor: 'var(--border-main, #e2e8f0)', borderRadius: '12px', fontSize: '12px' }}
                      itemStyle={{ color: '#ea580c' }}
                    />
                    <Bar dataKey="count" name="Заказов" fill="#ea580c" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Category Revenue Breakdown */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 transition-colors duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">Структура выручки по категориям меню</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Доля категорий в общей кассе</p>
                </div>
                <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <Layers className="w-4 h-4" />
                </span>
              </div>

              <div className="h-64 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: 'var(--bg-surface, #ffffff)', borderColor: 'var(--border-main, #e2e8f0)', borderRadius: '12px', fontSize: '12px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
                {categoryData.map((cat, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{cat.name} ({cat.value} ₽)</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Top 5 Dishes Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 transition-colors duration-200">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Топ-5 самых продаваемых блюд смены (Хиты продаж)</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2 px-3">#</th>
                    <th className="py-2 px-3">Блюдо</th>
                    <th className="py-2 px-3">Продано порций</th>
                    <th className="py-2 px-3 text-right">Сумма выручки</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {topDishesData.map((d, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                      <td className="py-2.5 px-3 font-bold text-orange-600 dark:text-orange-400">#{idx + 1}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-slate-100">{d.name}</td>
                      <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300 font-black">{d.count} шт.</td>
                      <td className="py-2.5 px-3 font-bold text-emerald-600 dark:text-emerald-400 text-right">{d.revenue} ₽</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* SUB-TAB 2: ORDERS ARCHIVE & TIMELINES */}
      {activeSubTab === 'archive' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 transition-colors duration-200">
          
          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Поиск по чеку, гостю, блюду..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-orange-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">Статус:</span>
              {['all', 'completed', 'ready', 'cooking', 'accepted', 'new'].map(st => (
                <button
                  key={st}
                  onClick={() => setSelectedStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize whitespace-nowrap transition ${
                    selectedStatusFilter === st
                      ? 'bg-orange-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {st === 'all' ? 'Все' : st === 'completed' ? 'Выдан' : st === 'ready' ? 'Готов' : st === 'cooking' ? 'Готовится' : st}
                </button>
              ))}
            </div>
          </div>

          {/* Orders Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-3">Чек #</th>
                  <th className="py-3 px-3">Создан</th>
                  <th className="py-3 px-3">Место</th>
                  <th className="py-3 px-3">Клиент</th>
                  <th className="py-3 px-3">Состав заказа</th>
                  <th className="py-3 px-3">Сумма</th>
                  <th className="py-3 px-3">Статус</th>
                  <th className="py-3 px-3 text-right">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {filteredOrders.map(ord => (
                  <tr key={ord.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition">
                    <td className="py-3 px-3 font-black text-slate-900 dark:text-slate-100">
                      #{ord.orderNumber}
                    </td>
                    <td className="py-3 px-3 text-slate-500 dark:text-slate-400 font-mono">
                      {new Date(ord.createdAt).toLocaleTimeString('ru-RU')}
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-800 dark:text-slate-200">
                      {ord.tableName}
                    </td>
                    <td className="py-3 px-3 text-slate-700 dark:text-slate-300">
                      {ord.clientName}
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                      {ord.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                    </td>
                    <td className="py-3 px-3 font-black text-slate-900 dark:text-white">
                      {ord.totalAmount} ₽
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                        ord.status === 'completed' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30' :
                        ord.status === 'ready' ? 'bg-emerald-500 text-white dark:text-slate-950 shadow-sm' :
                        ord.status === 'cooking' ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}>
                        {ord.status === 'completed' ? 'Выдан гостю' :
                         ord.status === 'ready' ? 'Готов к выдаче' :
                         ord.status === 'cooking' ? 'Готовится' : ord.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => setSelectedOrderForDetails(ord)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold transition"
                        title="История и таймлайн"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>Таймлайн</span>
                      </button>
                      <button
                        onClick={() => setSelectedOrderForReceipt(ord)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 text-xs font-semibold transition"
                        title="ФЗ-54 Чек"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* Order Timeline Modal */}
      {selectedOrderForDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-5 transition-colors duration-200">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Таймлайн заказа #{selectedOrderForDetails.orderNumber}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Стол: {selectedOrderForDetails.tableName} • Клиент: {selectedOrderForDetails.clientName}
                </p>
              </div>
              <button onClick={() => setSelectedOrderForDetails(null)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
                ✕
              </button>
            </div>

            {/* Stepper Times */}
            <div className="space-y-3 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-slate-200 dark:border-slate-800/80">
                <span className="text-slate-500 dark:text-slate-400">1. Создан и оплачен гостем:</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                  {new Date(selectedOrderForDetails.createdAt).toLocaleTimeString('ru-RU')}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-200 dark:border-slate-800/80">
                <span className="text-slate-500 dark:text-slate-400">2. Принят на станции (KDS):</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                  {selectedOrderForDetails.acceptedAt ? new Date(selectedOrderForDetails.acceptedAt).toLocaleTimeString('ru-RU') : '-'}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-200 dark:border-slate-800/80">
                <span className="text-slate-500 dark:text-slate-400">3. Начало приготовления (Жарка):</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                  {selectedOrderForDetails.startedCookingAt ? new Date(selectedOrderForDetails.startedCookingAt).toLocaleTimeString('ru-RU') : '-'}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-200 dark:border-slate-800/80">
                <span className="text-slate-500 dark:text-slate-400">4. Готов к выдаче (Звонок):</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                  {selectedOrderForDetails.readyAt ? new Date(selectedOrderForDetails.readyAt).toLocaleTimeString('ru-RU') : '-'}
                </span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-500 dark:text-slate-400">5. Передан гостю (Экспедитор):</span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {selectedOrderForDetails.completedAt ? new Date(selectedOrderForDetails.completedAt).toLocaleTimeString('ru-RU') : 'В процессе'}
                </span>
              </div>
            </div>

            {/* Items */}
            <div className="space-y-1 text-xs">
              <span className="font-bold text-slate-700 dark:text-slate-300">Содержимое чека:</span>
              <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                {selectedOrderForDetails.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between text-slate-700 dark:text-slate-300">
                    <span>{it.quantity}x {it.name}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{it.price * it.quantity} ₽</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedOrderForDetails(null)}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition"
              >
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fiscal check modal */}
      {selectedOrderForReceipt && (
        <FiscalReceiptModal
          order={selectedOrderForReceipt}
          onClose={() => setSelectedOrderForReceipt(null)}
        />
      )}

    </div>
  );
};

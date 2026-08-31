import React, { useState } from 'react';
import { useCafe } from '../../context/CafeContext';
import { AgentPeriodicReport } from '../../types';
import {
  Wallet,
  FileSpreadsheet,
  Download,
  Plus,
  X,
  FileText
} from 'lucide-react';

export const FinanceModule: React.FC = () => {
  const {
    financialMetrics,
    settings,
    payouts,
    recordPayout,
    generateAgentReport,
    export1CReportCsv
  } = useCafe();

  const [, setPeriodType] = useState<'day' | 'week' | 'month'>('month');
  const [activeReport, setActiveReport] = useState<AgentPeriodicReport | null>(null);

  // New payout modal state
  const [isAddingPayout, setIsAddingPayout] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState<number>(5000);
  const [payoutDocNum, setPayoutDocNum] = useState(`ПП-${new Date().toISOString().split('T')[0]}-01`);
  const [payoutNote, setPayoutNote] = useState('Перечисление выручки по агентскому договору');

  const handleCreateReport = (type: 'day' | 'week' | 'month') => {
    setPeriodType(type);
    const report = generateAgentReport(type);
    setActiveReport(report);
  };

  const handleRegisterPayout = (e: React.FormEvent) => {
    e.preventDefault();
    if (payoutAmount <= 0) return;
    recordPayout(payoutAmount, payoutDocNum, payoutNote);
    setIsAddingPayout(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto transition-colors duration-200">
      
      {/* 1. Agent Balance & Debt Summary Hero Banner */}
      <div className="bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/70 border-2 border-emerald-500/30 dark:border-emerald-500/40 p-5 sm:p-6 rounded-3xl shadow-sm space-y-6 transition-colors duration-200">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-emerald-500/20 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold shadow-inner">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest">
                Агентская схема взаиморасчетов
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mt-0.5">Взаиморасчеты с платформой-агентом</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Агент: <span className="text-slate-900 dark:text-slate-200 font-semibold">{settings.agentName}</span> (ИНН {settings.agentInn})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <button
              onClick={() => handleCreateReport('month')}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-md shadow-emerald-600/30 active:scale-95 whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="sm:hidden">Отчет агента</span>
              <span className="hidden sm:inline">Сформировать отчет агента</span>
            </button>
            <button
              onClick={export1CReportCsv}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition border border-slate-200 dark:border-slate-700 shadow-sm whitespace-nowrap"
              title="Экспорт в 1C:Бухгалтерию"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="sm:hidden">В 1С (CSV)</span>
              <span className="hidden sm:inline">Выгрузка в 1С (CSV)</span>
            </button>
          </div>
        </div>

        {/* 4 Balances Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Gross Revenue */}
          <div className="bg-white/80 dark:bg-slate-950/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-200">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">1. Валовая выручка (Приход)</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {financialMetrics.grossRevenue.toLocaleString('ru-RU')} ₽
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block">
              Всего оплачено {financialMetrics.totalOrdersCount} заказов
            </span>
          </div>

          {/* Card 2: Agent Commission */}
          <div className="bg-white/80 dark:bg-slate-950/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-200">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">2. Вознаграждение агента</span>
            <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">
              -{financialMetrics.agentFeeTotal.toLocaleString('ru-RU')} ₽
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block">
              Ставка платформы: {settings.agentFeePercent}%
            </span>
          </div>

          {/* Card 3: Payouts transferred */}
          <div className="bg-white/80 dark:bg-slate-950/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-200">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">3. Перечислено на р/с</span>
            <div className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">
              {financialMetrics.totalPayouts.toLocaleString('ru-RU')} ₽
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block">
              Выплат по платежным поручениям: {payouts.length}
            </span>
          </div>

          {/* Card 4: Current Net Agent Debt (HIGHLIGHT) */}
          <div className="bg-emerald-500/15 dark:bg-emerald-950/90 p-4 rounded-2xl border-2 border-emerald-500 dark:border-emerald-400 shadow-sm transition-colors duration-200">
            <span className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
              4. Текущий долг агента (К выплате)
            </span>
            <div className="text-3xl font-black text-emerald-700 dark:text-emerald-300 mt-1">
              {financialMetrics.agentDebtToCafe.toLocaleString('ru-RU')} ₽
            </div>
            <span className="text-[11px] text-emerald-800/90 dark:text-emerald-400/90 mt-1 block font-semibold">
              Причитается кафе на расчетный счет
            </span>
          </div>

        </div>
      </div>

      {/* 2. Payouts Registry & Add Transfer */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 transition-colors duration-200">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Журнал перечислений выручки от агента (Выплаты)</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Фиксация фактических банковских переводов на расчетный счет точки</p>
          </div>

          <button
            onClick={() => setIsAddingPayout(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition shadow-md shadow-blue-600/30 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Зафиксировать выплату</span>
          </button>
        </div>

        {/* Payouts Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-3 px-3">Дата выплаты</th>
                <th className="py-3 px-3">Номер ПП</th>
                <th className="py-3 px-3">Сумма перечисления</th>
                <th className="py-3 px-3">Счет получателя</th>
                <th className="py-3 px-3">Назначение платежа</th>
                <th className="py-3 px-3 text-right">Статус</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {payouts.map(p => (
                <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition">
                  <td className="py-3 px-3 font-mono text-slate-700 dark:text-slate-200">
                    {new Date(p.date).toLocaleDateString('ru-RU')}
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-900 dark:text-slate-100">
                    {p.paymentDocNumber}
                  </td>
                  <td className="py-3 px-3 font-black text-sm text-emerald-600 dark:text-emerald-400">
                    {p.amount.toLocaleString('ru-RU')} ₽
                  </td>
                  <td className="py-3 px-3 text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                    {p.recipientAccount}
                  </td>
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                    {p.note || 'Перечисление по агентскому договору'}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                      Зачислено
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Unit Economics & Dish Margins */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 transition-colors duration-200">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Экономика блюд и себестоимость (Food Cost & Margin)</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Маржинальность кухни на основе норм списания сырья по технологическим картам</p>
          </div>
          <div className="text-right">
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
              Средняя маржа точки: {financialMetrics.marginPercent}%
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Общая себестоимость сырья:</span>
            <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">{financialMetrics.totalCogs.toLocaleString('ru-RU')} ₽</div>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Вознаграждение агента:</span>
            <div className="text-xl font-bold text-amber-600 dark:text-amber-400 mt-1">{financialMetrics.agentFeeTotal.toLocaleString('ru-RU')} ₽</div>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Чистая прибыль кафе:</span>
            <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{financialMetrics.totalProfit.toLocaleString('ru-RU')} ₽</div>
          </div>
        </div>
      </div>

      {/* Add Payout Modal */}
      {isAddingPayout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4 transition-colors duration-200">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Регистрация выплаты от агента</h3>
              <button onClick={() => setIsAddingPayout(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRegisterPayout} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Сумма перечисления (₽):</label>
                <input
                  type="number"
                  value={payoutAmount}
                  onChange={e => setPayoutAmount(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white font-black text-emerald-600 dark:text-emerald-400"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Номер платежного поручения:</label>
                <input
                  type="text"
                  value={payoutDocNum}
                  onChange={e => setPayoutDocNum(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Примечание / Назначение:</label>
                <input
                  type="text"
                  value={payoutNote}
                  onChange={e => setPayoutNote(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingPayout(false)}
                  className="px-4 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30"
                >
                  Провести выплату
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Periodic Agent Report Modal */}
      {activeReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-6 transition-colors duration-200">
            
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                  Отчет агента об исполнении поручения
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Период: с {activeReport.startDate} по {activeReport.endDate}
                </p>
              </div>
              <button onClick={() => setActiveReport(null)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Report Document Body */}
            <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 text-xs font-sans">
              <div className="grid grid-cols-2 gap-4 border-b border-slate-200 dark:border-slate-800 pb-3">
                <div>
                  <span className="text-slate-500">Принципал:</span>
                  <div className="font-bold text-slate-900 dark:text-white">{settings.name}</div>
                  <div className="text-slate-600 dark:text-slate-400">ИНН {settings.inn} • {settings.address}</div>
                </div>
                <div>
                  <span className="text-slate-500">Агент:</span>
                  <div className="font-bold text-slate-900 dark:text-white">{settings.agentName}</div>
                  <div className="text-slate-600 dark:text-slate-400">ИНН {settings.agentInn}</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-800/60">
                  <span className="text-slate-600 dark:text-slate-400">Количество принятых и исполненных заказов:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{activeReport.totalOrdersCount} шт.</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-800/60">
                  <span className="text-slate-600 dark:text-slate-400">Общая сумма оплат, полученных агентом:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{activeReport.grossRevenue.toFixed(2)} ₽</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-800/60">
                  <span className="text-slate-600 dark:text-slate-400">Вознаграждение агента ({settings.agentFeePercent}%):</span>
                  <span className="font-bold text-amber-600 dark:text-amber-400">{activeReport.totalAgentFee.toFixed(2)} ₽</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-800/60">
                  <span className="text-slate-600 dark:text-slate-400">Сумма, причитающаяся принципалу:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{(activeReport.grossRevenue - activeReport.totalAgentFee).toFixed(2)} ₽</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-800/60">
                  <span className="text-slate-600 dark:text-slate-400">Фактически перечислено принципалу за период:</span>
                  <span className="font-bold text-blue-600 dark:text-blue-400">{activeReport.totalPayouts.toFixed(2)} ₽</span>
                </div>
                <div className="flex justify-between py-2 bg-emerald-500/10 dark:bg-emerald-950/60 px-3 rounded-xl border border-emerald-500/30 dark:border-emerald-800 text-sm font-bold">
                  <span className="text-emerald-800 dark:text-emerald-300">Итоговая задолженность агента на конец периода:</span>
                  <span className="text-emerald-800 dark:text-emerald-300">{activeReport.netOwedDebt.toFixed(2)} ₽</span>
                </div>
              </div>

              {/* Transactions list */}
              <div className="space-y-2 pt-2">
                <span className="font-bold text-slate-700 dark:text-slate-300">Реестр операций по чекам:</span>
                <div className="max-h-40 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl">
                  {activeReport.transactions.map((tr, idx) => (
                    <div key={idx} className="p-2 flex justify-between text-[11px] text-slate-700 dark:text-slate-300">
                      <span>Чек #{tr.orderNumber} ({tr.paymentMethod})</span>
                      <span className="text-slate-500 dark:text-slate-400">
                        Сумма: {tr.totalAmount} ₽ | Комиссия: {tr.agentFee} ₽ | К выплате: {tr.cafeShare} ₽
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setActiveReport(null)}
                className="px-4 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                Закрыть
              </button>
              <button
                onClick={export1CReportCsv}
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30"
              >
                <Download className="w-4 h-4" />
                <span>Скачать для 1С (CSV)</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

import React from 'react';
import { FiscalReceipt, Order } from '../../types';
import { generateQRCodeSVG } from '../../utils/qrcode';
import { Printer, X, ShieldCheck } from 'lucide-react';

interface FiscalReceiptModalProps {
  receipt?: FiscalReceipt;
  order?: Order;
  onClose: () => void;
}

export const FiscalReceiptModal: React.FC<FiscalReceiptModalProps> = ({ receipt, order, onClose }) => {
  if (!receipt && !order?.fiscalReceipt) return null;

  const r = receipt || order?.fiscalReceipt!;
  const qrSvg = generateQRCodeSVG(r.qrPayload, 140);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl w-full max-w-md max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col transition-colors duration-200">
        
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">Электронный фискальный чек</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">ФЗ-54 • Расчеты через платежного агента</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Realistic Receipt Paper Layout */}
        <div className="p-6 bg-slate-100 dark:bg-slate-950/60">
          <div className="bg-amber-50 text-slate-900 p-6 rounded-2xl shadow-inner font-mono text-xs border border-amber-200/80 selection:bg-amber-200 print:bg-white print:text-black">
            
            {/* Header */}
            <div className="text-center pb-4 border-b border-dashed border-slate-400">
              <div className="font-bold text-sm tracking-wider uppercase">{r.cafeName}</div>
              <div className="text-[11px] text-slate-600 mt-0.5">ИНН принципала: {r.cafeInn}</div>
              <div className="text-[11px] text-slate-600">СНО: {r.taxSystem}</div>
              <div className="mt-2 text-[11px] bg-slate-200/80 px-2 py-0.5 rounded inline-block text-slate-700 font-sans font-semibold">
                Агентская схема расчетов
              </div>
              <div className="text-[10px] text-slate-500 mt-1">
                Платежный агент: {r.agentName}
              </div>
            </div>

            {/* Receipt metadata */}
            <div className="py-3 border-b border-dashed border-slate-400 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span>КАССОВЫЙ ЧЕК:</span>
                <span className="font-bold">{r.receiptNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>Дата и время:</span>
                <span>{new Date(r.issuedAt).toLocaleString('ru-RU')}</span>
              </div>
              <div className="flex justify-between">
                <span>Номер смены:</span>
                <span>{r.shiftNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>Кассир/Экспедитор:</span>
                <span>Система выдачи (ID 54)</span>
              </div>
              <div className="flex justify-between">
                <span>Признак расчета:</span>
                <span>ПРИХОД (Услуга общепита)</span>
              </div>
            </div>

            {/* Items list */}
            {order && (
              <div className="py-3 border-b border-dashed border-slate-400 space-y-2">
                <div className="font-bold text-[11px]">ПОЗИЦИИ ЗАКАЗА #{order.orderNumber}:</div>
                {order.items.map((it, idx) => (
                  <div key={idx} className="space-y-0.5 text-[11px]">
                    <div className="flex justify-between font-medium">
                      <span>{it.name}</span>
                      <span>{it.price * it.quantity} ₽</span>
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-600">
                      <span>{it.quantity} шт x {it.price} ₽</span>
                      <span>Без НДС</span>
                    </div>
                    {it.modifiers.length > 0 && (
                      <div className="text-[9px] text-slate-500 italic pl-2">
                        + {it.modifiers.map(m => `${m.optionName}`).join(', ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Totals & Agent breakdown */}
            <div className="py-3 border-b border-dashed border-slate-400 space-y-1.5">
              <div className="flex justify-between text-sm font-bold pt-1">
                <span>ИТОГ К ОПЛАТЕ:</span>
                <span className="text-base">{r.total.toFixed(2)} ₽</span>
              </div>
              <div className="flex justify-between text-[10px] text-slate-600">
                <span>Безналичными (СБП / Онлайн):</span>
                <span>{r.total.toFixed(2)} ₽</span>
              </div>
              <div className="flex justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-200">
                <span>В т.ч. вознаграждение агента:</span>
                <span>{r.agentFee.toFixed(2)} ₽</span>
              </div>
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>Причитается принципалу (кафе):</span>
                <span>{r.cafeRevenue.toFixed(2)} ₽</span>
              </div>
            </div>

            {/* Fiscal attributes */}
            <div className="pt-3 space-y-0.5 text-[10px] text-slate-600">
              <div className="flex justify-between">
                <span>ЗН ККТ:</span>
                <span>{r.kktNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>ФН №:</span>
                <span>{r.fnNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>ФПД:</span>
                <span className="font-bold text-slate-900">{r.fpd}</span>
              </div>
              <div className="flex justify-between">
                <span>Сайт проверки ФНС:</span>
                <span>nalog.gov.ru</span>
              </div>
            </div>

            {/* Verification QR Code */}
            <div className="mt-4 flex flex-col items-center justify-center pt-2">
              <div
                className="w-32 h-32 flex items-center justify-center"
                dangerouslySetInnerHTML={{ __html: qrSvg }}
              />
              <span className="text-[9px] text-slate-500 mt-1">Отсканируйте для проверки в ФНС</span>
            </div>

            <div className="text-center mt-3 text-[10px] font-sans text-slate-500">
              Спасибо за заказ! Приятного аппетита!
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2 bg-white dark:bg-slate-900">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
          >
            Закрыть
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-orange-600 text-white hover:bg-orange-500 transition shadow-lg shadow-orange-600/30"
          >
            <Printer className="w-4 h-4" />
            <span>Печать чека</span>
          </button>
        </div>

      </div>
    </div>
  );
};

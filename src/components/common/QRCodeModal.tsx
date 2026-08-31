import React from 'react';
import { TableZone, CafeSettings } from '../../types';
import { generateQRCodeSVG } from '../../utils/qrcode';
import { Printer, X, QrCode, Smartphone } from 'lucide-react';

interface QRCodeModalProps {
  table: TableZone;
  settings: CafeSettings;
  onClose: () => void;
  onOpenClientView: (tableId: string) => void;
}

export const QRCodeModal: React.FC<QRCodeModalProps> = ({ table, settings, onClose, onOpenClientView }) => {
  const qrTargetUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/?table=${table.id}&role=client`
    : `https://cafe.pwa/?table=${table.id}`;

  const qrSvg = generateQRCodeSVG(qrTargetUrl, 200);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl flex flex-col transition-colors duration-200">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-500/20 text-orange-600 dark:text-orange-400 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">QR-код меню</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{table.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Table Stand Card */}
        <div className="p-6 bg-slate-50 dark:bg-slate-950 flex flex-col items-center">
          <div className="w-full bg-white text-slate-900 p-6 rounded-2xl shadow-xl flex flex-col items-center text-center border-2 border-orange-500/30 print:shadow-none">
            <div className="w-12 h-12 rounded-xl bg-orange-600 text-white flex items-center justify-center text-2xl font-bold shadow-md mb-2">
              🔥
            </div>
            <h4 className="font-extrabold text-lg tracking-tight uppercase text-slate-900">{settings.name}</h4>
            <div className="text-xs font-semibold text-orange-600 uppercase tracking-widest mt-0.5">
              {table.isTakeaway ? 'Зона самовывоза' : `Стол №${table.number}`}
            </div>
            <p className="text-[11px] text-slate-500 mt-1 max-w-[200px]">
              Наведите камеру смартфона, чтобы открыть меню и сделать заказ
            </p>

            {/* QR Code */}
            <div
              className="my-4 p-2 bg-slate-50 rounded-xl shadow-inner border border-slate-200"
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />

            <div className="text-[10px] text-slate-500 font-mono bg-slate-100 px-3 py-1 rounded-full">
              {table.zone} • Оплата через СБП/Картой
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2 bg-white dark:bg-slate-900">
          <button
            onClick={() => {
              onClose();
              onOpenClientView(table.id);
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition shadow-md shadow-emerald-600/20"
          >
            <Smartphone className="w-4 h-4" />
            <span>Открыть меню от лица клиента</span>
          </button>

          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="flex-1 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            >
              Закрыть
            </button>
            <button
              onClick={handlePrint}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold bg-orange-600 text-white hover:bg-orange-500 transition shadow-md shadow-orange-600/30"
            >
              <Printer className="w-4 h-4" />
              <span>Распечатать тейбл-тент</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

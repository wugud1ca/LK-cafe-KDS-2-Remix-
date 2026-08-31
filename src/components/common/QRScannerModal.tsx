import React, { useState, useEffect, useRef } from 'react';
import { useCafe } from '../../context/CafeContext';
import { Order } from '../../types';
import {
  Camera,
  X,
  QrCode,
  Search,
  CheckCircle2,
  AlertCircle,
  PackageCheck,
  ChefHat,
  Volume2,
  Sparkles,
  Zap
} from 'lucide-react';
import { playOrderReadySound } from '../../utils/audio';

interface QRScannerModalProps {
  onClose: () => void;
  onOrderProcessed?: (order: Order) => void;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({ onClose, onOrderProcessed }) => {
  const {
    activeOrders,
    updateOrderStatus,
    completeAndFiscalizeOrder,
    scanAndHighlightOrder
  } = useCafe();

  const [inputCode, setInputCode] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [matchedOrder, setMatchedOrder] = useState<Order | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Ready and cooking orders
  const readyOrders = activeOrders.filter(o => o.status === 'ready');
  const cookingOrders = activeOrders.filter(o => o.status === 'cooking' || o.status === 'new' || o.status === 'accepted');

  // Start Camera Stream
  const startCamera = async () => {
    try {
      setCameraError(null);
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Камера не поддерживается в этом браузере или отключена.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch {
      setCameraError('Не удалось получить доступ к камере. Используйте быстрый ввод номера заказа.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Process search query / scan code
  const handleProcessCode = (code: string) => {
    const clean = code.trim();
    if (!clean) return;

    const found = scanAndHighlightOrder(clean);
    if (found) {
      setMatchedOrder(found);
      setSuccessMessage(`Заказ #${found.orderNumber} успешно идентифицирован!`);
      playOrderReadySound();
    } else {
      setMatchedOrder(null);
      setSuccessMessage(null);
    }
  };

  // Handover action
  const handleHandover = (order: Order) => {
    completeAndFiscalizeOrder(order.id);
    setSuccessMessage(`Заказ #${order.orderNumber} выдан клиенту (${order.clientName}). Чек сформирован!`);
    playOrderReadySound();
    if (onOrderProcessed) onOrderProcessed(order);
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  // Mark ready action
  const handleMarkReady = (order: Order) => {
    updateOrderStatus(order.id, 'ready', 'Готовность подтверждена через QR-сканер');
    setSuccessMessage(`Заказ #${order.orderNumber} отмечен готовым к выдаче!`);
    playOrderReadySound();
    setMatchedOrder(prev => prev ? { ...prev, status: 'ready' } : null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[92vh] transition-colors duration-200">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-600/15 text-orange-600 dark:text-orange-400 flex items-center justify-center font-bold shadow-sm">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <span>Идентификация заказа & QR гостя</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-extrabold border border-emerald-500/20">
                  Мгновенный поиск
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Сканируйте QR-код с экрана клиента или введите номер заказа
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          
          {/* Quick Input Bar */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span>Номер заказа или код выдачи</span>
              <span className="text-[11px] text-slate-400 font-normal">Пример: 101, 102, #103</span>
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Введите номер (например 101 или код)..."
                  value={inputCode}
                  onChange={e => {
                    setInputCode(e.target.value);
                    handleProcessCode(e.target.value);
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      handleProcessCode(inputCode);
                    }
                  }}
                  autoFocus
                  className="w-full bg-slate-100 dark:bg-slate-950 border-2 border-slate-200 dark:border-slate-700 rounded-2xl pl-10 pr-4 py-2.5 text-sm font-bold text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-orange-500 transition"
                />
              </div>
              <button
                onClick={() => {
                  if (cameraActive) {
                    stopCamera();
                  } else {
                    startCamera();
                  }
                }}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-2xl font-bold text-xs transition shadow-sm ${
                  cameraActive
                    ? 'bg-red-600 hover:bg-red-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
              >
                <Camera className="w-4 h-4" />
                <span className="hidden sm:inline">{cameraActive ? 'Выкл камеру' : 'Камера'}</span>
              </button>
            </div>
          </div>

          {/* Camera Viewport (if active) */}
          {cameraActive && (
            <div className="relative rounded-2xl overflow-hidden bg-black border-2 border-orange-500 aspect-video flex items-center justify-center shadow-lg">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {/* Scanning Overlay Reticle */}
              <div className="absolute inset-0 border-4 border-orange-500/40 pointer-events-none flex items-center justify-center">
                <div className="w-48 h-48 border-2 border-dashed border-orange-400 rounded-2xl animate-pulse flex items-center justify-center bg-orange-500/10">
                  <span className="text-[11px] font-bold text-white bg-black/60 px-3 py-1 rounded-full backdrop-blur">
                    Наведите на QR клиента
                  </span>
                </div>
              </div>
            </div>
          )}

          {cameraError && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{cameraError}</span>
            </div>
          )}

          {/* Matched Order Card */}
          {matchedOrder ? (
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-slate-50 to-orange-500/5 dark:from-emerald-950/40 dark:via-slate-900 dark:to-orange-950/20 border-2 border-emerald-500 shadow-md space-y-3 animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
                    #{matchedOrder.orderNumber}
                  </span>
                  <div>
                    <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-extrabold text-xs">
                      {matchedOrder.status === 'ready'
                        ? '🟢 Готов к выдаче'
                        : matchedOrder.status === 'cooking'
                        ? '🟠 Готовится на кухне'
                        : '🟡 Принят'}
                    </span>
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-0.5">
                      Гость: {matchedOrder.clientName} ({matchedOrder.tableName})
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-base font-black text-slate-900 dark:text-white">
                    {matchedOrder.totalAmount} ₽
                  </div>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                    Оплачено онлайн
                  </span>
                </div>
              </div>

              {/* Items Summary */}
              <div className="space-y-1 bg-white dark:bg-slate-950/60 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
                <div className="font-extrabold text-slate-500 text-[10px] uppercase tracking-wider mb-1">
                  Состав заказа ({matchedOrder.items.length} поз.):
                </div>
                {matchedOrder.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between items-center text-slate-800 dark:text-slate-200">
                    <span>
                      <span className="font-bold text-orange-600">{it.quantity}x</span> {it.name}
                    </span>
                    <span className="text-slate-400 text-[11px]">{it.price * it.quantity} ₽</span>
                  </div>
                ))}
              </div>

              {/* Fast Action Buttons */}
              <div className="flex gap-2 pt-1">
                {matchedOrder.status !== 'ready' && (
                  <button
                    onClick={() => handleMarkReady(matchedOrder)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-extrabold text-xs shadow-md shadow-orange-600/30 transition active:scale-95"
                  >
                    <ChefHat className="w-4 h-4" />
                    <span>Отметить «Готово к выдаче»</span>
                  </button>
                )}
                <button
                  onClick={() => handleHandover(matchedOrder)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md shadow-emerald-600/30 transition active:scale-95"
                >
                  <PackageCheck className="w-4 h-4" />
                  <span>Выдать заказ гостю (ФЗ-54)</span>
                </button>
              </div>
            </div>
          ) : (
            inputCode.trim() && (
              <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/60 text-center text-xs text-slate-500 space-y-1">
                <AlertCircle className="w-6 h-6 mx-auto text-slate-400" />
                <p className="font-bold text-slate-700 dark:text-slate-300">
                  Заказ «{inputCode}» не найден среди активных
                </p>
                <p className="text-[11px]">Проверьте номер или выберите из списка ниже</p>
              </div>
            )
          )}

          {/* Quick Click Order Badges */}
          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Быстрый выбор из очереди:
              </span>
              <span className="text-[11px] text-slate-400">
                {readyOrders.length} готово • {cookingOrders.length} в работе
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
              {readyOrders.map(o => (
                <button
                  key={o.id}
                  onClick={() => {
                    setInputCode(String(o.orderNumber));
                    handleProcessCode(String(o.orderNumber));
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold transition active:scale-95"
                >
                  <span>#{o.orderNumber}</span>
                  <span className="text-[10px] font-medium text-slate-600 dark:text-slate-400">({o.clientName})</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                </button>
              ))}

              {cookingOrders.map(o => (
                <button
                  key={o.id}
                  onClick={() => {
                    setInputCode(String(o.orderNumber));
                    handleProcessCode(String(o.orderNumber));
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition active:scale-95"
                >
                  <span>#{o.orderNumber}</span>
                  <span className="text-[10px] font-normal text-slate-500">({o.clientName})</span>
                </button>
              ))}

              {readyOrders.length === 0 && cookingOrders.length === 0 && (
                <div className="text-xs text-slate-400 italic py-2">
                  Нет активных заказов в очереди
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5 text-[11px]">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span>Подсветка билета на общем экране активируется автоматически</span>
          </div>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 transition"
          >
            Закрыть
          </button>
        </div>

      </div>
    </div>
  );
};

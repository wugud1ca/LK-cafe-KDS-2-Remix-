import React, { useState } from 'react';
import { useCafe } from '../../context/CafeContext';
import { QRScannerModal } from './QRScannerModal';
import {
  Store,
  ChefHat,
  BellRing,
  Smartphone,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Sparkles,
  Sun,
  Moon,
  QrCode
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    currentRole,
    setCurrentRole,
    soundEnabled,
    setSoundEnabled,
    theme,
    toggleTheme,
    activeOrders,
    settings,
    simulateIncomingOrder
  } = useCafe();

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const newOrdersCount = activeOrders.filter(o => o.status === 'new').length;
  const readyOrdersCount = activeOrders.filter(o => o.status === 'ready').length;

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white px-2.5 sm:px-5 lg:px-6 py-2 sm:py-2.5 shadow-sm transition-colors duration-200">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 sm:gap-2.5 lg:gap-4">
        
        {/* Top bar: Brand logo, title and quick actions */}
        <div className="flex items-center justify-between w-full lg:w-auto gap-1.5 sm:gap-3">
          
          {/* Brand logo & title */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1 lg:flex-initial">
            <div className="w-7 h-7 sm:w-9 sm:h-9 lg:w-10 lg:h-10 rounded-lg sm:rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 flex-shrink-0 flex items-center justify-center shadow-md shadow-orange-500/20 text-sm sm:text-lg font-bold text-white">
              🔥
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
                <h1 className="font-bold text-xs sm:text-base lg:text-lg text-slate-900 dark:text-slate-100 tracking-tight leading-none truncate max-w-[120px] sm:max-w-[200px] md:max-w-[280px]">
                  {settings.name}
                </h1>
                <span className="px-1 py-0.2 sm:px-1.5 sm:py-0.5 rounded text-[9px] sm:text-[10px] font-bold bg-orange-500/15 text-orange-600 dark:text-orange-400 border border-orange-500/30 flex-shrink-0">
                  HoReCa PWA
                </span>
              </div>
              <p className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate max-w-[220px] md:max-w-sm mt-0.5">
                {settings.slogan}
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
            {/* Global QR Scanner Trigger */}
            <button
              onClick={() => setIsQRScannerOpen(true)}
              className="flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] sm:text-xs font-bold active:scale-95 transition shadow-sm"
              title="Сканировать QR-код или ввести номер заказа"
            >
              <QrCode className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="hidden sm:inline">Сканер</span>
            </button>

            {/* Demo Order Button */}
            <button
              onClick={() => simulateIncomingOrder()}
              className="flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg bg-orange-500/15 text-orange-600 dark:text-orange-400 hover:bg-orange-500/25 border border-orange-500/30 text-[11px] sm:text-xs font-bold active:scale-95 transition"
              title="Создать тестовый демо-заказ"
            >
              <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="hidden sm:inline">+ Демо</span>
            </button>

            {/* Theme Toggle (Light / Dark) */}
            <button
              onClick={toggleTheme}
              className="p-1 sm:p-1.5 md:p-2 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
              title={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
              aria-label="Переключить тему оформления"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-700" />
              )}
            </button>

            {/* Sound Toggle */}
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-1 sm:p-1.5 md:p-2 rounded-lg border transition cursor-pointer ${
                soundEnabled
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
              title={soundEnabled ? 'Звук включен (колокол KDS)' : 'Звук отключен'}
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              )}
            </button>

            {/* Fullscreen Toggle */}
            <button
              onClick={toggleFullscreen}
              className="p-1 sm:p-1.5 md:p-2 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
              title="Полноэкранный режим (Киоск)"
            >
              {isFullscreen ? (
                <Minimize className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              ) : (
                <Maximize className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              )}
            </button>
          </div>

        </div>

        {/* Center / Bottom: Role Navigation Bar (Wraps cleanly on mobile without truncation) */}
        <nav
          aria-label="Переключение рабочих модулей"
          className="flex flex-wrap items-center bg-slate-100 dark:bg-slate-950 p-1 sm:p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 w-full lg:w-auto gap-1 sm:gap-1.5"
        >
          {/* Owner Tab */}
          <button
            onClick={() => setCurrentRole('owner')}
            className={`flex items-center justify-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all flex-grow sm:flex-initial cursor-pointer ${
              currentRole === 'owner'
                ? 'bg-orange-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-900'
            }`}
          >
            <Store className="w-3.5 h-3.5 flex-shrink-0" />
            <span>Кабинет владельца</span>
          </button>

          {/* Cook KDS Tab */}
          <button
            onClick={() => setCurrentRole('cook')}
            className={`flex items-center justify-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all flex-grow sm:flex-initial relative cursor-pointer ${
              currentRole === 'cook'
                ? 'bg-orange-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-900'
            }`}
          >
            <ChefHat className="w-3.5 h-3.5 flex-shrink-0" />
            <span>Кухня (KDS)</span>
            {newOrdersCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.2 bg-red-500 text-white text-[10px] font-black rounded-full animate-pulse">
                {newOrdersCount}
              </span>
            )}
          </button>

          {/* Waiter / Handover Tab */}
          <button
            onClick={() => setCurrentRole('waiter')}
            className={`flex items-center justify-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all flex-grow sm:flex-initial relative cursor-pointer ${
              currentRole === 'waiter'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-900'
            }`}
          >
            <BellRing className="w-3.5 h-3.5 flex-shrink-0" />
            <span>Выдача</span>
            {readyOrdersCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.2 bg-emerald-500 text-white text-[10px] font-black rounded-full">
                {readyOrdersCount}
              </span>
            )}
          </button>

          {/* Client QR Menu Tab */}
          <button
            onClick={() => setCurrentRole('client')}
            className={`flex items-center justify-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all flex-grow sm:flex-initial cursor-pointer ${
              currentRole === 'client'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-900'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5 flex-shrink-0" />
            <span>QR Меню</span>
          </button>
        </nav>

      </div>

      {/* Global QR Scanner Modal */}
      {isQRScannerOpen && (
        <QRScannerModal
          onClose={() => setIsQRScannerOpen(false)}
        />
      )}
    </header>
  );
};

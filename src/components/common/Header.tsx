import React, { useState } from 'react';
import { useCafe } from '../../context/CafeContext';
import { useAuth } from '../../context/AuthContext';
import { ROLE_LABELS } from '../../data/mockAuthData';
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
  QrCode,
  Building2,
  ChevronDown,
  User,
  Shield,
  Phone,
  LogOut,
  Sparkle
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

  const {
    currentAccount,
    currentVenue,
    currentMembership,
    allVenues,
    selectVenue,
    setIsAuthModalOpen,
    setIsQuickPersonaModalOpen,
    logout
  } = useAuth();

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  const [isVenueMenuOpen, setIsVenueMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const newOrdersCount = activeOrders.filter(o => o.status === 'new').length;
  const readyOrdersCount = activeOrders.filter(o => o.status === 'ready').length;

  const currentRoleMeta = currentMembership ? ROLE_LABELS[currentMembership.role] : null;

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white px-2.5 sm:px-5 lg:px-6 py-2 sm:py-2.5 shadow-sm transition-colors duration-200">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 sm:gap-2.5 lg:gap-4">
        
        {/* Top bar: Brand logo, venue selector, title and quick actions */}
        <div className="flex items-center justify-between w-full lg:w-auto gap-1.5 sm:gap-3">
          
          {/* Brand logo & venue dropdown */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1 lg:flex-initial">
            <div className="w-7 h-7 sm:w-9 sm:h-9 lg:w-10 lg:h-10 rounded-lg sm:rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 flex-shrink-0 flex items-center justify-center shadow-md shadow-orange-500/20 text-sm sm:text-lg font-bold text-white">
              🔥
            </div>

            <div className="min-w-0 flex-1 relative">
              <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
                {/* Venue Switcher Button */}
                <div className="relative">
                  <button
                    onClick={() => setIsVenueMenuOpen(!isVenueMenuOpen)}
                    className="flex items-center gap-1 font-black text-xs sm:text-sm lg:text-base text-slate-900 dark:text-slate-100 hover:text-orange-600 dark:hover:text-orange-400 tracking-tight leading-none truncate max-w-[140px] sm:max-w-[220px] md:max-w-[280px] text-left transition"
                  >
                    <span className="truncate">{currentVenue?.brandName || settings.name}</span>
                    <ChevronDown className="w-3.5 h-3.5 flex-shrink-0 text-slate-400" />
                  </button>

                  {/* Dropdown Menu for Venues */}
                  {isVenueMenuOpen && (
                    <div className="absolute left-0 top-full mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-1.5 z-50 animate-in fade-in">
                      <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Точки сети (Multi-Venue)
                      </div>
                      {allVenues.map(v => (
                        <button
                          key={v.venueId}
                          onClick={() => {
                            selectVenue(v.venueId);
                            setIsVenueMenuOpen(false);
                          }}
                          className={`w-full p-2 rounded-xl text-left text-xs transition flex items-center justify-between ${
                            v.venueId === currentVenue?.venueId
                              ? 'bg-orange-500/10 text-orange-600 dark:text-orange-400 font-bold'
                              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <div className="truncate">
                            <div>{v.brandName}</div>
                            <div className="text-[10px] text-slate-400 font-normal truncate">{v.address}</div>
                          </div>
                          {v.venueId === currentVenue?.venueId && <span className="text-orange-500 font-bold">✓</span>}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <span className="hidden sm:inline px-1.5 py-0.5 rounded text-[10px] font-bold bg-orange-500/15 text-orange-600 dark:text-orange-400 border border-orange-500/30 flex-shrink-0">
                  SMS Auth & RBAC
                </span>
              </div>
              <p className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate max-w-[220px] md:max-w-sm mt-0.5">
                {currentVenue?.address || settings.slogan}
              </p>
            </div>
          </div>

          {/* User Profile Pill & Quick Actions */}
          <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
            
            {/* Quick Demo Persona Switcher Trigger */}
            <button
              onClick={() => setIsQuickPersonaModalOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1 sm:py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-[11px] sm:text-xs font-black active:scale-95 transition shadow-sm"
              title="Песочница ролей и переключение сотрудников"
            >
              <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="hidden md:inline">Демо-роли</span>
            </button>

            {/* Current Authenticated User Badge */}
            {currentAccount ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition border border-slate-200 dark:border-slate-700"
                >
                  <div className="w-5 h-5 rounded-full bg-orange-500 text-white flex items-center justify-center font-bold text-[10px]">
                    {currentAccount.firstName.slice(0, 1)}
                  </div>
                  <span className="hidden sm:inline max-w-[80px] truncate">{currentAccount.firstName}</span>
                  {currentRoleMeta && (
                    <span className="hidden lg:inline text-[10px] text-slate-500 dark:text-slate-400">
                      ({currentRoleMeta.label})
                    </span>
                  )}
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>

                {/* User Dropdown */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in space-y-1">
                    <div className="p-2 border-b border-slate-100 dark:border-slate-800 text-xs">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {currentAccount.firstName} {currentAccount.lastName}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">{currentAccount.phone}</div>
                      {currentRoleMeta && (
                        <div className={`mt-1.5 inline-block px-2 py-0.5 rounded text-[10px] font-bold ${currentRoleMeta.badgeColor}`}>
                          {currentRoleMeta.icon} {currentRoleMeta.label}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        setIsAuthModalOpen(true);
                      }}
                      className="w-full p-2 text-left text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition flex items-center gap-2"
                    >
                      <Phone className="w-3.5 h-3.5 text-orange-500" />
                      <span>Сменить аккаунт / SMS</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        logout();
                      }}
                      className="w-full p-2 text-left text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition flex items-center gap-2"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Выйти</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold active:scale-95 transition shadow-sm"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Войти по SMS</span>
              </button>
            )}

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

        {/* Center / Bottom: Role Navigation Bar */}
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
            <span>Кабинет заведения</span>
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
            <span>Кухня / Бар (KDS)</span>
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
            <span>Выдача (Экспедитор)</span>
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
            <span>QR Меню Гостя</span>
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

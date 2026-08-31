import React from 'react';
import { useCafe } from '../../context/CafeContext';
import { OverviewTab } from './OverviewTab';
import { SettingsModule } from './SettingsModule';
import { MenuWarehouseModule } from './MenuWarehouseModule';
import { FinanceModule } from './FinanceModule';
import { ArchiveAnalyticsModule } from './ArchiveAnalyticsModule';
import {
  LayoutDashboard,
  Settings,
  UtensilsCrossed,
  Wallet,
  BarChart3
} from 'lucide-react';

interface OwnerDashboardProps {
  onOpenClientForTable: (tableId: string) => void;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({ onOpenClientForTable }) => {
  const { currentTab, setCurrentTab, setCurrentRole } = useCafe();

  const handleNavigate = (tab: string) => {
    if (tab === 'orders') {
      setCurrentRole('cook');
    } else if (['overview', 'menu', 'finance', 'archive', 'settings'].includes(tab)) {
      setCurrentTab(tab as any);
    }
  };

  return (
    <div className="min-h-[calc(100vh-65px)] bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-3 sm:p-5 lg:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6 transition-colors duration-200">
      
      {/* Tab Navigation Pill Bar with wrap ergonomics on mobile */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 sm:p-2.5 rounded-2xl flex flex-wrap items-center gap-1.5 sm:gap-2 shadow-sm transition-colors duration-200">
        
        {/* Overview */}
        <button
          onClick={() => setCurrentTab('overview')}
          className={`flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap flex-grow sm:flex-grow-0 justify-center sm:justify-start ${
            currentTab === 'overview'
              ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 flex-shrink-0" />
          <span>Сводка смены</span>
        </button>

        {/* Menu & Warehouse */}
        <button
          onClick={() => setCurrentTab('menu')}
          className={`flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap flex-grow sm:flex-grow-0 justify-center sm:justify-start ${
            currentTab === 'menu'
              ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <UtensilsCrossed className="w-4 h-4 flex-shrink-0" />
          <span>Меню & Склад</span>
        </button>

        {/* Finance & Agent Settlements */}
        <button
          onClick={() => setCurrentTab('finance')}
          className={`flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap flex-grow sm:flex-grow-0 justify-center sm:justify-start ${
            currentTab === 'finance'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <Wallet className="w-4 h-4 flex-shrink-0" />
          <span>Взаиморасчеты с агентом</span>
        </button>

        {/* Archive & Analytics */}
        <button
          onClick={() => setCurrentTab('archive')}
          className={`flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap flex-grow sm:flex-grow-0 justify-center sm:justify-start ${
            currentTab === 'archive'
              ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <BarChart3 className="w-4 h-4 flex-shrink-0" />
          <span>Архив & Чеки ФЗ-54</span>
        </button>

        {/* Settings */}
        <button
          onClick={() => setCurrentTab('settings')}
          className={`flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap flex-grow sm:flex-grow-0 justify-center sm:justify-start ${
            currentTab === 'settings'
              ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <Settings className="w-4 h-4 flex-shrink-0" />
          <span>Настройки & QR Столов</span>
        </button>

      </div>

      {/* Main Tab Content */}
      <div className="animate-in fade-in duration-200">
        {currentTab === 'overview' && (
          <OverviewTab
            onNavigateTab={handleNavigate}
            onOpenQRTable={onOpenClientForTable}
          />
        )}

        {currentTab === 'menu' && <MenuWarehouseModule />}

        {currentTab === 'finance' && <FinanceModule />}

        {currentTab === 'archive' && <ArchiveAnalyticsModule />}

        {currentTab === 'settings' && (
          <SettingsModule onOpenClientForTable={onOpenClientForTable} />
        )}
      </div>

    </div>
  );
};

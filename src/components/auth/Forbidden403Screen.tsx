import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { ROLE_LABELS } from '../../data/mockAuthData';
import { ShieldAlert, ArrowLeft, LogOut, Sparkles, UserCheck } from 'lucide-react';

interface Forbidden403ScreenProps {
  requiredRoles?: string[];
  requiredPermission?: string;
  onGoBack?: () => void;
}

export const Forbidden403Screen: React.FC<Forbidden403ScreenProps> = ({
  requiredRoles = ['Владелец', 'Управляющий'],
  requiredPermission,
  onGoBack
}) => {
  const { currentMembership, currentAccount, currentVenue, setIsQuickPersonaModalOpen, logout } = useAuth();

  const currentRoleInfo = currentMembership ? ROLE_LABELS[currentMembership.role] : null;

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full text-center space-y-6 shadow-xl">
        {/* Shield Icon */}
        <div className="w-16 h-16 rounded-3xl bg-amber-500/15 border-2 border-amber-500/30 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center shadow-lg shadow-amber-500/10 animate-pulse">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
            HTTP 403 • Доступ ограничен
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Недостаточно прав доступа
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-md mx-auto">
            Ваша текущая роль в заведении <b className="text-slate-900 dark:text-slate-200">«{currentVenue?.brandName}»</b> —{' '}
            <span className={`px-2 py-0.5 rounded-lg text-xs font-bold ${currentRoleInfo?.badgeColor || 'bg-slate-100'}`}>
              {currentRoleInfo?.icon} {currentRoleInfo?.label || 'Сотрудник'}
            </span>.
          </p>
        </div>

        {/* Permission Requirement Box */}
        <div className="bg-slate-50 dark:bg-slate-950 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 text-left space-y-2 text-xs">
          <div className="text-slate-500 dark:text-slate-400 font-medium">
            Для просмотра данного раздела требуются права:
          </div>
          <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            <span>{requiredRoles.join(' или ')}</span>
          </div>
          {requiredPermission && (
            <div className="text-[11px] text-slate-500">
              Гранулярное право: <code className="text-amber-600 dark:text-amber-400 font-mono">{requiredPermission}</code>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {onGoBack && (
            <button
              onClick={onGoBack}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs transition flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Вернуться назад</span>
            </button>
          )}

          <button
            onClick={() => setIsQuickPersonaModalOpen(true)}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-xs shadow-md shadow-orange-500/20 active:scale-95 transition flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Сменить роль (Demo)</span>
          </button>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span>Сотрудник: {currentAccount?.firstName} {currentAccount?.lastName}</span>
          <button
            onClick={logout}
            className="text-red-500 hover:text-red-600 font-bold hover:underline flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Выйти из аккаунта</span>
          </button>
        </div>

      </div>
    </div>
  );
};

import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { ROLE_LABELS } from '../../data/mockAuthData';
import {
  Sparkles,
  X,
  UserCheck,
  Building2,
  Phone,
  Shield,
  ArrowRight,
  CheckCircle2,
  MailQuestion,
  UserX
} from 'lucide-react';

export const QuickPersonaSwitcher: React.FC = () => {
  const {
    isQuickPersonaModalOpen,
    setIsQuickPersonaModalOpen,
    allAccounts,
    allVenues,
    allMemberships,
    allInvites,
    currentAccount,
    currentVenue,
    currentMembership,
    quickSwitchPersona,
    selectVenue,
    setIsAuthModalOpen,
    setAuthStep,
    setAuthPhoneInput,
    setActiveInviteForAcceptance
  } = useAuth();

  if (!isQuickPersonaModalOpen) return null;

  const testPersonas = [
    {
      id: 'acc-owner',
      title: 'Владелец сети (Owner)',
      name: 'Алексей Смирнов',
      phone: '+7 (916) 111-22-33',
      role: 'owner',
      desc: 'Полный доступ ко всем точкам, меню, сотрудникам, финансам и реквизитам',
      tag: '3 точки доступа'
    },
    {
      id: 'acc-manager',
      title: 'Управляющий (Manager)',
      name: 'Елена Васильева',
      phone: '+7 (916) 777-88-99',
      role: 'manager',
      desc: 'Управление операциями, сменами, сотрудниками и стоп-листом',
      tag: 'Флагман'
    },
    {
      id: 'acc-barista',
      title: 'Бариста (Barista)',
      name: 'Дамир Хабибов',
      phone: '+7 (926) 222-33-44',
      role: 'barista',
      desc: 'KDS бара, стоп-лист, FIFO учет готовых напитков и десертов',
      tag: 'БЦ Дельта'
    },
    {
      id: 'acc-cook',
      title: 'Повар / Гриль (Kitchen)',
      name: 'Антон Волков',
      phone: '+7 (903) 333-44-55',
      role: 'kitchen',
      desc: 'KDS кухни, таймеры готовности блюд',
      tag: 'Кухня'
    },
    {
      id: 'acc-waiter',
      title: 'Официант (Waiter)',
      name: 'Иван Кузнецов',
      phone: '+7 (925) 555-66-77',
      role: 'waiter',
      desc: 'Экспедитор заказов, статусы готовности, обслуживание столов',
      tag: 'Выдача'
    },
    {
      id: 'acc-cashier',
      title: 'Кассир (Cashier)',
      name: 'Мария Орлова',
      phone: '+7 (903) 555-11-22',
      role: 'cashier',
      desc: 'Прием заказов, фискальные чеки, стоп-лист',
      tag: 'Касса'
    },
    {
      id: 'acc-accountant',
      title: 'Бухгалтер (Accountant)',
      name: 'Ольга Семенова',
      phone: '+7 (915) 333-77-88',
      role: 'accountant',
      desc: 'Взаиморасчеты с платформой, агентские отчеты, чеки ФЗ-54',
      tag: 'Финансы'
    }
  ];

  const handleTestEmptyState = () => {
    quickSwitchPersona('acc-new-empty');
    setAuthStep('no_access');
    setIsAuthModalOpen(true);
  };

  const handleTestInviteState = () => {
    quickSwitchPersona('acc-invited');
    const inv = allInvites.find(i => i.phone === '+7 (999) 888-00-11' && i.status === 'pending');
    if (inv) {
      setActiveInviteForAcceptance(inv);
      setAuthStep('accept_invite');
      setIsAuthModalOpen(true);
    }
  };

  const handleTestAuthModal = () => {
    setIsQuickPersonaModalOpen(false);
    setIsAuthModalOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-5 text-slate-900 dark:text-slate-100">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black shadow-md shadow-amber-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black tracking-tight">Демо-песочница ролей и авторизации</h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                  Quick Sandbox
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Переключайтесь между сотрудниками в 1 клик для проверки прав RBAC и экранов ТЗ
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsQuickPersonaModalOpen(false)}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current active user status bar */}
        <div className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-orange-500 text-white flex items-center justify-center font-bold text-xs">
              {currentAccount?.firstName?.slice(0, 1) || 'U'}
            </div>
            <div>
              <div className="font-bold flex items-center gap-1.5">
                <span>{currentAccount ? `${currentAccount.firstName} ${currentAccount.lastName || ''}` : 'Не авторизован'}</span>
                {currentMembership && (
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${ROLE_LABELS[currentMembership.role]?.badgeColor}`}>
                    {ROLE_LABELS[currentMembership.role]?.icon} {ROLE_LABELS[currentMembership.role]?.label}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-500">
                Точка: <b className="text-slate-700 dark:text-slate-300">{currentVenue?.brandName}</b>
              </div>
            </div>
          </div>

          <button
            onClick={handleTestAuthModal}
            className="px-3 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold transition flex items-center gap-1.5"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Открыть экран SMS-входа</span>
          </button>
        </div>

        {/* Grid of Test Personas */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            1. Выберите профиль сотрудника:
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {testPersonas.map(persona => {
              const isCurrent = currentAccount?.accountId === persona.id;
              const roleMeta = ROLE_LABELS[persona.role as keyof typeof ROLE_LABELS];

              return (
                <button
                  key={persona.id}
                  onClick={() => quickSwitchPersona(persona.id)}
                  className={`p-3.5 rounded-2xl border text-left transition flex items-start justify-between gap-3 ${
                    isCurrent
                      ? 'bg-amber-500/10 border-amber-500/50 shadow-sm ring-1 ring-amber-500/30'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-600'
                  }`}
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900 dark:text-white truncate">
                        {persona.name}
                      </span>
                      <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${roleMeta.badgeColor}`}>
                        {roleMeta.icon} {roleMeta.label}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      {persona.phone}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 leading-snug">
                      {persona.desc}
                    </p>
                  </div>

                  {isCurrent ? (
                    <CheckCircle2 className="w-5 h-5 text-amber-500 flex-shrink-0" />
                  ) : (
                    <div className="px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                      Войти
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Special Edge-case testing buttons */}
        <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            2. Тестирование специальных состояний из ТЗ:
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              onClick={handleTestEmptyState}
              className="p-3 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-amber-500/5 hover:border-amber-400 text-left transition flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300">
                  <UserX className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold">Экран «Нет доступа к точкам»</div>
                  <div className="text-[10px] text-slate-500">Номер подтвержден, но нет привязки</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              onClick={handleTestInviteState}
              className="p-3 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-amber-500/5 hover:border-amber-400 text-left transition flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <MailQuestion className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold">Экран «Принятие инвайта»</div>
                  <div className="text-[10px] text-slate-500">Инвайт INV-7734 на роль Бариста</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Venues Switcher */}
        <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            3. Точки кофейни / заведения в холдинге:
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {allVenues.map(venue => {
              const isSelected = currentVenue?.venueId === venue.venueId;
              return (
                <button
                  key={venue.venueId}
                  onClick={() => selectVenue(venue.venueId)}
                  className={`p-2.5 rounded-xl border text-left text-xs transition ${
                    isSelected
                      ? 'bg-orange-500/10 border-orange-500/50 font-bold text-orange-600 dark:text-orange-400'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                  }`}
                >
                  <div className="truncate">{venue.brandName}</div>
                  <div className="text-[10px] text-slate-500 truncate font-normal">{venue.address}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Close Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={() => setIsQuickPersonaModalOpen(false)}
            className="px-5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-black hover:opacity-90 transition"
          >
            Закрыть
          </button>
        </div>

      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { VenueRole, PermissionKey, StationId } from '../../types';
import {
  ROLE_LABELS,
  PERMISSION_LABELS,
  DEFAULT_ROLE_PERMISSIONS
} from '../../data/mockAuthData';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  Shield,
  Phone,
  Clock,
  MoreVertical,
  CheckCircle2,
  AlertTriangle,
  Ban,
  UserCheck,
  Send,
  Copy,
  Check,
  Trash2,
  Edit3,
  Sparkles,
  KeyRound,
  History,
  X,
  Building2,
  Lock,
  Unlock,
  RefreshCw,
  QrCode
} from 'lucide-react';

export const StaffManagementModule: React.FC = () => {
  const {
    currentVenue,
    currentAccount,
    currentMembership,
    currentVenueStaff,
    currentVenueInvites,
    inviteStaffMember,
    updateStaffRole,
    suspendStaffMembership,
    activateStaffMembership,
    revokeStaffMembership,
    resendStaffInvite,
    revokeInvite,
    auditSecurityLogs,
    hasPermission
  } = useAuth();

  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');
  const [activeSubTab, setActiveSubTab] = useState<'staff' | 'invites' | 'security_log'>('staff');

  // Add / Invite Staff Modal state
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [invitePhone, setInvitePhone] = useState('');
  const [inviteFirstName, setInviteFirstName] = useState('');
  const [inviteRole, setInviteRole] = useState<VenueRole>('barista');
  const [inviteStation, setInviteStation] = useState<StationId>('bar');
  const [customPermissions, setCustomPermissions] = useState<PermissionKey[]>(DEFAULT_ROLE_PERMISSIONS.barista);
  const [isCustomizingPermissions, setIsCustomizingPermissions] = useState(false);
  const [inviteError, setInviteError] = useState('');
  const [inviteSuccessNotice, setInviteSuccessNotice] = useState('');

  // Staff Edit / Details Drawer state
  const [selectedStaffItem, setSelectedStaffItem] = useState<{
    membership: any;
    account: any;
  } | null>(null);
  const [editRole, setEditRole] = useState<VenueRole>('barista');
  const [editPermissions, setEditPermissions] = useState<PermissionKey[]>([]);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  // Phone mask helper
  const handlePhoneInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const digits = val.replace(/\D/g, '');
    let cleanDigits = digits;
    if (cleanDigits.startsWith('7') || cleanDigits.startsWith('8')) {
      cleanDigits = cleanDigits.slice(1);
    }
    cleanDigits = cleanDigits.slice(0, 10);

    let result = '+7 ';
    if (cleanDigits.length > 0) result += '(' + cleanDigits.slice(0, 3);
    if (cleanDigits.length >= 3) result += ') ' + cleanDigits.slice(3, 6);
    if (cleanDigits.length >= 6) result += '-' + cleanDigits.slice(6, 8);
    if (cleanDigits.length >= 8) result += '-' + cleanDigits.slice(8, 10);

    setInvitePhone(result);
    setInviteError('');
  };

  // Handle role select in invite modal
  const handleRoleChangeInInvite = (role: VenueRole) => {
    setInviteRole(role);
    setCustomPermissions(DEFAULT_ROLE_PERMISSIONS[role]);
  };

  const handleTogglePermission = (key: PermissionKey) => {
    setCustomPermissions(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const handleToggleEditPermission = (key: PermissionKey) => {
    setEditPermissions(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  // Submit Invite
  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError('');
    if (invitePhone.replace(/\D/g, '').length < 11) {
      setInviteError('Укажите корректный 10-значный номер телефона');
      return;
    }

    const res = inviteStaffMember({
      phone: invitePhone,
      firstName: inviteFirstName,
      role: inviteRole,
      permissions: customPermissions,
      stationId: inviteRole === 'barista' ? 'bar' : inviteRole === 'kitchen' ? 'grill' : undefined
    });

    if (res.success) {
      setInviteSuccessNotice(res.message);
      setTimeout(() => {
        setIsInviteModalOpen(false);
        setInvitePhone('');
        setInviteFirstName('');
        setInviteSuccessNotice('');
      }, 1500);
    } else {
      setInviteError(res.message);
    }
  };

  // Open Edit Drawer
  const handleOpenEditStaff = (item: { membership: any; account: any }) => {
    setSelectedStaffItem(item);
    setEditRole(item.membership.role);
    setEditPermissions(item.membership.permissions || DEFAULT_ROLE_PERMISSIONS[item.membership.role]);
  };

  // Save Role / Permissions edit
  const handleSaveStaffEdit = () => {
    if (!selectedStaffItem) return;
    updateStaffRole(selectedStaffItem.membership.membershipId, editRole, editPermissions);
    setSelectedStaffItem(null);
  };

  const handleCopyInviteCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  // Filtered staff list
  const filteredStaff = currentVenueStaff.filter(({ account, membership }) => {
    const fullName = `${account.firstName} ${account.lastName || ''}`.toLowerCase();
    const phone = account.phone.toLowerCase();
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = fullName.includes(query) || phone.includes(query);

    const matchesRole = selectedRoleFilter === 'all' || membership.role === selectedRoleFilter;
    const matchesStatus = selectedStatusFilter === 'all' || membership.status === selectedStatusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  // Top Stats
  const totalStaffCount = currentVenueStaff.length;
  const activeCount = currentVenueStaff.filter(s => s.membership.status === 'active').length;
  const pendingInvitesCount = currentVenueInvites.filter(i => i.status === 'pending').length;

  return (
    <div className="space-y-6 max-w-6xl mx-auto transition-colors duration-200">
      
      {/* Top Header Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 text-white flex items-center justify-center font-bold shadow-md shadow-purple-500/20">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Сотрудники и доступы к заведению
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30">
                RBAC Security
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Управление персоналом точки <b className="text-slate-700 dark:text-slate-300">{currentVenue?.brandName}</b>, авторизация по SMS и разграничение прав
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsInviteModalOpen(true)}
            className="px-4 py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition shadow-md shadow-purple-600/20 active:scale-95 flex items-center gap-2 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Пригласить сотрудника</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-slate-500">Всего в команде</div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{totalStaffCount}</div>
          <div className="text-[10px] text-slate-400">Привязано к точке</div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">Активный доступ</div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{activeCount}</div>
          <div className="text-[10px] text-slate-400">Могут работать в сменах</div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-amber-600 dark:text-amber-400">Ожидают SMS / инвайт</div>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400">{pendingInvitesCount}</div>
          <div className="text-[10px] text-slate-400">Не активировали код</div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-slate-500">Защита аккаунта</div>
          <div className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>SMS-код</span>
          </div>
          <div className="text-[10px] text-slate-400">Без постоянных паролей</div>
        </div>
      </div>

      {/* Sub-tabs: Staff list / Invites / Security Log */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          type="button"
          onClick={() => setActiveSubTab('staff')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeSubTab === 'staff'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Сотрудники точки ({currentVenueStaff.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('invites')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 relative ${
            activeSubTab === 'invites'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Send className="w-4 h-4" />
          <span>Приглашения ({currentVenueInvites.length})</span>
          {pendingInvitesCount > 0 && (
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('security_log')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeSubTab === 'security_log'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Журнал безопасности & Аудит ({auditSecurityLogs.length})</span>
        </button>
      </div>

      {/* ============================================================ */}
      {/* TAB 1: STAFF LIST                                            */}
      {/* ============================================================ */}
      {activeSubTab === 'staff' && (
        <div className="space-y-4 animate-in fade-in">
          {/* Filter and Search Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 sm:p-4 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-sm">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Поиск по имени или телефону (+7...)"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            {/* Role Filter */}
            <div className="flex items-center gap-2">
              <select
                value={selectedRoleFilter}
                onChange={e => setSelectedRoleFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 focus:outline-none"
              >
                <option value="all">Все роли</option>
                <option value="owner">Владельцы</option>
                <option value="manager">Управляющие</option>
                <option value="cashier">Кассиры</option>
                <option value="barista">Бариста</option>
                <option value="kitchen">Кухня (Повара)</option>
                <option value="waiter">Официанты</option>
                <option value="accountant">Бухгалтеры</option>
                <option value="demo">Демо</option>
              </select>

              <select
                value={selectedStatusFilter}
                onChange={e => setSelectedStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 focus:outline-none"
              >
                <option value="all">Все статусы</option>
                <option value="active">Активные</option>
                <option value="suspended">Заблокированные</option>
                <option value="revoked">Отозванные</option>
              </select>
            </div>
          </div>

          {/* Staff Table / Cards */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredStaff.map(({ membership, account }) => {
                const roleMeta = ROLE_LABELS[membership.role];
                const isCurrentUser = currentAccount?.accountId === account.accountId;

                return (
                  <div
                    key={membership.membershipId}
                    className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition hover:bg-slate-50/50 dark:hover:bg-slate-950/40 ${
                      membership.status === 'suspended'
                        ? 'opacity-70 bg-red-50/30 dark:bg-red-950/10'
                        : membership.status === 'revoked'
                        ? 'opacity-50 line-through'
                        : ''
                    }`}
                  >
                    {/* User Profile */}
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-slate-200 to-slate-300 dark:from-slate-800 dark:to-slate-700 flex items-center justify-center font-black text-sm text-slate-700 dark:text-slate-200 flex-shrink-0 shadow-sm">
                        {account.avatar ? (
                          <img
                            src={account.avatar}
                            alt={account.firstName}
                            className="w-full h-full rounded-2xl object-cover"
                          />
                        ) : (
                          account.firstName.slice(0, 1) + (account.lastName?.slice(0, 1) || '')
                        )}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-black text-sm text-slate-900 dark:text-white truncate">
                            {account.firstName} {account.lastName}
                          </span>
                          {isCurrentUser && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-black bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30">
                              Это вы
                            </span>
                          )}
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${roleMeta.badgeColor}`}>
                            {roleMeta.icon} {roleMeta.label}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                          <span className="font-mono">{account.phone}</span>
                          <span>•</span>
                          <span className="text-[11px]">
                            Вход: {new Date(membership.lastUsedAt).toLocaleDateString('ru-RU')}
                          </span>
                          {membership.invitedByName && (
                            <>
                              <span>•</span>
                              <span className="text-[11px]">Пригласил: {membership.invitedByName}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Status & Actions */}
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      {membership.status === 'active' ? (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Активен</span>
                        </span>
                      ) : membership.status === 'suspended' ? (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-500/15 text-red-700 dark:text-red-400 border border-red-500/30 flex items-center gap-1">
                          <Ban className="w-3.5 h-3.5" />
                          <span>Заблокирован</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-200 dark:bg-slate-800 text-slate-500">
                          Отозван
                        </span>
                      )}

                      {/* Edit / Manage Button */}
                      <button
                        type="button"
                        onClick={() => handleOpenEditStaff({ membership, account })}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition flex items-center gap-1.5"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Настроить права</span>
                      </button>
                    </div>
                  </div>
                );
              })}

              {filteredStaff.length === 0 && (
                <div className="p-8 text-center text-slate-500 text-xs">
                  Сотрудников с указанными фильтрами не найдено
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 2: INVITES LIST                                          */}
      {/* ============================================================ */}
      {activeSubTab === 'invites' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm divide-y divide-slate-100 dark:divide-slate-800">
            {currentVenueInvites.map(invite => {
              const roleMeta = ROLE_LABELS[invite.role];
              const isCopied = copiedCodeId === invite.inviteId;

              return (
                <div key={invite.inviteId} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                        {invite.firstName || 'Сотрудник'}
                      </span>
                      <span className="font-mono text-xs text-slate-500">
                        {invite.phone}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${roleMeta.badgeColor}`}>
                        {roleMeta.icon} {roleMeta.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span>Создал: <b>{invite.createdByName}</b></span>
                      <span>•</span>
                      <span>Истекает: {new Date(invite.expiresAt).toLocaleDateString('ru-RU')}</span>
                    </div>

                    {/* Invite Code Box */}
                    <div className="pt-1 flex items-center gap-2">
                      <span className="text-[11px] text-slate-400">Код приглашения:</span>
                      <code className="px-2 py-0.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 font-mono font-bold text-xs">
                        {invite.code}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopyInviteCode(invite.code, invite.inviteId)}
                        className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                        title="Скопировать код"
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {invite.status === 'pending' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => resendStaffInvite(invite.inviteId)}
                          className="px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-400 hover:bg-amber-500/25 border border-amber-500/30 text-xs font-bold transition flex items-center gap-1.5"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Повторить SMS</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => revokeInvite(invite.inviteId)}
                          className="px-3 py-1.5 rounded-xl text-slate-400 hover:text-red-600 dark:hover:text-red-400 text-xs font-bold transition"
                        >
                          Отозвать
                        </button>
                      </>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-500">
                        {invite.status === 'accepted' ? 'Принято' : 'Отозвано'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {currentVenueInvites.length === 0 && (
              <div className="p-8 text-center text-slate-500 text-xs">
                Нет активных приглашений в эту точку
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 3: AUDIT SECURITY LOGS                                   */}
      {/* ============================================================ */}
      {activeSubTab === 'security_log' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-black text-sm text-slate-900 dark:text-white">
                  Журнал операций авторизации и безопасности
                </h3>
                <p className="text-xs text-slate-500">Фиксация входов по SMS, выдачи ролей и блокировок</p>
              </div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-xs">
              {auditSecurityLogs.map(log => (
                <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {log.actorName}
                      </span>
                      {log.actorRole && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                          {log.actorRole}
                        </span>
                      )}
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-700 dark:text-slate-300 font-sans">
                        {log.details}
                      </span>
                    </div>
                    {log.targetUserName && (
                      <div className="text-[11px] text-slate-500">
                        Субъект: {log.targetUserName}
                      </div>
                    )}
                  </div>

                  <div className="text-[11px] text-slate-400 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleTimeString('ru-RU')} ({new Date(log.timestamp).toLocaleDateString('ru-RU')})
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: INVITE STAFF MEMBER                                   */}
      {/* ============================================================ */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-5 text-slate-900 dark:text-slate-100">
            
            <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base">Пригласить нового сотрудника</h3>
                  <p className="text-xs text-slate-500">Доступ в «{currentVenue?.brandName}»</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsInviteModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendInvite} className="space-y-4 text-xs">
              {/* Phone */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">
                  Номер телефона сотрудника (РФ) <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  placeholder="+7 (___) ___-__-__"
                  value={invitePhone}
                  onChange={handlePhoneInputChange}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {/* Name */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">
                  Имя и фамилия сотрудника
                </label>
                <input
                  type="text"
                  placeholder="Например, Михаил Сергеев"
                  value={inviteFirstName}
                  onChange={e => setInviteFirstName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {/* Role selection cards */}
              <div className="space-y-2">
                <label className="font-bold text-slate-700 dark:text-slate-300">
                  Назначаемая роль в заведении:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                  {(Object.keys(ROLE_LABELS) as VenueRole[]).map(roleKey => {
                    const meta = ROLE_LABELS[roleKey];
                    const isSelected = inviteRole === roleKey;

                    return (
                      <button
                        key={roleKey}
                        type="button"
                        onClick={() => handleRoleChangeInInvite(roleKey)}
                        className={`p-2.5 rounded-xl border text-left transition flex items-start justify-between gap-2 ${
                          isSelected
                            ? 'bg-purple-500/10 border-purple-500 text-purple-900 dark:text-purple-200 ring-1 ring-purple-500/50'
                            : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-xs flex items-center gap-1">
                            <span>{meta.icon}</span>
                            <span>{meta.label}</span>
                          </div>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                            {meta.description}
                          </p>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-purple-600 flex-shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Granular permissions customize toggle */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setIsCustomizingPermissions(!isCustomizingPermissions)}
                  className="text-purple-600 dark:text-purple-400 font-bold text-xs hover:underline flex items-center gap-1"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>{isCustomizingPermissions ? 'Скрыть гранулярные права' : 'Настроить детальные права доступа (Permissions)'}</span>
                </button>

                {isCustomizingPermissions && (
                  <div className="mt-2.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="text-[11px] font-bold text-slate-500">Включенные разрешения:</div>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto">
                      {(Object.keys(PERMISSION_LABELS) as PermissionKey[]).map(permKey => (
                        <label key={permKey} className="flex items-center gap-2 cursor-pointer text-xs">
                          <input
                            type="checkbox"
                            checked={customPermissions.includes(permKey)}
                            onChange={() => handleTogglePermission(permKey)}
                            className="rounded border-slate-400 text-purple-600 focus:ring-purple-500"
                          />
                          <span>{PERMISSION_LABELS[permKey]}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {inviteError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 text-xs">
                  {inviteError}
                </div>
              )}

              {inviteSuccessNotice && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{inviteSuccessNotice}</span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-black shadow-md shadow-purple-600/20"
                >
                  Отправить SMS-приглашение
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* DRAWER / MODAL: EDIT STAFF DETAILS & RBAC                   */}
      {/* ============================================================ */}
      {selectedStaffItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-5 text-slate-900 dark:text-slate-100">
            
            <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-black text-base">
                  {selectedStaffItem.account.firstName} {selectedStaffItem.account.lastName}
                </h3>
                <p className="text-xs text-slate-500 font-mono">{selectedStaffItem.account.phone}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStaffItem(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Role selector */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 dark:text-slate-300">Роль в точке:</label>
                <select
                  value={editRole}
                  onChange={e => {
                    const newRole = e.target.value as VenueRole;
                    setEditRole(newRole);
                    setEditPermissions(DEFAULT_ROLE_PERMISSIONS[newRole]);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-bold"
                >
                  {(Object.keys(ROLE_LABELS) as VenueRole[]).map(r => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r].icon} {ROLE_LABELS[r].label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Permissions list */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 dark:text-slate-300">Детальные права:</label>
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5 max-h-40 overflow-y-auto">
                  {(Object.keys(PERMISSION_LABELS) as PermissionKey[]).map(permKey => (
                    <label key={permKey} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editPermissions.includes(permKey)}
                        onChange={() => handleToggleEditPermission(permKey)}
                        className="rounded border-slate-400 text-purple-600 focus:ring-purple-500"
                      />
                      <span>{PERMISSION_LABELS[permKey]}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Status Actions */}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <div className="font-bold text-slate-700 dark:text-slate-300">Управление доступом:</div>
                <div className="flex gap-2">
                  {selectedStaffItem.membership.status === 'active' ? (
                    <button
                      type="button"
                      onClick={() => {
                        suspendStaffMembership(selectedStaffItem.membership.membershipId);
                        setSelectedStaffItem(null);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 text-xs font-bold hover:bg-amber-500/25 transition flex items-center gap-1.5"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Временно заблокировать</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        activateStaffMembership(selectedStaffItem.membership.membershipId);
                        setSelectedStaffItem(null);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-xs font-bold hover:bg-emerald-500/25 transition flex items-center gap-1.5"
                    >
                      <Unlock className="w-3.5 h-3.5" />
                      <span>Разблокировать доступ</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      revokeStaffMembership(selectedStaffItem.membership.membershipId);
                      setSelectedStaffItem(null);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-red-500/15 text-red-700 dark:text-red-400 border border-red-500/30 text-xs font-bold hover:bg-red-500/25 transition flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Отозвать доступ к точке</span>
                  </button>
                </div>
              </div>

            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedStaffItem(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={handleSaveStaffEdit}
                className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-black"
              >
                Сохранить изменения
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

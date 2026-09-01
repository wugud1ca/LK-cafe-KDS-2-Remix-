import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  Account,
  Venue,
  VenueMembership,
  VenueInvite,
  AuditSecurityLog,
  VenueRole,
  PermissionKey,
  StationId
} from '../types';
import {
  initialAccounts,
  initialVenues,
  initialMemberships,
  initialInvites,
  initialAuditSecurityLogs,
  DEFAULT_ROLE_PERMISSIONS,
  ROLE_LABELS
} from '../data/mockAuthData';

interface MockSmsNotification {
  phone: string;
  code: string;
  message: string;
  timestamp: number;
}

export type AuthFlowStep = 'phone' | 'code' | 'profile' | 'venue_select' | 'no_access' | 'accept_invite';

interface AuthContextType {
  // State
  currentAccount: Account | null;
  currentVenue: Venue | null;
  currentMembership: VenueMembership | null;
  userMemberships: VenueMembership[];
  userVenues: Venue[];
  allVenues: Venue[];
  allAccounts: Account[];
  allMemberships: VenueMembership[];
  allInvites: VenueInvite[];
  auditSecurityLogs: AuditSecurityLog[];

  // Auth UI Modal State
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (isOpen: boolean) => void;
  authStep: AuthFlowStep;
  setAuthStep: (step: AuthFlowStep) => void;
  authPhoneInput: string;
  setAuthPhoneInput: (phone: string) => void;
  pendingVerificationCode: string;
  activeInviteForAcceptance: VenueInvite | null;
  setActiveInviteForAcceptance: (inv: VenueInvite | null) => void;

  // Mock SMS Notifications
  mockSmsToast: MockSmsNotification | null;
  clearMockSmsToast: () => void;

  // Flow Actions
  requestSmsCode: (phone: string) => Promise<{ success: boolean; code: string; message?: string }>;
  verifySmsCode: (code: string) => Promise<{ success: boolean; nextStep: AuthFlowStep; message?: string }>;
  saveInitialProfile: (firstName: string, lastName?: string) => void;
  selectVenue: (venueId: string) => void;
  acceptInvite: (inviteIdOrCode: string) => { success: boolean; message: string };
  declineInvite: (inviteId: string) => void;
  logout: () => void;

  // RBAC & Permission Helper
  hasPermission: (permission: PermissionKey) => boolean;
  canAccessRole: (allowedRoles: VenueRole[]) => boolean;

  // Staff Management (Current Venue)
  currentVenueStaff: Array<{
    membership: VenueMembership;
    account: Account;
  }>;
  currentVenueInvites: VenueInvite[];
  inviteStaffMember: (params: {
    phone: string;
    firstName?: string;
    role: VenueRole;
    permissions?: PermissionKey[];
    stationId?: StationId;
  }) => { success: boolean; invite: VenueInvite; message: string };
  updateStaffRole: (membershipId: string, role: VenueRole, permissions?: PermissionKey[]) => void;
  suspendStaffMembership: (membershipId: string) => void;
  activateStaffMembership: (membershipId: string) => void;
  revokeStaffMembership: (membershipId: string) => void;
  resendStaffInvite: (inviteId: string) => void;
  revokeInvite: (inviteId: string) => void;

  // Demo Persona Switcher (1-click testing)
  quickSwitchPersona: (personaIdOrPhone: string) => void;
  isQuickPersonaModalOpen: boolean;
  setIsQuickPersonaModalOpen: (open: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const normalizePhone = (phone: string): string => {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('8')) {
    return '+7' + digits.slice(1);
  }
  if (digits.length === 11 && digits.startsWith('7')) {
    return '+' + digits;
  }
  if (digits.length === 10) {
    return '+7' + digits;
  }
  return phone.trim();
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Database state in memory
  const [allAccounts, setAllAccounts] = useState<Account[]>(initialAccounts);
  const [allVenues, setAllVenues] = useState<Venue[]>(initialVenues);
  const [allMemberships, setAllMemberships] = useState<VenueMembership[]>(initialMemberships);
  const [allInvites, setAllInvites] = useState<VenueInvite[]>(initialInvites);
  const [auditSecurityLogs, setAuditSecurityLogs] = useState<AuditSecurityLog[]>(initialAuditSecurityLogs);

  // Active Session State (Defaults to Owner: Алексей Смирнов at point-delta for demo readiness)
  const [currentAccount, setCurrentAccount] = useState<Account | null>(() => {
    return initialAccounts.find(a => a.accountId === 'acc-owner') || null;
  });
  const [currentVenueId, setCurrentVenueId] = useState<string>('point-delta');

  // Auth flow states
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authStep, setAuthStep] = useState<AuthFlowStep>('phone');
  const [authPhoneInput, setAuthPhoneInput] = useState<string>('');
  const [pendingVerificationCode, setPendingVerificationCode] = useState<string>('');
  const [activeInviteForAcceptance, setActiveInviteForAcceptance] = useState<VenueInvite | null>(null);

  // Quick Persona Switcher Modal
  const [isQuickPersonaModalOpen, setIsQuickPersonaModalOpen] = useState<boolean>(false);

  // Mock SMS notification state (shown as a banner/toast)
  const [mockSmsToast, setMockSmsToast] = useState<MockSmsNotification | null>(null);

  const clearMockSmsToast = useCallback(() => {
    setMockSmsToast(null);
  }, []);

  // Compute active venue and memberships for the logged in account
  const currentVenue = useMemo(() => {
    return allVenues.find(v => v.venueId === currentVenueId) || allVenues[0] || null;
  }, [allVenues, currentVenueId]);

  const userMemberships = useMemo(() => {
    if (!currentAccount) return [];
    return allMemberships.filter(
      m => m.accountId === currentAccount.accountId && m.status === 'active'
    );
  }, [allMemberships, currentAccount]);

  const userVenues = useMemo(() => {
    const venueIds = new Set(userMemberships.map(m => m.venueId));
    return allVenues.filter(v => venueIds.has(v.venueId));
  }, [allVenues, userMemberships]);

  const currentMembership = useMemo(() => {
    if (!currentAccount || !currentVenue) return null;
    return (
      allMemberships.find(
        m => m.accountId === currentAccount.accountId && m.venueId === currentVenue.venueId && m.status === 'active'
      ) || null
    );
  }, [allMemberships, currentAccount, currentVenue]);

  // Security Logger helper
  const addSecurityLog = useCallback((log: Omit<AuditSecurityLog, 'id' | 'timestamp'>) => {
    const newLog: AuditSecurityLog = {
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
      timestamp: new Date().toISOString(),
      ...log
    };
    setAuditSecurityLogs(prev => [newLog, ...prev]);
  }, []);

  // 1. Request SMS Code
  const requestSmsCode = useCallback(async (rawPhone: string) => {
    const cleanDigits = rawPhone.replace(/\D/g, '');
    if (cleanDigits.length < 10) {
      return { success: false, code: '', message: 'Укажите полный 10-значный номер телефона РФ' };
    }

    const normPhone = normalizePhone(rawPhone);
    // Generate 4-digit code (e.g. 7788 or 1234)
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setPendingVerificationCode(code);
    setAuthPhoneInput(normPhone);

    // Trigger Mock SMS Toast
    setMockSmsToast({
      phone: normPhone,
      code: code,
      message: `Код подтверждения для входа в кабинет точки: ${code}`,
      timestamp: Date.now()
    });

    addSecurityLog({
      action: 'login_sms_success',
      actorName: normPhone,
      details: `Запрошен SMS-код для номера ${normPhone} (Mock-код: ${code})`
    });

    setAuthStep('code');
    return { success: true, code, message: 'SMS с кодом успешно отправлено' };
  }, [addSecurityLog]);

  // 2. Verify SMS Code
  const verifySmsCode = useCallback(async (enteredCode: string) => {
    // In demo mode we accept the generated code or universal master test code "0000" / "1234"
    const isValid = enteredCode === pendingVerificationCode || enteredCode === '0000' || enteredCode === '1234';

    if (!isValid) {
      addSecurityLog({
        action: 'login_sms_failed',
        actorName: authPhoneInput || 'Неизвестный',
        details: `Неверный ввод SMS-кода: введен «${enteredCode}»`
      });
      return { success: false, nextStep: 'code', message: 'Неверный код из SMS. Попробуйте еще раз или используйте код из уведомления.' };
    }

    // Lookup existing account or create new
    let account = allAccounts.find(a => normalizePhone(a.phone) === normalizePhone(authPhoneInput));
    let isBrandNew = false;

    if (!account) {
      isBrandNew = true;
      const newAcc: Account = {
        accountId: 'acc-' + Date.now(),
        phone: authPhoneInput,
        phoneVerified: true,
        firstName: '',
        status: 'active',
        lastLoginAt: new Date().toISOString(),
        createdAt: new Date().toISOString()
      };
      setAllAccounts(prev => [newAcc, ...prev]);
      account = newAcc;
    } else {
      // Update last login
      setAllAccounts(prev =>
        prev.map(a => (a.accountId === account!.accountId ? { ...a, lastLoginAt: new Date().toISOString(), phoneVerified: true } : a))
      );
    }

    setCurrentAccount(account);

    // If new user with no name, go to profile setup
    if (isBrandNew || !account.firstName) {
      setAuthStep('profile');
      return { success: true, nextStep: 'profile' };
    }

    // Check if account has any pending invites matching phone
    const matchingInvite = allInvites.find(
      inv => normalizePhone(inv.phone) === normalizePhone(authPhoneInput) && inv.status === 'pending'
    );

    if (matchingInvite) {
      setActiveInviteForAcceptance(matchingInvite);
      setAuthStep('accept_invite');
      return { success: true, nextStep: 'accept_invite' };
    }

    // Check available memberships
    const userMems = allMemberships.filter(m => m.accountId === account!.accountId && m.status === 'active');

    if (userMems.length === 0) {
      setAuthStep('no_access');
      return { success: true, nextStep: 'no_access' };
    }

    if (userMems.length === 1) {
      setCurrentVenueId(userMems[0].venueId);
      setIsAuthModalOpen(false);
      addSecurityLog({
        venueId: userMems[0].venueId,
        actorAccountId: account.accountId,
        actorName: account.firstName + (account.lastName ? ` ${account.lastName}` : ''),
        actorRole: ROLE_LABELS[userMems[0].role]?.label,
        action: 'login_sms_success',
        details: `Успешный вход в точку «${allVenues.find(v => v.venueId === userMems[0].venueId)?.brandName}»`
      });
      return { success: true, nextStep: 'phone' };
    }

    // Multiple venues -> show venue selector
    setAuthStep('venue_select');
    return { success: true, nextStep: 'venue_select' };
  }, [allAccounts, allInvites, allMemberships, allVenues, authPhoneInput, pendingVerificationCode, addSecurityLog]);

  // 3. Save initial profile (First Name / Last Name)
  const saveInitialProfile = useCallback((firstName: string, lastName?: string) => {
    if (!currentAccount) return;

    const trimmedFirst = firstName.trim() || 'Сотрудник';
    const trimmedLast = lastName?.trim();

    setAllAccounts(prev =>
      prev.map(a =>
        a.accountId === currentAccount.accountId
          ? { ...a, firstName: trimmedFirst, lastName: trimmedLast }
          : a
      )
    );

    setCurrentAccount(prev =>
      prev ? { ...prev, firstName: trimmedFirst, lastName: trimmedLast } : null
    );

    // Check invites
    const matchingInvite = allInvites.find(
      inv => normalizePhone(inv.phone) === normalizePhone(currentAccount.phone) && inv.status === 'pending'
    );

    if (matchingInvite) {
      setActiveInviteForAcceptance(matchingInvite);
      setAuthStep('accept_invite');
      return;
    }

    const userMems = allMemberships.filter(m => m.accountId === currentAccount.accountId && m.status === 'active');
    if (userMems.length === 0) {
      setAuthStep('no_access');
    } else if (userMems.length === 1) {
      setCurrentVenueId(userMems[0].venueId);
      setIsAuthModalOpen(false);
    } else {
      setAuthStep('venue_select');
    }
  }, [allInvites, allMemberships, currentAccount]);

  // 4. Select Venue
  const selectVenue = useCallback((venueId: string) => {
    setCurrentVenueId(venueId);
    setIsAuthModalOpen(false);

    const venueObj = allVenues.find(v => v.venueId === venueId);
    if (currentAccount && venueObj) {
      addSecurityLog({
        venueId,
        actorAccountId: currentAccount.accountId,
        actorName: currentAccount.firstName + (currentAccount.lastName ? ` ${currentAccount.lastName}` : ''),
        action: 'venue_switched',
        details: `Переключение на точку «${venueObj.brandName}»`
      });
    }
  }, [allVenues, currentAccount, addSecurityLog]);

  // 5. Accept Invite
  const acceptInvite = useCallback((inviteIdOrCode: string) => {
    if (!currentAccount) {
      return { success: false, message: 'Необходима авторизация' };
    }

    const cleanInput = inviteIdOrCode.trim().toUpperCase();
    const invite = allInvites.find(
      inv => (inv.inviteId === inviteIdOrCode || inv.code.toUpperCase() === cleanInput) && inv.status === 'pending'
    );

    if (!invite) {
      return { success: false, message: 'Приглашение не найдено, отозвано или истек срок действия' };
    }

    // Check if membership already exists
    const existing = allMemberships.find(
      m => m.accountId === currentAccount.accountId && m.venueId === invite.venueId
    );

    let newMem: VenueMembership;
    if (existing) {
      newMem = {
        ...existing,
        role: invite.role,
        permissions: invite.permissions || DEFAULT_ROLE_PERMISSIONS[invite.role],
        status: 'active',
        lastUsedAt: new Date().toISOString()
      };
      setAllMemberships(prev => prev.map(m => (m.membershipId === existing.membershipId ? newMem : m)));
    } else {
      newMem = {
        membershipId: 'mem-' + Date.now(),
        accountId: currentAccount.accountId,
        venueId: invite.venueId,
        role: invite.role,
        permissions: invite.permissions || DEFAULT_ROLE_PERMISSIONS[invite.role],
        status: 'active',
        invitedBy: invite.createdBy,
        invitedByName: invite.createdByName,
        createdAt: new Date().toISOString(),
        lastUsedAt: new Date().toISOString()
      };
      setAllMemberships(prev => [newMem, ...prev]);
    }

    // Mark invite accepted
    setAllInvites(prev =>
      prev.map(inv => (inv.inviteId === invite.inviteId ? { ...inv, status: 'accepted' } : inv))
    );

    setCurrentVenueId(invite.venueId);
    setActiveInviteForAcceptance(null);
    setIsAuthModalOpen(false);

    addSecurityLog({
      venueId: invite.venueId,
      actorAccountId: currentAccount.accountId,
      actorName: currentAccount.firstName + (currentAccount.lastName ? ` ${currentAccount.lastName}` : ''),
      actorRole: ROLE_LABELS[invite.role]?.label,
      action: 'invite_accepted',
      details: `Принято приглашение на роль «${ROLE_LABELS[invite.role]?.label}» в точке «${invite.venueName}»`
    });

    return { success: true, message: `Доступ успешно получен! Вы вошли как ${ROLE_LABELS[invite.role]?.label}.` };
  }, [allInvites, allMemberships, currentAccount, addSecurityLog]);

  // 6. Decline Invite
  const declineInvite = useCallback((inviteId: string) => {
    setAllInvites(prev =>
      prev.map(inv => (inv.inviteId === inviteId ? { ...inv, status: 'revoked' } : inv))
    );
    setActiveInviteForAcceptance(null);
    setAuthStep('no_access');
  }, []);

  // 7. Logout
  const logout = useCallback(() => {
    if (currentAccount && currentVenue) {
      addSecurityLog({
        venueId: currentVenue.venueId,
        actorAccountId: currentAccount.accountId,
        actorName: currentAccount.firstName + (currentAccount.lastName ? ` ${currentAccount.lastName}` : ''),
        action: 'login_sms_success',
        details: 'Выход из сессии учетной записи'
      });
    }
    setCurrentAccount(null);
    setAuthStep('phone');
    setAuthPhoneInput('');
    setIsAuthModalOpen(true);
  }, [currentAccount, currentVenue, addSecurityLog]);

  // Permission & RBAC helpers
  const hasPermission = useCallback((permission: PermissionKey): boolean => {
    if (!currentMembership) return false;
    if (currentMembership.role === 'owner') return true;
    return currentMembership.permissions.includes(permission);
  }, [currentMembership]);

  const canAccessRole = useCallback((allowedRoles: VenueRole[]): boolean => {
    if (!currentMembership) return false;
    return allowedRoles.includes(currentMembership.role);
  }, [currentMembership]);

  // Current Venue Staff list (combines membership + account details)
  const currentVenueStaff = useMemo(() => {
    if (!currentVenue) return [];
    return allMemberships
      .filter(m => m.venueId === currentVenue.venueId)
      .map(membership => {
        const account = allAccounts.find(a => a.accountId === membership.accountId) || {
          accountId: membership.accountId,
          phone: '+7 (999) 000-00-00',
          phoneVerified: true,
          firstName: 'Неизвестный',
          status: 'active' as const,
          lastLoginAt: membership.lastUsedAt,
          createdAt: membership.createdAt
        };
        return { membership, account };
      });
  }, [allAccounts, allMemberships, currentVenue]);

  const currentVenueInvites = useMemo(() => {
    if (!currentVenue) return [];
    return allInvites.filter(inv => inv.venueId === currentVenue.venueId);
  }, [allInvites, currentVenue]);

  // Staff Management Actions
  const inviteStaffMember = useCallback((params: {
    phone: string;
    firstName?: string;
    role: VenueRole;
    permissions?: PermissionKey[];
    stationId?: StationId;
  }) => {
    if (!currentVenue || !currentAccount) {
      return { success: false, invite: {} as VenueInvite, message: 'Нет активной точки' };
    }

    const normPhone = normalizePhone(params.phone);
    const code = 'INV-' + Math.floor(1000 + Math.random() * 9000);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const newInvite: VenueInvite = {
      inviteId: 'inv-' + Date.now(),
      venueId: currentVenue.venueId,
      venueName: currentVenue.brandName,
      venueAddress: currentVenue.address,
      phone: normPhone,
      firstName: params.firstName?.trim(),
      role: params.role,
      permissions: params.permissions || DEFAULT_ROLE_PERMISSIONS[params.role],
      code,
      createdBy: currentAccount.accountId,
      createdByName: currentAccount.firstName + (currentAccount.lastName ? ` ${currentAccount.lastName}` : ''),
      status: 'pending',
      expiresAt,
      createdAt: new Date().toISOString()
    };

    setAllInvites(prev => [newInvite, ...prev]);

    // Send Mock SMS notification for invite
    setMockSmsToast({
      phone: normPhone,
      code,
      message: `Вам выдан доступ в «${currentVenue.brandName}» на роль ${ROLE_LABELS[params.role]?.label}. Код приглашения: ${code}`,
      timestamp: Date.now()
    });

    addSecurityLog({
      venueId: currentVenue.venueId,
      actorAccountId: currentAccount.accountId,
      actorName: currentAccount.firstName + (currentAccount.lastName ? ` ${currentAccount.lastName}` : ''),
      actorRole: currentMembership ? ROLE_LABELS[currentMembership.role]?.label : 'Администратор',
      action: 'invite_created',
      targetUserName: `${params.firstName || 'Сотрудник'} (${normPhone})`,
      details: `Создано приглашение на роль «${ROLE_LABELS[params.role]?.label}» с кодом ${code}`
    });

    return {
      success: true,
      invite: newInvite,
      message: `Приглашение успешно создано! Код: ${code}. SMS отправлено на ${normPhone}.`
    };
  }, [currentAccount, currentMembership, currentVenue, addSecurityLog]);

  const updateStaffRole = useCallback((membershipId: string, role: VenueRole, permissions?: PermissionKey[]) => {
    const mem = allMemberships.find(m => m.membershipId === membershipId);
    if (!mem) return;

    const assignedPermissions = permissions || DEFAULT_ROLE_PERMISSIONS[role];

    setAllMemberships(prev =>
      prev.map(m =>
        m.membershipId === membershipId
          ? { ...m, role, permissions: assignedPermissions }
          : m
      )
    );

    const targetAcc = allAccounts.find(a => a.accountId === mem.accountId);
    addSecurityLog({
      venueId: mem.venueId,
      actorAccountId: currentAccount?.accountId,
      actorName: currentAccount ? `${currentAccount.firstName} ${currentAccount.lastName || ''}`.trim() : 'Администратор',
      action: 'role_changed',
      targetUserId: mem.accountId,
      targetUserName: targetAcc ? `${targetAcc.firstName} ${targetAcc.lastName || ''}`.trim() : 'Сотрудник',
      details: `Роль изменена на «${ROLE_LABELS[role]?.label}»`
    });
  }, [allAccounts, allMemberships, currentAccount, addSecurityLog]);

  const suspendStaffMembership = useCallback((membershipId: string) => {
    setAllMemberships(prev =>
      prev.map(m => (m.membershipId === membershipId ? { ...m, status: 'suspended' } : m))
    );
    const mem = allMemberships.find(m => m.membershipId === membershipId);
    if (mem) {
      addSecurityLog({
        venueId: mem.venueId,
        actorAccountId: currentAccount?.accountId,
        actorName: currentAccount ? `${currentAccount.firstName} ${currentAccount.lastName || ''}`.trim() : 'Администратор',
        action: 'membership_suspended',
        details: 'Доступ сотрудника временно заблокирован'
      });
    }
  }, [allMemberships, currentAccount, addSecurityLog]);

  const activateStaffMembership = useCallback((membershipId: string) => {
    setAllMemberships(prev =>
      prev.map(m => (m.membershipId === membershipId ? { ...m, status: 'active' } : m))
    );
    const mem = allMemberships.find(m => m.membershipId === membershipId);
    if (mem) {
      addSecurityLog({
        venueId: mem.venueId,
        actorAccountId: currentAccount?.accountId,
        actorName: currentAccount ? `${currentAccount.firstName} ${currentAccount.lastName || ''}`.trim() : 'Администратор',
        action: 'membership_activated',
        details: 'Доступ сотрудника возобновлен'
      });
    }
  }, [allMemberships, currentAccount, addSecurityLog]);

  const revokeStaffMembership = useCallback((membershipId: string) => {
    setAllMemberships(prev =>
      prev.map(m => (m.membershipId === membershipId ? { ...m, status: 'revoked' } : m))
    );
    const mem = allMemberships.find(m => m.membershipId === membershipId);
    if (mem) {
      addSecurityLog({
        venueId: mem.venueId,
        actorAccountId: currentAccount?.accountId,
        actorName: currentAccount ? `${currentAccount.firstName} ${currentAccount.lastName || ''}`.trim() : 'Администратор',
        action: 'membership_revoked',
        details: 'Доступ сотрудника к заведению полностью отозван'
      });
    }
  }, [allMemberships, currentAccount, addSecurityLog]);

  const resendStaffInvite = useCallback((inviteId: string) => {
    const invite = allInvites.find(i => i.inviteId === inviteId);
    if (!invite) return;

    setMockSmsToast({
      phone: invite.phone,
      code: invite.code,
      message: `Повторная отправка: доступ в «${invite.venueName}» на роль ${ROLE_LABELS[invite.role]?.label}. Код: ${invite.code}`,
      timestamp: Date.now()
    });

    addSecurityLog({
      venueId: invite.venueId,
      actorAccountId: currentAccount?.accountId,
      actorName: currentAccount ? `${currentAccount.firstName} ${currentAccount.lastName || ''}`.trim() : 'Администратор',
      action: 'invite_resent',
      targetUserName: `${invite.firstName || 'Сотрудник'} (${invite.phone})`,
      details: `Повторно отправлено SMS-приглашение (код ${invite.code})`
    });
  }, [allInvites, currentAccount, addSecurityLog]);

  const revokeInvite = useCallback((inviteId: string) => {
    setAllInvites(prev =>
      prev.map(i => (i.inviteId === inviteId ? { ...i, status: 'revoked' } : i))
    );
    const invite = allInvites.find(i => i.inviteId === inviteId);
    if (invite) {
      addSecurityLog({
        venueId: invite.venueId,
        actorAccountId: currentAccount?.accountId,
        actorName: currentAccount ? `${currentAccount.firstName} ${currentAccount.lastName || ''}`.trim() : 'Администратор',
        action: 'invite_revoked',
        details: `Приглашение ${invite.code} отозвано`
      });
    }
  }, [allInvites, currentAccount, addSecurityLog]);

  // Quick Persona Switcher (For 1-click testing by reviewer or developer)
  const quickSwitchPersona = useCallback((personaIdOrPhone: string) => {
    const acc = allAccounts.find(
      a => a.accountId === personaIdOrPhone || normalizePhone(a.phone) === normalizePhone(personaIdOrPhone)
    );

    if (acc) {
      setCurrentAccount(acc);
      // Find suitable venue for this account
      const mems = allMemberships.filter(m => m.accountId === acc.accountId && m.status === 'active');
      if (mems.length > 0) {
        setCurrentVenueId(mems[0].venueId);
      }
      setIsAuthModalOpen(false);
      setIsQuickPersonaModalOpen(false);

      addSecurityLog({
        venueId: mems[0]?.venueId || 'point-delta',
        actorAccountId: acc.accountId,
        actorName: `${acc.firstName} ${acc.lastName || ''}`.trim(),
        action: 'login_sms_success',
        details: `Быстрое переключение демо-персоны: ${acc.firstName} (${acc.phone})`
      });
    }
  }, [allAccounts, allMemberships, addSecurityLog]);

  return (
    <AuthContext.Provider
      value={{
        currentAccount,
        currentVenue,
        currentMembership,
        userMemberships,
        userVenues,
        allVenues,
        allAccounts,
        allMemberships,
        allInvites,
        auditSecurityLogs,

        isAuthModalOpen,
        setIsAuthModalOpen,
        authStep,
        setAuthStep,
        authPhoneInput,
        setAuthPhoneInput,
        pendingVerificationCode,
        activeInviteForAcceptance,
        setActiveInviteForAcceptance,

        mockSmsToast,
        clearMockSmsToast,

        requestSmsCode,
        verifySmsCode,
        saveInitialProfile,
        selectVenue,
        acceptInvite,
        declineInvite,
        logout,

        hasPermission,
        canAccessRole,

        currentVenueStaff,
        currentVenueInvites,
        inviteStaffMember,
        updateStaffRole,
        suspendStaffMembership,
        activateStaffMembership,
        revokeStaffMembership,
        resendStaffInvite,
        revokeInvite,

        quickSwitchPersona,
        isQuickPersonaModalOpen,
        setIsQuickPersonaModalOpen
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};

import React, { useState, useEffect, useRef } from 'react';
import { useAuth, AuthFlowStep } from '../../context/AuthContext';
import { ROLE_LABELS } from '../../data/mockAuthData';
import {
  Phone,
  KeyRound,
  User,
  Building2,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  X,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
  MailCheck,
  LogOut,
  RefreshCw
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    authStep,
    setAuthStep,
    authPhoneInput,
    setAuthPhoneInput,
    pendingVerificationCode,
    requestSmsCode,
    verifySmsCode,
    saveInitialProfile,
    selectVenue,
    acceptInvite,
    declineInvite,
    activeInviteForAcceptance,
    userVenues,
    currentAccount,
    allVenues,
    allMemberships
  } = useAuth();

  // Local form inputs
  const [formattedPhone, setFormattedPhone] = useState('');
  const [codeDigits, setCodeDigits] = useState(['', '', '', '']);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [inviteCodeInput, setInviteCodeInput] = useState('');
  
  // Timers and loading
  const [resendTimer, setResendTimer] = useState(60);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successNotice, setSuccessNotice] = useState('');

  const codeInputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null)
  ];

  // Auto phone formatting for Russia (+7 (XXX) XXX-XX-XX)
  const formatRussianPhone = (input: string): string => {
    const digits = input.replace(/\D/g, '');
    let cleanDigits = digits;
    if (cleanDigits.startsWith('7') || cleanDigits.startsWith('8')) {
      cleanDigits = cleanDigits.slice(1);
    }
    cleanDigits = cleanDigits.slice(0, 10);

    let result = '+7 ';
    if (cleanDigits.length > 0) {
      result += '(' + cleanDigits.slice(0, 3);
    }
    if (cleanDigits.length >= 3) {
      result += ') ' + cleanDigits.slice(3, 6);
    }
    if (cleanDigits.length >= 6) {
      result += '-' + cleanDigits.slice(6, 8);
    }
    if (cleanDigits.length >= 8) {
      result += '-' + cleanDigits.slice(8, 10);
    }
    return result;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const formatted = formatRussianPhone(val);
    setFormattedPhone(formatted);
    setAuthPhoneInput(formatted);
    setErrorMessage('');
  };

  // Quick fill phone helper
  const handleQuickSelectPhone = (phone: string) => {
    const formatted = formatRussianPhone(phone);
    setFormattedPhone(formatted);
    setAuthPhoneInput(formatted);
    setErrorMessage('');
  };

  // Timer countdown for resending code
  useEffect(() => {
    let timer: any;
    if (authStep === 'code' && resendTimer > 0) {
      timer = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [authStep, resendTimer]);

  // Request SMS Code Submission
  const handleRequestCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage('');
    const rawDigits = formattedPhone.replace(/\D/g, '');
    if (rawDigits.length < 11 && rawDigits.length !== 10) {
      setErrorMessage('Пожалуйста, введите корректный 10-значный номер телефона');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await requestSmsCode(formattedPhone);
      if (res.success) {
        setResendTimer(60);
        setCodeDigits(['', '', '', '']);
        setTimeout(() => codeInputRefs[0].current?.focus(), 100);
      } else {
        setErrorMessage(res.message || 'Ошибка отправки SMS');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Code Input
  const handleDigitChange = (index: number, val: string) => {
    const char = val.replace(/\D/g, '').slice(-1);
    const newDigits = [...codeDigits];
    newDigits[index] = char;
    setCodeDigits(newDigits);
    setErrorMessage('');

    if (char && index < 3) {
      codeInputRefs[index + 1].current?.focus();
    }

    // Auto submit when all 4 digits filled
    if (char && index === 3 && newDigits.every(d => d !== '')) {
      handleVerifyCode(newDigits.join(''));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !codeDigits[index] && index > 0) {
      codeInputRefs[index - 1].current?.focus();
    }
  };

  const handleVerifyCode = async (fullCode?: string) => {
    const codeToVerify = fullCode || codeDigits.join('');
    if (codeToVerify.length !== 4) {
      setErrorMessage('Введите 4-значный код из SMS');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    try {
      const res = await verifySmsCode(codeToVerify);
      if (!res.success) {
        setErrorMessage(res.message || 'Неверный проверочный код');
        setCodeDigits(['', '', '', '']);
        codeInputRefs[0].current?.focus();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Resend SMS code
  const handleResendCode = async () => {
    if (resendTimer > 0) return;
    setIsSubmitting(true);
    try {
      const res = await requestSmsCode(authPhoneInput);
      if (res.success) {
        setResendTimer(60);
        setCodeDigits(['', '', '', '']);
        setSuccessNotice('Новый SMS-код отправлен');
        setTimeout(() => setSuccessNotice(''), 3000);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Profile Save
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim()) {
      setErrorMessage('Укажите ваше имя для отображения в сменах');
      return;
    }
    saveInitialProfile(firstName, lastName);
  };

  // Invite Code Acceptance
  const handleAcceptManualInvite = () => {
    if (!inviteCodeInput.trim()) return;
    const res = acceptInvite(inviteCodeInput);
    if (!res.success) {
      setErrorMessage(res.message);
    } else {
      setSuccessNotice(res.message);
    }
  };

  if (!isAuthModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6 text-slate-900 dark:text-slate-100 relative overflow-hidden">
        
        {/* Subtle decorative glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button (only if user is already logged in or wants to dismiss) */}
        {currentAccount && (
          <button
            onClick={() => setIsAuthModalOpen(false)}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* ============================================================ */}
        {/* SCREEN 1: PHONE INPUT                                        */}
        {/* ============================================================ */}
        {authStep === 'phone' && (
          <div className="space-y-5 animate-in fade-in">
            {/* Header */}
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-orange-500/20 text-orange-600 dark:text-orange-400 mx-auto flex items-center justify-center font-black shadow-md shadow-orange-500/10">
                <Phone className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-black tracking-tight">Вход для сотрудников</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                Введите номер телефона для входа в кабинет заведения по одноразовому SMS-коду
              </p>
            </div>

            {/* Phone Form */}
            <form onSubmit={handleRequestCode} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Номер телефона (РФ)
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    placeholder="+7 (___) ___-__-__"
                    value={formattedPhone}
                    onChange={handlePhoneChange}
                    autoFocus
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-2xl px-4 py-3 text-base font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
                  />
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold">
                    🇷🇺
                  </div>
                </div>
              </div>

              {errorMessage && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting || formattedPhone.replace(/\D/g, '').length < 11}
                className="w-full py-3.5 rounded-2xl bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white font-black text-sm transition shadow-lg shadow-orange-600/20 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Получить SMS-код</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Pre-filled Personas Chips */}
            <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Быстрый выбор тестового номера:</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-left">
                <button
                  type="button"
                  onClick={() => handleQuickSelectPhone('+7 (916) 111-22-33')}
                  className="p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-orange-400 text-left transition"
                >
                  <div className="text-[11px] font-bold truncate">👑 Алексей (Владелец)</div>
                  <div className="text-[10px] text-slate-400 font-mono">+7 (916) 111-22-33</div>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickSelectPhone('+7 (926) 222-33-44')}
                  className="p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-orange-400 text-left transition"
                >
                  <div className="text-[11px] font-bold truncate">☕ Дамир (Бариста)</div>
                  <div className="text-[10px] text-slate-400 font-mono">+7 (926) 222-33-44</div>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickSelectPhone('+7 (999) 000-11-22')}
                  className="p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-orange-400 text-left transition"
                >
                  <div className="text-[11px] font-bold truncate">🆕 Без точек (Пустой)</div>
                  <div className="text-[10px] text-slate-400 font-mono">+7 (999) 000-11-22</div>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickSelectPhone('+7 (999) 888-00-11')}
                  className="p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-orange-400 text-left transition"
                >
                  <div className="text-[11px] font-bold truncate">✉️ С инвайтом (Анна)</div>
                  <div className="text-[10px] text-slate-400 font-mono">+7 (999) 888-00-11</div>
                </button>
              </div>
            </div>

            {/* Legal terms note */}
            <p className="text-[10px] text-center text-slate-400 leading-relaxed">
              Нажимая кнопку, вы подтверждаете согласие с правилами сервиса и обработкой персональных данных.
            </p>
          </div>
        )}

        {/* ============================================================ */}
        {/* SCREEN 2: SMS CODE CONFIRMATION                              */}
        {/* ============================================================ */}
        {authStep === 'code' && (
          <div className="space-y-5 animate-in fade-in">
            {/* Header */}
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center font-black shadow-md shadow-amber-500/10">
                <KeyRound className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-black tracking-tight">Подтверждение SMS</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Код отправлен на номер <b className="text-slate-900 dark:text-white font-mono">{authPhoneInput}</b>
              </p>
            </div>

            {/* 4 Digit Boxes */}
            <div className="space-y-4">
              <div className="flex justify-center gap-2.5 sm:gap-3">
                {codeDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={codeInputRefs[idx]}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleDigitChange(idx, e.target.value)}
                    onKeyDown={e => handleKeyDown(idx, e)}
                    className="w-12 h-14 sm:w-14 sm:h-16 text-center text-2xl font-black bg-slate-50 dark:bg-slate-950 border-2 border-slate-300 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/30 transition"
                  />
                ))}
              </div>

              {/* Demo Hint Box */}
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 flex-shrink-0 text-amber-500" />
                  <span>Код из Mock SMS: <b className="font-mono">{pendingVerificationCode || '0000'}</b></span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const code = pendingVerificationCode || '0000';
                    setCodeDigits(code.split(''));
                    handleVerifyCode(code);
                  }}
                  className="px-2 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[10px] transition"
                >
                  Вставить
                </button>
              </div>

              {errorMessage && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {successNotice && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{successNotice}</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => handleVerifyCode()}
                disabled={isSubmitting || codeDigits.some(d => d === '')}
                className="w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black text-sm transition shadow-lg shadow-amber-500/20 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <span>Подтвердить вход</span>
                )}
              </button>
            </div>

            {/* Bottom Actions: Resend timer & Change phone */}
            <div className="space-y-2 pt-2 text-center text-xs">
              <div>
                {resendTimer > 0 ? (
                  <span className="text-slate-400 flex items-center justify-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Повторно запросить код через {resendTimer} сек.</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendCode}
                    className="text-orange-600 dark:text-orange-400 font-bold hover:underline"
                  >
                    Отправить SMS-код повторно
                  </button>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => {
                    setAuthStep('phone');
                    setErrorMessage('');
                  }}
                  className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition"
                >
                  ← Изменить номер телефона
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* SCREEN 3: PRIMARY PROFILE SETUP                              */}
        {/* ============================================================ */}
        {authStep === 'profile' && (
          <div className="space-y-5 animate-in fade-in">
            {/* Header */}
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center font-black shadow-md shadow-emerald-500/10">
                <User className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-black tracking-tight">Первичный профиль</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Укажите, как вас зовут, чтобы коллеги видели ваше имя в сменах и на KDS
              </p>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Имя <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Например, Алексей"
                  value={firstName}
                  onChange={e => setFirstName(e.target.value)}
                  autoFocus
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Фамилия (необязательно)
                </label>
                <input
                  type="text"
                  placeholder="Например, Смирнов"
                  value={lastName}
                  onChange={e => setLastName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {errorMessage && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm transition shadow-lg shadow-emerald-600/20 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Продолжить</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* ============================================================ */}
        {/* SCREEN 4: VENUE SELECTOR (MULTI-VENUE)                       */}
        {/* ============================================================ */}
        {authStep === 'venue_select' && (
          <div className="space-y-5 animate-in fade-in">
            {/* Header */}
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-orange-500/20 text-orange-600 dark:text-orange-400 mx-auto flex items-center justify-center font-black shadow-md shadow-orange-500/10">
                <Building2 className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-black tracking-tight">Выберите точку</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                У вашего аккаунта есть доступ к нескольким заведениям сети
              </p>
            </div>

            {/* List of Available Venues */}
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {userVenues.map(venue => {
                const mem = allMemberships.find(
                  m => m.accountId === currentAccount?.accountId && m.venueId === venue.venueId && m.status === 'active'
                );
                const roleMeta = mem ? ROLE_LABELS[mem.role] : null;

                return (
                  <button
                    key={venue.venueId}
                    type="button"
                    onClick={() => selectVenue(venue.venueId)}
                    className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-orange-500 dark:hover:border-orange-500 text-left transition flex items-center justify-between gap-3 group"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="font-bold text-sm text-slate-900 dark:text-white truncate group-hover:text-orange-600 transition">
                        {venue.brandName}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {venue.address}
                      </div>
                      {roleMeta && (
                        <div className="pt-0.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${roleMeta.badgeColor}`}>
                            {roleMeta.icon} {roleMeta.label}
                          </span>
                        </div>
                      )}
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-orange-500 group-hover:translate-x-1 transition flex-shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* SCREEN 5: NO ACCESS EMPTY STATE                              */}
        {/* ============================================================ */}
        {authStep === 'no_access' && (
          <div className="space-y-5 animate-in fade-in">
            {/* Header */}
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 mx-auto flex items-center justify-center font-black">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-black tracking-tight">Доступ еще не выдан</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Ваш номер <b className="text-slate-900 dark:text-white">{authPhoneInput}</b> подтвержден, но заведение пока не привязало ваш аккаунт.
              </p>
            </div>

            {/* Invite Code Input Box */}
            <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Есть код приглашения от управляющего?
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Например: INV-7734"
                  value={inviteCodeInput}
                  onChange={e => {
                    setInviteCodeInput(e.target.value.toUpperCase());
                    setErrorMessage('');
                  }}
                  className="flex-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-mono font-bold uppercase placeholder:normal-case"
                />
                <button
                  type="button"
                  onClick={handleAcceptManualInvite}
                  disabled={!inviteCodeInput.trim()}
                  className="px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white font-bold text-xs transition"
                >
                  Применить
                </button>
              </div>

              {errorMessage && (
                <div className="text-[11px] text-red-500 font-medium">
                  {errorMessage}
                </div>
              )}
            </div>

            {/* Info notice */}
            <div className="p-3.5 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-800 dark:text-blue-300 text-xs space-y-1">
              <div className="font-bold">Как получить доступ?</div>
              <p className="text-[11px] text-blue-700 dark:text-blue-400 leading-relaxed">
                Обратитесь к владельцу или управляющему кофейни. Администратор добавит ваш номер в разделе «Сотрудники» и выдаст соответствующую роль.
              </p>
            </div>

            {/* Actions */}
            <div className="space-y-2 pt-1 text-center">
              <button
                type="button"
                onClick={() => {
                  setInviteCodeInput('INV-7734');
                  acceptInvite('INV-7734');
                }}
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 transition flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Применить демо-инвайт (INV-7734)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthStep('phone');
                  setFormattedPhone('');
                }}
                className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition"
              >
                Войти под другим номером
              </button>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* SCREEN 6: ACCEPT INVITE                                      */}
        {/* ============================================================ */}
        {authStep === 'accept_invite' && activeInviteForAcceptance && (
          <div className="space-y-5 animate-in fade-in">
            {/* Header */}
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center font-black shadow-md shadow-amber-500/10">
                <MailCheck className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-black tracking-tight">Приглашение в точку</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Вам предоставлен доступ к кабинету заведения
              </p>
            </div>

            {/* Invite Details Card */}
            <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
              <div>
                <span className="text-slate-500">Заведение: </span>
                <b className="text-sm text-slate-900 dark:text-white block">{activeInviteForAcceptance.venueName}</b>
                <span className="text-[11px] text-slate-500">{activeInviteForAcceptance.venueAddress}</span>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-slate-500 block">Назначаемая роль:</span>
                  <span className={`inline-block mt-0.5 px-2 py-0.5 rounded text-xs font-bold ${ROLE_LABELS[activeInviteForAcceptance.role]?.badgeColor}`}>
                    {ROLE_LABELS[activeInviteForAcceptance.role]?.icon} {ROLE_LABELS[activeInviteForAcceptance.role]?.label}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 block">Кто пригласил:</span>
                  <b>{activeInviteForAcceptance.createdByName}</b>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
                Код приглашения: <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{activeInviteForAcceptance.code}</span>
              </div>
            </div>

            {/* Accept & Decline Buttons */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => acceptInvite(activeInviteForAcceptance.inviteId)}
                className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm transition shadow-lg shadow-emerald-600/20 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Принять доступ к заведению</span>
              </button>

              <button
                type="button"
                onClick={() => declineInvite(activeInviteForAcceptance.inviteId)}
                className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-red-500 text-xs font-bold transition"
              >
                Отклонить приглашение
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

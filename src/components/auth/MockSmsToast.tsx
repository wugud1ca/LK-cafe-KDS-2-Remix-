import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { MessageSquare, Copy, Check, X, ShieldAlert, Sparkles } from 'lucide-react';

export const MockSmsToast: React.FC = () => {
  const { mockSmsToast, clearMockSmsToast, authStep, verifySmsCode } = useAuth();
  const [copied, setCopied] = useState(false);
  const [isApplying, setIsApplying] = useState(false);

  useEffect(() => {
    if (mockSmsToast) {
      setCopied(false);
    }
  }, [mockSmsToast]);

  if (!mockSmsToast) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(mockSmsToast.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAutoFillAndSubmit = async () => {
    setIsApplying(true);
    try {
      if (authStep === 'code') {
        await verifySmsCode(mockSmsToast.code);
      } else {
        handleCopy();
      }
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-lg animate-in slide-in-from-top duration-300 pointer-events-auto">
      <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-2xl border-2 border-amber-500/80 shadow-amber-500/20 backdrop-blur-md space-y-2.5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-xs uppercase tracking-wide text-amber-400">Mock SMS Gateway</span>
                <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  Demo Sandbox
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Получатель: <b className="text-slate-200">{mockSmsToast.phone}</b>
              </div>
            </div>
          </div>

          <button
            onClick={clearMockSmsToast}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            title="Закрыть уведомление"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Message body */}
        <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-800 text-xs font-mono text-slate-200 flex items-center justify-between gap-3">
          <div className="truncate flex-1">
            {mockSmsToast.message}
          </div>
          <div className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/50 text-amber-300 font-black text-sm tracking-wider flex-shrink-0">
            {mockSmsToast.code}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center justify-between pt-1 gap-2">
          <div className="text-[10px] text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>В тестовом режиме реальные SMS не тарифицируются</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 hover:text-white transition flex items-center gap-1"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Скопирован' : 'Копировать'}</span>
            </button>

            {authStep === 'code' && (
              <button
                onClick={handleAutoFillAndSubmit}
                disabled={isApplying}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition active:scale-95 flex items-center gap-1 shadow-md shadow-amber-500/20"
              >
                <span>Подставить код</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

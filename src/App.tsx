/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CafeProvider, useCafe } from './context/CafeContext';
import { AuthProvider } from './context/AuthContext';
import { Header } from './components/common/Header';
import { OwnerDashboard } from './components/owner/OwnerDashboard';
import { KDSStationScreen } from './components/kds/KDSStationScreen';
import { ExpeditorScreen } from './components/expeditor/ExpeditorScreen';
import { ClientApp } from './components/client/ClientApp';
import { AuthModal } from './components/auth/AuthModal';
import { MockSmsToast } from './components/auth/MockSmsToast';
import { QuickPersonaSwitcher } from './components/auth/QuickPersonaSwitcher';

const AppContent: React.FC = () => {
  const { currentRole } = useCafe();
  const [clientTableId, setClientTableId] = useState<string>('tbl-1');

  const handleOpenClientForTable = (tableId: string) => {
    setClientTableId(tableId);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-orange-500 selection:text-white transition-colors duration-200">
      {/* Real-time SMS Toast Simulator */}
      <MockSmsToast />

      {/* Header with Multi-venue & Role Switcher */}
      <Header />

      {/* Main Content Body based on active role */}
      <main className="flex-1">
        {currentRole === 'client' ? (
          <ClientApp initialTableId={clientTableId} />
        ) : currentRole === 'cook' ? (
          <KDSStationScreen />
        ) : currentRole === 'waiter' ? (
          <ExpeditorScreen />
        ) : (
          <OwnerDashboard onOpenClientForTable={handleOpenClientForTable} />
        )}
      </main>

      {/* Global Auth Modals and Demo Switcher */}
      <AuthModal />
      <QuickPersonaSwitcher />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <CafeProvider>
        <AppContent />
      </CafeProvider>
    </AuthProvider>
  );
}

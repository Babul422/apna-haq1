import React from 'react';
import { ActionModals } from './components/ActionModals';
import { AuthModal } from './components/AuthModal';
import { DesktopShell } from './components/DesktopShell';
import { ApnaHaqProvider, useApnaHaq } from './context/ApnaHaqContext';
import { DailyWorkRecordsScreen } from './screens/DailyWorkRecordsScreen';
import { EmployerDashboardScreen } from './screens/EmployerDashboardScreen';
import { MutualAgreementScreen } from './screens/MutualAgreementScreen';
import { PaymentsScreen } from './screens/PaymentsScreen';
import { VoiceExperienceScreen } from './screens/VoiceExperienceScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { WorkerDashboardScreen } from './screens/WorkerDashboardScreen';

function ApnaHaqRouter() {
  const { screen } = useApnaHaq();

  const renderScreen = () => {
    switch (screen) {
      case 'welcome':
        return <WelcomeScreen />;
      case 'worker-dashboard':
        return <WorkerDashboardScreen />;
      case 'employer-dashboard':
        return <EmployerDashboardScreen />;
      case 'work-records':
        return <DailyWorkRecordsScreen />;
      case 'payments':
        return <PaymentsScreen />;
      case 'agreement':
        return <MutualAgreementScreen />;
      case 'voice':
        return <VoiceExperienceScreen />;
      default:
        return <WelcomeScreen />;
    }
  };

  return (
    <DesktopShell>
      {renderScreen()}
      <ActionModals />
      <AuthModal />
    </DesktopShell>
  );
}

export default function App() {
  return (
    <ApnaHaqProvider>
      <ApnaHaqRouter />
    </ApnaHaqProvider>
  );
}

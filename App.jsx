import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import MobileFrame from './components/MobileFrame';
import Dashboard from './components/Dashboard';
import RoutineList from './components/RoutineList';
import HydrationTracker from './components/HydrationTracker';
import Tools from './components/Tools';
import NotificationCenter from './components/NotificationCenter';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard, routines, hydrate, tools

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard setActiveTab={setActiveTab} />;
      case 'routines':
        return <RoutineList />;
      case 'hydrate':
        return <HydrationTracker />;
      case 'tools':
        return <Tools />;
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  return (
    <AppProvider>
      <MobileFrame activeTab={activeTab} setActiveTab={setActiveTab}>
        {/* Floating toast notifications */}
        <NotificationCenter />
        
        {/* Tab pages */}
        {renderContent()}
      </MobileFrame>
    </AppProvider>
  );
}

export default App;

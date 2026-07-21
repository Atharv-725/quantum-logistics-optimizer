import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import HowItWorks from './components/HowItWorks';
import Comparison from './components/Comparison';
import DashboardPreview from './components/DashboardPreview';
import Testimonials from './components/Testimonials';
import FAQ from './components/FAQ';
import Footer from './components/Footer';

// Dashboard components
import Sidebar from './components/dashboard/Sidebar';
import TopNavbar from './components/dashboard/TopNavbar';
import DashboardHome from './components/dashboard/DashboardHome';
import CircuitVisualizer from './components/dashboard/CircuitVisualizer';
import { SettingsView } from './components/dashboard/OtherViews';
import GraphEditor from './components/dashboard/GraphEditor';
import SimulationView from './components/dashboard/SimulationView';
import AnalyticsView from './components/dashboard/AnalyticsView';
import ReportsView from './components/dashboard/ReportsView';
import { api } from './utils/api';

function App() {
  const [view, setView] = useState('landing'); // 'landing' | 'dashboard'
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    // Sync with FastAPI backend auth tokens
    api.ensureAuth();
  }, []);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardHome setActiveTab={setActiveTab} />;
      case 'optimizer':
        return <DashboardPreview />;
      case 'builder':
        return <GraphEditor />;
      case 'circuit':
        return <CircuitVisualizer />;
      case 'simulation':
        return <SimulationView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'reports':
        return <ReportsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardHome setActiveTab={setActiveTab} />;
    }
  };

  if (view === 'dashboard') {
    return (
      <div className="db-container">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onExit={() => setView('landing')} />
        <div className="db-content">
          <TopNavbar activeTab={activeTab} />
          <div style={{ flex: 1 }}>
            {renderTabContent()}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Navbar onLaunchConsole={() => setView('dashboard')} />
      <main>
        <Hero onLaunchConsole={() => setView('dashboard')} />
        <Features />
        <HowItWorks />
        <Comparison />
        <DashboardPreview />
        <Testimonials />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}

export default App;

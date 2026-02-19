import { useState } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { AnalyticsDashboard } from './views/AnalyticsDashboard';
import './App.css';

type NavTab = 'Spot' | 'Perp' | 'Liquidity' | 'Portfolio' | 'Analytics' | 'Help' | 'Logs';

export default function App() {
  const [activeNav, setActiveNav] = useState<NavTab>('Analytics');

  return (
    <div className="app">
      <Header activeNav={activeNav} onNavChange={setActiveNav} />
      <main className="main">
        {activeNav === 'Analytics' && <AnalyticsDashboard />}
        {activeNav !== 'Analytics' && (
          <div className="placeholder-content">
            <p>{activeNav} — Connect wallet to view.</p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

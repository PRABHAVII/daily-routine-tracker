import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Home, CheckSquare, Droplet, Clock, Volume2, VolumeX, Flame } from 'lucide-react';

const MobileFrame = ({ children, activeTab, setActiveTab }) => {
  const { streak, soundEnabled, setSoundEnabled } = useApp();
  const [time, setTime] = useState('');

  // Update simulated status bar clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mobile-wrapper">
      {/* Simulated Device Notch */}
      <div className="mobile-notch"></div>
      
      <div className="mobile-screen">
        {/* Device Status Bar */}
        <div className="flex-between" style={{ padding: '16px 20px 8px', fontSize: '12px', fontWeight: '600', color: 'rgba(46, 16, 101, 0.7)', zIndex: 10 }}>
          <span>{time}</span>
          <div className="flex-row-center gap-sm">
            <button 
              onClick={() => setSoundEnabled(!soundEnabled)}
              style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            >
              {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} style={{ color: 'var(--danger)' }} />}
            </button>
            <div className="flex-row-center gap-sm" style={{ opacity: 0.8 }}>
              <span>LTE</span>
              <div style={{ width: '18px', height: '10px', border: '1.5px solid rgba(46, 16, 101, 0.7)', borderRadius: '3px', position: 'relative', display: 'flex', padding: '1px' }}>
                <div style={{ flex: 1, background: 'rgba(46, 16, 101, 0.8)', borderRadius: '1px' }}></div>
                <div style={{ width: '1.5px', height: '4px', background: 'rgba(46, 16, 101, 0.7)', position: 'absolute', right: '-3px', top: '1.5px', borderTopRightRadius: '1px', borderBottomRightRadius: '1px' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Top Header */}
        <header className="flex-between" style={{ padding: '8px 20px 14px', borderBottom: '1px solid var(--border-light)', zIndex: 10 }}>
          <div className="flex-row-center gap-sm">
            <span style={{ fontSize: '24px', fontWeight: '800', fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, var(--text-primary) 40%, var(--text-secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              BetterMe
            </span>
          </div>
          
          {streak > 0 ? (
            <div className="flex-row-center gap-sm glass-panel animate-float-fire" style={{ padding: '5px 12px', borderRadius: '20px', border: '1px solid rgba(245, 158, 11, 0.25)', background: 'rgba(245, 158, 11, 0.08)' }}>
              <Flame size={16} fill="var(--streak)" color="var(--streak)" />
              <span style={{ color: 'var(--streak)', fontWeight: '700', fontSize: '13px' }}>{streak} Day Streak</span>
            </div>
          ) : (
            <div className="flex-row-center gap-sm glass-panel" style={{ padding: '5px 12px', borderRadius: '20px', color: 'var(--text-muted)' }}>
              <Flame size={15} />
              <span style={{ fontSize: '12px', fontWeight: '600' }}>Start Streak</span>
            </div>
          )}
        </header>

        {/* Scrollable Page Body */}
        <main style={{ flex: 1, overflowY: 'auto', padding: '16px 20px 80px', position: 'relative' }}>
          {children}
        </main>

        {/* Tab Navigation Bar */}
        <nav className="glass-panel" style={{ position: 'absolute', bottom: '0', left: '0', right: '0', borderTop: '1px solid var(--border-light)', borderBottomLeftRadius: '40px', borderBottomRightRadius: '40px', padding: '10px 16px 20px', display: 'flex', justifyContent: 'space-around', alignItems: 'center', zIndex: 20 }}>
          <button 
            className={`flex-row-center ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
            style={navBtnStyle(activeTab === 'dashboard')}
          >
            <Home size={20} />
            {activeTab === 'dashboard' && <span style={{ fontSize: '12px', fontWeight: '600' }}>Home</span>}
          </button>

          <button 
            className={`flex-row-center ${activeTab === 'routines' ? 'active' : ''}`}
            onClick={() => setActiveTab('routines')}
            style={navBtnStyle(activeTab === 'routines')}
          >
            <CheckSquare size={20} />
            {activeTab === 'routines' && <span style={{ fontSize: '12px', fontWeight: '600' }}>Routines</span>}
          </button>

          <button 
            className={`flex-row-center ${activeTab === 'hydrate' ? 'active' : ''}`}
            onClick={() => setActiveTab('hydrate')}
            style={navBtnStyle(activeTab === 'hydrate', 'water')}
          >
            <Droplet size={20} />
            {activeTab === 'hydrate' && <span style={{ fontSize: '12px', fontWeight: '600' }}>Hydrate</span>}
          </button>

          <button 
            className={`flex-row-center ${activeTab === 'tools' ? 'active' : ''}`}
            onClick={() => setActiveTab('tools')}
            style={navBtnStyle(activeTab === 'tools', 'sleep')}
          >
            <Clock size={20} />
            {activeTab === 'tools' && <span style={{ fontSize: '12px', fontWeight: '600' }}>Tools</span>}
          </button>
        </nav>
      </div>
    </div>
  );
};

const navBtnStyle = (isActive, colorType = 'primary') => {
  const colorMap = {
    primary: 'var(--primary)',
    water: 'var(--water)',
    sleep: 'var(--sleep)',
  };
  const activeColor = colorMap[colorType];

  return {
    background: isActive ? `rgba(${colorType === 'primary' ? '139,92,246' : colorType === 'water' ? '14,165,233' : '167,139,250'}, 0.12)` : 'transparent',
    border: 'none',
    color: isActive ? activeColor : 'var(--text-secondary)',
    padding: '8px 12px',
    borderRadius: '20px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
  };
};

export default MobileFrame;

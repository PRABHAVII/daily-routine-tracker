import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Moon, Bell, Sparkles, AlertTriangle } from 'lucide-react';

const SleepReminder = () => {
  const { sleepTime, updateSleepTimeSetting, addNotification } = useApp();
  const [countdown, setCountdown] = useState('');
  const [isSleepSimulated, setIsSleepSimulated] = useState(false);

  // Time conversion helper
  const timeToMinutes = (t) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };

  // Live countdown to sleep time
  useEffect(() => {
    const calcCountdown = () => {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const sleepMinutes = timeToMinutes(sleepTime);
      
      let diff = sleepMinutes - currentMinutes;
      if (diff < 0) {
        diff += 24 * 60; // Rollover to next day
      }

      if (diff === 0) {
        return 'Bedtime now! Sleep well 💤';
      }
      
      const hours = Math.floor(diff / 60);
      const mins = diff % 60;
      
      return `${hours}h ${mins}m remaining`;
    };

    setCountdown(calcCountdown());
    const interval = setInterval(() => {
      setCountdown(calcCountdown());
      
      // Bedtime 5-minute warning check
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const sleepMinutes = timeToMinutes(sleepTime);
      const seconds = now.getSeconds();
      
      // Trigger exactly at 5 mins before, in the first 2 seconds of that minute to avoid duplicates
      if (sleepMinutes - currentMinutes === 5 && seconds < 2) {
        addNotification(
          'Twilight Reminder 🌙', 
          `Bedtime in 5 minutes (${sleepTime}). Wind down, turn off screens!`, 
          'sleep'
        );
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [sleepTime]);

  const handleSimulate = () => {
    setIsSleepSimulated(true);
    addNotification(
      'Sleep Warning (Test) 🌙',
      `Your scheduled sleep time is in 5 minutes! Unwind your eyes.`,
      'sleep'
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      
      {/* Visual Clock Header */}
      <div className="glass-panel" style={{ padding: '20px', textAlign: 'center', background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.08) 0%, rgba(15, 23, 42, 0.7) 100%)', border: '1px solid rgba(168, 85, 247, 0.2)' }}>
        <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(168, 85, 247, 0.2)', display: 'flex', alignItems: 'center', justify: 'center', margin: '0 auto 12px', color: 'var(--sleep)' }}>
          <Moon size={28} className="animate-pulse-glow" />
        </div>
        <h3 style={{ fontSize: '18px', fontWeight: '700', fontFamily: 'var(--font-display)' }}>Bedtime Routine</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '3px' }}>
          Configured sleep time: <strong>{sleepTime}</strong>
        </p>
        
        {/* Countdown */}
        <div style={{ margin: '14px 0 6px' }}>
          <span style={{ background: 'rgba(168, 85, 247, 0.15)', color: '#d8b4fe', padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: '700', letterSpacing: '0.02em', border: '1px solid rgba(168, 85, 247, 0.25)' }}>
            ⏳ {countdown}
          </span>
        </div>
      </div>

      {/* Configuration Input Slider */}
      <div className="glass-panel" style={{ padding: '16px' }}>
        <div className="flex-between" style={{ marginBottom: '12px' }}>
          <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)' }}>Set Sleep Target</span>
          <span style={{ fontSize: '15px', fontWeight: '700', color: 'var(--sleep)' }}>🕒 {sleepTime}</span>
        </div>
        
        <input 
          type="time" 
          value={sleepTime} 
          onChange={(e) => updateSleepTimeSetting(e.target.value)}
          className="input-field"
          style={{ cursor: 'pointer' }}
        />
        
        <div className="flex-row-center gap-sm" style={{ marginTop: '12px', color: 'var(--text-muted)', fontSize: '11px' }}>
          <Bell size={13} />
          <span>We'll trigger a notification 5 minutes before this bedtime.</span>
        </div>
      </div>

      {/* Simulator buttons */}
      <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <h4 style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)' }}>Test Alarm System</h4>
        <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
          Instantly simulate a 5-minute pre-bedtime notification warning to preview the twilight glass chime.
        </p>
        
        <button 
          onClick={handleSimulate}
          className="btn-primary"
          style={{ background: 'linear-gradient(135deg, var(--sleep), #7c3aed)', border: 'none', padding: '10px', fontSize: '12px', borderRadius: '10px' }}
        >
          Simulate Sleep Warning
        </button>

        {isSleepSimulated && (
          <div 
            className="glass-panel" 
            style={{ 
              padding: '12px', 
              background: 'rgba(168, 85, 247, 0.05)', 
              borderColor: 'rgba(168, 85, 247, 0.2)', 
              display: 'flex', 
              gap: '10px', 
              alignItems: 'center', 
              animation: 'popIn 0.3s ease',
              marginTop: '4px' 
            }}
          >
            <AlertTriangle size={16} color="var(--sleep)" />
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-primary)' }}>Wind Down Alert triggered!</p>
              <p style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Close BetterMe, turn off blue lights, and prepare for bed.</p>
            </div>
            <button 
              onClick={() => setIsSleepSimulated(false)}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '11px', cursor: 'pointer' }}
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

    </div>
  );
};

export default SleepReminder;

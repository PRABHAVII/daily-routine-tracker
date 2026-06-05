import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Play, Pause, RotateCcw, Award, Check } from 'lucide-react';

const FocusTimer = () => {
  const { addNotification, playAlertSound } = useApp();
  
  // Timer modes configuration (in seconds)
  const modes = {
    work: 25 * 60,
    short: 5 * 60,
    long: 15 * 60
  };

  const [mode, setMode] = useState('work'); // work, short, long
  const [duration, setDuration] = useState(modes.work);
  const [timeLeft, setTimeLeft] = useState(modes.work);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);

  const timerRef = useRef(null);

  // Sync mode changes to update duration
  const changeMode = (newMode) => {
    setIsRunning(false);
    setMode(newMode);
    setDuration(modes[newMode]);
    setTimeLeft(modes[newMode]);
  };

  // Run countdown loop
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setIsRunning(false);
            
            // Timer complete actions
            playAlertSound('success');
            if (mode === 'work') {
              setSessionsCompleted(s => s + 1);
              addNotification(
                'Focus Session Complete! 🎯', 
                'Incredible work. Time to rest and take a 5-minute break.', 
                'success'
              );
              changeMode('short');
            } else {
              addNotification(
                'Break Complete! ⏳', 
                'Ready to get back to productivity? Start a new session!', 
                'info'
              );
              changeMode('work');
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }

    return () => clearInterval(timerRef.current);
  }, [isRunning, mode]);

  // Reset current timer duration
  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(duration);
  };

  // Formatter: mm:ss
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Dash offset calculations for SVG radial progress
  const dashOffset = 502 * (1 - timeLeft / duration);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
      
      {/* Selector Tabs */}
      <div style={{ display: 'flex', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-light)', borderRadius: '12px', padding: '4px', width: '100%' }}>
        {[
          { id: 'work', label: 'Focus' },
          { id: 'short', label: 'Short Break' },
          { id: 'long', label: 'Long Break' }
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => changeMode(item.id)}
            style={{
              flex: 1,
              background: mode === item.id ? 'var(--bg-card-hover)' : 'transparent',
              border: 'none',
              color: mode === item.id ? 'var(--primary)' : 'var(--text-secondary)',
              padding: '6px 0',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '12px',
              transition: 'all 0.2s',
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Circle Countdown Display */}
      <div 
        className="timer-circle"
        style={{ '--timer-dashoffset': dashOffset, margin: '12px 0' }}
      >
        <svg className="timer-svg" viewBox="0 0 176 176">
          <circle cx="88" cy="88" r="80" className="timer-bg-circle" />
          <circle cx="88" cy="88" r="80" className="timer-progress-circle" />
        </svg>
        
        <div style={{ textAlign: 'center', zIndex: 2 }}>
          <div className="timer-value">{formatTime(timeLeft)}</div>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '700' }}>
            {mode === 'work' ? 'stay focused' : 'unwind'}
          </span>
        </div>
      </div>

      {/* Play/Pause/Reset Controls */}
      <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
        <button 
          onClick={handleReset}
          className="btn-icon"
          style={{ width: '46px', height: '46px', borderRadius: '50%' }}
          title="Reset Timer"
        >
          <RotateCcw size={18} />
        </button>

        <button 
          onClick={() => setIsRunning(!isRunning)}
          className="btn-primary"
          style={{ 
            width: '64px', 
            height: '64px', 
            borderRadius: '50%', 
            padding: 0, 
            boxShadow: isRunning ? 'none' : 'var(--shadow-glow-primary)',
            background: isRunning ? 'var(--danger)' : 'var(--primary)'
          }}
        >
          {isRunning ? <Pause size={24} /> : <Play size={24} style={{ marginLeft: '4px' }} />}
        </button>

        <div style={{ width: '46px', height: '46px' }}></div> {/* Spacer to keep play button centered */}
      </div>

      {/* Focus Stats Widget */}
      <div className="glass-panel" style={{ width: '100%', padding: '14px 16px', display: 'flex', gap: '12px', alignItems: 'center', background: 'rgba(99, 102, 241, 0.03)' }}>
        <div style={{ padding: '6px', background: 'rgba(99, 102, 241, 0.08)', borderRadius: '8px', color: 'var(--primary)' }}>
          <Award size={18} />
        </div>
        <div>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600' }}>SESSION SUMMARY</span>
          <p style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: '600', marginTop: '1px' }}>
            Today's completed focus blocks: <strong>{sessionsCompleted}</strong>
          </p>
        </div>
      </div>

    </div>
  );
};

export default FocusTimer;

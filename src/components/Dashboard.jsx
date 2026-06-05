import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, Droplet, Clock, ChevronRight, Sparkles, Smile, MessageSquareQuote } from 'lucide-react';

const Dashboard = ({ setActiveTab }) => {
  const { routines, waterIntake, waterTarget, streak, mood, updateMood, history } = useApp();

  const totalRoutines = routines.length;
  const completedRoutines = routines.filter(r => r.completed).length;
  const completionPercentage = totalRoutines > 0 ? Math.round((completedRoutines / totalRoutines) * 100) : 0;

  // Generate last 7 days for the history log dots
  const getLast7Days = () => {
    const days = [];
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      
      // Determine if completed
      const dayData = history[dateStr];
      let status = 'empty'; // empty, complete, partial
      if (dayData) {
        const comp = dayData.completedRoutines || [];
        const tot = dayData.totalRoutines || 1;
        const percent = (comp.length / tot) * 100;
        if (percent >= 70) status = 'complete';
        else if (comp.length > 0) status = 'partial';
      }
      
      days.push({
        name: weekdays[d.getDay()],
        dateStr,
        status,
        dayNum: d.getDate(),
        isToday: i === 0
      });
    }
    return days;
  };

  const last7Days = getLast7Days();

  // Find the next incomplete routine
  const getNextRoutine = () => {
    const sorted = [...routines]
      .filter(r => !r.completed)
      .sort((a, b) => a.time.localeCompare(b.time));
    return sorted.length > 0 ? sorted[0] : null;
  };

  const nextRoutine = getNextRoutine();

  // Dynamic greeting message based on local time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning 🌅';
    if (hour < 17) return 'Good Afternoon ☀️';
    return 'Good Evening 🌌';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', paddingBottom: '16px' }}>
      
      {/* Welcome Block */}
      <div style={{ marginTop: '4px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: '800', fontFamily: 'var(--font-display)' }}>
          {getGreeting()}
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '2px' }}>
          {completionPercentage === 100 
            ? "You've crushed all your habits today! Outstanding! 🚀" 
            : `You have completed ${completedRoutines} of ${totalRoutines} routines.`}
        </p>
      </div>

      {/* Main Ring Progress Card */}
      <div className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center', background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(15, 23, 42, 0.7) 100%)', border: '1px solid rgba(99, 102, 241, 0.15)' }}>
        <div style={{ position: 'relative', width: '90px', height: '90px' }}>
          <svg style={{ transform: 'rotate(-90deg)', width: '90px', height: '90px' }}>
            <circle cx="45" cy="45" r="38" fill="none" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="6" />
            <circle 
              cx="45" 
              cy="45" 
              r="38" 
              fill="none" 
              stroke="var(--primary)" 
              strokeWidth="6" 
              strokeDasharray={2 * Math.PI * 38}
              strokeDashoffset={2 * Math.PI * 38 * (1 - completionPercentage / 100)}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 0.6s ease' }}
            />
          </svg>
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
            <span style={{ fontSize: '18px', fontWeight: '800', fontFamily: 'var(--font-display)' }}>{completionPercentage}%</span>
          </div>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div className="flex-row-center gap-sm" style={{ color: 'var(--success)', fontWeight: '600', fontSize: '14px' }}>
            <Sparkles size={14} className="animate-pulse-glow" />
            <span>Productivity Score</span>
          </div>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Keep checking off your routines to level up your streak.
          </span>
          <button 
            onClick={() => setActiveTab('routines')}
            className="flex-row-center" 
            style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: '700', fontSize: '13px', cursor: 'pointer', padding: '0', marginTop: '6px', textAlign: 'left', gap: '2px' }}
          >
            Manage routines <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Week Calendar Logs */}
      <div className="glass-panel" style={{ padding: '16px' }}>
        <h3 style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '12px', fontWeight: '600' }}>Weekly Activity Tracker</h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {last7Days.map((day, idx) => (
            <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '11px', color: day.isToday ? 'var(--primary)' : 'var(--text-muted)', fontWeight: day.isToday ? '700' : '500' }}>
                {day.name}
              </span>
              <div 
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: day.status === 'complete' 
                    ? 'rgba(16, 185, 129, 0.15)' 
                    : day.status === 'partial' 
                      ? 'rgba(99, 102, 241, 0.15)' 
                      : 'rgba(255,255,255,0.03)',
                  border: `1.5px solid ${
                    day.status === 'complete' 
                      ? 'var(--success)' 
                      : day.status === 'partial' 
                        ? 'var(--primary)' 
                        : 'var(--border-light)'
                  }`,
                  color: day.status === 'complete' 
                    ? 'var(--success)' 
                    : day.status === 'partial' 
                      ? 'var(--primary)' 
                      : 'var(--text-muted)',
                  fontSize: '11px',
                  fontWeight: '700'
                }}
              >
                {day.dayNum}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Next Up Activity */}
      {nextRoutine && (
        <div 
          onClick={() => setActiveTab('routines')}
          className="glass-panel glass-panel-hover" 
          style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
        >
          <div className="flex-row-center gap-md">
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(99, 102, 241, 0.08)', display: 'flex', alignItems: 'center', justify: 'center', color: 'var(--primary)', border: '1px solid rgba(99,102,241,0.15)' }}>
              <Clock size={18} />
            </div>
            <div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em' }}>
                Next Routine • {nextRoutine.time}
              </span>
              <p style={{ fontWeight: '600', fontSize: '15px', color: 'var(--text-primary)', marginTop: '1px' }}>
                {nextRoutine.title}
              </p>
            </div>
          </div>
          <ChevronRight size={18} style={{ color: 'var(--text-muted)' }} />
        </div>
      )}

      {/* Grid: Hydration & Sleep info */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
        
        {/* Quick Water Widget */}
        <div 
          onClick={() => setActiveTab('hydrate')}
          className="glass-panel glass-panel-hover" 
          style={{ padding: '16px', cursor: 'pointer', position: 'relative', overflow: 'hidden' }}
        >
          <div className="flex-between">
            <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)' }}>Water Log</span>
            <Droplet size={16} color="var(--water)" />
          </div>
          <div style={{ marginTop: '12px' }}>
            <span style={{ fontSize: '20px', fontWeight: '800', fontFamily: 'var(--font-display)' }}>{(waterIntake / 1000).toFixed(1)}L</span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginLeft: '4px' }}>/ {(waterTarget / 1000)}L</span>
          </div>
          {/* Progress bar */}
          <div style={{ marginTop: '8px', height: '5px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
            <div style={{ width: `${Math.min((waterIntake / waterTarget) * 100, 100)}%`, height: '100%', background: 'var(--water)', borderRadius: '2px' }}></div>
          </div>
        </div>

        {/* Daily Motivation Box */}
        <div 
          onClick={() => setActiveTab('tools')}
          className="glass-panel glass-panel-hover" 
          style={{ padding: '16px', cursor: 'pointer' }}
        >
          <div className="flex-between">
            <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)' }}>Focus Hub</span>
            <Clock size={16} color="var(--sleep)" />
          </div>
          <div style={{ marginTop: '12px' }}>
            <span style={{ fontSize: '16px', fontWeight: '700', fontFamily: 'var(--font-display)' }}>Pomodoro</span>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>Boost productivity now</p>
          </div>
        </div>

      </div>

      {/* Mood Logger panel */}
      <div className="glass-panel" style={{ padding: '16px' }}>
        <div className="flex-row-center gap-sm" style={{ marginBottom: '12px' }}>
          <Smile size={16} color="var(--primary)" />
          <h3 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)' }}>How is your day going?</h3>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-around', margin: '4px 0' }}>
          {[
            { id: 'excellent', emoji: '🤩' },
            { id: 'good', emoji: '😊' },
            { id: 'neutral', emoji: '😐' },
            { id: 'tired', emoji: '🥱' },
            { id: 'stressed', emoji: '🥵' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => updateMood(item.id)}
              className={`mood-btn ${mood === item.id ? 'active' : ''}`}
              title={item.id}
            >
              {item.emoji}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};

export default Dashboard;

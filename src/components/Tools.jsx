import React, { useState } from 'react';
import SleepReminder from './SleepReminder';
import FocusTimer from './FocusTimer';
import ReflectionJournal from './ReflectionJournal';

const Tools = () => {
  const [activeTool, setActiveTool] = useState('pomodoro'); // sleep, pomodoro, journal

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: '100%' }}>
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '20px', fontWeight: '800' }}>Productivity Hub</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Tools to support focus, wind-down times, and self reflection.</p>
      </div>

      {/* Segmented Controls */}
      <div style={{ display: 'flex', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-light)', borderRadius: '12px', padding: '4px' }}>
        {[
          { id: 'pomodoro', label: 'Pomodoro' },
          { id: 'sleep', label: 'Sleep Target' },
          { id: 'journal', label: 'Reflection' }
        ].map((tool) => (
          <button
            key={tool.id}
            onClick={() => setActiveTool(tool.id)}
            style={{
              flex: 1,
              background: activeTool === tool.id ? 'var(--bg-card-hover)' : 'transparent',
              border: 'none',
              color: activeTool === tool.id ? 'var(--primary)' : 'var(--text-secondary)',
              padding: '6px 0',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '12px',
              transition: 'all 0.2s',
            }}
          >
            {tool.label}
          </button>
        ))}
      </div>

      {/* Render Active Tool component */}
      <div style={{ flex: 1, marginTop: '4px' }}>
        {activeTool === 'pomodoro' && <FocusTimer />}
        {activeTool === 'sleep' && <SleepReminder />}
        {activeTool === 'journal' && <ReflectionJournal />}
      </div>
    </div>
  );
};

export default Tools;

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CupSoda, Wine, Beer, Plus, Edit2, Check, Percent } from 'lucide-react';

const HydrationTracker = () => {
  const { waterIntake, waterTarget, logWater, setWaterTarget } = useApp();
  const [isEditingTarget, setIsEditingTarget] = useState(false);
  const [tempTarget, setTempTarget] = useState(waterTarget);

  const percentage = Math.round((waterIntake / waterTarget) * 100);
  
  // Calculate hydration status pacing based on hour of day (assuming 08:00 to 22:00 window)
  const getPacingStatus = () => {
    const currentHour = new Date().getHours();
    
    // Sleeping hours
    if (currentHour < 8 || currentHour >= 22) {
      if (waterIntake >= waterTarget) return { text: 'Goal Met! Great job resting.', color: 'var(--success)' };
      return { text: 'Time to rest. Start fresh tomorrow!', color: 'var(--text-secondary)' };
    }
    
    const activeHours = currentHour - 8;
    const ratePerHour = waterTarget / 14; // 14 hours of active window
    const targetAtThisHour = activeHours * ratePerHour;
    
    if (waterIntake >= waterTarget) {
      return { text: 'Target Achieved! Outstanding hydration! 🏆', color: 'var(--success)' };
    } else if (waterIntake >= targetAtThisHour) {
      return { text: 'On track! You are keeping up perfectly 🌊', color: 'var(--success)' };
    } else {
      const deficit = Math.round(targetAtThisHour - waterIntake);
      return { text: `Behind schedule by ${deficit}ml. Sip some water! ⚠️`, color: '#f43f5e' };
    }
  };

  const status = getPacingStatus();

  const handleSaveTarget = () => {
    if (tempTarget < 1000) return;
    setWaterTarget(tempTarget);
    setIsEditingTarget(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', paddingBottom: '16px' }}>
      
      {/* Page Title & Pacing Banner */}
      <div>
        <h2 style={{ fontSize: '20px', fontWeight: '800' }}>Hydration Tracker</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Reach your daily water target to stay energized.</p>
      </div>

      {/* Target Setting */}
      <div className="glass-panel" style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600' }}>DAILY TARGET</span>
          {isEditingTarget ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
              <input 
                type="number" 
                value={tempTarget} 
                onChange={(e) => setTempTarget(Number(e.target.value))}
                className="input-field" 
                style={{ width: '100px', padding: '6px 10px', fontSize: '14px' }}
                min="1000"
                step="250"
              />
              <span style={{ fontSize: '14px' }}>ml</span>
              <button 
                onClick={handleSaveTarget}
                className="btn-icon" 
                style={{ width: '30px', height: '30px', background: 'var(--success)', border: 'none' }}
              >
                <Check size={14} color="white" />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginTop: '2px' }}>
              <span style={{ fontSize: '24px', fontWeight: '800', fontFamily: 'var(--font-display)', color: 'var(--water)' }}>
                {(waterTarget / 1000).toFixed(1)}L
              </span>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>({waterTarget} ml)</span>
            </div>
          )}
        </div>
        
        {!isEditingTarget && (
          <button 
            onClick={() => setIsEditingTarget(true)}
            className="btn-icon" 
            style={{ width: '36px', height: '36px' }}
          >
            <Edit2 size={14} />
          </button>
        )}
      </div>

      {/* Circle Water wave tank */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '8px 0', gap: '10px' }}>
        <div 
          className="water-container animate-pulse-glow"
          style={{ '--water-fill-level': `${Math.min(percentage, 100)}%` }}
        >
          <div className="water-wave"></div>
          <div className="water-text">
            {percentage}%
          </div>
        </div>
        
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontWeight: '700', fontSize: '18px' }}>
            {(waterIntake / 1000).toFixed(2)}L <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '500' }}>logged</span>
          </p>
          <p style={{ color: status.color, fontSize: '12px', fontWeight: '600', marginTop: '3px', transition: 'color 0.3s' }}>
            {status.text}
          </p>
        </div>
      </div>

      {/* Quick Add Presets */}
      <div>
        <h3 style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '10px', fontWeight: '600' }}>Quick Log Presets</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
          
          <button 
            onClick={() => logWater(250)}
            className="glass-panel glass-panel-hover"
            style={{ padding: '14px', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer', gap: '6px' }}
          >
            <CupSoda size={20} color="var(--water)" />
            <span style={{ fontWeight: '700', fontSize: '14px' }}>+250ml</span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Glass</span>
          </button>

          <button 
            onClick={() => logWater(500)}
            className="glass-panel glass-panel-hover"
            style={{ padding: '14px', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer', gap: '6px' }}
          >
            <Wine size={20} color="var(--water)" />
            <span style={{ fontWeight: '700', fontSize: '14px' }}>+500ml</span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Bottle</span>
          </button>

          <button 
            onClick={() => logWater(1000)}
            className="glass-panel glass-panel-hover"
            style={{ padding: '14px', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer', gap: '6px' }}
          >
            <Beer size={20} color="var(--water)" />
            <span style={{ fontWeight: '700', fontSize: '14px' }}>+1.0L</span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Flask</span>
          </button>

        </div>
      </div>

      {/* Target pacing information alert */}
      <div className="glass-panel" style={{ padding: '12px 14px', background: 'rgba(56, 189, 248, 0.04)', borderColor: 'rgba(56, 189, 248, 0.15)', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
        <div style={{ padding: '4px', background: 'rgba(56, 189, 248, 0.1)', borderRadius: '6px', color: 'var(--water)' }}>
          <Percent size={15} />
        </div>
        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
          💡 <strong>Hydration schedules</strong> help distribute intake. Drinking 5.0L of water is essential for your body to flush out toxins, improve metabolism, and maintain focus.
        </p>
      </div>

    </div>
  );
};

export default HydrationTracker;

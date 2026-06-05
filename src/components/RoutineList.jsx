import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Trash2, Calendar, Sun, AlertCircle, Sparkles, X, Edit, Check } from 'lucide-react';

const RoutineList = () => {
  const { routines, toggleRoutine, addRoutine, deleteRoutine } = useApp();
  const [filterTab, setFilterTab] = useState('all'); // all, morning, afternoon, evening
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTimeOfDay, setNewTimeOfDay] = useState('morning');
  const [newTime, setNewTime] = useState('08:00');
  
  // Track burst particles for completion micro-animation
  const [particlesMap, setParticlesMap] = useState({});

  const handleToggle = (id, e) => {
    // Trigger burst if checking off
    const alreadyCompleted = routines.find(r => r.id === id)?.completed;
    if (!alreadyCompleted) {
      const rect = e.currentTarget.getBoundingClientRect();
      const numParticles = 12;
      const newParticles = Array.from({ length: numParticles }).map((_, i) => {
        const angle = (i / numParticles) * 2 * Math.PI;
        const velocity = 30 + Math.random() * 40;
        return {
          id: `${id}-${i}-${Math.random()}`,
          x: `${Math.cos(angle) * velocity}px`,
          y: `${Math.sin(angle) * velocity}px`,
        };
      });
      setParticlesMap(prev => ({ ...prev, [id]: newParticles }));
      
      // Clean up particles
      setTimeout(() => {
        setParticlesMap(prev => {
          const updated = { ...prev };
          delete updated[id];
          return updated;
        });
      }, 600);
    }
    
    toggleRoutine(id);
  };

  const handleAddRoutine = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addRoutine(newTitle, newTimeOfDay, newTime);
    setNewTitle('');
    setShowAddModal(false);
  };

  // Filter routines
  const filteredRoutines = routines.filter((r) => {
    if (filterTab === 'all') return true;
    return r.timeOfDay === filterTab;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: '100%' }}>
      {/* Page Header */}
      <div className="flex-between">
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '800' }}>Daily Habits</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Tick off routines as you complete them.</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="btn-primary" 
          style={{ padding: '8px 14px', borderRadius: '12px', fontSize: '13px' }}
        >
          <Plus size={16} /> Add
        </button>
      </div>

      {/* Category Tabs */}
      <div style={{ display: 'flex', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-light)', borderRadius: '12px', padding: '4px' }}>
        {['all', 'morning', 'afternoon', 'evening'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilterTab(tab)}
            style={{
              flex: 1,
              background: filterTab === tab ? 'var(--bg-card-hover)' : 'transparent',
              border: 'none',
              color: filterTab === tab ? 'var(--primary)' : 'var(--text-secondary)',
              padding: '6px 0',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '12px',
              textTransform: 'capitalize',
              transition: 'all 0.2s',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Habit Lists */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {filteredRoutines.length === 0 ? (
          <div className="glass-panel" style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Calendar size={32} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
            <p style={{ fontSize: '14px', fontWeight: '500' }}>No routines scheduled for this time.</p>
            <span style={{ fontSize: '12px' }}>Tap "Add" to set your first routine habit!</span>
          </div>
        ) : (
          filteredRoutines.map((routine) => (
            <div 
              key={routine.id} 
              className="glass-panel"
              style={{
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: routine.completed ? 0.6 : 1,
                borderLeft: `4px solid ${
                  routine.timeOfDay === 'morning' 
                    ? '#fb7185' 
                    : routine.timeOfDay === 'afternoon' 
                      ? '#fbbf24' 
                      : '#c084fc'
                }`,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                position: 'relative',
              }}
            >
              {/* Particle bursting overlay */}
              {particlesMap[routine.id] && (
                <div className="particle-container">
                  {particlesMap[routine.id].map((p) => (
                    <div 
                      key={p.id} 
                      className="particle" 
                      style={{ 
                        left: '26px', 
                        top: '26px', 
                        '--x': p.x, 
                        '--y': p.y 
                      }} 
                    />
                  ))}
                </div>
              )}

              <div className="flex-row-center gap-md" style={{ flex: 1 }}>
                <label className="routine-checkbox" onClick={(e) => e.stopPropagation()}>
                  <input 
                    type="checkbox" 
                    checked={routine.completed} 
                    onChange={(e) => handleToggle(routine.id, e)} 
                  />
                  <div className="checkmark">
                    <Check />
                  </div>
                </label>
                
                <div style={{ flex: 1 }}>
                  <p 
                    style={{ 
                      fontWeight: '600', 
                      fontSize: '14px', 
                      color: routine.completed ? 'var(--text-secondary)' : 'var(--text-primary)',
                      textDecoration: routine.completed ? 'line-through' : 'none',
                      transition: 'all 0.2s',
                    }}
                  >
                    {routine.title}
                  </p>
                  <div className="flex-row-center gap-sm" style={{ marginTop: '3px' }}>
                    <span className={`time-tag ${routine.timeOfDay}`}>
                      {routine.timeOfDay}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600' }}>
                      🕒 {routine.time}
                    </span>
                  </div>
                </div>
              </div>

              {/* Trash/Edit control */}
              <button 
                onClick={() => deleteRoutine(routine.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'rgba(244, 63, 94, 0.5)',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s',
                }}
                className="btn-trash-hover"
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--danger)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(244, 63, 94, 0.5)'}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Add Routine Modal */}
      {showAddModal && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          zIndex: 100,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-end',
          borderRadius: '40px',
          overflow: 'hidden',
        }}>
          <div 
            className="glass-panel" 
            style={{
              width: '100%',
              backgroundColor: '#ffffff',
              borderTopLeftRadius: '24px',
              borderTopRightRadius: '24px',
              padding: '24px',
              animation: 'toastSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
              border: '1px solid var(--border-light)',
              borderBottom: 'none',
            }}
          >
            <div className="flex-between" style={{ marginBottom: '18px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Create New Habit</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="btn-icon" 
                style={{ width: '30px', height: '30px', borderRadius: '50%' }}
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleAddRoutine} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: '600' }}>HABIT TITLE</label>
                <input 
                  type="text" 
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Read physical book"
                  className="input-field"
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: '600' }}>TIME OF DAY</label>
                  <select 
                    value={newTimeOfDay} 
                    onChange={(e) => setNewTimeOfDay(e.target.value)}
                    className="input-field"
                    style={{ appearance: 'none', cursor: 'pointer' }}
                  >
                    <option value="morning">Morning</option>
                    <option value="afternoon">Afternoon</option>
                    <option value="evening">Evening</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: '600' }}>TIME</label>
                  <input 
                    type="time" 
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="btn-primary" 
                style={{ width: '100%', padding: '12px', marginTop: '10px' }}
              >
                Create Habit
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoutineList;

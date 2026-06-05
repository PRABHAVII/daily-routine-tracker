import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BookOpen, Smile, Sparkles, Check, Archive } from 'lucide-react';

const ReflectionJournal = () => {
  const { mood, updateMood, reflection, updateReflection, history } = useApp();
  const [journalText, setJournalText] = useState(reflection);
  const [isSaved, setIsSaved] = useState(false);

  const moodEmojis = {
    'excellent': '🤩',
    'good': '😊',
    'neutral': '😐',
    'tired': '🥱',
    'stressed': '🥵'
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateReflection(journalText);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  // Compile history logs of past entries (exclude today's date so it's not duplicated in history feed)
  const getPastJournals = () => {
    const todayStr = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`;
    
    return Object.entries(history)
      .filter(([dateStr, data]) => dateStr !== todayStr && (data.reflection || data.mood))
      .sort(([dateA], [dateB]) => dateB.localeCompare(dateA)) // Newest first
      .map(([dateStr, data]) => {
        // Format date readable
        const [year, month, day] = dateStr.split('-');
        const formattedDate = new Date(year, month - 1, day).toLocaleDateString(undefined, { 
          month: 'short', 
          day: 'numeric',
          year: 'numeric'
        });
        
        return {
          dateStr: formattedDate,
          mood: data.mood,
          reflection: data.reflection,
        };
      });
  };

  const pastLogs = getPastJournals();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingBottom: '16px' }}>
      
      {/* Journal Inputs */}
      <div className="glass-panel" style={{ padding: '16px' }}>
        <div className="flex-row-center gap-sm" style={{ marginBottom: '12px' }}>
          <BookOpen size={16} color="var(--primary)" />
          <h3 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)' }}>Daily Reflection</h3>
        </div>

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <textarea
            value={journalText}
            onChange={(e) => setJournalText(e.target.value)}
            placeholder="What went well today? What made you happy or what did you learn?"
            className="input-field"
            style={{ minHeight: '110px', resize: 'none', fontSize: '13.5px', lineHeight: '1.5' }}
          />

          <button 
            type="submit" 
            className="btn-primary" 
            style={{ width: '100%', padding: '10px', fontSize: '13px' }}
          >
            {isSaved ? (
              <span className="flex-row-center gap-sm" style={{ color: 'white' }}>
                <Check size={16} /> Reflection Saved!
              </span>
            ) : (
              'Save Daily Note'
            )}
          </button>
        </form>
      </div>

      {/* Mood Sync box */}
      <div className="glass-panel" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="flex-row-center gap-sm">
          <Smile size={16} color="var(--primary)" />
          <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)' }}>Logged Mood:</span>
        </div>
        <span style={{ fontSize: '20px' }}>{moodEmojis[mood] || '❓'}</span>
      </div>

      {/* Archives / Feed */}
      {pastLogs.length > 0 && (
        <div>
          <div className="flex-row-center gap-sm" style={{ marginBottom: '10px', paddingLeft: '4px' }}>
            <Archive size={14} color="var(--text-muted)" />
            <h4 style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Past Journal Log</h4>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {pastLogs.map((log, idx) => (
              <div key={idx} className="glass-panel" style={{ padding: '12px 14px', background: 'rgba(255, 255, 255, 0.02)' }}>
                <div className="flex-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '6px', marginBottom: '8px' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' }}>
                    {log.dateStr}
                  </span>
                  {log.mood && <span style={{ fontSize: '14px' }} title={log.mood}>{moodEmojis[log.mood]}</span>}
                </div>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: '1.4' }}>
                  "{log.reflection || 'Logged mood for this day.'}"
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default ReflectionJournal;

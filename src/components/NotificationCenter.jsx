import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, Droplet, Moon, AlertCircle, X } from 'lucide-react';

const NotificationCenter = () => {
  const { notifications, removeNotification } = useApp();

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 size={18} color="var(--success)" />;
      case 'water':
        return <Droplet size={18} color="var(--water)" />;
      case 'sleep':
        return <Moon size={18} color="var(--sleep)" />;
      default:
        return <AlertCircle size={18} color="var(--primary)" />;
    }
  };

  return (
    <div style={{ position: 'absolute', top: '56px', left: '16px', right: '16px', zIndex: 9999, display: 'flex', flexDirection: 'column', gap: '8px', pointerEvents: 'none' }}>
      {notifications.map((notif) => (
        <div 
          key={notif.id}
          className={`toast-alert ${notif.type}`}
          style={{ pointerEvents: 'auto' }}
        >
          <div style={{ padding: '4px', display: 'flex', alignItems: 'center' }}>
            {getIcon(notif.type)}
          </div>
          <div style={{ flex: 1 }}>
            <h4 style={{ fontSize: '12.5px', fontWeight: '700', color: 'var(--text-primary)' }}>{notif.title}</h4>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px', lineHeight: '1.3' }}>{notif.message}</p>
          </div>
          <button 
            onClick={() => removeNotification(notif.id)}
            style={{ background: 'none', border: 'none', color: 'rgba(255, 255, 255, 0.4)', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', height: 'fit-content' }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255, 255, 255, 0.4)'}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default NotificationCenter;

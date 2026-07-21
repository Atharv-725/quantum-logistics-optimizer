import { useState } from 'react';
import { Search, Bell, User, CheckCircle2, AlertCircle, Sparkles, Terminal } from 'lucide-react';

export default function TopNavbar({ activeTab }) {
  const [showNotifications, setShowNotifications] = useState(false);

  const notifications = [
    { id: 1, type: 'success', text: 'TSP Optimization Job #928 completed (124x speedup)', time: '5m ago' },
    { id: 2, type: 'info', text: 'Cryo-cooling calibration complete on IBM Eagle', time: '1h ago' },
    { id: 3, type: 'warning', text: 'Usage limits warning: 84% QPU seconds consumed', time: '4h ago' }
  ];

  return (
    <header className="db-navbar" style={{
      height: '70px',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 32px',
      background: 'rgba(5, 4, 25, 0.5)',
      backdropFilter: 'blur(10px)',
      position: 'sticky',
      top: 0,
      zIndex: 99
    }}>
      {/* Left Area: View Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff', textTransform: 'capitalize' }}>
          {activeTab.replace('-', ' ')}
        </h2>
      </div>

      {/* Center Area: Search Bar */}
      <div className="db-search-container" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Search size={16} color="var(--color-text-secondary)" />
        <input
          type="text"
          placeholder="Search coordinates, jobs, Qubits..."
          className="db-search-input"
          style={{ background: 'transparent', border: 'none', outline: 'none', color: '#fff', fontSize: '0.85rem' }}
        />
        <span className="db-kbd">Ctrl+K</span>
      </div>

      {/* Right Area: Status, Notification, Profile */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        {/* IBM Quantum Live Status */}
        <div className="badge-glow" style={{ gap: '6px' }}>
          <span style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: '#10b981',
            boxShadow: '0 0 8px #10b981'
          }} />
          <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>IBM Eagle: Active</span>
        </div>

        {/* Notifications Icon with Popover */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--color-text-secondary)',
              cursor: 'pointer',
              display: 'flex',
              padding: '6px',
              borderRadius: '6px',
              position: 'relative'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#fff'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-secondary)'}
          >
            <Bell size={18} />
            <span style={{
              position: 'absolute',
              top: '4px',
              right: '4px',
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: 'var(--color-pink)',
              boxShadow: '0 0 5px var(--color-pink)'
            }} />
          </button>

          {/* Popover drawer */}
          {showNotifications && (
            <div style={{
              position: 'absolute',
              top: '35px',
              right: 0,
              width: '320px',
              background: 'rgba(10, 8, 35, 0.95)',
              backdropFilter: 'blur(20px)',
              border: 'var(--border-glass)',
              borderRadius: '12px',
              boxShadow: '0 10px 40px rgba(0,0,0,0.6)',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              zIndex: 100
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fff' }}>Notifications</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--color-cyan)', cursor: 'pointer' }}>Mark all read</span>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {notifications.map((n) => (
                  <div key={n.id} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: '0.75rem' }}>
                    {n.type === 'success' ? (
                      <CheckCircle2 size={14} color="#10b981" style={{ marginTop: '2px', flexShrink: 0 }} />
                    ) : n.type === 'warning' ? (
                      <AlertCircle size={14} color="var(--color-pink)" style={{ marginTop: '2px', flexShrink: 0 }} />
                    ) : (
                      <Sparkles size={14} color="var(--color-cyan)" style={{ marginTop: '2px', flexShrink: 0 }} />
                    )}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span style={{ color: 'var(--color-text-secondary)' }}>{n.text}</span>
                      <span style={{ color: 'var(--color-text-muted)', fontSize: '0.65rem' }}>{n.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #00f2fe 0%, #7f00ff 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '0.8rem',
            color: '#030214'
          }}>
            QL
          </div>
          <div style={{ display: 'none', flexDirection: 'column' }} className="profile-text">
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#fff' }}>Dr. David K.</span>
            <span style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)' }}>Enterprise Admin</span>
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 900px) {
          .profile-text {
            display: flex !important;
          }
        }
        @media (max-width: 768px) {
          .db-search-container {
            display: none !important;
          }
        }
      `}</style>
    </header>
  );
}

import { Cpu, LayoutDashboard, Route, Network, Binary, Play, BarChart3, FileText, Settings, LogOut } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, onExit }) {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'optimizer', name: 'Route Optimizer', icon: <Route size={18} /> },
    { id: 'builder', name: 'Graph Builder', icon: <Network size={18} /> },
    { id: 'circuit', name: 'Quantum Circuit', icon: <Binary size={18} /> },
    { id: 'simulation', name: 'Simulation', icon: <Play size={18} /> },
    { id: 'analytics', name: 'Analytics', icon: <BarChart3 size={18} /> },
    { id: 'reports', name: 'Reports', icon: <FileText size={18} /> },
    { id: 'settings', name: 'Settings', icon: <Settings size={18} /> }
  ];

  return (
    <aside className="sidebar" style={{
      background: 'rgba(3, 2, 20, 0.95)',
      borderRight: '1px solid rgba(255, 255, 255, 0.08)',
      padding: '24px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      height: '100vh',
      position: 'sticky',
      top: 0
    }} className="sidebar-element">
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {/* Brand Logo */}
        <div className="sidebar-logo">
          <div style={{
            background: 'linear-gradient(135deg, #00f2fe 0%, #7f00ff 100%)',
            padding: '6px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 10px rgba(0, 242, 254, 0.2)'
          }}>
            <Cpu size={18} color="#030214" />
          </div>
          <span style={{ fontWeight: 800, fontSize: '1rem', letterSpacing: '-0.03em', color: '#fff' }}>
            QUANTUM<span style={{ color: 'var(--color-cyan)', fontWeight: 400, marginLeft: '2px' }}>LOGISTICS</span>
          </span>
        </div>

        {/* Navigation Menu */}
        <nav className="sidebar-menu">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`sidebar-item ${activeTab === item.id ? 'active' : ''}`}
              style={{
                background: 'transparent',
                border: 'none',
                textAlign: 'left',
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: '8px',
                fontSize: '0.9rem',
                fontWeight: 500,
                color: activeTab === item.id ? '#fff' : 'var(--color-text-secondary)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                marginBottom: '4px'
              }}
            >
              {item.icon}
              {item.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Footer Area */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          paddingTop: '16px'
        }}>
          <button
            onClick={onExit}
            style={{
              background: 'transparent',
              border: 'none',
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 16px',
              borderRadius: '8px',
              fontSize: '0.9rem',
              fontWeight: 500,
              color: 'var(--color-pink)',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 0, 127, 0.05)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <LogOut size={18} />
            Exit Console
          </button>
        </div>
      </div>
      <style>{`
        .sidebar-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 12px;
          margin-bottom: 30px;
        }
        @media (max-width: 768px) {
          .sidebar-element {
            display: none !important;
          }
        }
      `}</style>
    </aside>
  );
}

import { motion } from 'framer-motion';
import { Play, TrendingUp, TrendingDown, Clock, Zap, DollarSign, Calendar, ArrowUpRight, BarChart3, HelpCircle } from 'lucide-react';

export default function DashboardHome({ setActiveTab }) {
  // Stats Card definitions
  const stats = [
    {
      title: 'Optimization Jobs',
      value: '1,248',
      change: '+12.4%',
      isPositive: true,
      subtext: 'vs last billing cycle',
      icon: <Zap size={18} color="var(--color-cyan)" />
    },
    {
      title: 'Average Distance',
      value: '14.2 km',
      change: '-8.2%',
      isPositive: true, // positive because reduction in distance is good!
      subtext: 'fuel footprint reduced',
      icon: <Calendar size={18} color="#a855f7" />
    },
    {
      title: 'Quantum Speedup',
      value: '124x',
      change: 'Active QPU',
      isPositive: true,
      subtext: 'IBM Eagle v3 solver',
      icon: <Clock size={18} color="var(--color-pink)" />
    },
    {
      title: 'Saved Cost',
      value: '$12,450',
      change: '+18.5%',
      isPositive: true,
      subtext: 'ROI: 320% this month',
      icon: <DollarSign size={18} color="var(--color-cyan)" />
    }
  ];

  // Recent jobs data
  const recentJobs = [
    { id: '#QL-928', mode: 'Vehicle Routing (VRP)', nodes: '10 Hubs', runtime: '6.2ms', status: 'Completed', speedup: '142x' },
    { id: '#QL-927', mode: 'Travelling Salesperson (TSP)', nodes: '7 Hubs', runtime: '4.8ms', status: 'Completed', speedup: '124x' },
    { id: '#QL-926', mode: 'Vehicle Routing (VRP)', nodes: '8 Hubs', runtime: '5.5ms', status: 'Completed', speedup: '135x' },
    { id: '#QL-925', mode: 'Travelling Salesperson (TSP)', nodes: '12 Hubs', runtime: '--', status: 'Failed (QPU Timeout)', speedup: '--' }
  ];

  return (
    <div className="db-body">
      
      {/* 1. Header welcome */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
            Quantum Optimization Workspace
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            Telemetry feed from IBM Quantum clusters. Last calculation performed 5 minutes ago.
          </p>
        </div>
        <button
          onClick={() => setActiveTab('optimizer')}
          className="btn btn-primary"
          style={{ padding: '10px 20px', fontSize: '0.8rem', gap: '6px' }}
        >
          <Play size={14} fill="#000" />
          Launch Solver
        </button>
      </div>

      {/* 2. Stats Grid */}
      <div className="db-stats-grid">
        {stats.map((stat, idx) => (
          <div key={idx} className="db-card" style={{ position: 'relative', overflow: 'hidden' }}>
            {/* Ambient card top light */}
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '2px',
              background: idx === 0 ? 'var(--gradient-neon)' : 'transparent'
            }} />
            
            <div className="db-card-header">
              <span className="db-card-title">{stat.title}</span>
              <div style={{
                background: 'rgba(255,255,255,0.03)',
                border: 'var(--border-glass)',
                padding: '6px',
                borderRadius: '8px'
              }}>
                {stat.icon}
              </div>
            </div>

            <div className="db-card-value" style={{ margin: '8px 0' }}>
              {stat.value}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className={stat.title === 'Average Distance' ? 'trend-up' : stat.isPositive ? 'trend-up' : 'trend-down'} style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '2px',
                fontSize: '0.75rem'
              }}>
                {stat.title === 'Average Distance' ? (
                  <TrendingUp size={12} style={{ transform: 'rotate(180deg)', color: '#10b981' }} />
                ) : stat.isPositive ? (
                  <TrendingUp size={12} />
                ) : (
                  <TrendingDown size={12} />
                )}
                {stat.change}
              </span>
              <span className="db-card-subtext">{stat.subtext}</span>
            </div>
          </div>
        ))}
      </div>

      {/* 3. Charts Grid */}
      <div className="db-charts-grid">
        {/* Chart A: Route History Line Chart */}
        <div className="db-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff' }}>Route Optimization Volumes</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '2px' }}>Weekly operations count</p>
            </div>
            <span style={{ fontSize: '0.7rem', color: 'var(--color-cyan)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span className="live-pulse" />
              LIVE TELEMETRY
            </span>
          </div>

          {/* SVG Line Chart */}
          <div style={{ height: '220px', width: '100%', position: 'relative' }}>
            <svg width="100%" height="100%" viewBox="0 0 500 200" preserveAspectRatio="none">
              <defs>
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(0, 242, 254, 0.25)" />
                  <stop offset="100%" stopColor="rgba(0, 242, 254, 0)" />
                </linearGradient>
              </defs>
              
              {/* Grid lines */}
              <line x1="0" y1="50" x2="500" y2="50" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1="0" y1="100" x2="500" y2="100" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1="0" y1="150" x2="500" y2="150" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              
              {/* Path Area */}
              <path
                d="M 0 160 Q 80 120 160 140 T 320 80 T 420 110 T 500 60 L 500 200 L 0 200 Z"
                fill="url(#chartGrad)"
              />

              {/* Path Line */}
              <path
                d="M 0 160 Q 80 120 160 140 T 320 80 T 420 110 T 500 60"
                fill="none"
                stroke="var(--color-cyan)"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* Dots */}
              <circle cx="80" cy="138" r="4" fill="#fff" stroke="var(--color-cyan)" strokeWidth="2" />
              <circle cx="160" cy="140" r="4" fill="#fff" stroke="var(--color-cyan)" strokeWidth="2" />
              <circle cx="240" cy="100" r="4" fill="#fff" stroke="var(--color-cyan)" strokeWidth="2" />
              <circle cx="320" cy="80" r="4" fill="#fff" stroke="var(--color-cyan)" strokeWidth="2" />
              <circle cx="420" cy="110" r="4" fill="#fff" stroke="var(--color-cyan)" strokeWidth="2" />
              <circle cx="500" cy="60" r="4" fill="#fff" stroke="var(--color-cyan)" strokeWidth="2" />
            </svg>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)', marginTop: '8px' }}>
              <span>MON</span>
              <span>TUE</span>
              <span>WED</span>
              <span>THU</span>
              <span>FRI</span>
              <span>SAT</span>
              <span>SUN</span>
            </div>
          </div>
        </div>

        {/* Chart B: QPU Usage Radial Gauge */}
        <div className="db-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff' }}>QPU Usage Limit</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '2px' }}>Monthly allocation usage</p>
          </div>

          {/* SVG Gauge */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '220px' }}>
            <div style={{ position: 'relative', width: '150px', height: '150px' }}>
              <svg width="150" height="150" viewBox="0 0 100 100">
                {/* Background track circle */}
                <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="8" />
                {/* Active circle */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="url(#gaugeGrad)"
                  strokeWidth="8"
                  strokeDasharray="251.2"
                  strokeDashoffset="40.2" // 84% usage offset
                  strokeLinecap="round"
                  transform="rotate(-90 50 50)"
                />
                
                <defs>
                  <linearGradient id="gaugeGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="var(--color-cyan)" />
                    <stop offset="50%" stopColor="var(--color-purple)" />
                    <stop offset="100%" stopColor="var(--color-pink)" />
                  </linearGradient>
                </defs>
              </svg>
              {/* Inner details */}
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: '#fff' }}>84%</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Allocated</div>
              </div>
            </div>
            
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '16px', fontFamily: 'var(--font-mono)' }}>
              840s / 1,000s compute consumed
            </div>
          </div>

        </div>
      </div>

      {/* 4. Recent Activity Table */}
      <div className="db-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff' }}>Recent Optimization Pipelines</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '2px' }}>Real-time execution log audit</p>
          </div>
          <button
            onClick={() => setActiveTab('reports')}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--color-cyan)',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            Export Logs
            <ArrowUpRight size={14} />
          </button>
        </div>

        <div className="db-table-container">
          <table className="db-table">
            <thead>
              <tr>
                <th>Job ID</th>
                <th>Solver Mode</th>
                <th>Node Count</th>
                <th>QPU Time</th>
                <th>Quantum Speedup</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentJobs.map((job, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: 600, color: '#fff', fontFamily: 'var(--font-mono)' }}>{job.id}</td>
                  <td>{job.mode}</td>
                  <td>{job.nodes}</td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{job.runtime}</td>
                  <td style={{
                    fontWeight: 600,
                    color: job.speedup !== '--' ? 'var(--color-cyan)' : 'var(--color-text-muted)',
                    fontFamily: 'var(--font-mono)'
                  }}>
                    {job.speedup}
                  </td>
                  <td>
                    <span className={`status-badge ${job.status.includes('Completed') ? 'completed' : 'running'}`} style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '4px 10px',
                      borderRadius: '9999px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      background: job.status.includes('Completed') ? 'rgba(16, 185, 129, 0.08)' : 'rgba(255, 0, 127, 0.08)',
                      border: job.status.includes('Completed') ? '1px solid rgba(16, 185, 129, 0.25)' : '1px solid rgba(255, 0, 127, 0.25)',
                      color: job.status.includes('Completed') ? '#10b981' : 'var(--color-pink)'
                    }}>
                      {job.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

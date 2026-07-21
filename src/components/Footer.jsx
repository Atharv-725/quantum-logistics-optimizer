import { Cpu, Send, Check } from 'lucide-react';
import { useState } from 'react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <footer style={{
      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
      background: 'rgba(3, 2, 20, 0.9)',
      padding: '80px 0 40px 0',
      position: 'relative'
    }}>
      <div className="container">
        
        {/* Main Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.2fr 0.8fr 0.8fr 1.2fr',
          gap: '40px',
          marginBottom: '60px'
        }} className="footer-grid">
          
          {/* Col 1: Brand & Health Status */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <a href="#" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: '#fff' }}>
              <div style={{
                background: 'linear-gradient(135deg, #00f2fe 0%, #7f00ff 100%)',
                padding: '6px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Cpu size={18} color="#030214" />
              </div>
              <span style={{ fontWeight: 800, fontSize: '1.1rem', letterSpacing: '-0.03em' }}>
                QUANTUM<span style={{ color: 'var(--color-cyan)', fontWeight: 400 }}>LOGISTICS</span>
              </span>
            </a>
            
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
              Solving the world's most complex combinatorial logistics problems using hybrid quantum-classical computing solvers.
            </p>

            {/* QPU connection status card */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.02)',
              border: 'var(--border-glass)',
              borderRadius: '12px',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
              maxWidth: '260px'
            }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                  IBM QPU CONDUIT
                </span>
                <span style={{ fontSize: '0.8rem', color: '#fff', fontWeight: 600 }}>
                  Eagle-V3 (127 Qubits)
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: '#10b981',
                  boxShadow: '0 0 10px #10b981'
                }} className="pulse-green" />
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#10b981', fontFamily: 'var(--font-mono)' }}>
                  45ms
                </span>
              </div>
            </div>
          </div>

          {/* Col 2: Platform Links */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h4 style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Platform
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }} className="footer-links">
              <a href="#features">Features</a>
              <a href="#dashboard">Live Demo Console</a>
              <a href="#comparison">QPU Benchmarks</a>
              <a href="#how-it-works">QUBO Formulations</a>
            </div>
          </div>

          {/* Col 3: Resources Links */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h4 style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Resources
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }} className="footer-links">
              <a href="#">Qiskit Documentation</a>
              <a href="#">TSP Theory Papers</a>
              <a href="#">System Status</a>
              <a href="#">Developer SDK</a>
            </div>
          </div>

          {/* Col 4: Newsletter sign-up */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h4 style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Get Quantum Telemetry
            </h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
              Subscribe to our newsletter for insights on quantum annealing hardware breakthroughs and routing solutions.
            </p>
            <form onSubmit={handleSubscribe} style={{
              display: 'flex',
              background: 'rgba(255, 255, 255, 0.03)',
              border: 'var(--border-glass)',
              borderRadius: '8px',
              padding: '4px',
              alignItems: 'center'
            }}>
              <input
                type="email"
                placeholder="developer@enterprise.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#fff',
                  fontSize: '0.8rem',
                  padding: '8px 12px',
                  width: '100%',
                  fontFamily: 'var(--font-sans)'
                }}
              />
              <button
                type="submit"
                style={{
                  background: subscribed ? '#10b981' : 'var(--gradient-neon)',
                  border: 'none',
                  padding: '8px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.3s ease'
                }}
              >
                {subscribed ? <Check size={14} color="#030214" /> : <Send size={14} color="#030214" />}
              </button>
            </form>
          </div>

        </div>

        {/* Bottom Sub-footer */}
        <div style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          paddingTop: '32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
            &copy; {new Date().getFullYear()} Quantum Logistics Optimizer. All rights reserved.
          </span>
          <div style={{ display: 'flex', gap: '24px', fontSize: '0.75rem' }} className="footer-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">QPU Security Policy</a>
          </div>
        </div>

      </div>

      <style>{`
        .footer-links a {
          color: var(--color-text-secondary);
          text-decoration: none;
          font-size: 0.85rem;
          transition: color 0.2s ease;
        }
        .footer-links a:hover {
          color: #fff;
        }
        @media (max-width: 900px) {
          .footer-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
        @media (max-width: 500px) {
          .footer-grid {
            grid-template-columns: 1fr !important;
          }
        }
        .pulse-green {
          animation: pulse-g 2s infinite;
        }
        @keyframes pulse-g {
          0% {
            box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
          }
          70% {
            box-shadow: 0 0 0 8px rgba(16, 185, 129, 0);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(16, 185, 129, 0);
          }
        }
      `}</style>
    </footer>
  );
}

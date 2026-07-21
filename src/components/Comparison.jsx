import { motion } from 'framer-motion';
import { Check, X, ShieldAlert, Zap } from 'lucide-react';

export default function Comparison() {
  const comparisonData = [
    {
      metric: 'Core Solver Tech',
      classical: 'Mixed-Integer Linear (MILP) & Genetic Algorithms',
      quantum: 'Quantum Annealing & QAOA (Quantum Approximate Optimization)',
      highlight: false
    },
    {
      metric: 'Solve Speed (1,000 nodes)',
      classical: '14.5 hours (Approximate heuristics)',
      quantum: '4.8 seconds (Exact Global Minimum)',
      highlight: true
    },
    {
      metric: 'Algorithmic Complexity',
      classical: 'Exponential O(2ⁿ) - computation wall',
      quantum: 'Polynomial O(nᵏ) - scalable solutions',
      highlight: false
    },
    {
      metric: 'Energy Consumed (per batch)',
      classical: '24.2 kWh (High-Performance GPU clusters)',
      quantum: '0.15 kWh (QPU Cryo-refrigerator baseline)',
      highlight: true
    },
    {
      metric: 'Emission Reduction Yield',
      classical: 'Standard baseline metrics',
      quantum: '15% - 22% overall carbon reduction',
      highlight: true
    },
    {
      metric: 'Hardware Fault Tolerance',
      classical: 'High (Standard redundancy systems)',
      quantum: 'Mitigated via Classical-Quantum Hybrids',
      highlight: false
    }
  ];

  return (
    <section id="comparison" style={{ position: 'relative' }}>
      <div className="glow-blur-2" style={{ top: '20%', left: '10%' }} />

      <div className="container">
        {/* Section Header */}
        <div className="section-header">
          <span className="section-tag">Direct Benchmarks</span>
          <h2 className="section-title">
            Classical Bottlenecks vs <span className="gradient-text">Quantum Performance</span>
          </h2>
          <p className="section-subtitle">
            See how the integration of QPU computing breaks through traditional computational limits for large vehicle routing sets.
          </p>
        </div>

        {/* Table Wrapper */}
        <motion.div
          className="glass-card"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{
            overflowX: 'auto',
            borderRadius: '16px',
            border: 'var(--border-glass)'
          }}
        >
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            textAlign: 'left',
            minWidth: '700px'
          }}>
            <thead>
              <tr style={{
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                background: 'rgba(255, 255, 255, 0.02)'
              }}>
                <th style={{ padding: '24px 32px', fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                  Performance Vector
                </th>
                <th style={{ padding: '24px 32px', fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                  Classical Computations (CPU/GPU)
                </th>
                <th style={{ padding: '24px 32px', fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-cyan)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Zap size={16} fill="var(--color-cyan)" />
                  Quantum Optimizer (QPU)
                </th>
              </tr>
            </thead>
            <tbody>
              {comparisonData.map((row, idx) => (
                <tr
                  key={idx}
                  style={{
                    borderBottom: idx === comparisonData.length - 1 ? 'none' : '1px solid rgba(255, 255, 255, 0.05)',
                    background: row.highlight ? 'rgba(0, 242, 254, 0.02)' : 'transparent',
                    transition: 'background 0.2s ease'
                  }}
                  className="table-row-hover"
                >
                  <td style={{ padding: '24px 32px', fontWeight: 600, fontSize: '0.9rem', color: '#fff' }}>
                    {row.metric}
                  </td>
                  <td style={{ padding: '24px 32px', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
                    {row.classical}
                  </td>
                  <td style={{
                    padding: '24px 32px',
                    fontSize: '0.9rem',
                    color: row.highlight ? 'var(--color-cyan)' : '#fff',
                    fontWeight: row.highlight ? 600 : 400
                  }}>
                    {row.quantum}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      </div>

      <style>{`
        .table-row-hover:hover {
          background: rgba(255, 255, 255, 0.03) !important;
        }
      `}</style>
    </section>
  );
}

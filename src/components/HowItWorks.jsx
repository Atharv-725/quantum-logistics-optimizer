import { motion } from 'framer-motion';
import { Database, Network, Cpu, Compass } from 'lucide-react';

export default function HowItWorks() {
  const steps = [
    {
      number: '01',
      icon: <Database size={20} />,
      title: 'Data Ingestion',
      subtitle: 'Parameters & Constraints',
      description: 'Upload your depot coordinates, delivery windows, truck payload sizes, driver shifts, and real-time traffic indices. The system organizes raw telemetry into a unified spatial database.'
    },
    {
      number: '02',
      icon: <Network size={20} />,
      title: 'QUBO Mapping',
      subtitle: 'Mathematical Hamiltonian Formulation',
      description: 'We map the traveling constraints and optimization variables to a Quadratic Unconstrained Binary Optimization (QUBO) format. Physical logistics variables are assigned directly to superconducting Qubits.'
    },
    {
      number: '03',
      icon: <Cpu size={20} />,
      title: 'QPU Computation',
      subtitle: 'IBM Quantum Solver Annealing',
      description: 'The QUBO matrix is compiled into pulse circuits and sent to our IBM Quantum processors. The system anneals the quantum state, resolving the global energy minimum which represents the absolute shortest routing path.'
    },
    {
      number: '04',
      icon: <Compass size={20} />,
      title: 'Fleet Dispatch',
      subtitle: 'Route Execution',
      description: 'The finalized quantum-optimized routing matrix is parsed back into turn-by-turn navigation paths. manifest files are automatically pushed directly to driver terminals and dispatch monitors.'
    }
  ];

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const stepVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1]
      }
    }
  };

  return (
    <section id="how-it-works" style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Background Blurs */}
      <div className="glow-blur-1" style={{ top: '20%', left: '50%', transform: 'translateX(-50%)' }} />

      <div className="container">
        {/* Section Header */}
        <div className="section-header">
          <span className="section-tag">How It Works</span>
          <h2 className="section-title">
            From Raw Logistical Data to <span className="gradient-text">Qubit Execution</span>
          </h2>
          <p className="section-subtitle">
            Witness how our hybrid engine simplifies massive combinatorial challenges into real-world, actionable driving manifests in four structured steps.
          </p>
        </div>

        {/* Timeline Container */}
        <motion.div
          className="timeline-container"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          style={{
            position: 'relative',
            maxWidth: '900px',
            margin: '0 auto',
            padding: '20px 0'
          }}
        >
          {/* Vertical Glowing Line */}
          <div style={{
            position: 'absolute',
            left: '50%',
            top: 0,
            bottom: 0,
            width: '2px',
            background: 'linear-gradient(to bottom, var(--color-cyan), var(--color-purple) 60%, transparent 100%)',
            transform: 'translateX(-50%)',
            opacity: 0.25
          }} className="timeline-line" />

          {/* Steps */}
          {steps.map((step, idx) => {
            const isLeft = idx % 2 === 0;
            return (
              <motion.div
                key={idx}
                variants={stepVariants}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  width: '100%',
                  marginBottom: '48px',
                  flexDirection: isLeft ? 'row' : 'row-reverse'
                }}
                className="timeline-row"
              >
                {/* Info Card */}
                <div style={{
                  width: '45%',
                  position: 'relative'
                }} className="timeline-panel">
                  <div className="glass-card" style={{ padding: '32px' }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '16px'
                    }}>
                      <span style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.85rem',
                        color: 'var(--color-cyan)',
                        fontWeight: 600,
                        letterSpacing: '0.1em'
                      }}>
                        STAGE {step.number}
                      </span>
                      <div style={{
                        background: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        padding: '8px',
                        borderRadius: '8px',
                        color: 'var(--color-cyan)'
                      }}>
                        {step.icon}
                      </div>
                    </div>
                    
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: '4px' }}>
                      {step.title}
                    </h3>
                    <h4 style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginBottom: '16px', fontWeight: 500 }}>
                      {step.subtitle}
                    </h4>
                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', lineHeight: 1.6 }}>
                      {step.description}
                    </p>
                  </div>
                </div>

                {/* Timeline Center Dot */}
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'var(--bg-primary)',
                  border: '2px solid var(--color-cyan)',
                  boxShadow: '0 0 15px rgba(0, 242, 254, 0.6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 2,
                  margin: '0 auto'
                }} className="timeline-dot">
                  <div style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    background: 'var(--gradient-neon)'
                  }} />
                </div>

                {/* Empty Spacer Column */}
                <div style={{ width: '45%' }} className="timeline-spacer" />
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .timeline-line {
            left: 20px !important;
            transform: none !important;
          }
          .timeline-row {
            flex-direction: row-reverse !important;
            margin-bottom: 32px !important;
          }
          .timeline-panel {
            width: calc(100% - 60px) !important;
          }
          .timeline-dot {
            margin: 0 !important;
            position: absolute !important;
            left: 4px !important;
          }
          .timeline-spacer {
            display: none !important;
          }
        }
      `}</style>
    </section>
  );
}

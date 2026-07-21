import { motion } from 'framer-motion';
import { Zap, ArrowLeftRight, Map, BarChart3, Cpu, Download } from 'lucide-react';

export default function Features() {
  const featureList = [
    {
      icon: <Zap size={24} className="icon-cyan" />,
      title: 'Quantum Optimization',
      description: 'Solve multi-stop routing complexities (TSP) in polynomial time. Our solver calculates millions of combinations simultaneously using quantum superposition.'
    },
    {
      icon: <ArrowLeftRight size={24} className="icon-purple" />,
      title: 'Classical Comparison',
      description: 'Perform real-time benchmarks comparing quantum outputs against standard genetic algorithms. Validate your efficiency speedups and energy savings instantly.'
    },
    {
      icon: <Map size={24} className="icon-pink" />,
      title: 'Interactive Maps',
      description: 'Dynamic maps plotting nodes, delivery hubs, and vehicle constraints. High-fidelity rendering with live adjustments as traffic or scheduling parameters change.'
    },
    {
      icon: <BarChart3 size={24} className="icon-cyan" />,
      title: 'Analytics Dashboard',
      description: 'Gain rich operational insights into fuel usage, scheduling constraints, QPU compute consumption, and carbon offsets with sub-second dashboard refreshes.'
    },
    {
      icon: <Cpu size={24} className="icon-purple" />,
      title: 'IBM Quantum Integration',
      description: 'Direct Qiskit API conduits into active 127-qubit IBM QPU hardware networks. Run pure quantum circuits without maintaining local cryo-computation facilities.'
    },
    {
      icon: <Download size={24} className="icon-pink" />,
      title: 'Export Reports',
      description: 'Compile legal fleet manifests, routing files, and auditable Scope-3 emission reductions into standard compliance formats (JSON, CSV, PDF).'
    }
  ];

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const cardVariants = {
    hidden: { y: 40, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1]
      }
    }
  };

  return (
    <section id="features" style={{ position: 'relative' }}>
      {/* Background decoration */}
      <div className="glow-blur-1" style={{ top: '40%', right: '5%' }} />
      <div className="glow-blur-2" style={{ bottom: '10%', left: '5%' }} />

      <div className="container">
        {/* Section Header */}
        <div className="section-header">
          <span className="section-tag">Core Engine Features</span>
          <h2 className="section-title">
            Engineered for <span className="gradient-text">Sub-Second Logistics Solving</span>
          </h2>
          <p className="section-subtitle">
            A comprehensive suite of quantum-powered tools built to resolve distribution complexities, fleet routing inefficiencies, and emissions liabilities.
          </p>
        </div>

        {/* Feature Grid */}
        <motion.div
          className="grid-3"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
        >
          {featureList.map((feat, idx) => (
            <motion.div
              key={idx}
              className="glass-card"
              variants={cardVariants}
              style={{
                padding: '36px',
                display: 'flex',
                flexDirection: 'column',
                gap: '20px',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              {/* Card Glow Background */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                background: 'radial-gradient(circle at 10% 10%, rgba(255,255,255,0.02) 0%, transparent 60%)',
                pointerEvents: 'none'
              }} />

              {/* Icon */}
              <div style={{
                width: '50px',
                height: '50px',
                borderRadius: '12px',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.1)'
              }}>
                {feat.icon}
              </div>

              {/* Text info */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#fff', letterSpacing: '-0.01em' }}>
                  {feat.title}
                </h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                  {feat.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      <style>{`
        .icon-cyan {
          color: var(--color-cyan) !important;
          filter: drop-shadow(0 0 8px rgba(0, 242, 254, 0.5));
        }
        .icon-purple {
          color: #a855f7 !important;
          filter: drop-shadow(0 0 8px rgba(168, 85, 247, 0.5));
        }
        .icon-pink {
          color: var(--color-pink) !important;
          filter: drop-shadow(0 0 8px rgba(255, 0, 127, 0.5));
        }
      `}</style>
    </section>
  );
}

import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';

export default function Testimonials() {
  const reviews = [
    {
      quote: 'Migrating from classical mixed-integer programming (MILP) to Quantum Logistics’ hybrid solver reduced our route computing times for regional hubs by 84%. Our dispatchers now lock optimal routes in seconds instead of hours.',
      author: 'Sarah Jenkins',
      role: 'VP of Global Operations',
      company: 'FreightCorp International',
      avatarColor: 'linear-gradient(135deg, #00f2fe 0%, #4facfe 100%)'
    },
    {
      quote: 'In cold-chain pharmaceutical transit, delivery windows are razor thin. Quantum Logistics Optimizer solved our complex multi-vehicle constraints with absolute precision. We recorded an immediate 18% drop in scheduling breaches.',
      author: 'Dr. Marcus Chen',
      role: 'Head of Logistics R&D',
      company: 'BioTransit Diagnostics',
      avatarColor: 'linear-gradient(135deg, #7f00ff 0%, #e100ff 100%)'
    },
    {
      quote: 'We were highly skeptical of actual, near-term business applications for quantum computing. But the numbers speak for themselves: we cut Scope-3 transport emissions by 15.2% in our first quarter using QPU route schedules.',
      author: 'Elena Rostova',
      role: 'Chief Sustainability Officer',
      company: 'EuroCargo Logistics',
      avatarColor: 'linear-gradient(135deg, #ff007f 0%, #ff007f 100%)'
    }
  ];

  return (
    <section id="testimonials" style={{ position: 'relative' }}>
      <div className="glow-blur-2" style={{ bottom: '10%', right: '10%' }} />

      <div className="container">
        {/* Section Header */}
        <div className="section-header">
          <span className="section-tag">Enterprise Validation</span>
          <h2 className="section-title">
            Proven Results in <span className="gradient-text">Active Distribution Networks</span>
          </h2>
          <p className="section-subtitle">
            Hear from corporate supply chain leaders who replaced legacy logistical bottlenecks with our hybrid quantum-classical optimization platform.
          </p>
        </div>

        {/* Grid layout */}
        <div className="grid-3">
          {reviews.map((rev, idx) => (
            <motion.div
              key={idx}
              className="glass-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
              style={{
                padding: '36px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '24px',
                position: 'relative'
              }}
            >
              {/* Quote Icon decorative */}
              <Quote
                size={32}
                style={{
                  color: 'rgba(255, 255, 255, 0.05)',
                  position: 'absolute',
                  top: '24px',
                  right: '24px'
                }}
              />

              <p style={{
                fontSize: '0.95rem',
                color: 'var(--color-text-secondary)',
                lineHeight: 1.7,
                fontStyle: 'italic',
                position: 'relative',
                zIndex: 2
              }}>
                "{rev.quote}"
              </p>

              {/* Author footer */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                paddingTop: '20px'
              }}>
                {/* Fake Avatar */}
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: rev.avatarColor,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  color: '#030214',
                  fontSize: '0.85rem'
                }}>
                  {rev.author.split(' ').map(n => n[0]).join('')}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff' }}>
                    {rev.author}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                    {rev.role}, <span style={{ color: 'var(--color-cyan)' }}>{rev.company}</span>
                  </span>
                </div>
              </div>

            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

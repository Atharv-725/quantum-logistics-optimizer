import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, HelpCircle } from 'lucide-react';

export default function FAQ() {
  const faqs = [
    {
      q: 'What is the structural difference between TSP and VRP in logistics optimization?',
      a: 'The Traveling Salesperson Problem (TSP) solves the optimal sequence of visits for a single vehicle to cover a set of cities and return to the start depot. The Vehicle Routing Problem (VRP) is much more complex—it partitions those cities/delivery nodes among a fleet of multiple vehicles, respecting constraints like truck payload weight, driver hour limits, and delivery deadlines.'
    },
    {
      q: 'Do we need our own quantum refrigeration or hardware systems to use this platform?',
      a: 'Absolutely not. The Quantum Logistics Optimizer runs as a Cloud-SaaS framework. We manage the network conduits directly into partner quantum processing units (QPUs), primarily using the IBM Quantum superconducting hardware. You submit logistical coordinates via our API/console, and we execute the pulse circuits remotely.'
    },
    {
      q: 'How does the hybrid quantum-classical solver deal with hardware noise or error rates?',
      a: 'We leverage a co-processing system. The classical server parses the geospatial network, defines variables, and generates the Quadratic Unconstrained Binary Optimization (QUBO) parameters. The quantum processor performs energy minimization to seek the optimal route structure. In the event of high hardware noise or queue bottlenecks, classical backup solvers (using simulated annealing) are triggered to guarantee manifest dispatch.'
    },
    {
      q: 'How simple is it to connect this optimizer to legacy logistics management systems?',
      a: 'Our systems compile solutions into standard transportation files (GeoJSON, JSON, CSV). You can connect the optimizer directly to standard logistics systems like SAP Supply Chain, Oracle Transportation Management, or custom fleet terminals in under 48 hours using our REST API documentation.'
    }
  ];

  return (
    <section id="faq" style={{ position: 'relative' }}>
      <div className="glow-blur-1" style={{ top: '30%', left: '10%' }} />

      <div className="container" style={{ maxWidth: '800px' }}>
        {/* Section Header */}
        <div className="section-header">
          <span className="section-tag">Answering Questions</span>
          <h2 className="section-title">
            Frequently Asked <span className="gradient-text">Quantum Inquiries</span>
          </h2>
          <p className="section-subtitle">
            Get technical insights into how hybrid computation operates, constraints scaling limits, and hardware integration.
          </p>
        </div>

        {/* FAQ Accordion List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {faqs.map((faq, idx) => (
            <FAQItem key={idx} question={faq.q} answer={faq.a} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQItem({ question, answer }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div
      className="glass-card"
      style={{
        border: isOpen ? '1px solid rgba(0, 242, 254, 0.25)' : 'var(--border-glass)',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
      onClick={() => setIsOpen(!isOpen)}
    >
      {/* Header Button */}
      <div
        style={{
          padding: '24px 32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          userSelect: 'none'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <HelpCircle size={18} color="var(--color-cyan)" style={{ flexShrink: 0 }} />
          <span style={{ fontWeight: 600, fontSize: '0.95rem', color: '#fff', textAlign: 'left' }}>
            {question}
          </span>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          style={{ display: 'flex', color: 'var(--color-text-secondary)' }}
        >
          <ChevronDown size={18} />
        </motion.div>
      </div>

      {/* Answer Panel */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <div style={{
              padding: '0 32px 24px 64px',
              color: 'var(--color-text-secondary)',
              fontSize: '0.9rem',
              lineHeight: 1.6,
              borderTop: '1px solid rgba(255, 255, 255, 0.03)'
            }}>
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

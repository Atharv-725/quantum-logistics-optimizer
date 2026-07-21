import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Cpu, Terminal, ArrowRight, Menu, X } from 'lucide-react';

export default function Navbar({ onLaunchConsole }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Features', href: '#features' },
    { name: 'How It Works', href: '#how-it-works' },
    { name: 'Quantum vs Classical', href: '#comparison' },
    { name: 'Console', href: '#dashboard', onClick: (e) => { e.preventDefault(); onLaunchConsole(); } },
    { name: 'FAQ', href: '#faq' }
  ];

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 'var(--navbar-height)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        borderBottom: scrolled ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(255, 255, 255, 0)',
        background: scrolled ? 'rgba(3, 2, 20, 0.75)' : 'transparent',
        backdropFilter: scrolled ? 'blur(16px)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(16px)' : 'none',
        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
    >
      <div className="container" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Logo */}
        <a href="#" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: '#fff' }}>
          <div style={{
            background: 'linear-gradient(135deg, #00f2fe 0%, #7f00ff 100%)',
            padding: '8px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(0, 242, 254, 0.3)'
          }}>
            <Cpu size={20} color="#030214" />
          </div>
          <span style={{ fontWeight: 800, fontSize: '1.2rem', letterSpacing: '-0.03em', display: 'flex', alignItems: 'center' }}>
            QUANTUM<span style={{ color: 'var(--color-cyan)', fontWeight: 400, marginLeft: '4px' }}>LOGISTICS</span>
          </span>
        </a>

        {/* Desktop Links */}
        <nav style={{ display: 'none', gap: '30px' }} className="desktop-nav">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={link.onClick}
              style={{
                color: 'var(--color-text-secondary)',
                textDecoration: 'none',
                fontSize: '0.9rem',
                fontWeight: 500,
                transition: 'color 0.2s ease'
              }}
              onMouseEnter={(e) => e.target.style.color = '#fff'}
              onMouseLeave={(e) => e.target.style.color = 'var(--color-text-secondary)'}
            >
              {link.name}
            </a>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div style={{ display: 'none', alignItems: 'center', gap: '16px' }} className="desktop-nav">
          <button
            onClick={onLaunchConsole}
            className="btn btn-secondary"
            style={{ padding: '8px 20px', fontSize: '0.85rem', cursor: 'pointer' }}
          >
            Live Demo
          </button>
          <button
            onClick={onLaunchConsole}
            className="btn btn-primary"
            style={{ padding: '8px 20px', fontSize: '0.85rem', gap: '6px', border: 'none', cursor: 'pointer' }}
          >
            Launch Console
            <ArrowRight size={14} />
          </button>
        </div>

        {/* Mobile menu trigger */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{
            display: 'block',
            background: 'none',
            border: 'none',
            color: '#fff',
            cursor: 'pointer'
          }}
          className="mobile-menu-btn"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile nav drawer */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          style={{
            position: 'absolute',
            top: 'var(--navbar-height)',
            left: 0,
            right: 0,
            background: 'rgba(3, 2, 20, 0.95)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            zIndex: 999
          }}
        >
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={(e) => {
                setMobileMenuOpen(false);
                if (link.onClick) link.onClick(e);
              }}
              style={{
                color: 'var(--color-text-primary)',
                textDecoration: 'none',
                fontSize: '1rem',
                fontWeight: 500
              }}
            >
              {link.name}
            </a>
          ))}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
            <button
              onClick={() => { setMobileMenuOpen(false); onLaunchConsole(); }}
              className="btn btn-secondary"
              style={{ width: '100%', padding: '12px', cursor: 'pointer' }}
            >
              Live Demo
            </button>
            <button
              onClick={() => { setMobileMenuOpen(false); onLaunchConsole(); }}
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px', gap: '6px', border: 'none', cursor: 'pointer' }}
            >
              Launch Console
              <ArrowRight size={14} />
            </button>
          </div>
        </motion.div>
      )}

      {/* Media query helper styles in React */}
      <style>{`
        @media (min-width: 769px) {
          .desktop-nav {
            display: flex !important;
          }
          .mobile-menu-btn {
            display: none !important;
          }
        }
      `}</style>
    </motion.header>
  );
}

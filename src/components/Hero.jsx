import { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Play, Server, Zap, RefreshCw } from 'lucide-react';

export default function Hero({ onLaunchConsole }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      if (canvas) {
        width = canvas.width = canvas.offsetWidth;
        height = canvas.height = canvas.offsetHeight;
      }
    };
    window.addEventListener('resize', handleResize);

    // Particle nodes
    const particleCount = Math.min(50, Math.floor((width * height) / 18000));
    const particles = [];
    const mouse = { x: null, y: null, radius: 180 };

    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = (Math.random() - 0.5) * 0.4;
        this.radius = Math.random() * 3 + 2;
        this.color = Math.random() > 0.5 ? 'rgba(0, 242, 254, 0.7)' : 'rgba(127, 0, 255, 0.7)';
        this.pulse = Math.random() * Math.PI;
        this.pulseSpeed = 0.02 + Math.random() * 0.03;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.pulse += this.pulseSpeed;

        if (this.x < 0 || this.x > width) this.vx = -this.vx;
        if (this.y < 0 || this.y > height) this.vy = -this.vy;
      }

      draw() {
        ctx.beginPath();
        const activeRadius = this.radius + Math.sin(this.pulse) * 1.5;
        ctx.arc(this.x, this.y, activeRadius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      }
    }

    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    // Custom path nodes (active TSP routing visualizer overlay)
    const routeNodesCount = 6;
    const routeNodes = [];
    for (let i = 0; i < routeNodesCount; i++) {
      routeNodes.push({
        x: Math.random() * (width - 100) + 50,
        y: Math.random() * (height - 100) + 50,
        tx: Math.random() * (width - 100) + 50,
        ty: Math.random() * (height - 100) + 50,
        speed: 0.005 + Math.random() * 0.005,
        t: Math.random(),
      });
    }

    const updateRouteNodes = () => {
      routeNodes.forEach((node) => {
        node.t += node.speed;
        if (node.t >= 1) {
          node.t = 0;
          node.x = node.tx;
          node.y = node.ty;
          node.tx = Math.random() * (width - 100) + 50;
          node.ty = Math.random() * (height - 100) + 50;
        }
        // Linear interpolation
        node.cx = node.x + (node.tx - node.x) * node.t;
        node.cy = node.y + (node.ty - node.y) * node.t;
      });
    };

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    // Draw lines
    const drawConnections = () => {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 120) {
            const alpha = (1 - dist / 120) * 0.15;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(148, 163, 184, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        // Connect to mouse
        if (mouse.x !== null && mouse.y !== null) {
          const dx = particles[i].x - mouse.x;
          const dy = particles[i].y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < mouse.radius) {
            const alpha = (1 - dist / mouse.radius) * 0.3;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(0, 242, 254, ${alpha})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        }
      }
    };

    // Draw active optimized route path (quantum solver loop visualization)
    const drawQuantumRoute = () => {
      ctx.beginPath();
      ctx.moveTo(routeNodes[0].cx, routeNodes[0].cy);
      for (let i = 1; i < routeNodes.length; i++) {
        ctx.lineTo(routeNodes[i].cx, routeNodes[i].cy);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgba(127, 0, 255, 0.4)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.stroke();
      ctx.setLineDash([]); // reset

      // Draw route node hubs
      routeNodes.forEach((node, idx) => {
        ctx.beginPath();
        ctx.arc(node.cx, node.cy, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#ff007f';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#ff007f';
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.font = '10px JetBrains Mono';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.fillText(`HUB-Q${idx}`, node.cx + 10, node.cy - 5);
      });
    };

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      // Background grids
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.015)';
      ctx.lineWidth = 1;
      const gridSize = 60;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw components
      drawConnections();
      updateRouteNodes();
      drawQuantumRoute();
      particles.forEach((p) => {
        p.update();
        p.draw();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (canvas) {
        canvas.removeEventListener('mousemove', handleMouseMove);
        canvas.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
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
    <section id="hero" style={{
      position: 'relative',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      paddingTop: 'var(--navbar-height)',
      overflow: 'hidden',
      paddingBottom: '60px'
    }}>
      {/* Interactive Background Canvas */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 1,
          pointerEvents: 'auto'
        }}
      />

      {/* Decorative Glows */}
      <div className="glow-blur-1" style={{ top: '10%', left: '15%' }} />
      <div className="glow-blur-2" style={{ bottom: '20%', right: '10%' }} />

      <div className="container" style={{ width: '100%', position: 'relative', zIndex: 2 }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
          
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
          >
            {/* Tagline Badge */}
            <motion.div variants={itemVariants} style={{ marginBottom: '24px' }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 16px',
                borderRadius: '9999px',
                background: 'rgba(0, 242, 254, 0.08)',
                border: '1px solid rgba(0, 242, 254, 0.2)',
                color: 'var(--color-cyan)',
                fontSize: '0.8rem',
                fontWeight: 600,
                letterSpacing: '0.05em',
                textTransform: 'uppercase'
              }}>
                <Zap size={12} fill="var(--color-cyan)" />
                <span>IBM Quantum Partner Network</span>
              </div>
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={itemVariants}
              style={{
                fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
                fontWeight: 800,
                lineHeight: 1.1,
                letterSpacing: '-0.04em',
                marginBottom: '24px',
                fontFamily: 'var(--font-sans)'
              }}
            >
              Optimize Logistics with <br />
              <span className="gradient-neon-text" style={{ filter: 'drop-shadow(0 0 30px rgba(127, 0, 255, 0.3))' }}>
                Quantum Computing
              </span>
            </motion.h1>

            {/* Subtext */}
            <motion.p
              variants={itemVariants}
              style={{
                color: 'var(--color-text-secondary)',
                fontSize: 'clamp(1rem, 1.8vw, 1.25rem)',
                lineHeight: 1.6,
                fontWeight: 400,
                marginBottom: '40px',
                maxWidth: '680px'
              }}
            >
              Solve combinatorial explosion in Traveling Salesperson (TSP) and Vehicle Routing Problems (VRP) instantly. Bypass classical limitations using quantum annealing algorithms.
            </motion.p>

            {/* CTAs */}
            <motion.div
              variants={itemVariants}
              style={{
                display: 'flex',
                gap: '16px',
                flexWrap: 'wrap',
                justifyContent: 'center',
                alignItems: 'center'
              }}
            >
              <button onClick={onLaunchConsole} className="btn btn-primary" style={{ gap: '8px', border: 'none', cursor: 'pointer' }}>
                Start Optimizing
                <ArrowRight size={16} />
              </button>
              <button onClick={onLaunchConsole} className="btn btn-secondary" style={{ gap: '8px', cursor: 'pointer' }}>
                <Play size={16} fill="#fff" />
                Live Demo
              </button>
            </motion.div>

            {/* Stats row */}
            <motion.div
              variants={itemVariants}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '40px',
                marginTop: '80px',
                width: '100%',
                maxWidth: '650px',
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                paddingTop: '32px'
              }}
              className="hero-stats"
            >
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-mono)' }} className="gradient-neon-text">
                  100x
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Solve Acceleration
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-mono)' }} className="gradient-neon-text">
                  -18%
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Fleet Emissions
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-mono)' }} className="gradient-neon-text">
                  99.98%
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  QPU Node Uptime
                </div>
              </div>
            </motion.div>

          </motion.div>
        </div>
      </div>

      <style>{`
        @media (max-width: 600px) {
          .hero-stats {
            grid-template-columns: 1fr !important;
            gap: 20px !important;
          }
        }
      `}</style>
    </section>
  );
}

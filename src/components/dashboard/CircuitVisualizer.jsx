import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, Terminal, Play, Info, Settings, HelpCircle, Layers, Sliders, BarChart3, Binary } from 'lucide-react';

export default function CircuitVisualizer() {
  const [algorithm, setAlgorithm] = useState('grover'); // 'grover' | 'qaoa'
  const [qubits, setQubits] = useState(3); // 2 | 3 | 4
  const [iterations, setIterations] = useState(1); // 1 | 2 | 3
  const [hoveredGate, setHoveredGate] = useState(null);

  const [metadata, setMetadata] = useState({
    depth: 0,
    gateCount: 0,
    execTime: '0.0ms'
  });

  const [statevector, setStatevector] = useState([]);

  // Gate definitions for tooltips
  const gateDatabase = {
    H: {
      name: 'Hadamard Gate (H)',
      desc: 'Creates a coherent 50/50 superposition of |0⟩ and |1⟩. Maps classical basis states to quantum probabilities.',
      matrix: '[ [ 1/√2,  1/√2 ],\n  [ 1/√2, -1/√2 ] ]'
    },
    X: {
      name: 'Pauli-X Gate (NOT)',
      desc: 'Flips qubit amplitude states. Turns |0⟩ into |1⟩ and vice versa.',
      matrix: '[ [ 0, 1 ],\n  [ 1, 0 ] ]'
    },
    CX: {
      name: 'Controlled-NOT (CNOT)',
      desc: 'Entangles target qubit condition on the control wire, creating non-local quantum correlations.',
      matrix: '[ [ 1, 0, 0, 0 ],\n  [ 0, 1, 0, 0 ],\n  [ 0, 0, 0, 1 ],\n  [ 0, 0, 1, 0 ] ]'
    },
    Rz: {
      name: 'Rotation-Z Gate (Rz)',
      desc: 'Applies a parametric phase rotation around the Z-axis of the Bloch sphere, encoding path cost parameters.',
      matrix: '[ [ e^(-iθ/2),    0      ],\n  [    0,      e^(iθ/2)  ] ]'
    },
    Rx: {
      name: 'Rotation-X Gate (Rx)',
      desc: 'Applies parametric rotation around the X-axis, functioning as the mixer Hamiltonian driver.',
      matrix: '[ [  cos(θ/2), -i*sin(θ/2) ],\n  [ -i*sin(θ/2),  cos(θ/2) ] ]'
    },
    M: {
      name: 'Measurement Gate (M)',
      desc: 'Collapses the superposition state vectors into concrete classical binary bits (0 or 1) for scheduling.',
      matrix: 'Projects: |Ψ⟩ → |x⟩ with P(x) = |⟨x|Ψ⟩|²'
    }
  };

  // 1. Recalculate Statevector and Metadata
  useEffect(() => {
    // Generate state lists
    const size = Math.pow(2, qubits);
    const states = [];
    const targetStateDec = size - 1; // |11..1> target state for Grover

    // Metadata computations
    let calculatedDepth = 0;
    let calculatedGateCount = 0;
    let simulatedExec = '0.0ms';

    if (algorithm === 'grover') {
      // Grover gates calculation: H-layer (N gates) + Iterations * (Oracle + Diffuser) + Measurements (N gates)
      // Oracle: X (N) + C-Z (N-1 coupler lines) + X (N)
      // Diffuser: H (N) + X (N) + C-Z (N-1) + X (N) + H (N)
      const initGates = qubits;
      const oracleGates = qubits * 2 + (qubits - 1);
      const diffuserGates = qubits * 4 + (qubits - 1);
      const measureGates = qubits;

      calculatedGateCount = initGates + iterations * (oracleGates + diffuserGates) + measureGates;
      calculatedDepth = 2 + iterations * 8 + 1;
      simulatedExec = `${(2.4 + iterations * 1.2).toFixed(1)} ms`;

      // Statevector calculations
      // Peak at the target state. Iteration 1 is high, Iteration 2 is max, Iteration 3 overrotates
      let peakProb = 0.55;
      if (iterations === 2) peakProb = 0.92;
      if (iterations === 3) peakProb = 0.64;

      const remainingProb = (1 - peakProb) / (size - 1);

      for (let i = 0; i < size; i++) {
        const bin = i.toString(2).padStart(qubits, '0');
        const isTarget = i === targetStateDec;
        states.push({
          label: `|${bin}⟩`,
          prob: isTarget ? peakProb : remainingProb
        });
      }
    } else {
      // QAOA: H-layer (N) + Steps * (Cost + Mixer) + Measurements (N)
      // Cost: CNOT entanglers (N-1) + Rz (N)
      // Mixer: Rx (N)
      const initGates = qubits;
      const costGates = (qubits - 1) + qubits;
      const mixerGates = qubits;
      const measureGates = qubits;

      calculatedGateCount = initGates + iterations * (costGates + mixerGates) + measureGates;
      calculatedDepth = 1 + iterations * 4 + 1;
      simulatedExec = `${(3.1 + iterations * 1.5).toFixed(1)} ms`;

      // QAOA statevector displays equal peaks at optimal paths: e.g. |101..> and |010..>
      // Depth parameter improves resolution
      let peakProb = 0.28;
      if (iterations === 2) peakProb = 0.54;
      if (iterations === 3) peakProb = 0.78;

      // Select two symmetric peak states, e.g. index 5 and 10 for 4 qubits
      const peakIndex1 = Math.floor(size / 3);
      const peakIndex2 = Math.floor((2 * size) / 3);

      const remainingProb = (1 - peakProb * 2) / (size - 2);

      for (let i = 0; i < size; i++) {
        const bin = i.toString(2).padStart(qubits, '0');
        const isPeak = i === peakIndex1 || i === peakIndex2;
        states.push({
          label: `|${bin}⟩`,
          prob: isPeak ? peakProb : Math.max(0.005, remainingProb)
        });
      }
    }

    setMetadata({
      depth: calculatedDepth,
      gateCount: calculatedGateCount,
      execTime: simulatedExec
    });
    setStatevector(states);

  }, [algorithm, qubits, iterations]);

  // 2. Render SVG Qiskit Schematic layers generator
  const renderCircuitSVG = () => {
    const wireY = [];
    for (let i = 0; i < qubits; i++) {
      wireY.push(40 + i * 45);
    }

    // Width is dynamic based on algorithm complexity
    let currentX = 60;
    const items = [];

    // Draw initial wires
    const totalWidth = 100 + (algorithm === 'grover' ? iterations * 280 : iterations * 200) + 80;

    // Helper: draw single qubit gate
    const drawGate = (qIdx, label, type) => {
      const y = wireY[qIdx];
      const gateWidth = 30;
      const gateHeight = 30;
      items.push(
        <g key={`gate-${type}-${qIdx}-${currentX}`}>
          <rect
            x={currentX}
            y={y - 15}
            width={gateWidth}
            height={gateHeight}
            rx="4"
            className="circuit-gate"
            style={{
              fill: type === 'H' ? 'rgba(0, 242, 254, 0.15)' : type === 'X' ? 'rgba(255, 0, 127, 0.15)' : 'rgba(127, 0, 255, 0.15)',
              stroke: type === 'H' ? 'var(--color-cyan)' : type === 'X' ? 'var(--color-pink)' : '#a855f7',
              strokeWidth: 2,
              cursor: 'pointer'
            }}
            onMouseEnter={() => setHoveredGate(type)}
            onMouseLeave={() => setHoveredGate(null)}
          />
          <text
            x={currentX + 15}
            y={y + 4}
            fill="#fff"
            fontSize="11"
            fontWeight="800"
            fontFamily="var(--font-sans)"
            textAnchor="middle"
            pointerEvents="none"
          >
            {label}
          </text>
        </g>
      );
    };

    // Helper: draw CNOT coupler
    const drawCNOT = (ctrlQ, targetQ) => {
      const cxX = currentX + 15;
      const y1 = wireY[ctrlQ];
      const y2 = wireY[targetQ];

      items.push(
        <g key={`cnot-${ctrlQ}-${targetQ}-${currentX}`}>
          {/* Vertical coupling line */}
          <line x1={cxX} y1={y1} x2={cxX} y2={y2} stroke="var(--color-purple)" strokeWidth="2" />
          {/* Control node circle */}
          <circle cx={cxX} cy={y1} r="4" fill="var(--color-purple)" />
          {/* Target XOR target circle */}
          <circle
            cx={cxX}
            cy={y2}
            r="8"
            fill="rgba(127, 0, 255, 0.15)"
            stroke="var(--color-purple)"
            strokeWidth="2"
            style={{ cursor: 'pointer' }}
            onMouseEnter={() => setHoveredGate('CX')}
            onMouseLeave={() => setHoveredGate(null)}
          />
          <line x1={cxX - 5} y1={y2} x2={cxX + 5} y2={y2} stroke="var(--color-purple)" strokeWidth="2" />
          <line x1={cxX} y1={y2 - 5} x2={cxX} y2={y2 + 5} stroke="var(--color-purple)" strokeWidth="2" />
        </g>
      );
    };

    // Helper: draw dashed divider
    const drawDivider = (title) => {
      items.push(
        <g key={`div-${currentX}`}>
          <line
            x1={currentX}
            y1={10}
            x2={currentX}
            y2={wireY[qubits - 1] + 25}
            stroke="rgba(255, 255, 255, 0.08)"
            strokeDasharray="4,4"
          />
          <text x={currentX + 5} y="15" fill="var(--color-text-muted)" fontSize="8" fontFamily="var(--font-mono)">
            {title}
          </text>
        </g>
      );
      currentX += 20;
    };

    // Helper: draw Measurement gates
    const drawMeasurement = (qIdx) => {
      const y = wireY[qIdx];
      items.push(
        <g key={`measure-${qIdx}-${currentX}`}>
          <rect
            x={currentX}
            y={y - 15}
            width={30}
            height={30}
            rx="4"
            className="circuit-gate"
            style={{ fill: '#334155', stroke: '#64748b', strokeWidth: 2, cursor: 'pointer' }}
            onMouseEnter={() => setHoveredGate('M')}
            onMouseLeave={() => setHoveredGate(null)}
          />
          {/* Dial gauge svg paths */}
          <path d={`M ${currentX + 6} ${y + 8} A 10 10 0 0 1 ${currentX + 24} ${y + 8}`} fill="none" stroke="#fff" strokeWidth="1.5" />
          <line x1={currentX + 15} y1={y + 10} x2={currentX + 24} y2={y - 2} stroke="var(--color-cyan)" strokeWidth="1.5" />
          <text x={currentX + 26} y={y - 6} fill="rgba(255,255,255,0.5)" fontSize="7" fontFamily="var(--font-mono)">M</text>
        </g>
      );
    };

    // INITIALIZATION: Hadamard gates
    for (let q = 0; q < qubits; q++) {
      drawGate(q, 'H', 'H');
    }
    currentX += 50;

    // ALGORITHM SPECIFIC DYNAMICS
    if (algorithm === 'grover') {
      for (let iter = 0; iter < iterations; iter++) {
        // --- 1. ORACLE BLOCK ---
        drawDivider(`Oracle-${iter + 1}`);

        // Oracle inputs (X flips for database search target)
        for (let q = 0; q < qubits; q++) {
          drawGate(q, 'X', 'X');
        }
        currentX += 45;

        // Controlled couplers mapping database target state
        if (qubits === 2) {
          drawCNOT(0, 1);
          currentX += 45;
        } else if (qubits === 3) {
          drawCNOT(0, 1);
          currentX += 40;
          drawCNOT(1, 2);
          currentX += 40;
        } else {
          drawCNOT(0, 1);
          currentX += 35;
          drawCNOT(1, 2);
          currentX += 35;
          drawCNOT(2, 3);
          currentX += 35;
        }

        // Oracle outputs X gates
        for (let q = 0; q < qubits; q++) {
          drawGate(q, 'X', 'X');
        }
        currentX += 50;

        // --- 2. DIFFUSER BLOCK ---
        drawDivider(`Diffuser-${iter + 1}`);

        // H, X gates
        for (let q = 0; q < qubits; q++) {
          drawGate(q, 'H', 'H');
        }
        currentX += 45;
        for (let q = 0; q < qubits; q++) {
          drawGate(q, 'X', 'X');
        }
        currentX += 45;

        // Multi controlled Z (CNOT logic)
        if (qubits === 2) {
          drawCNOT(0, 1);
          currentX += 45;
        } else if (qubits === 3) {
          drawCNOT(0, 1);
          currentX += 40;
          drawCNOT(1, 2);
          currentX += 40;
        } else {
          drawCNOT(0, 1);
          currentX += 35;
          drawCNOT(1, 2);
          currentX += 35;
          drawCNOT(2, 3);
          currentX += 35;
        }

        // X, H gates
        for (let q = 0; q < qubits; q++) {
          drawGate(q, 'X', 'X');
        }
        currentX += 45;
        for (let q = 0; q < qubits; q++) {
          drawGate(q, 'H', 'H');
        }
        currentX += 50;
      }
    } else {
      // QAOA LAYERS
      for (let step = 0; step < iterations; step++) {
        // --- 1. COST HAMILTONIAN LAYER U(Hc, γ) ---
        drawDivider(`Cost U(Hc, γ) - Step ${step + 1}`);

        // CNOT Entanglers
        if (qubits === 2) {
          drawCNOT(0, 1);
          currentX += 45;
        } else if (qubits === 3) {
          drawCNOT(0, 1);
          currentX += 40;
          drawCNOT(1, 2);
          currentX += 40;
        } else {
          drawCNOT(0, 1);
          currentX += 35;
          drawCNOT(1, 2);
          currentX += 35;
          drawCNOT(2, 3);
          currentX += 35;
        }

        // Parametric cost rotation Rz
        for (let q = 0; q < qubits; q++) {
          drawGate(q, 'Rz', 'Rz');
        }
        currentX += 50;

        // --- 2. MIXER HAMILTONIAN LAYER U(Hm, β) ---
        drawDivider(`Mixer U(Hm, β) - Step ${step + 1}`);

        // Parametric mixer rotation Rx
        for (let q = 0; q < qubits; q++) {
          drawGate(q, 'Rx', 'Rx');
        }
        currentX += 50;
      }
    }

    // MEASUREMENT
    drawDivider('Measure');
    for (let q = 0; q < qubits; q++) {
      drawMeasurement(q);
    }

    return (
      <svg width={totalWidth} height={wireY[qubits - 1] + 50} style={{ margin: '0 auto' }}>
        {/* Horizontal wire lines */}
        {wireY.map((y, idx) => (
          <g key={`wire-${idx}`}>
            <text x="15" y={y + 4} fill="rgba(255,255,255,0.4)" fontSize="10" fontFamily="var(--font-mono)">
              q{idx}
            </text>
            <line x1="35" y1={y} x2={totalWidth - 35} y2={y} stroke="rgba(255, 255, 255, 0.15)" strokeWidth="1.5" />
          </g>
        ))}
        {items}
      </svg>
    );
  };

  return (
    <div className="db-body">
      
      {/* Welcome header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
            Quantum Circuit Viewer
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            Inspect automatically generated scheduling circuits compiled for active QPU targets.
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px' }} className="circuit-layout">
        
        {/* Left Side: Circuit SVG & Statevector */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Metadata HUD */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }} className="stats-badges">
            <div className="db-card" style={{ padding: '16px', textAlign: 'center' }}>
              <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Active Qubits</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--color-cyan)', fontFamily: 'var(--font-mono)', marginTop: '4px' }}>{qubits} Qubits</div>
            </div>
            <div className="db-card" style={{ padding: '16px', textAlign: 'center' }}>
              <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Circuit Depth</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--color-purple)', fontFamily: 'var(--font-mono)', marginTop: '4px' }}>{metadata.depth} Gates</div>
            </div>
            <div className="db-card" style={{ padding: '16px', textAlign: 'center' }}>
              <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Total Gate Count</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-mono)', marginTop: '4px' }}>{metadata.gateCount} Gates</div>
            </div>
            <div className="db-card" style={{ padding: '16px', textAlign: 'center' }}>
              <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Simulate Speed</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--color-pink)', fontFamily: 'var(--font-mono)', marginTop: '4px' }}>{metadata.execTime}</div>
            </div>
          </div>

          {/* SVG Canvas box */}
          <div className="db-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff' }}>Qiskit Quantum Circuit Layout</h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>Compiled target: IBM-Eagle-v3</span>
            </div>

            {/* SVG scrollbox container */}
            <div style={{
              background: 'rgba(2, 1, 15, 0.4)',
              border: '1px dashed rgba(255, 255, 255, 0.08)',
              borderRadius: '12px',
              padding: '24px',
              overflowX: 'auto',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '220px'
            }}>
              {renderCircuitSVG()}
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.75rem', color: 'var(--color-text-secondary)', background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px' }}>
              <Info size={16} color="var(--color-cyan)" style={{ flexShrink: 0 }} />
              <span>Hover your mouse pointer over any unitary logic gate block in the Qiskit schematic layout to read its mathematical matrix details in the Inspector.</span>
            </div>
          </div>

          {/* Statevector Amplitudes Chart */}
          <div className="db-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff' }}>Statevector Probabilities Amplitude</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '2px' }}>Measured amplitude probabilities across basis states</p>
            </div>

            {/* Probability Bars */}
            <div style={{
              height: '140px',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: '12px',
              paddingTop: '20px'
            }}>
              {statevector.map((state, idx) => (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, gap: '8px' }}>
                  <div style={{ fontSize: '0.65rem', color: state.prob > 0.15 ? 'var(--color-cyan)' : 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {(state.prob * 100).toFixed(0)}%
                  </div>
                  <div style={{
                    width: '100%',
                    height: `${Math.max(4, state.prob * 80)}px`,
                    background: state.prob > 0.15 ? 'var(--gradient-neon)' : 'rgba(255,255,255,0.05)',
                    borderRadius: '3px 3px 0 0',
                    transition: 'all 0.4s ease'
                  }} />
                  <span style={{ fontSize: '0.7rem', color: state.prob > 0.15 ? '#fff' : 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {state.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Side: Options & Inspector panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Controls */}
          <div className="db-card">
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '10px' }}>
              Circuit Configs
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '14px' }}>
              
              {/* Algorithm selection */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                  Target Algorithm
                </span>
                <div style={{
                  display: 'flex',
                  background: 'rgba(255,255,255,0.03)',
                  padding: '4px',
                  borderRadius: '8px',
                  border: 'var(--border-glass)'
                }}>
                  <button
                    onClick={() => { setAlgorithm('grover'); setIterations(1); }}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      borderRadius: '6px',
                      border: 'none',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      background: algorithm === 'grover' ? 'var(--gradient-neon)' : 'transparent',
                      color: algorithm === 'grover' ? '#030214' : 'var(--color-text-secondary)',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    Grover Database
                  </button>
                  <button
                    onClick={() => { setAlgorithm('qaoa'); setIterations(1); }}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      borderRadius: '6px',
                      border: 'none',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      background: algorithm === 'qaoa' ? 'var(--gradient-neon)' : 'transparent',
                      color: algorithm === 'qaoa' ? '#030214' : 'var(--color-text-secondary)',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    QAOA Solver
                  </button>
                </div>
              </div>

              {/* Qubit count slider */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justify: 'space-between', fontSize: '0.75rem', fontWeight: 600 }}>
                  <span style={{ color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Active Qubits</span>
                  <span style={{ color: 'var(--color-cyan)' }}>{qubits} Qubits</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="4"
                  value={qubits}
                  onChange={(e) => setQubits(parseInt(e.target.value))}
                  style={{ accentColor: 'var(--color-cyan)', cursor: 'pointer' }}
                />
              </div>

              {/* Iterations/Depth slider */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justify: 'space-between', fontSize: '0.75rem', fontWeight: 600 }}>
                  <span style={{ color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                    {algorithm === 'grover' ? 'Grover Iterations' : 'QAOA Ansatz Depth (p)'}
                  </span>
                  <span style={{ color: 'var(--color-pink)' }}>Step: {iterations}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="3"
                  value={iterations}
                  onChange={(e) => setIterations(parseInt(e.target.value))}
                  style={{ accentColor: 'var(--color-pink)', cursor: 'pointer' }}
                />
              </div>

            </div>
          </div>

          {/* Gate Inspector details */}
          <div className="db-card" style={{ flex: 1 }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '10px' }}>
              Gate Inspector
            </h3>
            
            <AnimatePresence mode="wait">
              {hoveredGate ? (
                <motion.div
                  key={hoveredGate}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '10px' }}
                >
                  <div>
                    <h4 style={{ fontSize: '0.9rem', color: 'var(--color-cyan)', fontWeight: 600 }}>
                      {gateDatabase[hoveredGate].name}
                    </h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, marginTop: '6px' }}>
                      {gateDatabase[hoveredGate].desc}
                    </p>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                      Unitary Matrix Form
                    </span>
                    <pre style={{
                      background: 'rgba(2, 1, 15, 0.6)',
                      border: 'var(--border-glass)',
                      padding: '12px',
                      borderRadius: '8px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.75rem',
                      color: 'var(--color-purple)',
                      overflowX: 'auto',
                      lineHeight: 1.4
                    }}>
                      {gateDatabase[hoveredGate].matrix}
                    </pre>
                  </div>
                </motion.div>
              ) : (
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  color: 'var(--color-text-muted)',
                  textAlign: 'center',
                  padding: '24px',
                  height: '100%',
                  minHeight: '180px'
                }}>
                  <HelpCircle size={24} />
                  <span style={{ fontSize: '0.8rem' }}>Hover over any gate block in the Qiskit schematic layout to parse unitary matrices.</span>
                </div>
              )}
            </AnimatePresence>
          </div>

        </div>

      </div>

      <style>{`
        @media (max-width: 900px) {
          .circuit-layout {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}

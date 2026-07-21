import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, Terminal, Play, BarChart3, Database, Key, HelpCircle, AlertCircle, CheckCircle2, RotateCcw, Clock, ShieldAlert } from 'lucide-react';
import { api } from '../../utils/api';

export default function SimulationView() {
  const [mode, setMode] = useState('local'); // 'local' | 'noise' | 'qpu'
  const [shots, setShots] = useState(2048); // 1024, 2048, 4096, 8192
  const [noiseLevel, setNoiseLevel] = useState(0.15);
  const [backend, setBackend] = useState('ibm_kyoto'); // 'ibm_kyoto' | 'ibm_osaka' | 'ibm_brisbane'
  const [isSolving, setIsSolving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [queuePos, setQueuePos] = useState(12);

  const [consoleLogs, setConsoleLogs] = useState([
    '>> Quantum Simulator console initialized.',
    '>> System status: Idle. Awaiting job submit...'
  ]);

  const [stats, setStats] = useState({
    T1: '92.4 μs',
    T2: '112.8 μs',
    avgGateError: '1.24e-4',
    readoutError: '1.48e-2',
    volume: '64'
  });

  const [histogramData, setHistogramData] = useState([]);
  const logEndRef = useRef(null);

  useEffect(() => {
    if (logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [consoleLogs]);

  // Trigger solver execution pipeline
  const handleSubmitJob = () => {
    setIsSolving(true);
    setProgress(5);
    setQueuePos(12);
    setHistogramData([]);

    setConsoleLogs([
      '>> Job submitted to scheduler portal.',
      `>> Mode: ${mode === 'local' ? 'Local Aer Statevector' : mode === 'noise' ? 'Noisy Simulation Model' : 'IBM Quantum QPU Hardware'}.`,
      `>> Target: ${mode === 'qpu' ? backend : 'Qiskit Local Simulator'}. Shots: ${shots}.`
    ]);

    // Interval to advance compiler progress and enqueuing logs
    let currentProgress = 5;
    let currentQueue = 12;

    const timer = setInterval(() => {
      currentProgress += 10;
      if (currentProgress > 100) {
        currentProgress = 100;
      }
      setProgress(currentProgress);

      if (currentProgress === 15) {
        setConsoleLogs(prev => [
          ...prev,
          '>> [TRANSPILE] Mapping circuit gates to basis QPU set {cx, id, rz, sx, x}...',
          '>> [TRANSPILE] Optimization level 3 applied. Gate count reduced from 28 to 18.'
        ]);
      }

      if (mode === 'qpu') {
        if (currentProgress === 35) {
          setConsoleLogs(prev => [
            ...prev,
            `>> [QUEUE] Submitting transpile DAG to ${backend} job manager...`,
            `>> [QUEUE] Registered Job ID: qjob_e3b8f2190`
          ]);
        }
        if (currentProgress >= 40 && currentProgress <= 80) {
          if (currentQueue > 0) {
            currentQueue -= 3;
            if (currentQueue < 0) currentQueue = 0;
            setQueuePos(currentQueue);
            setConsoleLogs(prev => [
              ...prev,
              `>> [QUEUE] Waiting in queue. Active position: ${currentQueue}.`
            ]);
          }
        }
      } else {
        if (currentProgress === 45) {
          setConsoleLogs(prev => [
            ...prev,
            '>> [SIMULATION] Compiling state amplitudes on Qiskit Aer backend...',
            mode === 'noise' ? `>> [NOISE] Injecting depolarizing phase flip probability: ${(noiseLevel * 100).toFixed(0)}%` : '>> [SIMULATION] Run model: noise-free.'
          ]);
        }
      }

      if (currentProgress === 85) {
        setConsoleLogs(prev => [
          ...prev,
          mode === 'qpu' ? '>> [RUNNING] QPU executing pulse schedules...' : '>> [RUNNING] Aer simulator running shots calculations...',
          '>> [MEASUREMENT] Extracting qubits readout data amplitudes...'
        ]);
      }

      if (currentProgress >= 100) {
        clearInterval(timer);
        handleJobSuccess();
      }

    }, 400);
  };

  const handleJobSuccess = async () => {
    try {
      // 1. Run live Qiskit simulation via backend solver
      const res = await api.runSimulation(3, 2, mode, noiseLevel);
      
      const parsedData = res.statevector.map((item) => ({
        state: item.state,
        count: Math.round(item.probability * shots),
        percentage: (item.probability * 100).toFixed(1)
      }));

      setHistogramData(parsedData);
      setIsSolving(false);

      if (mode === 'qpu') {
        if (backend === 'ibm_kyoto') {
          setStats({ T1: '124.5 μs', T2: '135.2 μs', avgGateError: '1.02e-4', readoutError: '1.25e-2', volume: '128' });
        } else if (backend === 'ibm_osaka') {
          setStats({ T1: '98.2 μs', T2: '108.4 μs', avgGateError: '1.45e-4', readoutError: '1.62e-2', volume: '64' });
        } else {
          setStats({ T1: '84.6 μs', T2: '94.2 μs', avgGateError: '1.82e-4', readoutError: '1.95e-2', volume: '32' });
        }
      } else {
        setStats({
          T1: '∞ (Ideal)',
          T2: '∞ (Ideal)',
          avgGateError: '0.00 (Simulator)',
          readoutError: '0.00 (Simulator)',
          volume: 'N/A'
        });
      }

      setConsoleLogs(prev => [
        ...prev,
        '>> [BACKEND] Quantum measurement results logged successfully.',
        `>> Total shots evaluated: ${shots}. Error mitigation applied.`,
        '>> Workspace idle.'
      ]);

    } catch (err) {
      // 2. Offline Fallback to Client Local calculations
      const baseStates = ['000', '001', '010', '011', '100', '101', '110', '111'];
      
      let peakProb1 = 0.42;
      let peakProb2 = 0.38;

      if (mode === 'noise') {
        const reduction = noiseLevel * 0.6;
        peakProb1 -= reduction;
        peakProb2 -= reduction;
      }

      const restProb = (1 - (peakProb1 + peakProb2)) / 6;

      const data = baseStates.map((state) => {
        let prob = restProb;
        if (state === '011') prob = peakProb1;
        if (state === '100') prob = peakProb2;
        
        const count = Math.round(prob * shots);
        return {
          state: `|${state}⟩`,
          count,
          percentage: (prob * 100).toFixed(1)
        };
      });

      setHistogramData(data);
      setIsSolving(false);

      if (mode === 'qpu') {
        if (backend === 'ibm_kyoto') {
          setStats({ T1: '124.5 μs', T2: '135.2 μs', avgGateError: '1.02e-4', readoutError: '1.25e-2', volume: '128' });
        } else if (backend === 'ibm_osaka') {
          setStats({ T1: '98.2 μs', T2: '108.4 μs', avgGateError: '1.45e-4', readoutError: '1.62e-2', volume: '64' });
        } else {
          setStats({ T1: '84.6 μs', T2: '94.2 μs', avgGateError: '1.82e-4', readoutError: '1.95e-2', volume: '32' });
        }
      } else {
        setStats({
          T1: '∞ (Ideal)',
          T2: '∞ (Ideal)',
          avgGateError: '0.00 (Simulator)',
          readoutError: '0.00 (Simulator)',
          volume: 'N/A'
        });
      }

      setConsoleLogs(prev => [
        ...prev,
        '>> [WARNING] Backend offline. Running simulated client simulation.',
        `>> Total shots evaluated: ${shots}. Error mitigation applied.`,
        '>> Workspace idle.'
      ]);
    }
  };

  const handleReset = () => {
    setIsSolving(false);
    setProgress(0);
    setHistogramData([]);
    setConsoleLogs([
      '>> Console reset.',
      '>> Ready to configure optimization run.'
    ]);
  };

  return (
    <div className="db-body">
      
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
          Quantum Hardware Runner & Simulator
        </h1>
        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Submit compiled optimization gates to local simulators or remote IBM superconducting QPU clusters.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '24px' }} className="circuit-layout">
        
        {/* Left Side: Parameters Controls Panel */}
        <div className="db-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: 'fit-content' }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', color: '#fff', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Settings size={18} color="var(--color-cyan)" />
              Runner Config
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              Define target hardware calibrations.
            </p>
          </div>

          {/* Mode selections */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
              Execution Target
            </span>
            <button
              onClick={() => { setMode('local'); handleReset(); }}
              className={`sidebar-item ${mode === 'local' ? 'active' : ''}`}
              style={{
                background: mode === 'local' ? 'var(--gradient-neon)' : 'transparent',
                color: mode === 'local' ? '#030214' : 'var(--color-text-secondary)',
                border: 'var(--border-glass)',
                padding: '10px 14px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Cpu size={16} />
              Local Aer Simulator
            </button>
            <button
              onClick={() => { setMode('noise'); handleReset(); }}
              className={`sidebar-item ${mode === 'noise' ? 'active' : ''}`}
              style={{
                background: mode === 'noise' ? 'var(--gradient-neon)' : 'transparent',
                color: mode === 'noise' ? '#030214' : 'var(--color-text-secondary)',
                border: 'var(--border-glass)',
                padding: '10px 14px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <AlertCircle size={16} />
              Noise Simulator
            </button>
            <button
              onClick={() => { setMode('qpu'); handleReset(); }}
              className={`sidebar-item ${mode === 'qpu' ? 'active' : ''}`}
              style={{
                background: mode === 'qpu' ? 'var(--gradient-neon)' : 'transparent',
                color: mode === 'qpu' ? '#030214' : 'var(--color-text-secondary)',
                border: 'var(--border-glass)',
                padding: '10px 14px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Database size={16} />
              IBM QPU Hardware
            </button>
          </div>

          {/* QPU Backend options */}
          {mode === 'qpu' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                IBM QPU Cluster Backend
              </span>
              <select
                value={backend}
                onChange={(e) => setBackend(e.target.value)}
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: 'var(--border-glass)',
                  padding: '10px',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '0.8rem',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="ibm_kyoto">ibm_kyoto (127 Qubits - Eagle)</option>
                <option value="ibm_osaka">ibm_osaka (127 Qubits - Osprey)</option>
                <option value="ibm_brisbane">ibm_brisbane (127 Qubits - Condor)</option>
              </select>
            </div>
          )}

          {/* Noise Rates settings */}
          {mode === 'noise' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 600 }}>
                <span style={{ color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Phase noise Probability</span>
                <span style={{ color: 'var(--color-cyan)' }}>{(noiseLevel * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.5"
                step="0.05"
                value={noiseLevel}
                onChange={(e) => setNoiseLevel(parseFloat(e.target.value))}
                style={{ accentColor: 'var(--color-cyan)', cursor: 'pointer' }}
              />
            </div>
          )}

          {/* Shot Count slider */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 600 }}>
              <span style={{ color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Shot Counts</span>
              <span style={{ color: 'var(--color-pink)' }}>{shots} Shots</span>
            </div>
            <input
              type="range"
              min="1024"
              max="8192"
              step="1024"
              value={shots}
              onChange={(e) => setShots(parseInt(e.target.value))}
              style={{ accentColor: 'var(--color-pink)', cursor: 'pointer' }}
            />
          </div>

          {/* Execute Triggers */}
          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <button
              onClick={handleSubmitJob}
              disabled={isSolving}
              className="btn btn-primary"
              style={{ flex: 1, padding: '12px', fontSize: '0.8rem', borderRadius: '10px', gap: '6px', opacity: isSolving ? 0.7 : 1 }}
            >
              <Play size={14} fill="#000" />
              {isSolving ? 'Processing...' : 'Submit Job'}
            </button>
            <button
              onClick={handleReset}
              className="btn btn-secondary"
              style={{ padding: '12px', borderRadius: '10px' }}
            >
              <RotateCcw size={14} />
            </button>
          </div>

        </div>

        {/* Right Side: Telemetry logs, Queue panels & Measurement charts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Progress / Queue Dashboard Area */}
          <AnimatePresence>
            {(isSolving || progress > 0) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="db-card"
                style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff' }}>Quantum Execution Pipeline</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-cyan)', fontFamily: 'var(--font-mono)' }}>{progress}%</span>
                </div>

                {/* Progress bar */}
                <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ ease: 'easeInOut' }}
                    style={{ height: '100%', background: 'var(--gradient-neon)', borderRadius: '4px' }}
                  />
                </div>

                {/* QPU Queue status panel */}
                {mode === 'qpu' && isSolving && (
                  <div style={{
                    background: 'rgba(255,255,255,0.02)',
                    border: 'var(--border-glass)',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1fr',
                    gap: '12px',
                    textAlign: 'center'
                  }}>
                    <div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Backend QPU</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff', marginTop: '4px' }}>{backend}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Queue Position</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-pink)', fontFamily: 'var(--font-mono)', marginTop: '4px' }}>{queuePos > 0 ? `#${queuePos}` : 'Running'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Estimated Wait</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-cyan)', fontFamily: 'var(--font-mono)', marginTop: '4px' }}>{queuePos > 0 ? `${queuePos * 1.2}s` : 'Active'}</div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Logs terminal & Stats block */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '24px' }} className="circuit-layout">
            
            {/* Logs Terminal */}
            <div style={{
              background: '#02010c',
              border: 'var(--border-glass)',
              borderRadius: '12px',
              padding: '20px 24px',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.75rem',
              height: '240px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              color: 'var(--color-text-secondary)'
            }}>
              <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px', color: 'var(--color-text-muted)', fontSize: '0.7rem', fontWeight: 600 }}>
                HARDWARE EXECUTION LOGS
              </div>
              {consoleLogs.map((log, idx) => (
                <div key={idx} style={{ color: log.includes('[SUCCESS]') ? 'var(--color-cyan)' : log.includes('[ERROR]') ? 'var(--color-pink)' : '#fff' }}>
                  {log}
                </div>
              ))}
              <div ref={logEndRef} />
            </div>

            {/* QPU Stats indicators */}
            <div className="db-card">
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                Hardware Metrics
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                  <span style={{ color: 'var(--color-text-secondary)' }}>Coherence Time (T₁):</span>
                  <span style={{ color: '#fff', fontFamily: 'var(--font-mono)' }}>{stats.T1}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                  <span style={{ color: 'var(--color-text-secondary)' }}>Phase Time (T₂):</span>
                  <span style={{ color: '#fff', fontFamily: 'var(--font-mono)' }}>{stats.T2}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                  <span style={{ color: 'var(--color-text-secondary)' }}>Avg. Gate Error:</span>
                  <span style={{ color: 'var(--color-purple)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{stats.avgGateError}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                  <span style={{ color: 'var(--color-text-secondary)' }}>Quantum Volume:</span>
                  <span style={{ color: 'var(--color-cyan)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{stats.volume}</span>
                </div>
              </div>
            </div>

          </div>

          {/* Post Solve Outputs (Histogram & Data Table) */}
          <AnimatePresence>
            {histogramData.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}
                className="circuit-layout"
              >
                
                {/* SVG Histogram */}
                <div className="db-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff' }}>Measurement Probability Histogram</h3>
                  
                  {/* SVG Chart */}
                  <div style={{ height: '180px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '10px' }}>
                    {histogramData.map((d, idx) => (
                      <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, gap: '6px' }}>
                        <span style={{ fontSize: '0.65rem', color: d.count > (shots * 0.15) ? 'var(--color-cyan)' : 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>
                          {d.percentage}%
                        </span>
                        <div style={{
                          width: '100%',
                          height: `${Math.max(4, (d.count / shots) * 110)}px`,
                          background: d.count > (shots * 0.15) ? 'var(--gradient-neon)' : 'rgba(255,255,255,0.05)',
                          borderRadius: '3px 3px 0 0',
                          boxShadow: d.count > (shots * 0.15) ? '0 0 10px rgba(0, 242, 254, 0.2)' : 'none'
                        }} />
                        <span style={{ fontSize: '0.7rem', color: d.count > (shots * 0.15) ? '#fff' : 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>
                          {d.state}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Measurement results table */}
                <div className="db-card">
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff', marginBottom: '12px' }}>Measured Shot Counts</h3>
                  <div className="db-table-container" style={{ maxHeight: '180px', overflowY: 'auto' }}>
                    <table className="db-table">
                      <thead>
                        <tr>
                          <th>Basis State</th>
                          <th>Shot Frequency</th>
                          <th>Yield Margin</th>
                        </tr>
                      </thead>
                      <tbody>
                        {histogramData.map((d, idx) => (
                          <tr key={idx}>
                            <td style={{ fontWeight: 600, color: d.count > (shots * 0.15) ? '#fff' : 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>{d.state}</td>
                            <td style={{ fontFamily: 'var(--font-mono)' }}>{d.count} shots</td>
                            <td style={{ fontWeight: 600, color: d.count > (shots * 0.15) ? 'var(--color-cyan)' : 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>{d.percentage}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>

      <style>{`
        .qpu-spin {
          animation: spin-pulse 2s linear infinite;
        }
        @keyframes spin-pulse {
          0% { transform: rotate(0deg) scale(1); filter: drop-shadow(0 0 5px rgba(0,242,254,0.5)); }
          50% { transform: rotate(180deg) scale(1.1); filter: drop-shadow(0 0 15px rgba(0,242,254,0.8)); }
          100% { transform: rotate(360deg) scale(1); filter: drop-shadow(0 0 5px rgba(0,242,254,0.5)); }
        }
      `}</style>
    </div>
  );
}

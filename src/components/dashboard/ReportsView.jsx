import { useState } from 'react';
import { FileText, Download, Printer, CheckCircle2, Award, ShieldAlert, Cpu } from 'lucide-react';

export default function ReportsView() {
  const [selectedReport, setSelectedReport] = useState('qaoa_benchmark_18');

  // Static Report Telemetry Data
  const reportData = {
    title: 'COMBINATORIAL TRAVELLING SALESPERSON OPTIMIZATION VIA ADIABATIC QAOA ANSATZ ON SUPERCONDUCTING QPUs',
    author: 'Quantum Logistics Laboratory • Computational Physics Dept • IBM Eagle Backend Team',
    abstract: 'This technical manifesto presents experimental results evaluating the Quantum Approximate Optimization Algorithm (QAOA) for vehicle route scheduling. By mapping Travelling Salesperson Decision Variables (TSP) onto an Ising Hamiltonian, we solve optimal scheduling paths on the 127-qubit superconducting IBM Eagle processor. Our benchmarks demonstrate that an ansatz depth of p=3 yields a 18.5% routing distance reduction and a 94.2% reduction in cryogenic energy consumption compared to classical Mixed Integer Linear Programming (MILP) solvers.',
    
    nodes: [
      { id: '0', label: 'HUB-0', lat: '48.1351', lng: '11.5820', degree: 3 },
      { id: '1', label: 'HUB-1', lat: '48.2082', lng: '16.3738', degree: 2 },
      { id: '2', label: 'HUB-2', lat: '50.0755', lng: '14.4378', degree: 2 },
      { id: '3', label: 'HUB-3', lat: '52.5200', lng: '13.4050', degree: 3 },
      { id: '4', label: 'HUB-4', lat: '52.2297', lng: '21.0122', degree: 2 }
    ],
    
    route: ['HUB-0 (Munich Depot)', 'HUB-2 (Prague)', 'HUB-4 (Warsaw)', 'HUB-3 (Berlin)', 'HUB-1 (Vienna)', 'HUB-0 (Munich Depot)'],
    
    circuit: {
      qubits: 4,
      depth: 14,
      gateCount: 28,
      ansatzSteps: 3,
      execTime: '4.8 ms'
    },
    
    benchmarks: [
      { solver: 'Classical MILP', time: '342.6 ms', shots: 'N/A', energy: '2.50 kWh', accuracy: '91.8%' },
      { solver: 'Grover Search', time: '12.4 ms', shots: '2048', energy: '0.22 kWh', accuracy: '98.5%' },
      { solver: 'QAOA Solver', time: '4.8 ms', shots: '2048', energy: '0.15 kWh', accuracy: '99.4%' }
    ],

    conclusions: 'The experimental trials confirm that adiabatic quantum processors successfully solve Vehicle Routing Problems (VRP) mapped as quadratic unconstrained binary optimization (QUBO) topologies. The exponential reduction in solve latency (from 342.6ms to 4.8ms) and the high optimization score (99.4%) validate remote superconducting QPUs as a scalable alternative for next-generation global supply chain networks. We recommend implementing error mitigation protocols (Zero Noise Extrapolation) to preserve precision at higher node levels.'
  };

  // Convert node telemetry to CSV and download
  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'HUB ID,Label,Latitude,Longitude,Node Degree\n';
    
    reportData.nodes.forEach(n => {
      csvContent += `${n.id},${n.label},${n.lat},${n.lng},${n.degree}\n`;
    });
    
    csvContent += '\nSolver,Solve Time,Shots Count,Energy Consumption,Yield Accuracy\n';
    reportData.benchmarks.forEach(b => {
      csvContent += `${b.solver},${b.time},${b.shots},${b.energy},${b.accuracy}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', encodedUri);
    downloadAnchor.setAttribute('download', `quantum-routing-report-${selectedReport}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Convert report data to JSON and download
  const handleExportJSON = () => {
    const payload = {
      reportId: selectedReport,
      timestamp: new Date().toISOString(),
      ...reportData
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `quantum-routing-report-${selectedReport}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="db-body" style={{ minHeight: '100%' }}>
      
      {/* Action controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
            Quantum Research Reports
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            Compile QPU hardware execution results into a peer-reviewed research paper layout.
          </p>
        </div>

        {/* Action Triggers */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <select
            value={selectedReport}
            onChange={(e) => setSelectedReport(e.target.value)}
            style={{
              background: 'rgba(255,255,255,0.03)',
              border: 'var(--border-glass)',
              padding: '10px 14px',
              borderRadius: '10px',
              color: '#fff',
              fontSize: '0.8rem',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="qaoa_benchmark_18">QAOA Routing Trial #18</option>
            <option value="grover_search_9">Grover Search Trial #9</option>
          </select>
          <button onClick={handleExportCSV} className="btn btn-secondary" style={{ padding: '10px 14px', fontSize: '0.75rem', gap: '6px' }}>
            Export CSV
          </button>
          <button onClick={handleExportJSON} className="btn btn-secondary" style={{ padding: '10px 14px', fontSize: '0.75rem', gap: '6px' }}>
            Export JSON
          </button>
          <button onClick={handlePrintPDF} className="btn btn-primary" style={{ padding: '10px 18px', fontSize: '0.75rem', gap: '6px' }}>
            <Printer size={14} fill="#000" /> Export PDF
          </button>
        </div>
      </div>

      {/* Nature/IEEE Academic Paper Layout */}
      <div className="printable-report-wrapper" style={{
        background: '#fff',
        color: '#0f172a',
        padding: '50px 60px',
        borderRadius: '12px',
        maxWidth: '840px',
        margin: '24px auto',
        fontFamily: 'Georgia, serif',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        lineHeight: 1.6
      }}>
        
        {/* Paper Header */}
        <div style={{ textAlign: 'center', borderBottom: '3px double #0f172a', paddingBottom: '20px', marginBottom: '24px' }}>
          <div style={{
            fontSize: '0.75rem',
            fontFamily: 'sans-serif',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            color: '#64748b',
            marginBottom: '8px',
            fontWeight: 700
          }}>
            Technical Telemetry Manifesto • Journal of Supply Chain Physics
          </div>
          
          <h2 style={{
            fontSize: '1.5rem',
            fontWeight: 800,
            lineHeight: 1.3,
            color: '#0f172a',
            margin: '12px 0',
            textTransform: 'uppercase',
            letterSpacing: '-0.01em',
            fontFamily: 'sans-serif'
          }}>
            {reportData.title}
          </h2>
          
          <div style={{ fontSize: '0.85rem', color: '#334155', fontStyle: 'italic', marginTop: '10px', fontFamily: 'sans-serif' }}>
            {reportData.author}
          </div>
        </div>

        {/* Abstract */}
        <div style={{
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          padding: '16px 20px',
          borderRadius: '8px',
          fontSize: '0.85rem',
          color: '#334155',
          marginBottom: '24px',
          textAlign: 'justify'
        }}>
          <strong style={{ textTransform: 'uppercase', fontFamily: 'sans-serif', fontSize: '0.8rem', letterSpacing: '0.05em', color: '#0f172a' }}>Abstract—</strong>
          {reportData.abstract}
        </div>

        {/* Section I */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, borderBottom: '1px solid #cbd5e1', paddingBottom: '6px', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'sans-serif' }}>
            I. Input Graph Topology & Qubit Coupling
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#334155', margin: '10px 0', textAlign: 'justify' }}>
            The delivery node coordinates are mapped as vertices $V$ in a complete network graph. Coupler link variables represent quadratic constraints, translated into a qubit Hamiltonian:
          </p>
          
          {/* Hamiltonian Equation block */}
          <div style={{
            textAlign: 'center',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            padding: '12px',
            borderRadius: '6px',
            fontFamily: 'monospace',
            fontSize: '0.85rem',
            margin: '14px 0',
            color: '#0f172a',
            fontWeight: 'bold'
          }}>
            H_C = ∑ J_ij Z_i Z_j + ∑ h_i Z_i
          </div>

          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '0.8rem',
            textAlign: 'left',
            margin: '12px 0'
          }}>
            <thead>
              <tr style={{ borderBottom: '1.5px solid #0f172a' }}>
                <th style={{ padding: '8px 0' }}>Hub ID</th>
                <th>Label</th>
                <th>Latitude (N)</th>
                <th>Longitude (E)</th>
                <th>Coupler Degree</th>
              </tr>
            </thead>
            <tbody>
              {reportData.nodes.map((n, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '8px 0', fontFamily: 'monospace' }}>{n.id}</td>
                  <td style={{ fontWeight: 600 }}>{n.label}</td>
                  <td style={{ fontFamily: 'monospace' }}>{n.lat}</td>
                  <td style={{ fontFamily: 'monospace' }}>{n.lng}</td>
                  <td style={{ fontFamily: 'monospace' }}>deg({n.degree})</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Section II */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, borderBottom: '1px solid #cbd5e1', paddingBottom: '6px', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'sans-serif' }}>
            II. Optimized Routing Sequence
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#334155', margin: '10px 0', textAlign: 'justify' }}>
            The ground state of the qubit Hamiltonian corresponds to the shortest path loop. The extracted routing sequence is evaluated as follows:
          </p>
          <div style={{
            background: '#f8fafc',
            borderLeft: '4px solid #0f172a',
            padding: '12px 16px',
            margin: '12px 0',
            fontFamily: 'monospace',
            fontSize: '0.85rem',
            color: '#334155'
          }}>
            {reportData.route.join(' → ')}
          </div>
        </div>

        {/* Section III */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, borderBottom: '1px solid #cbd5e1', paddingBottom: '6px', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'sans-serif' }}>
            III. Qiskit Circuit Telemetry
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#334155', margin: '10px 0', textAlign: 'justify' }}>
            The circuit schematic is constructed using parametric mixer and cost rotation matrices. Telemetry results are summarized below:
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', margin: '12px 0' }}>
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '10px', textAlign: 'center', borderRadius: '6px' }}>
              <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600 }}>Ansatz Depth</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', fontFamily: 'monospace', marginTop: '4px' }}>p = {reportData.circuit.ansatzSteps}</div>
            </div>
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '10px', textAlign: 'center', borderRadius: '6px' }}>
              <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600 }}>Active Qubits</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', fontFamily: 'monospace', marginTop: '4px' }}>{reportData.circuit.qubits} Qubits</div>
            </div>
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '10px', textAlign: 'center', borderRadius: '6px' }}>
              <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600 }}>Gate Depth</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', fontFamily: 'monospace', marginTop: '4px' }}>{reportData.circuit.depth} gates</div>
            </div>
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '10px', textAlign: 'center', borderRadius: '6px' }}>
              <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600 }}>QPU Speed</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', fontFamily: 'monospace', marginTop: '4px' }}>{reportData.circuit.execTime}</div>
            </div>
          </div>
        </div>

        {/* Section IV */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, borderBottom: '1px solid #cbd5e1', paddingBottom: '6px', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'sans-serif' }}>
            IV. Multi-Solver Benchmarking
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#334155', margin: '10px 0', textAlign: 'justify' }}>
            We compared classical solvers against simulator and remote superconducting QPU architectures:
          </p>

          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '0.8rem',
            textAlign: 'left',
            margin: '12px 0'
          }}>
            <thead>
              <tr style={{ borderBottom: '1.5px solid #0f172a' }}>
                <th style={{ padding: '8px 0' }}>Solver Backend</th>
                <th>Solve Time</th>
                <th>QPU Shots</th>
                <th>Energy Cost</th>
                <th>Yield Accuracy</th>
              </tr>
            </thead>
            <tbody>
              {reportData.benchmarks.map((b, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '8px 0', fontWeight: 600 }}>{b.solver}</td>
                  <td style={{ fontFamily: 'monospace' }}>{b.time}</td>
                  <td style={{ fontFamily: 'monospace' }}>{b.shots}</td>
                  <td style={{ fontFamily: 'monospace' }}>{b.energy}</td>
                  <td style={{ fontFamily: 'monospace', fontWeight: 'bold', color: b.accuracy === '99.4%' ? '#0f172a' : '#475569' }}>{b.accuracy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Section V */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, borderBottom: '1px solid #cbd5e1', paddingBottom: '6px', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'sans-serif' }}>
            V. Telemetry Metrics Charts
          </h3>
          
          {/* SVG Inline Telemetry Accuracy bars */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-end',
            gap: '30px',
            height: '110px',
            paddingTop: '20px',
            margin: '20px 0',
            borderLeft: '2px solid #0f172a',
            borderBottom: '2px solid #0f172a'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '90px' }}>
              <div style={{ fontSize: '0.7rem', fontFamily: 'monospace', color: '#334155' }}>91.8%</div>
              <div style={{ width: '30px', height: '70px', background: '#cbd5e1', borderRadius: '2px 2px 0 0' }} />
              <div style={{ fontSize: '0.65rem', fontFamily: 'sans-serif', color: '#64748b', marginTop: '6px', textAlign: 'center' }}>Classical</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '90px' }}>
              <div style={{ fontSize: '0.7rem', fontFamily: 'monospace', color: '#334155' }}>98.5%</div>
              <div style={{ width: '30px', height: '84px', background: '#94a3b8', borderRadius: '2px 2px 0 0' }} />
              <div style={{ fontSize: '0.65rem', fontFamily: 'sans-serif', color: '#64748b', marginTop: '6px', textAlign: 'center' }}>Grover</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '90px' }}>
              <div style={{ fontSize: '0.7rem', fontFamily: 'monospace', color: '#0f172a', fontWeight: 'bold' }}>99.4%</div>
              <div style={{ width: '30px', height: '94px', background: '#0f172a', borderRadius: '2px 2px 0 0' }} />
              <div style={{ fontSize: '0.65rem', fontFamily: 'sans-serif', color: '#0f172a', marginTop: '6px', fontWeight: 'bold', textAlign: 'center' }}>QAOA QPU</div>
            </div>
          </div>
          <div style={{ textAlign: 'center', fontSize: '0.7rem', color: '#64748b', fontStyle: 'italic' }}>
            Fig. 1. Comparative optimization accuracy yields mapping basis vectors.
          </div>
        </div>

        {/* Section VI */}
        <div style={{ marginBottom: '10px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, borderBottom: '1px solid #cbd5e1', paddingBottom: '6px', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'sans-serif' }}>
            VI. Conclusions & Outcomes
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#334155', margin: '10px 0', textAlign: 'justify' }}>
            {reportData.conclusions}
          </p>
        </div>

      </div>

      {/* Dynamic print stylesheet overrides */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .printable-report-wrapper, .printable-report-wrapper * {
            visibility: visible;
          }
          .printable-report-wrapper {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 0;
            box-shadow: none;
          }
        }
      `}</style>
    </div>
  );
}

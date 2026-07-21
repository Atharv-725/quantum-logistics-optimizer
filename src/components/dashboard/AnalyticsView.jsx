import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Zap, Clock, BatteryCharging, CheckCircle2, Info, Download } from 'lucide-react';
import { api } from '../../utils/api';

export default function AnalyticsView() {
  const initialKpis = [
    { title: 'Distance Savings', value: '1,240 km', change: '-18.5%', isPos: true, icon: <Zap size={18} color="var(--color-cyan)" />, sub: 'Scope-3 footprints saved' },
    { title: 'Execution speed', value: '4.8 ms', change: 'Avg solve', isPos: true, icon: <Clock size={18} color="var(--color-purple)" />, sub: 'using QAOA hardware' },
    { title: 'Energy Consumption', value: '0.15 kWh', change: '-94.2%', isPos: true, icon: <BatteryCharging size={18} color="var(--color-pink)" />, sub: 'cryo QPU vs CPU grid' },
    { title: 'Optimization Yield', value: '99.4%', change: 'Near-optimal', isPos: true, icon: <CheckCircle2 size={18} color="var(--color-cyan)" />, sub: 'eigenvalue accuracy' }
  ];

  const [kpis, setKpis] = useState(initialKpis);

  useEffect(() => {
    const fetchKPIs = async () => {
      try {
        const data = await api.getKPI();
        setKpis([
          { title: 'Distance Savings', value: data.distance_savings, change: data.distance_savings_percent, isPos: true, icon: <Zap size={18} color="var(--color-cyan)" />, sub: 'Scope-3 footprints saved' },
          { title: 'Execution speed', value: data.execution_speed, change: 'Avg solve', isPos: true, icon: <Clock size={18} color="var(--color-purple)" />, sub: 'using QAOA hardware' },
          { title: 'Energy Consumption', value: data.energy_consumption, change: data.energy_savings_percent, isPos: true, icon: <BatteryCharging size={18} color="var(--color-pink)" />, sub: 'cryo QPU vs CPU grid' },
          { title: 'Optimization Yield', value: data.optimization_yield, change: 'Near-optimal', isPos: true, icon: <CheckCircle2 size={18} color="var(--color-cyan)" />, sub: 'eigenvalue accuracy' }
        ]);
      } catch (err) {
        console.log('Backend offline. Keeping simulated local KPIs.');
      }
    };
    fetchKPIs();
  }, []);

  useEffect(() => {
    // Check if Plotly is loaded (defensive)
    const Plotly = window.Plotly;
    if (!Plotly) {
      console.warn('Plotly.js not found in window registry.');
      return;
    }

    const defaultLayout = {
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(0,0,0,0)',
      font: { family: 'Inter, sans-serif', color: '#94a3b8', size: 10 },
      margin: { t: 30, r: 20, l: 40, b: 35 },
      showlegend: false,
      xaxis: { gridcolor: 'rgba(255, 255, 255, 0.05)', zeroline: false },
      yaxis: { gridcolor: 'rgba(255, 255, 255, 0.05)', zeroline: false }
    };

    const config = { responsive: true, displayModeBar: true, displaylogo: false, modeBarButtonsToRemove: ['select2d', 'lasso2d'] };

    // 1. RUNTIME COMPARISON (Bar Chart)
    Plotly.newPlot('chart-runtime', [{
      x: ['Classical (MILP)', 'Grover Search', 'QAOA Solver'],
      y: [342.6, 12.4, 4.8],
      type: 'bar',
      marker: {
        color: ['rgba(255, 255, 255, 0.15)', 'rgba(0, 242, 254, 0.7)', 'rgba(255, 0, 127, 0.7)'],
        line: { color: ['rgba(255,255,255,0.3)', 'var(--color-cyan)', 'var(--color-pink)'], width: 1.5 }
      }
    }], {
      ...defaultLayout,
      title: { text: 'Solve Runtime (ms) - Lower is Better', font: { color: '#fff', size: 12, weight: 600 } },
      yaxis: { ...defaultLayout.yaxis, title: 'Duration (ms)', type: 'log' } // log scale since Classical is huge
    }, config);

    // 2. DISTANCE COMPARISON (Grouped Bar)
    Plotly.newPlot('chart-distance', [
      {
        name: 'Classical Distance',
        x: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        y: [3400, 3600, 3900, 4200, 4500, 4800],
        type: 'bar',
        marker: { color: 'rgba(255,255,255,0.08)', line: { color: 'rgba(255,255,255,0.15)', width: 1 } }
      },
      {
        name: 'Quantum Dist.',
        x: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        y: [2800, 2950, 3200, 3450, 3650, 3900],
        type: 'bar',
        marker: { color: 'rgba(0, 242, 254, 0.6)', line: { color: 'var(--color-cyan)', width: 1 } }
      }
    ], {
      ...defaultLayout,
      title: { text: 'Monthly Fleet Distance (km)', font: { color: '#fff', size: 12, weight: 600 } },
      barmode: 'group',
      showlegend: true,
      legend: { font: { size: 9 }, x: 0, y: 1.1, orientation: 'h' }
    }, config);

    // 3. COST COMPARISON (Donut chart)
    Plotly.newPlot('chart-cost', [{
      values: [68, 22, 10],
      labels: ['Fleet Dispatch', 'QPU Cryo compute', 'Classical Overheads'],
      type: 'pie',
      hole: 0.6,
      marker: {
        colors: ['#0f0d3b', '#00f2fe', '#ff007f']
      },
      textinfo: 'percent',
      textfont: { size: 10, color: '#fff' }
    }], {
      ...defaultLayout,
      title: { text: 'Routing Cost Breakdown', font: { color: '#fff', size: 12, weight: 600 } },
      margin: { t: 40, r: 10, l: 10, b: 10 }
    }, config);

    // 4. QUANTUM SPEEDUP (Line Curve)
    const sizeX = [5, 10, 15, 20, 25, 30, 35, 40];
    const speedupY = [2, 8, 24, 68, 142, 348, 890, 2150];
    Plotly.newPlot('chart-speedup', [{
      x: sizeX,
      y: speedupY,
      type: 'scatter',
      mode: 'lines+markers',
      line: { shape: 'spline', color: 'rgba(127, 0, 255, 0.8)', width: 3 },
      marker: { color: 'var(--color-cyan)', size: 6 }
    }], {
      ...defaultLayout,
      title: { text: 'Solve Speedup Factor vs Node Count', font: { color: '#fff', size: 12, weight: 600 } },
      xaxis: { ...defaultLayout.xaxis, title: 'Qubits / Route Nodes' },
      yaxis: { ...defaultLayout.yaxis, title: 'Speedup Ratio (x-times)' }
    }, config);

    // 5. ALGORITHM ACCURACY (Gauge/Indicator chart)
    Plotly.newPlot('chart-accuracy', [
      {
        type: "indicator",
        value: 99.4,
        number: { suffix: "%", font: { color: '#fff' } },
        title: { text: "QAOA Yield", font: { size: 10, color: '#94a3b8' } },
        domain: { x: [0, 0.45], y: [0, 1] },
        gauge: {
          axis: { range: [80, 100], tickwidth: 1, tickcolor: "rgba(255,255,255,0.2)" },
          bar: { color: "var(--color-pink)" },
          bgcolor: "rgba(255,255,255,0.03)",
          borderwidth: 1,
          bordercolor: "rgba(255,255,255,0.1)"
        },
        mode: "gauge+number"
      },
      {
        type: "indicator",
        value: 91.8,
        number: { suffix: "%", font: { color: '#fff' } },
        title: { text: "Classical Yield", font: { size: 10, color: '#94a3b8' } },
        domain: { x: [0.55, 1], y: [0, 1] },
        gauge: {
          axis: { range: [80, 100], tickwidth: 1, tickcolor: "rgba(255,255,255,0.2)" },
          bar: { color: "rgba(255,255,255,0.15)" },
          bgcolor: "rgba(255,255,255,0.03)",
          borderwidth: 1,
          bordercolor: "rgba(255,255,255,0.1)"
        },
        mode: "gauge+number"
      }
    ], {
      ...defaultLayout,
      title: { text: 'Optimization Score Comparison', font: { color: '#fff', size: 12, weight: 600 } },
      margin: { t: 40, r: 20, l: 20, b: 10 }
    }, config);

    // 6. DENSITY HEATMAP
    // Coordinates density surrounding depot
    const xCoords = Array.from({ length: 100 }, () => 11.5 + Math.random() * 0.15);
    const yCoords = Array.from({ length: 100 }, () => 48.1 + Math.random() * 0.1);
    Plotly.newPlot('chart-heatmap', [{
      x: xCoords,
      y: yCoords,
      type: 'histogram2dcontour',
      colorscale: [
        [0, 'rgba(3,2,20,0)'],
        [0.3, 'rgba(127, 0, 255, 0.3)'],
        [0.7, 'rgba(0, 242, 254, 0.6)'],
        [1, 'rgba(255, 0, 127, 0.8)']
      ],
      showscale: false
    }], {
      ...defaultLayout,
      title: { text: 'Geospatial Hub Density Heatmap', font: { color: '#fff', size: 12, weight: 600 } },
      xaxis: { ...defaultLayout.xaxis, title: 'Longitude' },
      yaxis: { ...defaultLayout.yaxis, title: 'Latitude' }
    }, config);

    // 7. NETWORK GRAPH (Node-link)
    // Custom nodes layout coordinates
    const nodesX = [0.1, 0.3, 0.6, 0.8, 0.4];
    const nodesY = [0.2, 0.8, 0.3, 0.7, 0.5];
    const edgeLinesX = [];
    const edgeLinesY = [];
    // Edges connecting nodes
    const links = [[0, 1], [1, 4], [4, 2], [2, 3], [3, 0], [4, 0], [4, 3]];
    links.forEach(([u, v]) => {
      edgeLinesX.push(nodesX[u], nodesX[v], null);
      edgeLinesY.push(nodesY[u], nodesY[v], null);
    });

    Plotly.newPlot('chart-network', [
      {
        x: edgeLinesX,
        y: edgeLinesY,
        type: 'scatter',
        mode: 'lines',
        line: { color: 'rgba(255, 255, 255, 0.1)', width: 1.5 },
        hoverinfo: 'none'
      },
      {
        x: nodesX,
        y: nodesY,
        type: 'scatter',
        mode: 'markers+text',
        marker: { color: 'var(--color-cyan)', size: 12, line: { color: '#fff', width: 1.5 } },
        text: ['HUB-0', 'HUB-1', 'HUB-2', 'HUB-3', 'HUB-4'],
        textposition: 'top center',
        textfont: { color: '#fff', size: 8, family: 'JetBrains Mono' }
      }
    ], {
      ...defaultLayout,
      title: { text: 'Hamiltonian Qubit Couplers Network', font: { color: '#fff', size: 12, weight: 600 } },
      xaxis: { visible: false },
      yaxis: { visible: false }
    }, config);

    // 8. VEHICLE UTILIZATION
    Plotly.newPlot('chart-utilization', [{
      x: ['Truck A', 'Truck B', 'Truck C', 'Truck D'],
      y: [84, 72, 91, 65],
      type: 'bar',
      marker: {
        color: 'rgba(0, 242, 254, 0.3)',
        line: { color: 'var(--color-cyan)', width: 1.5 }
      }
    }], {
      ...defaultLayout,
      title: { text: 'Payload Capacity Utilization (%)', font: { color: '#fff', size: 12, weight: 600 } },
      yaxis: { ...defaultLayout.yaxis, title: 'Percentage (%)', range: [0, 100] }
    }, config);

  }, []);

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="db-body" style={{ minHeight: '100%' }}>
      {/* 1. Header controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
            Advanced Performance Analytics
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            Multi-solver telemetry benchmarks. Renders comparative runtime scales, speedups, and network link densities.
          </p>
        </div>

        <button onClick={handlePrintPDF} className="btn btn-secondary" style={{ padding: '10px 18px', fontSize: '0.8rem', gap: '6px' }}>
          <Download size={14} /> Download Analytics Report
        </button>
      </div>

      {/* 2. KPI Cards row */}
      <div className="db-stats-grid">
        {kpis.map((kpi, idx) => (
          <div key={idx} className="db-card" style={{ position: 'relative', overflow: 'hidden' }}>
            <div className="db-card-header">
              <span className="db-card-title">{kpi.title}</span>
              <div style={{
                background: 'rgba(255,255,255,0.03)',
                border: 'var(--border-glass)',
                padding: '6px',
                borderRadius: '8px'
              }}>
                {kpi.icon}
              </div>
            </div>
            <div className="db-card-value" style={{ margin: '8px 0' }}>{kpi.value}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className="trend-up" style={{ fontSize: '0.75rem' }}>{kpi.change}</span>
              <span className="db-card-subtext">{kpi.sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* 3. Plotly Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
        
        {/* Chart 1 */}
        <div className="db-card" style={{ height: '300px' }}>
          <div id="chart-runtime" style={{ width: '100%', height: '100%' }} />
        </div>

        {/* Chart 2 */}
        <div className="db-card" style={{ height: '300px' }}>
          <div id="chart-distance" style={{ width: '100%', height: '100%' }} />
        </div>

        {/* Chart 3 */}
        <div className="db-card" style={{ height: '300px' }}>
          <div id="chart-cost" style={{ width: '100%', height: '100%' }} />
        </div>

        {/* Chart 4 */}
        <div className="db-card" style={{ height: '300px' }}>
          <div id="chart-speedup" style={{ width: '100%', height: '100%' }} />
        </div>

        {/* Chart 5 */}
        <div className="db-card" style={{ height: '300px' }}>
          <div id="chart-accuracy" style={{ width: '100%', height: '100%' }} />
        </div>

        {/* Chart 6 */}
        <div className="db-card" style={{ height: '300px' }}>
          <div id="chart-heatmap" style={{ width: '100%', height: '100%' }} />
        </div>

        {/* Chart 7 */}
        <div className="db-card" style={{ height: '300px' }}>
          <div id="chart-network" style={{ width: '100%', height: '100%' }} />
        </div>

        {/* Chart 8 */}
        <div className="db-card" style={{ height: '300px' }}>
          <div id="chart-utilization" style={{ width: '100%', height: '100%' }} />
        </div>

      </div>

      {/* Info notice */}
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.75rem', color: 'var(--color-text-secondary)', background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', marginTop: '20px' }}>
        <Info size={16} color="var(--color-cyan)" style={{ flexShrink: 0 }} />
        <span>You can hover over any chart to inspect coordinate points, zoom in/out on network graphs, filter legend components, or click the camera icon in the toolbar to export the chart directly as a PNG.</span>
      </div>

    </div>
  );
}

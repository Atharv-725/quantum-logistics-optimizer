import { useState, useEffect, useCallback } from 'react';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  MarkerType
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Plus, Trash2, Download, Upload, Activity, Layers, Network, Grid, CheckCircle2, AlertTriangle } from 'lucide-react';

// Default initial nodes
const initialNodes = [
  { id: '0', position: { x: 100, y: 100 }, data: { label: 'HUB-0' } },
  { id: '1', position: { x: 300, y: 80 }, data: { label: 'HUB-1' } },
  { id: '2', position: { x: 200, y: 220 }, data: { label: 'HUB-2' } }
];

// Default initial edges (animated, custom styled labels)
const initialEdges = [
  { id: 'e0-1', source: '0', target: '1', label: '12', animated: true, data: { weight: 12 } },
  { id: 'e1-2', source: '1', target: '2', label: '8', animated: true, data: { weight: 8 } }
];

export default function GraphEditor() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedEdge, setSelectedEdge] = useState(null);
  const [weightVal, setWeightVal] = useState('');

  // Math variables
  const [adjacencyMatrix, setAdjacencyMatrix] = useState([]);
  const [distanceMatrix, setDistanceMatrix] = useState([]);
  const [degrees, setDegrees] = useState({});
  const [stats, setStats] = useState({
    density: '0.00',
    isConnected: false
  });

  // Track weight input sync
  useEffect(() => {
    if (selectedEdge) {
      setWeightVal(selectedEdge.data?.weight?.toString() || '10');
    }
  }, [selectedEdge]);

  // Recalculate Matrices and stats
  useEffect(() => {
    const V = nodes.length;
    const sortedNodes = [...nodes].sort((a, b) => a.id.localeCompare(b.id));
    const idToIndex = {};
    sortedNodes.forEach((node, idx) => {
      idToIndex[node.id] = idx;
    });

    // 1. Degree calculation
    const degreeCounts = {};
    nodes.forEach(n => degreeCounts[n.id] = 0);
    edges.forEach(e => {
      if (degreeCounts[e.source] !== undefined) degreeCounts[e.source]++;
      if (degreeCounts[e.target] !== undefined) degreeCounts[e.target]++;
    });
    setDegrees(degreeCounts);

    // 2. Adjacency Matrix
    const adj = Array.from({ length: V }, () => Array(V).fill(0));
    edges.forEach(e => {
      const u = idToIndex[e.source];
      const v = idToIndex[e.target];
      const w = parseInt(e.label) || 10;
      if (u !== undefined && v !== undefined) {
        adj[u][v] = w;
        adj[v][u] = w; // Undirected graph mapping
      }
    });
    setAdjacencyMatrix(adj);

    // 3. Distance Matrix (Floyd-Warshall)
    const dist = Array.from({ length: V }, () => Array(V).fill(Infinity));
    for (let i = 0; i < V; i++) dist[i][i] = 0;

    edges.forEach(e => {
      const u = idToIndex[e.source];
      const v = idToIndex[e.target];
      const w = parseInt(e.label) || 10;
      if (u !== undefined && v !== undefined) {
        dist[u][v] = w;
        dist[v][u] = w;
      }
    });

    for (let k = 0; k < V; k++) {
      for (let i = 0; i < V; i++) {
        for (let j = 0; j < V; j++) {
          if (dist[i][k] + dist[k][j] < dist[i][j]) {
            dist[i][j] = dist[i][k] + dist[k][j];
          }
        }
      }
    }
    setDistanceMatrix(dist);

    // 4. Density & Connectivity
    const E = edges.length;
    const dens = V > 1 ? (2 * E) / (V * (V - 1)) : 0;

    // BFS connectedness check
    let isConnected = false;
    if (V > 0) {
      const visited = new Set();
      const queue = [nodes[0].id];
      visited.add(nodes[0].id);

      while (queue.length > 0) {
        const curr = queue.shift();
        edges.forEach(e => {
          if (e.source === curr && !visited.has(e.target)) {
            visited.add(e.target);
            queue.push(e.target);
          }
          if (e.target === curr && !visited.has(e.source)) {
            visited.add(e.source);
            queue.push(e.source);
          }
        });
      }
      isConnected = visited.size === V;
    }

    setStats({
      density: dens.toFixed(2),
      isConnected
    });

  }, [nodes, edges]);

  // Connect handler
  const onConnect = useCallback(
    (params) => {
      const edgeId = `e${params.source}-${params.target}`;
      const newEdge = {
        ...params,
        id: edgeId,
        label: '10',
        animated: true,
        data: { weight: 10 }
      };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges]
  );

  // Add custom node
  const handleAddNode = () => {
    const nextId = nodes.length > 0 ? (Math.max(...nodes.map(n => parseInt(n.id) || 0)) + 1).toString() : '0';
    const newNode = {
      id: nextId,
      position: { x: Math.random() * 250 + 50, y: Math.random() * 200 + 40 },
      data: { label: `HUB-${nextId}` }
    };
    setNodes((nds) => [...nds, newNode]);
  };

  // Delete selected nodes/edges
  const handleDeleteSelected = () => {
    const selectedNodes = nodes.filter(n => n.selected).map(n => n.id);
    if (selectedNodes.length > 0) {
      setNodes(nds => nds.filter(n => !n.selected));
      setEdges(eds => eds.filter(e => !selectedNodes.includes(e.source) && !selectedNodes.includes(e.target)));
    }
    setEdges(eds => eds.filter(e => !e.selected));
    setSelectedEdge(null);
  };

  // Edge Selection click
  const onEdgeClick = (evt, edge) => {
    setSelectedEdge(edge);
  };

  // Update edge weight
  const handleUpdateWeight = () => {
    if (!selectedEdge) return;
    const w = parseInt(weightVal) || 10;
    setEdges((eds) =>
      eds.map((e) => (e.id === selectedEdge.id ? { ...e, label: w.toString(), data: { weight: w } } : e))
    );
    setSelectedEdge(null);
  };

  // Generate random complete/connected graph layout
  const handleGenerateRandom = () => {
    const size = 5;
    const generatedNodes = [];
    const generatedEdges = [];

    // Add nodes
    for (let i = 0; i < size; i++) {
      generatedNodes.push({
        id: i.toString(),
        position: {
          x: 150 + Math.cos((i * 2 * Math.PI) / size) * 100,
          y: 120 + Math.sin((i * 2 * Math.PI) / size) * 100
        },
        data: { label: `HUB-${i}` }
      });
    }

    // Connect them sequentially to ensure connectivity
    for (let i = 0; i < size - 1; i++) {
      const weight = Math.floor(Math.random() * 15) + 5;
      generatedEdges.push({
        id: `e${i}-${i + 1}`,
        source: i.toString(),
        target: (i + 1).toString(),
        label: weight.toString(),
        animated: true,
        data: { weight }
      });
    }

    // Add a couple of random cross connections
    const extraWeight = Math.floor(Math.random() * 15) + 5;
    generatedEdges.push({
      id: `e0-3`,
      source: '0',
      target: '3',
      label: extraWeight.toString(),
      animated: true,
      data: { weight: extraWeight }
    });

    setNodes(generatedNodes);
    setEdges(generatedEdges);
    setSelectedEdge(null);
  };

  // Export JSON Graph
  const handleExportJSON = () => {
    const payload = {
      nodes: nodes.map(n => ({ id: n.id, label: n.data.label, pos: n.position })),
      edges: edges.map(e => ({ id: e.id, source: e.source, target: e.target, weight: e.data?.weight || 10 }))
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'quantum-graph-topology.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import CSV Graph
  const handleCSVImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const lines = text.split('\n');
      
      const newNodes = [];
      const newEdges = [];

      lines.forEach((line, index) => {
        const parts = line.split(',');
        if (parts.length < 3) return;

        const firstCol = parts[0].trim();
        const secondCol = parts[1].trim();
        const thirdCol = parts[2].trim();

        // Check if node row or edge row
        if (firstCol.toLowerCase() === 'node') {
          newNodes.push({
            id: secondCol,
            position: { x: Math.random() * 250 + 50, y: Math.random() * 200 + 40 },
            data: { label: thirdCol || `HUB-${secondCol}` }
          });
        } else if (firstCol.toLowerCase() === 'edge') {
          const w = parseInt(thirdCol) || 10;
          newEdges.push({
            id: `e${secondCol}-${thirdCol}`,
            source: secondCol,
            target: thirdCol,
            label: w.toString(),
            animated: true,
            data: { weight: w }
          });
        }
      });

      if (newNodes.length > 0) {
        setNodes(newNodes);
        setEdges(newEdges);
      }
    };
    reader.readAsText(file);
  };

  const sortedNodeIds = [...nodes].map(n => n.id).sort((a, b) => a.localeCompare(b.id));

  return (
    <div className="db-body">
      {/* 1. Header controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
            Interactive Graph Editor
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            Design network nodes and edit qubit couplers. Connect edges to trace Floyd-Warshall distance routes.
          </p>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={handleAddNode} className="btn btn-primary" style={{ padding: '10px 18px', fontSize: '0.8rem', gap: '6px' }}>
            <Plus size={14} /> Add Hub
          </button>
          <button onClick={handleDeleteSelected} className="btn btn-secondary" style={{ padding: '10px 18px', fontSize: '0.8rem', gap: '6px', color: 'var(--color-pink)' }}>
            <Trash2 size={14} /> Delete Selected
          </button>
        </div>
      </div>

      {/* 2. Visualizer Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px' }} className="circuit-layout">
        
        {/* React Flow Panel */}
        <div style={{ height: '420px', borderRadius: '16px', overflow: 'hidden' }} className="react-flow-wrapper">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onEdgeClick={onEdgeClick}
            fitView
          >
            <Background color="rgba(255,255,255,0.04)" gap={16} />
            <Controls />
            <MiniMap
              nodeColor={() => 'var(--color-cyan)'}
              maskColor="rgba(3, 2, 20, 0.85)"
              style={{ background: 'rgba(10, 8, 35, 0.95)', border: 'var(--border-glass)' }}
            />
          </ReactFlow>
        </div>

        {/* Controls, Edge Weights, Data Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Edge Weight Editor popover */}
          {selectedEdge && (
            <div className="db-card" style={{ border: '1px solid rgba(0, 242, 254, 0.3)' }}>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-cyan)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                Edit Edge Coupler
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                  <span>Source: {selectedEdge.source}</span>
                  <span>Target: {selectedEdge.target}</span>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input
                    type="number"
                    value={weightVal}
                    onChange={(e) => setWeightVal(e.target.value)}
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: 'var(--border-glass)',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      color: '#fff',
                      fontSize: '0.85rem',
                      width: '100px',
                      outline: 'none'
                    }}
                  />
                  <button onClick={handleUpdateWeight} className="btn btn-primary" style={{ flex: 1, padding: '8px', fontSize: '0.75rem', borderRadius: '6px' }}>
                    Save Weight
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Topology Actions */}
          <div className="db-card">
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
              Import / Export Topology
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
              <button onClick={handleGenerateRandom} className="btn btn-secondary" style={{ width: '100%', padding: '10px', fontSize: '0.75rem', gap: '6px' }}>
                <Plus size={14} /> Generate Random Graph
              </button>
              
              <label style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '10px',
                borderRadius: '8px',
                border: '1px dashed rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.01)',
                cursor: 'pointer',
                fontSize: '0.75rem',
                color: 'var(--color-text-secondary)',
                transition: 'all 0.2s ease'
              }} className="csv-upload-label">
                <Upload size={14} />
                <span>Import CSV Graph</span>
                <input type="file" accept=".csv" onChange={handleCSVImport} style={{ display: 'none' }} />
              </label>

              <button onClick={handleExportJSON} className="btn btn-secondary" style={{ width: '100%', padding: '10px', fontSize: '0.75rem', gap: '6px', border: '1px solid rgba(0, 242, 254, 0.2)', color: 'var(--color-cyan)' }}>
                <Download size={14} /> Export JSON Topology
              </button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="db-card">
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
              Topology Statistics
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>Graph Density:</span>
                <span style={{ color: '#fff', fontFamily: 'var(--font-mono)' }}>{stats.density}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', alignItems: 'center' }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>Connectivity Status:</span>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: stats.isConnected ? '#10b981' : 'var(--color-pink)'
                }}>
                  {stats.isConnected ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />}
                  {stats.isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* 3. Mathematical Matrices Dashboard section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 280px', gap: '24px', marginTop: '10px' }} className="circuit-layout">
        
        {/* Adjacency Matrix */}
        <div className="db-card">
          <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Grid size={16} color="var(--color-cyan)" />
            Adjacency Matrix
          </h3>
          {nodes.length > 0 ? (
            <div className="matrix-grid">
              {/* Header Row */}
              <div className="matrix-row">
                <div className="matrix-cell header">/</div>
                {sortedNodeIds.map(id => (
                  <div key={id} className="matrix-cell header">{id}</div>
                ))}
              </div>
              {/* Matrix Rows */}
              {adjacencyMatrix.map((row, idx) => (
                <div key={idx} className="matrix-row">
                  <div className="matrix-cell header">{sortedNodeIds[idx]}</div>
                  {row.map((val, cellIdx) => (
                    <div key={cellIdx} className={`matrix-cell ${val > 0 ? 'active' : ''}`}>
                      {val}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Graph is empty.</span>
          )}
        </div>

        {/* Distance Matrix (Floyd-Warshall) */}
        <div className="db-card">
          <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Layers size={16} color="#a855f7" />
            Distance Matrix (Floyd-Warshall)
          </h3>
          {nodes.length > 0 ? (
            <div className="matrix-grid">
              {/* Header Row */}
              <div className="matrix-row">
                <div className="matrix-cell header">/</div>
                {sortedNodeIds.map(id => (
                  <div key={id} className="matrix-cell header">{id}</div>
                ))}
              </div>
              {/* Matrix Rows */}
              {distanceMatrix.map((row, idx) => (
                <div key={idx} className="matrix-row">
                  <div className="matrix-cell header">{sortedNodeIds[idx]}</div>
                  {row.map((val, cellIdx) => (
                    <div key={cellIdx} className={`matrix-cell ${val !== Infinity && val > 0 ? 'active' : ''}`}>
                      {val === Infinity ? '∞' : val}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Graph is empty.</span>
          )}
        </div>

        {/* Degrees Panel */}
        <div className="db-card">
          <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Network size={16} color="var(--color-pink)" />
            Node Degrees
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', overflowY: 'auto', maxHeight: '180px' }}>
            {nodes.map(n => (
              <div key={n.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '8px 12px', borderRadius: '6px', border: 'var(--border-glass)', fontSize: '0.8rem' }}>
                <span style={{ fontWeight: 600, color: '#fff', fontFamily: 'var(--font-mono)' }}>{n.data.label} (ID: {n.id})</span>
                <span style={{ color: 'var(--color-cyan)', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>deg: {degrees[n.id] || 0}</span>
              </div>
            ))}
            {nodes.length === 0 && (
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>No active nodes.</span>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}

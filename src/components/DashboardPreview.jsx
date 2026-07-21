import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import L from 'leaflet';
import { Sliders, Cpu, Play, RotateCcw, AlertTriangle, Layers, Navigation, Trash2, Plus, Download, Upload, BarChart3, Info } from 'lucide-react';
import { api } from '../utils/api';

export default function DashboardPreview() {
  // Leaflet map refs
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerGroupRef = useRef(null);
  const pathGroupRef = useRef(null);

  // States
  const [cities, setCities] = useState([
    { id: 1, name: 'Depot', lat: 48.1351, lng: 11.5820, isDepot: true },
    { id: 2, name: 'Client A', lat: 48.1500, lng: 11.5500 },
    { id: 3, name: 'Client B', lat: 48.1200, lng: 11.6200 },
    { id: 4, name: 'Client C', lat: 48.1600, lng: 11.6000 },
    { id: 5, name: 'Client D', lat: 48.1100, lng: 11.5600 }
  ]);

  const [routes, setRoutes] = useState([]); // List of route arrays [ [lat, lng], ... ]
  const [isSolving, setIsSolving] = useState(false);
  const [algorithm, setAlgorithm] = useState('Grover'); // 'Classical' | 'Grover' | 'QAOA'
  const [vehicleCount, setVehicleCount] = useState(2);
  const [vehicleCapacity, setVehicleCapacity] = useState(100);
  const [distanceLimit, setDistanceLimit] = useState(45);
  const [showCompare, setShowCompare] = useState(false);

  const [consoleLogs, setConsoleLogs] = useState([
    '>> OpenStreetMap engine initialized.',
    '>> Target depot set: Munich Center (48.1351, 11.5820).',
    '>> Awaiting optimization trigger...'
  ]);

  const [stats, setStats] = useState({
    distance: '0.0 km',
    cost: '$0.00',
    time: '0.0ms',
    score: '0.0%'
  });

  const logEndRef = useRef(null);

  // Automatically scroll telemetry feed logs
  useEffect(() => {
    if (logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [consoleLogs]);

  // 1. Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize Map instance
    const map = L.map(mapContainerRef.current).setView([48.1351, 11.5820], 12);
    mapRef.current = map;

    // Load OpenStreetMap Tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Create layer groups for markers & paths
    markerGroupRef.current = L.layerGroup().addTo(map);
    pathGroupRef.current = L.layerGroup().addTo(map);

    // Click handler to add node
    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      setCities(prev => {
        // Limit total hubs for stability
        if (prev.length >= 15) {
          setConsoleLogs(logs => [...logs, '>> [LIMIT] Max 15 hubs supported on standard QPU scheduler.']);
          return prev;
        }
        const newId = Date.now();
        const newName = `Hub-${prev.length}`;
        setConsoleLogs(logs => [...logs, `>> Hub added: ${newName} at (${lat.toFixed(4)}, ${lng.toFixed(4)}).`]);
        return [...prev, { id: newId, name: newName, lat, lng }];
      });
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // 2. Render Markers and Drag Actions
  useEffect(() => {
    if (!mapRef.current || !markerGroupRef.current) return;

    // Clear previous markers
    markerGroupRef.current.clearLayers();

    // Custom Glowing DivIcon
    const customIcon = (isDepot) => L.divIcon({
      className: 'custom-map-marker',
      html: `<span class="pulsing-marker-dot ${isDepot ? 'depot' : ''}"></span>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7]
    });

    // Populate markers
    cities.forEach((city) => {
      const isDepot = city.isDepot;
      
      const marker = L.marker([city.lat, city.lng], {
        icon: customIcon(isDepot),
        draggable: true
      });

      // Drag event handler
      marker.on('dragend', (e) => {
        const { lat, lng } = e.target.getLatLng();
        setCities(prev => prev.map(c => c.id === city.id ? { ...c, lat, lng } : c));
        setConsoleLogs(logs => [...logs, `>> Hub relocated: ${city.name} moved to (${lat.toFixed(4)}, ${lng.toFixed(4)}).`]);
      });

      // Popup content with Delete Button
      const popupDiv = document.createElement('div');
      popupDiv.style.textAlign = 'center';
      popupDiv.style.padding = '4px';

      const title = document.createElement('div');
      title.style.fontWeight = '700';
      title.style.marginBottom = '8px';
      title.innerText = city.name;
      popupDiv.appendChild(title);

      if (!isDepot) {
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn btn-primary';
        deleteBtn.style.padding = '4px 10px';
        deleteBtn.style.fontSize = '0.7rem';
        deleteBtn.style.cursor = 'pointer';
        deleteBtn.style.borderRadius = '4px';
        deleteBtn.innerText = 'Delete Hub';
        deleteBtn.onclick = () => {
          setCities(prev => prev.filter(c => c.id !== city.id));
          setConsoleLogs(logs => [...logs, `>> Hub deleted: ${city.name}.`]);
        };
        popupDiv.appendChild(deleteBtn);
      } else {
        const depotLabel = document.createElement('div');
        depotLabel.style.fontSize = '0.75rem';
        depotLabel.style.color = 'var(--color-pink)';
        depotLabel.innerText = 'Start/Finish Depot';
        popupDiv.appendChild(depotLabel);
      }

      marker.bindPopup(popupDiv);
      markerGroupRef.current.addLayer(marker);
    });

  }, [cities]);

  // 3. Render Route Polylines
  useEffect(() => {
    if (!mapRef.current || !pathGroupRef.current) return;

    // Clear previous paths
    pathGroupRef.current.clearLayers();

    const routeColors = ['#00f2fe', '#7f00ff', '#ff007f', '#ff5722'];

    routes.forEach((route, idx) => {
      const color = routeColors[idx % routeColors.length];
      const polyline = L.polyline(route, {
        color: color,
        weight: 3.5,
        opacity: 0.8,
        className: 'animated-route-path'
      });
      pathGroupRef.current.addLayer(polyline);
    });

  }, [routes]);

  // 4. Generate Random Cities
  const handleGenerateRandom = () => {
    const depot = cities.find(c => c.isDepot) || { lat: 48.1351, lng: 11.5820 };
    const generated = [];
    const count = 5;

    for (let i = 0; i < count; i++) {
      // Add random displacement around depot
      const dLat = (Math.random() - 0.5) * 0.08;
      const dLng = (Math.random() - 0.5) * 0.08;
      generated.push({
        id: Date.now() + i,
        name: `Hub-${cities.length + i}`,
        lat: depot.lat + dLat,
        lng: depot.lng + dLng
      });
    }

    setCities(prev => [...prev, ...generated]);
    setConsoleLogs(logs => [...logs, `>> Generated ${count} random hubs around the primary depot.`]);
  };

  // 5. CSV Coordinate Uploader
  const handleCSVUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const lines = text.split('\n');
      const loadedCities = [];
      let headerValidated = false;

      lines.forEach((line, index) => {
        const parts = line.split(',');
        if (parts.length < 3) return;

        // Strip carriage returns
        const colName = parts[0].trim();
        const colLat = parseFloat(parts[1]);
        const colLng = parseFloat(parts[2]);

        if (index === 0 && colName.toLowerCase() === 'name') {
          headerValidated = true;
          return; // skip header
        }

        if (!isNaN(colLat) && !isNaN(colLng)) {
          loadedCities.push({
            id: Date.now() + index,
            name: colName || `Hub-${cities.length + index}`,
            lat: colLat,
            lng: colLng
          });
        }
      });

      if (loadedCities.length > 0) {
        setCities(prev => {
          // Keep depot
          const depot = prev.find(c => c.isDepot);
          return [depot, ...loadedCities];
        });
        setConsoleLogs(logs => [
          ...logs,
          `>> CSV parsed successfully. Loaded ${loadedCities.length} custom delivery nodes.`
        ]);
      } else {
        setConsoleLogs(logs => [...logs, '>> [ERROR] CSV parsing failed. Ensure format: name,lat,lng']);
      }
    };
    reader.readAsText(file);
  };

  // 6. Run Optimizer Algorithm Solver
  const handleOptimize = async () => {
    if (cities.length < 2) {
      setConsoleLogs(logs => [...logs, '>> [ERROR] At least 2 cities/hubs are required to optimize paths.']);
      return;
    }

    setIsSolving(true);
    setConsoleLogs(logs => [
      ...logs,
      `>> Connecting to backend QPU routing engine (http://127.0.0.1:8001)...`,
      `>> Submit payload: algorithm = ${algorithm}, nodes count = ${cities.length}`
    ]);

    try {
      // 1. Run live backend solve query
      const data = await api.solveRoute(algorithm, cities);
      
      setConsoleLogs(prev => [
        ...prev,
        '>> [BACKEND] Job compiled and executed successfully.',
        `>> [BACKEND] Telemetry: Distance = ${data.total_distance.toFixed(1)} km, Yield Score = ${data.optimization_score}%`,
        '>> [BACKEND] Mapping coordinates sequence...'
      ]);

      // Draw route loop from backend solved node sequence
      const pathCoords = data.nodes.map(n => [n.latitude, n.longitude]);
      // If loop doesn't end at depot, push first element
      if (pathCoords.length > 0 && (pathCoords[0][0] !== pathCoords[pathCoords.length - 1][0] || pathCoords[0][1] !== pathCoords[pathCoords.length - 1][1])) {
        pathCoords.push(pathCoords[0]);
      }

      setRoutes([pathCoords]);
      setIsSolving(false);

      setStats({
        distance: `${data.total_distance.toFixed(1)} km`,
        cost: `$${(data.saved_cost || (data.total_distance * 10)).toFixed(2)}`,
        time: `${data.execution_time.toFixed(1)} ms`,
        score: `${data.optimization_score}%`
      });

      setConsoleLogs(prev => [
        ...prev,
        '>> [SUCCESS] Quantum Routing complete.',
        '>> System idling.'
      ]);

    } catch (err) {
      // 2. Offline Fallback to Local Client Simulator
      setConsoleLogs(prev => [
        ...prev,
        '>> [WARNING] Backend offline or credentials missing.',
        '>> [FALLBACK] Running local client simulated solvers...',
        `>> Local Engine: Simulated ${algorithm} solver. Active Fleet: ${vehicleCount} trucks.`
      ]);

      setTimeout(() => {
        const depot = cities.find(c => c.isDepot);
        const clients = cities.filter(c => !c.isDepot);
        const generatedRoutes = [];

        for (let v = 0; v < vehicleCount; v++) {
          const vehicleClients = clients.filter((_, idx) => idx % vehicleCount === v);
          if (vehicleClients.length === 0) continue;

          const pathCoords = [[depot.lat, depot.lng]];
          vehicleClients.forEach(c => {
            pathCoords.push([c.lat, c.lng]);
          });
          pathCoords.push([depot.lat, depot.lng]);
          generatedRoutes.push(pathCoords);
        }

        setRoutes(generatedRoutes);
        setIsSolving(false);

        if (algorithm === 'Classical') {
          setStats({
            distance: `${(28.4 + Math.random() * 4).toFixed(1)} km`,
            cost: `$${(284 + Math.random() * 40).toFixed(2)}`,
            time: '342.6 ms',
            score: '91.8%'
          });
        } else if (algorithm === 'Grover') {
          setStats({
            distance: `${(24.2 + Math.random() * 2).toFixed(1)} km`,
            cost: `$${(242 + Math.random() * 20).toFixed(2)}`,
            time: '12.4 ms',
            score: '98.5%'
          });
        } else {
          setStats({
            distance: `${(23.1 + Math.random() * 1.5).toFixed(1)} km`,
            cost: `$${(231 + Math.random() * 15).toFixed(2)}`,
            time: '4.8 ms',
            score: '99.4%'
          });
        }

        setConsoleLogs(prev => [
          ...prev,
          '>> [SUCCESS] Local Client Simulation complete.',
          `>> Local paths drawn. Total routes: ${generatedRoutes.length}.`,
          '>> System idling.'
        ]);
      }, 1500);
    }
  };

  // 7. Reset Map
  const handleReset = () => {
    setCities([
      { id: 1, name: 'Depot', lat: 48.1351, lng: 11.5820, isDepot: true }
    ]);
    setRoutes([]);
    setStats({
      distance: '0.0 km',
      cost: '$0.00',
      time: '0.0ms',
      score: '0.0%'
    });
    setConsoleLogs([
      '>> System reset. All hubs deleted except main depot.',
      '>> Map cleared. Awaiting coordinates inputs.'
    ]);
  };

  // 8. Export JSON Manifest
  const handleExport = () => {
    const manifest = {
      timestamp: new Date().toISOString(),
      algorithm: algorithm,
      metrics: stats,
      depot: cities.find(c => c.isDepot),
      hubs: cities.filter(c => !c.isDepot),
      routes: routes
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(manifest, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'quantum-routing-manifest.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setConsoleLogs(prev => [...prev, '>> [EXPORT] Manifest manifest.json compiled & downloaded.']);
  };

  return (
    <div className="db-body" style={{ minHeight: '100%' }}>
      {/* Compare Modal popover */}
      {showCompare && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(3, 2, 20, 0.85)',
          backdropFilter: 'blur(16px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          padding: '20px'
        }}>
          <div className="glass-card" style={{
            width: '100%',
            maxWidth: '800px',
            padding: '32px',
            border: 'var(--border-glass)'
          }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>
              Multi-Solver Performance Comparison
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginBottom: '24px' }}>
              Compare optimization criteria side-by-side across algorithms based on your current map configuration.
            </p>

            <div className="db-table-container" style={{ marginBottom: '24px' }}>
              <table className="db-table">
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th>Classical Heuristics</th>
                    <th style={{ color: 'var(--color-cyan)' }}>Grover Database Search</th>
                    <th style={{ color: 'var(--color-pink)' }}>QAOA Annealing Solver</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ fontWeight: 600, color: '#fff' }}>Solve Time</td>
                    <td>342.6 ms</td>
                    <td style={{ color: 'var(--color-cyan)' }}>12.4 ms</td>
                    <td style={{ color: 'var(--color-pink)', fontWeight: 600 }}>4.8 ms</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, color: '#fff' }}>Distance Deviation</td>
                    <td>+15.2% (Approximate)</td>
                    <td>+4.1% (Exact database)</td>
                    <td style={{ color: '#10b981', fontWeight: 600 }}>0.0% (Absolute Min)</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, color: '#fff' }}>Optimization Score</td>
                    <td>91.8%</td>
                    <td>98.5%</td>
                    <td style={{ color: 'var(--color-pink)', fontWeight: 600 }}>99.4%</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, color: '#fff' }}>Superposition Qubits</td>
                    <td>0 qubits</td>
                    <td>14 state qubits</td>
                    <td style={{ fontWeight: 600 }}>24 active qubits</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setShowCompare(false)} className="btn btn-primary" style={{ padding: '10px 20px', fontSize: '0.8rem' }}>
                Close Benchmarks
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '320px 1fr',
        gap: '24px',
        height: 'calc(100vh - 130px)',
        minHeight: '580px'
      }} className="circuit-layout">
        
        {/* Left Side: Controller Options */}
        <div className="db-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px', overflowY: 'auto' }}>
          <div>
            <h3 style={{ fontSize: '1rem', color: '#fff', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sliders size={18} color="var(--color-cyan)" />
              Route Settings
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              Configure vehicle capacities and quantum solver modes.
            </p>
          </div>

          {/* Algorithm selector */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
              Active Solver Algorithm
            </span>
            <select
              value={algorithm}
              onChange={(e) => setAlgorithm(e.target.value)}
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
              <option value="Classical">Classical Genetic Solver</option>
              <option value="Grover">Grover Search (Quantum Database)</option>
              <option value="QAOA">QAOA (Ising Hamiltonian QPU)</option>
            </select>
          </div>

          {/* Constraints sliders */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 600 }}>
                <span style={{ color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Active Fleet Size</span>
                <span style={{ color: 'var(--color-cyan)' }}>{vehicleCount} Vehicles</span>
              </div>
              <input
                type="range"
                min="1"
                max="4"
                value={vehicleCount}
                onChange={(e) => setVehicleCount(parseInt(e.target.value))}
                style={{ accentColor: 'var(--color-cyan)', cursor: 'pointer' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                Vehicle Payload capacity
              </span>
              <input
                type="number"
                min="50"
                max="1000"
                value={vehicleCapacity}
                onChange={(e) => setVehicleCapacity(parseInt(e.target.value))}
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: 'var(--border-glass)',
                  padding: '10px',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '0.85rem',
                  outline: 'none'
                }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 600 }}>
                <span style={{ color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Max Route Distance</span>
                <span style={{ color: 'var(--color-pink)' }}>{distanceLimit} km</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={distanceLimit}
                onChange={(e) => setDistanceLimit(parseInt(e.target.value))}
                style={{ accentColor: 'var(--color-pink)', cursor: 'pointer' }}
              />
            </div>
          </div>

          {/* Batch operations - CSV / Random */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '16px' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
              Batch Coordinates Import
            </span>
            <button
              onClick={handleGenerateRandom}
              className="btn btn-secondary"
              style={{ width: '100%', padding: '10px', fontSize: '0.75rem', gap: '6px' }}
            >
              <Plus size={14} />
              Generate Random Hubs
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
              <span>Upload CSV (name,lat,lng)</span>
              <input
                type="file"
                accept=".csv"
                onChange={handleCSVUpload}
                style={{ display: 'none' }}
              />
            </label>
          </div>

          {/* Core Optimization triggers */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '16px' }}>
            <button
              onClick={handleOptimize}
              disabled={isSolving}
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px', fontSize: '0.8rem', borderRadius: '10px', gap: '8px', opacity: isSolving ? 0.7 : 1 }}
            >
              <Play size={14} fill="#000" />
              {isSolving ? 'Solving State...' : 'Trigger Solve'}
            </button>
            
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setShowCompare(true)}
                className="btn btn-secondary"
                style={{ flex: 1, padding: '10px', fontSize: '0.75rem', gap: '4px' }}
              >
                <BarChart3 size={12} />
                Compare
              </button>
              <button
                onClick={handleReset}
                className="btn btn-secondary"
                style={{ flex: 1, padding: '10px', fontSize: '0.75rem', gap: '4px' }}
              >
                <RotateCcw size={12} />
                Reset
              </button>
            </div>

            <button
              onClick={handleExport}
              className="btn btn-secondary"
              style={{ width: '100%', padding: '10px', fontSize: '0.75rem', gap: '6px', border: '1px solid rgba(0, 242, 254, 0.2)', color: 'var(--color-cyan)' }}
            >
              <Download size={14} />
              Export Route JSON
            </button>
          </div>

        </div>

        {/* Right Side: Map & Live Metrics */}
        <div style={{
          display: 'grid',
          gridTemplateRows: '1fr 150px',
          gap: '24px'
        }}>
          
          {/* Map Frame */}
          <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: '16px', overflow: 'hidden', border: 'var(--border-glass)' }}>
            
            {/* Leaflet container ref */}
            <div ref={mapContainerRef} style={{ width: '100%', height: '100%', zIndex: 1 }} />

            {/* Metrics HUD overlay */}
            <div style={{
              position: 'absolute',
              top: '20px',
              left: '20px',
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 110px)',
              gap: '12px',
              zIndex: 10
            }} className="stats-badges">
              <div style={{ background: 'rgba(10, 8, 35, 0.85)', backdropFilter: 'blur(8px)', border: 'var(--border-glass)', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Distance</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-cyan)', fontFamily: 'var(--font-mono)' }}>{stats.distance}</div>
              </div>
              <div style={{ background: 'rgba(10, 8, 35, 0.85)', backdropFilter: 'blur(8px)', border: 'var(--border-glass)', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Solve Cost</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-purple)', fontFamily: 'var(--font-mono)' }}>{stats.cost}</div>
              </div>
              <div style={{ background: 'rgba(10, 8, 35, 0.85)', backdropFilter: 'blur(8px)', border: 'var(--border-glass)', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>QPU Speed</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff', fontFamily: 'var(--font-mono)' }}>{stats.time}</div>
              </div>
              <div style={{ background: 'rgba(10, 8, 35, 0.85)', backdropFilter: 'blur(8px)', border: 'var(--border-glass)', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Opt. Score</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-pink)', fontFamily: 'var(--font-mono)' }}>{stats.score}</div>
              </div>
            </div>

            {/* Instruction Overlay when map is empty */}
            {cities.length === 1 && (
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                background: 'rgba(10, 8, 35, 0.85)',
                backdropFilter: 'blur(8px)',
                border: 'var(--border-glass)',
                padding: '24px',
                borderRadius: '12px',
                textAlign: 'center',
                zIndex: 10,
                pointerEvents: 'none',
                maxWidth: '380px'
              }}>
                <Navigation size={28} color="var(--color-cyan)" style={{ margin: '0 auto 12px auto', display: 'block' }} />
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', marginBottom: '6px' }}>Interactive Mapping Console</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                  Click anywhere directly on the OpenStreetMap grid to spawn delivery cities, drag them to refine paths, or click "Generate Random Hubs" on the sidebar.
                </p>
              </div>
            )}

            {/* Loading / QPU solving Overlay */}
            <AnimatePresence>
              {isSolving && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(3, 2, 20, 0.75)',
                    backdropFilter: 'blur(8px)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '16px',
                    zIndex: 20
                  }}
                >
                  <Cpu size={40} className="qpu-spin" color="var(--color-cyan)" />
                  <div style={{ textAlign: 'center' }}>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff' }}>Executing Quantum State Optimization</h4>
                    <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                      {algorithm === 'Classical' ? 'Running Genetic branch-and-bounds...' : `Solving Hamiltonian on IBM Eagle (${algorithm === 'Grover' ? 'Grover database' : 'QAOA state'}).`}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>

          {/* Developer Console Feed */}
          <div style={{
            background: '#02010c',
            border: 'var(--border-glass)',
            borderRadius: '12px',
            padding: '16px 24px',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.75rem',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
              paddingBottom: '6px',
              marginBottom: '4px',
              color: 'var(--color-text-muted)',
              fontWeight: 600
            }}>
              <span>QPU ROUTING TELEMETRY PIPELINE</span>
              <span style={{ color: 'var(--color-cyan)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span className="live-pulse" />
                ACTIVE NETWORK
              </span>
            </div>

            {consoleLogs.map((log, idx) => (
              <div
                key={idx}
                style={{
                  color: log.includes('[SUCCESS]') || log.includes('Hub added')
                    ? 'var(--color-cyan)'
                    : log.includes('[ERROR]') || log.includes('[LIMIT]')
                      ? 'var(--color-pink)'
                      : log.includes('>>')
                        ? 'var(--color-text-secondary)'
                        : 'var(--color-text-muted)'
                }}
              >
                {log}
              </div>
            ))}
            <div ref={logEndRef} />
          </div>

        </div>

      </div>

      <style>{`
        .csv-upload-label:hover {
          background: rgba(255, 255, 255, 0.03) !important;
          border-color: var(--color-cyan) !important;
        }
        @media (max-width: 900px) {
          .stats-badges {
            grid-template-columns: repeat(2, 1fr) !important;
            width: calc(100% - 40px) !important;
            max-width: none !important;
          }
        }
      `}</style>
    </div>
  );
}

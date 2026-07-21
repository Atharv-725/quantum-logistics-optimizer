const BASE_URL = 'http://127.0.0.1:8001';

// Helper to construct auth headers
const getHeaders = () => {
  const token = localStorage.getItem('quantum_token');
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const api = {
  // Automatic authentication sync on startup
  async ensureAuth() {
    try {
      const storedToken = localStorage.getItem('quantum_token');
      if (storedToken) return storedToken;

      const username = 'demo_user';
      const password = 'demo_password';

      // 1. Try Signup
      await fetch(`${BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      // 2. Try Login
      const formBody = new URLSearchParams();
      formBody.append('username', username);
      formBody.append('password', password);

      const loginRes = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formBody
      });

      if (loginRes.ok) {
        const data = await loginRes.json();
        localStorage.setItem('quantum_token', data.access_token);
        console.log('Backend API synced successfully.');
        return data.access_token;
      }
    } catch (err) {
      console.warn('Backend offline. Falling back to simulated local solvers.', err);
    }
    return null;
  },

  // Post route optimization
  async solveRoute(algorithm, nodes) {
    const res = await fetch(`${BASE_URL}/optimization/solve`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        algorithm: algorithm.toLowerCase(),
        nodes: nodes.map(n => ({
          name: n.name,
          latitude: parseFloat(n.lat),
          longitude: parseFloat(n.lng)
        }))
      })
    });
    if (!res.ok) throw new Error('Solver call failed.');
    return await res.json();
  },

  // Post simulation run
  async runSimulation(qubits, iterations, mode, noiseLevel) {
    const res = await fetch(`${BASE_URL}/simulation/run`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        qubits,
        iterations,
        mode,
        noise_probability: noiseLevel
      })
    });
    if (!res.ok) throw new Error('Simulation run failed.');
    return await res.json();
  },

  // Fetch KPI
  async getKPI() {
    const res = await fetch(`${BASE_URL}/analytics/kpi`, {
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('KPI fetch failed.');
    return await res.json();
  },

  // Fetch chart parameters
  async getCharts() {
    const res = await fetch(`${BASE_URL}/analytics/charts`, {
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Charts fetch failed.');
    return await res.json();
  }
};

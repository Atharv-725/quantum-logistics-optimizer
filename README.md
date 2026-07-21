# Quantum Logistics Optimizer

A premium, full-stack SaaS application for logistics scheduling and path optimization leveraging quantum computing algorithms. The system transpiles Travelling Salesperson (TSP) and Vehicle Routing Problems (VRP) into Quadratic Unconstrained Binary Optimization (QUBO) structures, executing solves on Qiskit simulators and remote superconducting QPU backends.

---

## 🚀 System Architecture

The application is structured into two main components:
1. **Frontend (Vite + React)**: A high-fidelity, glassmorphic dark-theme console containing mapping APIs, custom interactive visualizers, and Plotly analytics dashboards.
2. **Backend (FastAPI)**: A modular Python service housing the **Quantum Computing Engine** (Qiskit, Google OR-Tools, NetworkX) and a PostgreSQL database layer with automatic SQLite fallback.

---

## 💎 Core Features

### 1. Interactive Route Optimizer
- **Geospatial Canvas**: Powered by OpenStreetMap (Leaflet) with customized dark matrix style tile filter layers.
- **Draggable Deliveries**: Mouse click to drop nodes, drag markers to reposition coordinates, and click popups to delete nodes dynamically.
- **Solver Engine**: Switch between classical genetic algorithms and quantum models (Grover Database Search, QAOA).
- **Flow Animations**: Solved pathways are color-coded and rendered as neon polylines styled with a dash-offset shifting keyframe.
- **Benching Panel**: Side-by-side performance grid comparing QPU runtimes vs classical solvers.

### 2. Graph Network Builder
- **React Flow Editor**: Drag-and-drop node linkages and interactive edge weights editor cards.
- **Real-Time Matrix Calculations**:
  - **Adjacency Matrix**: Dynamic $V \times V$ connection weights list.
  - **Floyd-Warshall Distance Matrix**: Solves all-pairs shortest paths on-the-fly.
  - **Node Degrees Panel**: Calculates degree coefficients for each active vertex.
  - **Network Stats**: Density values and BFS reachability checks.

### 3. Qiskit Circuit Composer
- **Auto-Generator**: Compiles gate wiring schemas based on selected qubit size and ansatz depth parameters.
- **Hover Inspector**: Hovering over gate boxes reveals their physical description and complex unitary transfer matrices.
- **Statevector Charting**: Probability distributions ($2^N$ amplitudes) showing quantum interference patterns.

### 4. QPU Hardware Simulator
- **cryo Queue Card**: Tracks cryogenic temperatures (15mK) and enqueued wait times.
- **Logger Terminal**: Logs transpilation DAG mappings, gate calibrations, and pulse readout metrics.
- **Histogram Outputs**: Custom SVG measurement counts charting shot distributions.

### 5. Advanced Analytics
- **8 Plotly Visualizations**: Grouped distance bars, cost breakdowns, exponential speedup curves, heatmaps, and network link coupler graphs.

### 6. Nature-Style Reports
- Renders peer-review quality research papers with LaTeX math equations and inline telemetry diagrams. Supports exporting as PDF, CSV, and JSON.

---

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18+)
- Python (3.9+)

### Frontend Setup
1. Navigate to the root directory:
   ```bash
   cd C:\Users\dorle\PROJECTS\quantum-logistics-optimizer
   ```
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the frontend: **`http://localhost:5173`**

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install Python packages:
   ```bash
   python -m pip install -r requirements.txt
   ```
3. Start the FastAPI server:
   ```bash
   python run.py
   ```
4. Access the Swagger documentation portal: **`http://127.0.0.1:8001/docs`**

---

## 🔒 Security & Database
- **JWT Cryptography**: Implements password bcrypt hashing and OAuth2 access token validation.
- **Database Engine**: Configured via SQLAlchemy with active support for PostgreSQL. If no database configurations exist in `.env`, the engine falls back automatically to local SQLite (`quantum_logistics.db`).

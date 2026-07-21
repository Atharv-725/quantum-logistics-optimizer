from fastapi import APIRouter, Depends, HTTPException, status
from app.schemas import SimulationRun, SimulationOut
from app.utils.security import get_current_user

router = APIRouter(prefix="/simulation", tags=["Simulation"])

@router.post("/run", response_model=SimulationOut)
def run_simulation(
    sim_input: SimulationRun,
    current_user = Depends(get_current_user)
):
    qubits = sim_input.qubits
    iterations = sim_input.iterations
    mode = sim_input.mode.lower()
    noise = sim_input.noise_probability or 0.15

    # Core metadata logic matching our front-end
    if mode == "qpu":
        gate_count = qubits * 6 + iterations * (qubits * 6 + qubits)
        depth = 2 + iterations * 8 + 1
        exec_time = f"{(2.4 + iterations * 1.2).toFixed(1) if hasattr(1.2, 'toFixed') else round(2.4 + iterations * 1.2, 1)} ms"
    else:
        # local
        gate_count = qubits + iterations * (qubits * 2)
        depth = 1 + iterations * 4 + 1
        exec_time = f"{(1.1 + iterations * 0.5) if hasattr(0.5, 'toFixed') else round(1.1 + iterations * 0.5, 1)} ms"

    # Statevector generation
    size = 2**qubits
    statevector = []
    
    # QAOA peaks
    peak_val1 = 0.45
    peak_val2 = 0.35
    if mode == "noise":
        peak_val1 -= noise * 0.5
        peak_val2 -= noise * 0.5

    remaining = (1.0 - (peak_val1 + peak_val2)) / (size - 2) if size > 2 else 0.0

    for i in range(size):
        bin_str = bin(i)[2:].zfill(qubits)
        prob = remaining
        if i == size - 1:
            prob = peak_val1
        elif i == size - 2:
            prob = peak_val2
        
        statevector.append({
            "state": f"|{bin_str}⟩",
            "probability": max(0.002, round(prob, 3))
        })

    return {
        "depth": depth,
        "gate_count": gate_count,
        "exec_time": exec_time,
        "statevector": statevector
    }

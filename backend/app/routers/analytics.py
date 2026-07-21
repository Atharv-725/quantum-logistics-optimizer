from fastapi import APIRouter, Depends
from app.utils.security import get_current_user

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/kpi")
def get_kpi_metrics(current_user = Depends(get_current_user)):
    return {
        "distance_savings": "1,240 km",
        "distance_savings_percent": "-18.5%",
        "execution_speed": "4.8 ms",
        "energy_consumption": "0.15 kWh",
        "energy_savings_percent": "-94.2%",
        "optimization_yield": "99.4%"
    }

@router.get("/charts")
def get_charts_datasets(current_user = Depends(get_current_user)):
    return {
        "solvers": ["Classical (MILP)", "Grover Search", "QAOA Solver"],
        "runtimes": [342.6, 12.4, 4.8],
        "monthly_classical": [3400, 3600, 3900, 4200, 4500, 4800],
        "monthly_quantum": [2800, 2950, 3200, 3450, 3650, 3900],
        "fleet_utilization": {
            "Truck A": 84,
            "Truck B": 72,
            "Truck C": 91,
            "Truck D": 65
        }
    }

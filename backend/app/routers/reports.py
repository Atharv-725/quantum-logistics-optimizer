from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
import io
import json
from app.utils.security import get_current_user

router = APIRouter(prefix="/reports", tags=["Reports"])

@router.get("/{id}/json")
def get_report_json(id: str, current_user = Depends(get_current_user)):
    # Standard research report mock data structure
    report = {
        "report_id": id,
        "title": "Combinatorial TSP Optimization via Adiabatic QAOA Ansatz",
        "abstract": "Evaluation of QAOA solvers on remote QPUs indicating 18.5% distance cuts.",
        "nodes": [
            {"id": "0", "name": "HUB-0", "lat": 48.1351, "lng": 11.5820},
            {"id": "1", "name": "HUB-1", "lat": 48.2082, "lng": 16.3738}
        ],
        "metrics": {
            "classical_time": "342.6 ms",
            "qaoa_time": "4.8 ms",
            "accuracy_yield": "99.4%"
        }
    }
    return report

@router.get("/{id}/csv")
def get_report_csv(id: str, current_user = Depends(get_current_user)):
    # Stream a raw CSV table mapping coords
    csv_io = io.StringIO()
    csv_io.write("Node ID,Name,Latitude,Longitude\n")
    csv_io.write("0,HUB-0,48.1351,11.5820\n")
    csv_io.write("1,HUB-1,48.2082,16.3738\n")
    csv_io.write("2,HUB-2,50.0755,14.4378\n")
    
    csv_io.seek(0)
    response = StreamingResponse(csv_io, media_type="text/csv")
    response.headers["Content-Disposition"] = f"attachment; filename=report_{id}.csv"
    return response

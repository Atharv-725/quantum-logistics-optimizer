from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# User Schemas
class UserBase(BaseModel):
    username: str

class UserCreate(UserBase):
    password: str

class UserOut(UserBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# Node Schemas
class NodeBase(BaseModel):
    name: str
    latitude: float
    longitude: float

class NodeCreate(NodeBase):
    pass

class NodeOut(NodeBase):
    id: int
    job_id: int

    class Config:
        from_attributes = True

# Job Schemas
class JobCreate(BaseModel):
    algorithm: str
    nodes: List[NodeCreate]

class JobOut(BaseModel):
    id: int
    user_id: int
    algorithm: str
    total_distance: float
    saved_cost: Optional[float] = None
    execution_time: float
    optimization_score: float
    created_at: datetime
    nodes: List[NodeOut]
    circuit: Optional[dict] = None
    histogram: Optional[dict] = None
    benchmarks: Optional[dict] = None

    class Config:
        from_attributes = True

# Simulation input
class SimulationRun(BaseModel):
    qubits: int = Field(..., ge=2, le=4)
    iterations: int = Field(..., ge=1, le=3)
    mode: str = "local" # local | noise | qpu
    noise_probability: Optional[float] = 0.15

class SimulationOut(BaseModel):
    depth: int
    gate_count: int
    exec_time: str
    statevector: List[dict]

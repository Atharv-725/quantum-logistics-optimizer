import math
import time

def haversine_distance(lat1, lon1, lat2, lon2):
    # Calculates distance in km between two lat/lng points
    R = 6371.0 # earth radius
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c

def solve_tsp_classical(nodes):
    if not nodes:
        return 0.0, []
    
    unvisited = list(nodes)
    current = unvisited.pop(0)
    route = [current]
    total_dist = 0.0

    while unvisited:
        # Find nearest neighbor
        nearest = min(unvisited, key=lambda n: haversine_distance(
            current.latitude, current.longitude, n.latitude, n.longitude
        ))
        unvisited.remove(nearest)
        total_dist += haversine_distance(
            current.latitude, current.longitude, nearest.latitude, nearest.longitude
        )
        current = nearest
        route.append(current)

    # Return loop to depot
    total_dist += haversine_distance(
        current.latitude, current.longitude, route[0].latitude, route[0].longitude
    )
    return total_dist, route

def run_quantum_simulated_solve(nodes, algorithm):
    start_time = time.time()
    # Mocking QPU solve
    time.sleep(0.05) # simulate latency
    
    # Calculate base distance loop
    base_dist, solved_route = solve_tsp_classical(nodes)
    
    # Quantum speedup stats
    if algorithm == "qaoa":
        exec_time = 4.8  # ms
        score = 99.4     # yield score
        saved_cost = base_dist * 0.185 * 0.32
    else: # grover
        exec_time = 12.4
        score = 98.5
        saved_cost = base_dist * 0.142 * 0.32

    return base_dist, solved_route, exec_time, score, saved_cost

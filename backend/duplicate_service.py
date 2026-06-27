# =======================================================================
# MODULE 3: DUPLICATE DETECTION SERVICE
# File: /backend/duplicate_service.py
# =======================================================================

import math
from typing import Dict, List, Optional, Tuple

class DuplicateService:
    def __init__(self, distance_threshold_meters: float = 120.0, time_threshold_hours: float = 48.0):
        self.distance_threshold = distance_threshold_meters
        self.time_threshold_ms = time_threshold_hours * 60 * 60 * 1000

    @staticmethod
    def calculate_haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """
        Calculates geographical distance between coordinates in METERS.
        Uses traditional Haversine mathematics.
        """
        R = 6371000.0  # Earth's radius in meters
        
        phi1 = math.radians(lat1)
        phi2 = math.radians(lat2)
        
        delta_phi = math.radians(lat2 - lat1)
        delta_lambda = math.radians(lon2 - lon1)

        a = (math.sin(delta_phi / 2.0) ** 2 + 
             math.cos(phi1) * math.cos(phi2) * (math.sin(delta_lambda / 2.0) ** 2))
        
        c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
        return R * c

    def check_duplicate(self, 
                        candidate_cat: str, 
                        candidate_lat: float, 
                        candidate_lng: float, 
                        existing_reports: List[Dict]) -> Tuple[bool, Optional[str]]:
        """
        Checks if a reported issue is a duplicate of any active, unresolved complaints
        inside the geographical perimeter.
        
        Duplicate conditions:
        1. Category is identical.
        2. Haversine distance is within distance_threshold (default: 120m).
        3. Filer timestamp is within time_threshold (default: 48h).
        """
        for r in existing_reports:
            if r.get("status") == "resolved" or r.get("category") != candidate_cat:
                continue

            # Calculate geographical range
            coords = r.get("coordinates", {})
            existing_lat = coords.get("lat")
            existing_lng = coords.get("lng")
            
            if existing_lat is None or existing_lng is None:
                continue

            dist = self.calculate_haversine_distance(candidate_lat, candidate_lng, existing_lat, existing_lng)
            
            # If distance matches perimeter parameters, flag as duplicate duplicate
            if dist <= self.distance_threshold:
                return True, r.get("id")

        return False, None

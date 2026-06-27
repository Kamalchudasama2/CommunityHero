# =======================================================================
# MODULE 2: AI SEVERITY CALCULATION
# File: /ai/severity.py
# =======================================================================

from typing import Dict, List

class SeverityEstimator:
    def __init__(self):
        # Hazard scaling indexes
        self.issue_base_severities = {
            "Pothole": 2.5,
            "Garbage": 1.5,
            "Water Leakage": 4.0,
            "Broken Streetlight": 2.0,
            "Drainage Blockage": 3.5,
            "Public Damage": 1.0
        }

    def estimate_hazard_weight(self, 
                               category: str, 
                               is_near_intersection: bool, 
                               impacted_resident_count: int) -> str:
        """
        Determines relative urban threat score:
        Score = Base_Severity * (1.5 if is_near_intersection else 1.0) * (Scale logarithmic resident count)
        """
        base = self.issue_base_severities.get(category, 2.0)
        
        multiplier = 1.0
        if is_near_intersection:
            multiplier = 1.6
            
        residents_weight = 1.0
        if impacted_resident_count > 50:
            residents_weight = 1.8
        elif impacted_resident_count > 20:
            residents_weight = 1.4

        final_hazard_value = base * multiplier * residents_weight
        
        # Mapping ranges output
        if final_hazard_value >= 8.0:
            return "critical"
        elif final_hazard_value >= 5.0:
            return "high"
        elif final_hazard_value >= 2.5:
            return "medium"
        else:
            return "low"

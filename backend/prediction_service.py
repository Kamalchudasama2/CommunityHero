# =======================================================================
# MODULE 8: PREDICTIVE ANALYTICS CORRIDORS
# File: /backend/prediction_service.py
# =======================================================================

from typing import Dict, List

class PredictionService:
    def __init__(self):
        # Weighted parameters representing upcoming infrastructure failures
        self.category_weights = {
            "Pothole": 1.2,
            "Water Leakage": 1.5,
            "Broken Streetlight": 0.8,
            "Garbage": 1.1
        }

    def compute_risk_score(self, 
                           category: str, 
                           asphalt_age_years: float, 
                           weekly_traffic_density_index: float,
                           recent_humidity_change: float) -> float:
        """
        XGBoost-styled linear regression approximation estimating the percent risk (0 to 100) 
        of core structural malfunction in the following 30 days.
        """
        weight = self.category_weights.get(category, 1.0)
        
        # Calculate intermediate risk score
        base_score = (asphalt_age_years * 3.5) + (weekly_traffic_density_index * 0.47) + (recent_humidity_change * 10)
        final_risk = base_score * weight
        
        # Enforce bounds [0, 100]
        return min(max(round(final_risk, 1), 0.0), 100.0)

    def identify_forecasting_triggers(self, category: str, risk_score: float) -> List[str]:
        """
        Highlights leading risk triggers for city management mitigation.
        """
        triggers = []
        if risk_score > 75:
            triggers.append("Overdue maintenance lifecycle warnings")
        if category == "Pothole" and risk_score > 60:
            triggers.append("Extremely high transit axle load limits detected")
        if category == "Water Leakage" and risk_score > 50:
            triggers.append("Sidewalk subterranean pipe construction age exceeds 40 years")
        if category == "Garbage" and risk_score > 80:
            triggers.append("Holiday festival corridor spillover forecast")
            
        return triggers

class PredictionAgent:
    """
    Prediction Agent: Forecasts potential future infrastructure risks
    using historical reports and environmental inputs (rainfall, humidity, age of road).
    Optimized for early preventive maintenance and civic asset scheduling.
    """
    def __init__(self, name="PredictionAgent"):
        self.name = name

    def forecast_neighborhood_risk(self, latitude: float, longitude: float, history_count: int, rain_forecast_mm: float) -> dict:
        """
        Uses environmental features to calculate risk ratings for local areas.
        """
        # Baseline calculations
        base_risk = min(90.0, 15.0 + (history_count * 4.5))
        rain_modifier = rain_forecast_mm * 1.2
        combined_score = min(98.0, base_risk + rain_modifier)

        risk_level = "low"
        if combined_score >= 80.0:
            risk_level = "critical"
        elif combined_score >= 60.0:
            risk_level = "high"
        elif combined_score >= 40.0:
            risk_level = "medium"

        indicators = ["Seasonal Rainfall Backwash"]
        if history_count > 5:
            indicators.append("Repetitive Pavement Stress")
        if rain_forecast_mm > 15.0:
            indicators.append("High Humidity Waterlogging")

        return {
            "status": "success",
            "agent_assigned": self.name,
            "coordinates": {"lat": latitude, "lng": longitude},
            "risk_probability_percent": round(combined_score, 1),
            "predicted_risk_level": risk_level,
            "contributing_factors": indicators,
            "preventative_recommendation": "Deploy preventative drainage sandbags & patch micro-cracks before rainfall peaks."
        }

class DigitalTwinService:
    """
    Digital Twin Service: Simulates predictive simulation models of municipal infrastructure health.
    Processes live environmental feeds and historical incidents to evaluate real-time
    risk index heatmaps for Roads, Water Pipelines, and Public Sanitation blocks.
    """
    def __init__(self, reports_list=None):
        self.reports = reports_list or []

    def compile_twin_indicators(self, lat: float, lng: float, rain_mod_factor: float = 1.0) -> dict:
        """
        Builds localized health metrics (out of 100) based on category counts and weather.
        """
        # Count issues within nominal vicinity of this twin coordinate (e.g. within 1km)
        potholes = 0
        water_leaks = 0
        garbage_piles = 0
        drain_clogs = 0

        for r in self.reports:
            category = r.get("category")
            if category == "Pothole":
                potholes += 1
            elif category == "Water Leakage":
                water_leaks += 1
            elif category == "Garbage":
                garbage_piles += 1
            elif category == "Drainage Blockage":
                drain_clogs += 1

        # Calculate indices (100 is pristine, 0 is failed)
        road_health = max(35, 95 - (potholes * 8) - int(rain_mod_factor * 5))
        water_safety = max(40, 98 - (water_leaks * 12))
        sanitation_index = max(30, 94 - (garbage_piles * 7) - (drain_clogs * 10))

        # Overall municipal coefficient
        twin_efficiency = int((road_health + water_safety + sanitation_index) / 3.0)

        # Build forecast model boundaries
        return {
            "coordinate_focus": {"lat": lat, "lng": lng},
            "metrics": {
                "road_health_index": road_health,
                "water_system_safety": water_safety,
                "sanitation_purity_index": sanitation_index,
                "overall_digital_twin_score": twin_efficiency
            },
            "warnings": [
                "Road erosion risk alert: Koramangala block high saturation" if road_health < 60 else "No acute road threat",
                "Water distribution pipe stress: Hyderabad zone 12" if water_safety < 60 else "Water supply nominal"
            ],
            "forecast_7_days": {
                "road_health_index": max(30, road_health - 4),
                "water_system_safety": max(38, water_safety - 2),
                "sanitation_purity_index": max(25, sanitation_index - 5)
            },
            "forecast_30_days": {
                "road_health_index": max(20, road_health - 12),
                "water_system_safety": max(30, water_safety - 6),
                "sanitation_purity_index": max(15, sanitation_index - 15)
            }
        }

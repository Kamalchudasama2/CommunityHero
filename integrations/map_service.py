import math

class MapService:
    """
    Geospatial utilities for open-source Leaflet mapping.
    Performs boundary checks, coordinate clusters, and Haversine distance computations
    without incurring Google Maps Platform API billing costs.
    """
    @staticmethod
    def calculate_haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """
        Calculates the great-circle distance between two points on the Earth's surface in meters.
        """
        R = 6371000.0  # Earth's radius in meters
        phi1 = math.radians(lat1)
        phi2 = math.radians(lat2)
        delta_phi = math.radians(lat2 - lat1)
        delta_lambda = math.radians(lon2 - lon1)

        a = (math.sin(delta_phi / 2.0) ** 2 +
             math.cos(phi1) * math.cos(phi2) *
             math.sin(delta_lambda / 2.0) ** 2)
        
        c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
        return R * c

    def get_nearby_geofenced_reports(self, target_lat: float, target_lng: float, reports_list: list, radius_meters: float = 300.0) -> list:
        """
        Filters reports that fall within the specified physical radius (in meters) of a new submission.
        Useful for local warning alerts and instant duplicate checking.
        """
        nearby = []
        for r in reports_list:
            coords = r.get("coordinates")
            if not coords:
                continue
            lat = coords.get("lat")
            lng = coords.get("lng")
            if lat is None or lng is None:
                continue
                
            dist = self.calculate_haversine_distance(target_lat, target_lng, lat, lng)
            if dist <= radius_meters:
                r_copy = dict(r)
                r_copy["distance_meters"] = round(dist, 1)
                nearby.append(r_copy)
        return sorted(nearby, key=lambda x: x["distance_meters"])

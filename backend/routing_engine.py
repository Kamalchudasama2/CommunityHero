# =======================================================================
# MODULE 5: SMART ROUTING ENGINE
# File: /backend/routing_engine.py
# =======================================================================

from typing import Dict, List, Optional

class RoutingEngine:
    def __init__(self):
        # Department Routing mapping tables
        self.routing_rules = {
            "Pothole": "Roads Department",
            "Garbage": "Municipal & Sanitation Corporation",
            "Water Leakage": "Utility & Water Department",
            "Broken Streetlight": "Electricity Department",
            "Drainage Blockage": "Utility & Water Department",
            "Public Damage": "Municipal & Sanitation Corporation",
        }

        # Department default response SLA hour targets
        self.sla_rules = {
            "Roads Department": 24, # 24h
            "Municipal & Sanitation Corporation": 48, # 48h
            "Utility & Water Department": 12, # 12h
            "Electricity Department": 8, # 8h
        }

    def determine_department(self, issue_category: str) -> str:
        """
        Determines target government department based on AI issue class detection.
        """
        return self.routing_rules.get(issue_category, "Municipal & Sanitation Corporation")

    def calculate_sla_deadline_hours(self, department: str) -> int:
        """
        Calculates SLA safety margins based on responding department parameters.
        """
        return self.sla_rules.get(department, 24)

    def dispatch_best_worker(self, department_code: str, active_workers: List[Dict]) -> Optional[str]:
        """
        Schedules worker assignments based on availability status ('idle' first).
        """
        best_worker = None
        for worker in active_workers:
            if worker.get("department_code") == department_code:
                if worker.get("status") == "idle":
                    return worker.get("id")
                elif worker.get("status") == "assigned":
                    best_worker = worker.get("id") # fallback if none are completely idle
        return best_worker

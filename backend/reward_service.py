# =======================================================================
# MODULE 9: GAMIFICATION & KARMA REWARDS SERVICE
# File: /backend/reward_service.py
# =======================================================================

from typing import Dict, List

class RewardService:
    def __init__(self):
        # Trigger event points
        self.points_mapping = {
            "file_report": 50,         # 50 pts for new complaints
            "vote_verification": 20,   # 20 pts for vetting spam
            "issue_resolved": 100,     # 100 bonus pts once report is patched
            "worker_resolution": 150    # 150 pts awarded to field crew member
        }

        # Level badge definitions
        self.badges_schema = [
            {"id": "badge_1", "name": "First Rep", "threshold": 50, "desc": "Filed initial urban complaint"},
            {"id": "badge_2", "name": "Pothole Patrol", "threshold": 250, "desc": "Logged and patched 5 potholes"},
            {"id": "badge_3", "name": "Verification Squad", "threshold": 150, "desc": "Reviewed 10 pending community complaints"},
            {"id": "badge_4", "name": "Community Hero", "threshold": 400, "desc": "Crossed 400 Karma points in municipal improvement"},
        ]

    def add_event_points(self, current_points: int, event_type: str) -> int:
        """
        Increments user karma scores based on completed engagement goals.
        """
        add_val = self.points_mapping.get(event_type, 0)
        return current_points + add_val

    def evaluate_new_badges(self, current_points: int, active_badges: List[str]) -> List[str]:
        """
        Interrogates total karma counts and assigns unlocks as badge milestones are exceeded.
        """
        unlocked = list(active_badges)
        for badge_info in self.badges_schema:
            badge_name = badge_info["name"]
            threshold = badge_info["threshold"]
            
            if current_points >= threshold and badge_name not in unlocked:
                unlocked.append(badge_name)
        
        return unlocked

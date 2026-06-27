class PlannerAgent:
    """
    Planner Agent: Formulates sequential execution plans for resolving civic issues.
    Reviews raw incoming reports and builds a custom validation/routing blueprint.
    """
    def __init__(self, name="PlannerAgent"):
        self.name = name

    def execute(self, report_title: str, report_description: str, category: str) -> dict:
        """
        Creates a custom execution blueprint based on the severity and issue category.
        """
        steps = [
            {"step": 1, "agent": "VisionAgent", "action": "Validate image contents & structural integrity"},
            {"step": 2, "agent": "VerificationAgent", "action": "Geospatial audit to prevent duplicate funding"},
            {"step": 3, "agent": "RoutingAgent", "action": "Map to closest municipal zone and assign specialized department"},
            {"step": 4, "agent": "SLAEngine", "action": "Establish deadline schedules and notification alerts"}
        ]
        
        # Customize tasks based on category
        if category == "Water Leakage" or category == "Drainage Blockage":
            steps.append({"step": 5, "agent": "FollowupAgent", "action": "Alert neighboring commercial block supervisors of potential basement floods"})
        elif category == "Broken Streetlight":
            steps.append({"step": 5, "agent": "FollowupAgent", "action": "Schedule dusk audit and security patrol check"})
        else:
            steps.append({"step": 5, "agent": "FollowupAgent", "action": "Routine status tracking"})
            
        steps.append({"step": 6, "agent": "ClosureAgent", "action": "YOLO Before/After computer-vision alignment check"})

        return {
            "status": "success",
            "agent_assigned": self.name,
            "category": category,
            "workflow_blueprint": steps,
            "estimated_coordination_complexity": "low" if category == "Broken Streetlight" else "medium"
        }

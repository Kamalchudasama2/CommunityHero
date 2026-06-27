from .planner_agent import PlannerAgent
from .vision_agent import VisionAgent
from .verification_agent import VerificationAgent
from .routing_agent import RoutingAgent
from .followup_agent import FollowupAgent
from .prediction_agent import PredictionAgent
from .closure_agent import ClosureAgent

class AgentOrchestrator:
    """
    Agent Orchestrator: Chains individual agents into a cohesive municipal action pipeline.
    Controls the flow from citizen submission to automated quality audits.
    """
    def __init__(self):
        self.planner = PlannerAgent()
        self.vision = VisionAgent()
        self.verification = VerificationAgent()
        self.routing = RoutingAgent()
        self.followup = FollowupAgent()
        self.prediction = PredictionAgent()
        self.closure = ClosureAgent()

    def process_new_complaint(self, report: dict, active_reports: list, departments: list, workers: list) -> dict:
        """
        Executes the initial triage, deduplication, and assignment steps.
        """
        title = report.get("title", "")
        desc = report.get("description", "")
        category = report.get("category", "Pothole")
        img_url = report.get("imageUrl", "")
        coords = report.get("coordinates", {})
        lat = coords.get("lat", 0.0)
        lng = coords.get("lng", 0.0)

        # 1. Planner Agent designs blueprint
        plan = self.planner.execute(title, desc, category)

        # 2. Vision Agent inspects image
        vision_result = self.vision.analyze_image(img_url, category)

        # 3. Verification Agent checks for duplicates
        verif_result = self.verification.verify_uniqueness(report, active_reports)

        # 4. Routing Agent assigns staff
        routing_result = self.routing.assign_department_and_worker(category, departments, workers)

        # 5. Prediction Agent estimates neighborhood vulnerability
        pred_result = self.prediction.forecast_neighborhood_risk(lat, lng, len(active_reports), 5.0)

        return {
            "report_id": report.get("id"),
            "execution_plan": plan["workflow_blueprint"],
            "vision_audit": vision_result,
            "verification_audit": verif_result,
            "routing_assignment": routing_result,
            "risk_forecasting": pred_result,
            "orchestration_status": "active_sla_tracking"
        }

    def verify_closed_complaint(self, before_img: str, after_img: str, category: str) -> dict:
        """
        Triggers the computer-vision quality check prior to archiving the issue.
        """
        return self.closure.validate_repair_quality(before_img, after_img, category)

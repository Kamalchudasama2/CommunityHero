class FollowupAgent:
    """
    Follow-Up Agent: Monitors active, assigned issues against target SLA deadlines.
    Triggers automatic progress updates and escalates neglected or slow issues.
    """
    def __init__(self, name="FollowupAgent"):
        self.name = name

    def evaluate_sla_and_escalate(self, report_id: str, severity: str, hours_elapsed: float) -> dict:
        """
        Calculates whether an issue has breached its SLA threshold and shifts
        responsibility up the municipal ladder as required.
        """
        # Determine SLA thresholds
        sla_limit = 72.0  # standard
        if severity == "critical":
            sla_limit = 24.0
        elif severity == "high":
            sla_limit = 48.0
        elif severity == "low":
            sla_limit = 168.0  # 7 days

        is_breached = hours_elapsed > sla_limit
        escalation_level = "Level 0 (Worker)"
        responsible_authority = "Field Specialist Assignee"
        needs_notification = False

        if is_breached:
            needs_notification = True
            ratio = hours_elapsed / sla_limit
            if ratio >= 2.0:
                escalation_level = "Level 3 (Public Commissioner)"
                responsible_authority = "Chief Commissioner & City Admin"
            elif ratio >= 1.5:
                escalation_level = "Level 2 (Director of Utilities)"
                responsible_authority = "Board Director General"
            else:
                escalation_level = "Level 1 (Department Supervisor)"
                responsible_authority = "Area Zonal Supervisor"

        return {
            "status": "success",
            "agent_assigned": self.name,
            "report_id": report_id,
            "sla_threshold_hours": sla_limit,
            "actual_hours_elapsed": hours_elapsed,
            "is_sla_breached": is_breached,
            "escalation_level": escalation_level,
            "designated_authority": responsible_authority,
            "actions_triggered": [
                f"SND_SMS_TO_{responsible_authority.upper().replace(' ', '_')}",
                "HIGHLIGHT_DASHBOARD_CRITICAL_CARD"
            ] if needs_notification else ["TRACK_SILENTLY_OK"]
        }

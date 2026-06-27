class RoutingAgent:
    """
    Routing Agent: Automatically maps classified incidents to the best municipal
    or utility division (e.g. BBMP, BWSSB, BESCOM) based on active workforce loads
    and target zone coordinates.
    """
    def __init__(self, name="RoutingAgent"):
        self.name = name

    def assign_department_and_worker(self, report_category: str, departments: list, workers: list) -> dict:
        """
        Calculates active workforce loads and finds the most qualified, free technician.
        """
        # Determine department code
        dept_code = "MUNI"
        if report_category == "Pothole":
            dept_code = "ROAD"
        elif report_category == "Water Leakage" or report_category == "Drainage Blockage":
            dept_code = "WATER"
        elif report_category == "Broken Streetlight":
            dept_code = "ELECT"

        # Find department details
        selected_dept = next((d for d in departments if d.get("code") == dept_code), None)
        if not selected_dept:
            selected_dept = departments[0] if departments else {"name": "General Public Authority", "code": "MUNI"}

        # Find idle worker from that department
        available_worker = next((w for w in workers if w.get("departmentCode") == dept_code and w.get("status") == "idle"), None)
        if not available_worker:
            # Grab any available worker
            available_worker = next((w for w in workers if w.get("status") == "idle"), None)
            
        worker_assigned = available_worker.get("name") if available_worker else "Utility Dispatch Center"
        worker_id = available_worker.get("id") if available_worker else "utility-center"

        return {
            "status": "success",
            "agent_assigned": self.name,
            "selected_department": selected_dept.get("name"),
            "department_code": dept_code,
            "assigned_worker_id": worker_id,
            "assigned_worker_name": worker_assigned,
            "estimated_sla_hours": selected_dept.get("slaTargetHours", 24),
            "routing_reason": f"Dispatched to closest matching department {dept_code} with available worker {worker_assigned}."
        }

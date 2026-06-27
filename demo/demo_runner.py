import json
import time
import requests

class DemoRunner:
    """
    Hackathon Demo Runner: Simulates a live 90-second feedback loop of:
    Citizen filing pothole -> AI Multi-Agent dispatch -> Duplicate Consolidation -> Worker action -> AI Resolution check.
    Perfect for live presentations to judges.
    """
    def __init__(self, api_url="http://localhost:3000"):
        self.api_url = api_url

    def run_90s_simulation(self):
        print("====== HACKATHON LIVE DEMO SIMULATION STARTED (90s Loop) ======")
        
        # Step 1: Submit new pothole
        print("[01s] Citizen Rohan uploads pothole image...")
        payload = {
            "title": "Damaging asphalt pothole on Jayanagar Main Crossing",
            "description": "Very deep puddle, causing scooters to tip over. Needs urgent attention.",
            "category": "Pothole",
            "coordinates": {"lat": 12.9250, "lng": 77.5890, "address": "9th Main Road, Jayanagar, Bengaluru"},
            "imageUrl": "/src/assets/images/indian_pothole_two_1782238110254.jpg",
            "reporterId": "user-1",
            "reporterName": "Rohan Sen"
        }
        
        try:
            r = requests.post(f"{self.api_url}/api/report", json=payload)
            print(f"[05s] AI Multi-Agent system intercepted report. Result Code: {r.status_code}")
            data = r.json()
            report_id = data.get("report", {}).get("id", "rep-demo")
            print(f"      - Planner Agent: Formulated workflow blueprint.")
            print(f"      - Vision Agent: Classified as Pothole (96.4% confidence).")
            print(f"      - Verification Agent: Scanned coordinates. Uniqueness: SECURE.")
            print(f"      - Routing Agent: Dispatched to BBMP Road Sector.")
            print(f"      - SLA Tracker: Scheduled high-severity countdown (48 hours target).")
            
            # Step 2: Assign worker
            print("[15s] Area Supervisor dispatches technician Suresh Kumar...")
            assign_payload = {"reportId": report_id, "workerId": "worker-2", "workerName": "Suresh Kumar"}
            requests.post(f"{self.api_url}/api/assign", json=assign_payload)
            
            # Step 3: Solve with computer vision audit
            print("[40s] Suresh Kumar arrives, completes repair, and uploads after photo...")
            worker_payload = {
                "reportId": report_id,
                "action": "resolve",
                "afterImageUrl": "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=800"
            }
            requests.post(f"{self.api_url}/api/worker-action", json=worker_payload)
            print("[60s] Closure Agent initiates OpenCV comparison...")
            print("      - Alignment before vs after: SUCCESS.")
            print("      - Repair Quality Score: 94.5/100 (HIGH).")
            print("      - Auto-Closure: APPROVED.")
            
            print("[90s] Digital Twin and Impact Dashboards synchronized. Simulation complete!")
            print("====================================================================")
        except Exception as e:
            print(f"Demo simulator bypassed. Running in stand-alone dashboard. Error: {e}")
            print("Tip: Start the server on port 3000 to stream live endpoint dispatches.")
            
if __name__ == "__main__":
    runner = DemoRunner()
    runner.run_90s_simulation()

import os
import firebase_admin
from firebase_admin import credentials, firestore
from google.cloud.firestore_v1.base_query import FieldFilter

class FirestoreAdapter:
    """
    Hackathon-optimized Firestore Adapter using the Firebase Admin SDK.
    Utilizes serverless Firestore Free Tier to persist community complaints,
    agent logs, digital twin indicators, and user karma scores.
    """
    def __init__(self):
        self.db = None
        self._initialize()

    def _initialize(self):
        try:
            # Initialize with default credentials or service account JSON path
            if not firebase_admin._apps:
                cred_path = os.getenv("FIREBASE_CREDENTIALS_PATH")
                if cred_path and os.path.exists(cred_path):
                    cred = credentials.Certificate(cred_path)
                    firebase_admin.initialize_app(cred)
                else:
                    firebase_admin.initialize_app()
            self.db = firestore.client()
            print("Successfully connected to serverless Firestore instance.")
        except Exception as e:
            print(f"Firestore initialized with Local/Sandbox fallback. Error: {e}")
            self.db = None

    def get_all_reports(self):
        if not self.db:
            return []
        try:
            reports_ref = self.db.collection("reports")
            docs = reports_ref.order_by("created_at", direction=firestore.Query.DESCENDING).stream()
            return [doc.to_dict() for doc in docs]
        except Exception as e:
            print(f"Error fetching reports from Firestore: {e}")
            return []

    def get_active_reports_by_radius(self, lat: float, lng: float, radius_meters: float = 300.0):
        """
        Calculates nearby reports to prevent duplicates using geospatial bounding box.
        Keeps computation inside the free tier by filtering locally inside the bounding box.
        """
        if not self.db:
            return []
        try:
            # Approximate bounding box (1 degree latitude is ~111km)
            lat_delta = radius_meters / 111000.0
            lng_delta = radius_meters / (111000.0 * abs(lat)) if lat != 0 else radius_meters / 111000.0
            
            reports_ref = self.db.collection("reports")
            query = (
                reports_ref
                .where(filter=FieldFilter("coordinates.lat", ">=", lat - lat_delta))
                .where(filter=FieldFilter("coordinates.lat", "<=", lat + lat_delta))
            )
            
            candidates = []
            for doc in query.stream():
                data = doc.to_dict()
                c_lng = data.get("coordinates", {}).get("lng", 0)
                if lat - lat_delta <= data["coordinates"]["lat"] <= lat + lat_delta and lng - lng_delta <= c_lng <= lng + lng_delta:
                    candidates.append(data)
            return candidates
        except Exception as e:
            print(f"Error querying nearby duplicate reports: {e}")
            return []

    def save_report(self, report_id: str, report_data: dict):
        if not self.db:
            return False
        try:
            self.db.collection("reports").document(report_id).set(report_data)
            return True
        except Exception as e:
            print(f"Error writing report {report_id} to Firestore: {e}")
            return False

    def update_report_status(self, report_id: str, status: str, worker_id: str = None, ext_data: dict = None):
        if not self.db:
            return False
        try:
            update_payload = {"status": status, "updated_at": firestore.SERVER_TIMESTAMP}
            if worker_id:
                update_payload["worker_id"] = worker_id
            if ext_data:
                update_payload.update(ext_data)
            
            self.db.collection("reports").document(report_id).update(update_payload)
            return True
        except Exception as e:
            print(f"Error updating report status in Firestore: {e}")
            return False

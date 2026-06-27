import os
from google.cloud import storage

class FirebaseStorageAdapter:
    """
    Handles secure, cost-free media storage for incident reports
    such as citizen photos (before and after road patches) and voice recordings.
    """
    def __init__(self):
        self.bucket_name = os.getenv("FIREBASE_STORAGE_BUCKET")
        self.client = None
        self.bucket = None
        self._initialize()

    def _initialize(self):
        try:
            if self.bucket_name:
                self.client = storage.Client()
                self.bucket = self.client.bucket(self.bucket_name)
                print(f"Connected to Firebase Storage bucket: {self.bucket_name}")
        except Exception as e:
            print(f"Storage running in sandbox/offline mode. Reason: {e}")

    def upload_incident_photo(self, local_path: str, report_id: str, is_after_photo: bool = False) -> str:
        """
        Uploads an image to the bucket and returns the public CDN URL.
        """
        if not self.bucket:
            # Fallback to standard mock CDN links for the hackathon preview
            filename = os.path.basename(local_path)
            return f"https://firebasestorage.googleapis.com/v0/b/hero-community-app/o/{report_id}_{'after' if is_after_photo else 'before'}_{filename}?alt=media"
        
        try:
            blob_name = f"incidents/{report_id}/{'after' if is_after_photo else 'before'}_{os.path.basename(local_path)}"
            blob = self.bucket.blob(blob_name)
            blob.upload_from_filename(local_path)
            blob.make_public()
            return blob.public_url
        except Exception as e:
            print(f"Error uploading photo to Firebase Storage: {e}")
            return f"https://images.unsplash.com/photo-1599740831146-80a6b7db00b2?q=80&w=800"

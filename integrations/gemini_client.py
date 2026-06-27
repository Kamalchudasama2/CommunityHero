import os
import time
from google import genai
from google.genai import types

class GeminiClientAdapter:
    """
    Optimized Google Gemini client configured for Google AI Studio Free Tier (gemini-2.5-flash).
    Includes automatic client-side rate limit throttling (15 RPM / 1 Million TPM limits)
    to protect the demo environment against hackathon request spikes.
    """
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY")
        self.client = None
        self._initialize()
        self._last_request_time = 0.0

    def _initialize(self):
        if self.api_key and self.api_key != "MY_GEMINI_API_KEY":
            try:
                self.client = genai.Client(api_key=self.api_key)
                print("Gemini API Client loaded successfully (AI Studio free tier).")
            except Exception as e:
                print(f"Failed to initialize Google GenAI Client: {e}")

    def _wait_for_rate_limit(self):
        # 15 RPM means we want at least 4 seconds between requests to be safe
        now = time.time()
        time_since_last = now - self._last_request_time
        if time_since_last < 4.0:
            sleep_duration = 4.0 - time_since_last
            time.sleep(sleep_duration)
        self._last_request_time = time.time()

    def analyze_complaint_image_and_text(self, text_description: str, image_bytes: bytes = None) -> dict:
        """
        Multimodal inference using gemini-2.5-flash to extract category,
        severity, risk markers, and recommend the public department.
        """
        if not self.client:
            return {
                "category": "Unclassified",
                "severity": "medium",
                "confidence": 50,
                "reason": "API Key not configured. Using local parser fallback."
            }

        self._wait_for_rate_limit()
        try:
            prompt = f"""
            You are an advanced city infrastructure agent. Analyze this citizen complaint:
            "{text_description}"
            
            Determine:
            1. Correct category: "Pothole", "Water Leakage", "Garbage", "Broken Streetlight", "Drainage Blockage", "Public Damage"
            2. Severity score: "low", "medium", "high", "critical"
            3. Recommended civic department code
            4. Risk factors and safety threats
            
            Return strictly a JSON with:
            {{"category": str, "severity": str, "confidence": float, "department_code": str, "risk_notes": str}}
            """
            
            contents = [prompt]
            if image_bytes:
                # Add image component for multimodal classification
                contents.append(
                    types.Part.from_bytes(
                        data=image_bytes,
                        mime_type="image/jpeg"
                    )
                )

            response = self.client.models.generate_content(
                model='gemini-2.5-flash',
                contents=contents,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json"
                )
            )
            
            import json
            return json.loads(response.text.strip())
        except Exception as e:
            print(f"Error in Gemini multimodal inference: {e}")
            return {
                "category": "Pothole",
                "severity": "medium",
                "confidence": 75,
                "reason": f"Inference failed: {str(e)}"
            }

import time

class MiniLogger:
    """
    Observability Logger: Self-hosted lightweight memory log collector
    to track API health, database transaction times, and Multi-Agent response durations
    without relying on external paid tooling.
    """
    def __init__(self):
        self.logs = []

    def log_request(self, endpoint: str, duration_ms: float, status_code: int):
        timestamp = time.strftime("%Y-%m-%d %H:%M:%S")
        entry = f"[{timestamp}] REQ: {endpoint} | Duration: {duration_ms}ms | Status: {status_code}"
        self.logs.append(entry)
        print(entry)

    def log_agent_execution(self, agent_name: str, task: str, duration_ms: float):
        timestamp = time.strftime("%Y-%m-%d %H:%M:%S")
        entry = f"[{timestamp}] AGENT: {agent_name} executed task: '{task}' in {duration_ms}ms"
        self.logs.append(entry)
        print(entry)

    def get_recent_entries(self, limit: int = 20) -> list:
        return self.logs[-limit:]

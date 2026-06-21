"""
locustfile.py
Load testing for Habitry API — simulates 100+ concurrent users.

Usage:
  locust -f locustfile.py --host http://localhost:8000
  # Then open http://localhost:8089 in browser to configure and start the test.

  # Headless mode (100 users, ramp 10/sec, run 2 minutes):
  locust -f locustfile.py --host http://localhost:8000 \
         --users 100 --spawn-rate 10 --run-time 2m --headless

Performance targets:
  - API P95 < 500ms
  - Error rate < 1%
  - Throughput > 50 req/s with 100 users
"""

import os
import json
import random
import string
from locust import HttpUser, task, between, events

# ── Test configuration ────────────────────────────────────────

# For testing with real auth, set these env vars:
TEST_EMAIL = os.getenv("LOAD_TEST_EMAIL", "loadtest@example.com")
TEST_PASSWORD = os.getenv("LOAD_TEST_PASSWORD", "LoadTest2026!")
API_PREFIX = "/api"


def random_string(length=8):
    return ''.join(random.choices(string.ascii_lowercase, k=length))


class HabitryUser(HttpUser):
    """Simulates a typical Habitry user session."""
    
    # Wait 1-3 seconds between tasks (realistic user behavior)
    wait_time = between(1, 3)
    
    token = None
    user_id = None
    habit_ids = []

    def on_start(self):
        """Called when a simulated user starts. Registers or logs in."""
        # Try to register a unique user for each simulated user
        email = f"loadtest_{random_string(6)}@test.com"
        password = "LoadTest2026!A"
        name = f"LoadUser_{random_string(4)}"

        # Register
        with self.client.post(
            f"{API_PREFIX}/auth/register",
            json={"name": name, "email": email, "password": password},
            catch_response=True,
            name="/api/auth/register"
        ) as resp:
            if resp.status_code == 200:
                data = resp.json()
                self.token = data.get("token")
                self.user_id = data.get("user_id")
                resp.success()
            elif resp.status_code == 409:
                # User already exists, try login
                resp.success()
                self._login(email, password)
            else:
                resp.failure(f"Register failed: {resp.status_code}")
                # Fallback to known test user
                self._login(TEST_EMAIL, TEST_PASSWORD)

    def _login(self, email, password):
        with self.client.post(
            f"{API_PREFIX}/auth/login",
            json={"email": email, "password": password},
            catch_response=True,
            name="/api/auth/login"
        ) as resp:
            if resp.status_code == 200:
                data = resp.json()
                self.token = data.get("token")
                self.user_id = data.get("user_id")
                resp.success()
            else:
                resp.failure(f"Login failed: {resp.status_code}")

    def _headers(self):
        h = {"Content-Type": "application/json"}
        if self.token:
            h["Authorization"] = f"Bearer {self.token}"
        return h

    # ── API Tasks (weighted by realistic usage patterns) ──────

    @task(5)
    def get_habits(self):
        """Most common operation: fetch all habits."""
        with self.client.get(
            f"{API_PREFIX}/habits",
            headers=self._headers(),
            catch_response=True,
            name="/api/habits [GET]"
        ) as resp:
            if resp.status_code == 200:
                data = resp.json()
                # Cache habit IDs for toggle/delete tasks
                if isinstance(data, list):
                    self.habit_ids = [h["id"] for h in data]
                resp.success()
            elif resp.status_code == 401:
                resp.failure("Unauthorized")
            else:
                resp.failure(f"Failed: {resp.status_code}")

    @task(2)
    def create_habit(self):
        """Create a new habit."""
        colors = ["#7b3ff2", "#fa6e39", "#00ed64", "#3d4f9f", "#f06bb8"]
        icons = ["Zap", "Flame", "Heart", "Star", "Book"]
        
        payload = {
            "name": f"Test Habit {random_string(4)}",
            "description": "Load test habit",
            "icon": random.choice(icons),
            "color": random.choice(colors),
            "category": "health",
            "schedule_type": "daily",
        }

        with self.client.post(
            f"{API_PREFIX}/habits",
            json=payload,
            headers=self._headers(),
            catch_response=True,
            name="/api/habits [POST]"
        ) as resp:
            if resp.status_code == 200:
                data = resp.json()
                if "id" in data:
                    self.habit_ids.append(data["id"])
                resp.success()
            elif resp.status_code == 401:
                resp.failure("Unauthorized")
            else:
                resp.failure(f"Failed: {resp.status_code}")

    @task(3)
    def toggle_habit_completion(self):
        """Toggle a habit completion for today."""
        if not self.habit_ids:
            return
        
        habit_id = random.choice(self.habit_ids)
        from datetime import date
        today = date.today().isoformat()

        with self.client.post(
            f"{API_PREFIX}/habits/{habit_id}/toggle",
            json={"date": today},
            headers=self._headers(),
            catch_response=True,
            name="/api/habits/:id/toggle"
        ) as resp:
            if resp.status_code in (200, 404):
                resp.success()
            elif resp.status_code == 401:
                resp.failure("Unauthorized")
            else:
                resp.failure(f"Failed: {resp.status_code}")

    @task(2)
    def get_user_profile(self):
        """Fetch user profile."""
        with self.client.get(
            f"{API_PREFIX}/user/profile",
            headers=self._headers(),
            catch_response=True,
            name="/api/user/profile"
        ) as resp:
            if resp.status_code in (200, 401):
                resp.success()
            else:
                resp.failure(f"Failed: {resp.status_code}")

    @task(2)
    def get_notifications(self):
        """Fetch notifications."""
        with self.client.get(
            f"{API_PREFIX}/notifications",
            headers=self._headers(),
            catch_response=True,
            name="/api/notifications"
        ) as resp:
            if resp.status_code in (200, 401):
                resp.success()
            else:
                resp.failure(f"Failed: {resp.status_code}")

    @task(1)
    def get_user_stats(self):
        """Fetch user stats (analytics-like)."""
        with self.client.get(
            f"{API_PREFIX}/user/stats",
            headers=self._headers(),
            catch_response=True,
            name="/api/user/stats"
        ) as resp:
            if resp.status_code in (200, 401):
                resp.success()
            else:
                resp.failure(f"Failed: {resp.status_code}")

    @task(3)
    def health_check(self):
        """Baseline health check."""
        with self.client.get(
            f"{API_PREFIX}/health",
            catch_response=True,
            name="/api/health"
        ) as resp:
            if resp.status_code == 200:
                data = resp.json()
                if data.get("status") == "ok":
                    resp.success()
                else:
                    resp.failure(f"Health degraded: {data}")
            else:
                resp.failure(f"Health check failed: {resp.status_code}")

    @task(1)
    def delete_habit(self):
        """Occasionally delete a test habit to keep data clean."""
        if len(self.habit_ids) < 3:
            return  # Keep at least some habits

        habit_id = self.habit_ids.pop()
        with self.client.delete(
            f"{API_PREFIX}/habits/{habit_id}",
            headers=self._headers(),
            catch_response=True,
            name="/api/habits/:id [DELETE]"
        ) as resp:
            if resp.status_code in (200, 404):
                resp.success()
            else:
                resp.failure(f"Failed: {resp.status_code}")


# ── Performance Assertions ────────────────────────────────────

@events.request.add_listener
def on_request(request_type, name, response_time, response_length, exception, **kwargs):
    """Log requests that exceed the 500ms performance target."""
    if response_time > 500:
        print(f"⚠️  SLOW: {request_type} {name} took {response_time:.0f}ms (target: <500ms)")

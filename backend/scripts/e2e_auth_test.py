"""End-to-end auth flow test against a live backend (dev helper).

Usage:
    cd backend
    python scripts/e2e_auth_test.py
"""
import time
import uuid

import httpx

BASE = "http://localhost:8000/api/v1"
PASSWORD = "password123"


def main() -> None:
    # Unique email per run so re-runs always pass.
    stamp = int(time.time())
    email = f"e2e-{stamp}-{uuid.uuid4().hex[:6]}@test.com"

    with httpx.Client(base_url=BASE, timeout=10.0) as client:
        # 1) Register
        r = client.post(
            "/auth/register",
            json={"full_name": "E2E User", "email": email, "password": PASSWORD},
        )
        print("REGISTER:", r.status_code)
        assert r.status_code in (200, 201), r.text
        reg = r.json()
        print("  user:", reg["user"]["email"], "| tokens:", bool(reg.get("access_token")))

        # 2) Login
        r = client.post(
            "/auth/login",
            json={"email": email, "password": PASSWORD},
        )
        print("LOGIN:", r.status_code)
        assert r.status_code == 200, r.text
        login = r.json()
        token = login["access_token"]
        print("  user:", login["user"]["email"], "| token:", bool(token))

        # 3) Access protected /users/me
        r = client.get("/users/me", headers={"Authorization": f"Bearer {token}"})
        print("ME:", r.status_code)
        assert r.status_code == 200, r.text
        print("  full_name:", r.json()["full_name"])

        print("\nE2E AUTH OK")


if __name__ == "__main__":
    main()


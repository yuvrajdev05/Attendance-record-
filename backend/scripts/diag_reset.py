"""Diagnose the reset-password 500."""
import httpx

BASE = "http://localhost:8000/api/v1"

c = httpx.Client(base_url=BASE, timeout=10, follow_redirects=True)
r = c.post("/auth/forgot-password", json={"email": "demo@attendai.app"})
print("FORGOT:", r.status_code)
d = r.json()
token = d.get("reset_token")
print("dev_mode:", d.get("dev_mode"), "token present:", bool(token))

if token:
    r2 = c.post(
        "/auth/reset-password",
        json={"token": token, "new_password": "newpass123"},
    )
    print("RESET:", r2.status_code)
    print("RESET body:", r2.text)
    try:
        print("RESET json:", r2.json())
    except Exception as exc:
        print("RESET not json:", exc)


"""End-to-end test for the forgot-password / reset-password flow."""
import httpx

BASE = "http://localhost:8000/api/v1"
DEMO_EMAIL = "demo@attendai.app"


def main() -> None:
    c = httpx.Client(base_url=BASE, timeout=10)

    # 1. Request a reset for the demo user
    r = c.post("/auth/forgot-password", json={"email": DEMO_EMAIL})
    print("FORGOT:", r.status_code)
    d = r.json()
    print("  message:", d.get("message"))
    token = d.get("reset_token")
    print("  dev_mode:", d.get("dev_mode"), "| token present:", bool(token))
    assert r.status_code == 200, "forgot-password should return 200"

    if token:
        # 2. Reset the password
        r2 = c.post(
            "/auth/reset-password",
            json={"token": token, "new_password": "newpass123"},
        )
        print("RESET:", r2.status_code)
        assert r2.status_code == 204, "reset-password should return 204"

        # 3. Old password should fail, new password should succeed
        old = c.post(
            "/auth/login", json={"email": DEMO_EMAIL, "password": "demo1234"}
        )
        new = c.post(
            "/auth/login", json={"email": DEMO_EMAIL, "password": "newpass123"}
        )
        print("LOGIN old pwd:", old.status_code, "(expect 401)")
        print("LOGIN new pwd:", new.status_code, "(expect 200)")
        assert old.status_code == 401
        assert new.status_code == 200

        # 4. Restore the original demo password
        r3 = c.post("/auth/forgot-password", json={"email": DEMO_EMAIL})
        t3 = r3.json().get("reset_token")
        c.post(
            "/auth/reset-password",
            json={"token": t3, "new_password": "demo1234"},
        )
        back = c.post(
            "/auth/login", json={"email": DEMO_EMAIL, "password": "demo1234"}
        )
        print("RESTORED demo pwd:", back.status_code, "(expect 200)")
        assert back.status_code == 200

        print("\nALL CHECKS PASSED")
    else:
        print("No token returned (non-debug mode). Run with DEBUG=true for token.")


if __name__ == "__main__":
    main()


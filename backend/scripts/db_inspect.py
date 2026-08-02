"""Inspect the local SQLite database (dev helper)."""
import sqlite3

conn = sqlite3.connect("attendai.db")
cur = conn.cursor()
cur.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
print("TABLES:", [r[0] for r in cur.fetchall()])
cur.execute("SELECT id, email, full_name, role, is_active FROM users")
rows = cur.fetchall()
print("USERS COUNT:", len(rows))
for r in rows:
    print(r)
conn.close()


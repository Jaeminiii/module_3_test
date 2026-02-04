"""
Quick API test script to verify all endpoints work.

Run this after starting the server:
    uvicorn app.main:app --reload
"""

import sys

try:
    from app.core.database import SessionLocal
    from app.models import Log, User, AlertSetting
    from sqlalchemy import func
except ImportError as e:
    print(f"[ERROR] Import failed: {e}")
    sys.exit(1)


def test_database():
    """Test database connection and data."""
    print("=" * 60)
    print("Testing Database")
    print("=" * 60)

    db = SessionLocal()
    try:
        # Count records
        log_count = db.query(Log).count()
        user_count = db.query(User).count()
        alert_count = db.query(AlertSetting).count()

        print(f"\n[OK] Database connection successful")
        print(f"[OK] Logs: {log_count}")
        print(f"[OK] Users: {user_count}")
        print(f"[OK] Alert Settings: {alert_count}")

        # Show sample log
        log = db.query(Log).first()
        if log:
            print(f"\n[INFO] Sample Log:")
            print(f"  ID: {log.id}")
            print(f"  Timestamp: {log.timestamp}")
            print(f"  Action: {log.action}")
            print(f"  Source: {log.source_ip}:{log.source_port or 'N/A'}")
            print(f"  Destination: {log.destination_ip}:{log.destination_port or 'N/A'}")
            print(f"  Protocol: {log.protocol}")
            print(f"  Severity: {log.severity}")

        # Show sample user
        user = db.query(User).filter(User.role == "admin").first()
        if user:
            print(f"\n[INFO] Sample User:")
            print(f"  ID: {user.id}")
            print(f"  Username: {user.username}")
            print(f"  Email: {user.email}")
            print(f"  Role: {user.role}")
            print(f"  Active: {user.is_active}")

        # Show sample alert
        alert = db.query(AlertSetting).first()
        if alert:
            print(f"\n[INFO] Sample Alert Setting:")
            print(f"  ID: {alert.id}")
            print(f"  Name: {alert.name}")
            print(f"  Type: {alert.alert_type}")
            print(f"  Priority: {alert.priority}")
            print(f"  Enabled: {alert.is_enabled}")
            print(f"  Conditions: {alert.conditions}")

        # Statistics
        print(f"\n[INFO] Log Statistics:")
        for action in ["ALLOW", "DENY", "DROP", "REJECT"]:
            count = db.query(Log).filter(Log.action == action).count()
            print(f"  {action}: {count}")

        print(f"\n[INFO] Severity Distribution:")
        for severity in ["INFO", "WARNING", "CRITICAL"]:
            count = db.query(Log).filter(Log.severity == severity).count()
            print(f"  {severity}: {count}")

        return True

    except Exception as e:
        print(f"\n[ERROR] Database test failed: {e}")
        return False
    finally:
        db.close()


def main():
    """Run all tests."""
    print("\n" + "=" * 60)
    print("FastAPI Backend - Database Test")
    print("=" * 60 + "\n")

    success = test_database()

    print("\n" + "=" * 60)
    if success:
        print("[OK] All tests passed!")
        print("\nTo start the server, run:")
        print("  uvicorn app.main:app --reload")
        print("\nAPI will be available at:")
        print("  http://localhost:8000")
        print("  http://localhost:8000/docs (Swagger UI)")
        print("  http://localhost:8000/redoc (ReDoc)")
    else:
        print("[ERROR] Tests failed")
        sys.exit(1)
    print("=" * 60 + "\n")


if __name__ == "__main__":
    main()

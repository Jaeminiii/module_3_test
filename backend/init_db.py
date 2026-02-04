"""
Database initialization script.

Usage:
    python init_db.py           # Create tables only
    python init_db.py --seed    # Create tables and insert sample data
"""

import sys
import random
from datetime import datetime, timedelta
from app.core.database import init_db, SessionLocal
from app.core.security import get_password_hash
from app.models.log import Log
from app.models.user import User
from app.models.alert import AlertSetting


def create_sample_users(db):
    """Create sample users."""
    print("Creating sample users...")

    # Hash the default password
    default_password_hash = get_password_hash("admin123")

    users = [
        User(
            email="admin@firewall.com",
            username="admin",
            hashed_password=default_password_hash,
            full_name="System Administrator",
            phone="+82-10-1234-5678",
            role="admin",
            is_active=True,
            is_superuser=True,
            login_count=0
        ),
        User(
            email="manager@firewall.com",
            username="manager",
            hashed_password=default_password_hash,
            full_name="Security Manager",
            phone="+82-10-2345-6789",
            role="manager",
            is_active=True,
            is_superuser=False,
            login_count=0
        ),
        User(
            email="viewer@firewall.com",
            username="viewer",
            hashed_password=default_password_hash,
            full_name="Log Viewer",
            phone="+82-10-3456-7890",
            role="viewer",
            is_active=True,
            is_superuser=False,
            login_count=0
        )
    ]

    for user in users:
        db.add(user)

    db.commit()
    print(f"[OK] Created {len(users)} sample users")


def create_sample_logs(db):
    """Create sample firewall logs."""
    print("Creating sample logs...")

    actions = ["ALLOW", "DENY", "DROP", "REJECT"]
    protocols = ["TCP", "UDP", "ICMP", "HTTP", "HTTPS"]
    severities = ["INFO", "WARNING", "CRITICAL"]
    interfaces = ["eth0", "eth1", "wlan0", "lo"]

    # Generate IPs
    source_ips = [f"192.168.1.{i}" for i in range(1, 255, 25)]
    source_ips += [f"10.0.0.{i}" for i in range(1, 255, 50)]
    dest_ips = [f"8.8.8.8", f"1.1.1.1", f"172.217.0.1", f"13.107.42.14"]
    dest_ips += [f"192.168.1.{i}" for i in range(100, 120)]

    # Common ports
    ports = [80, 443, 22, 21, 3389, 3306, 5432, 8080, 8443, 53]

    logs = []
    now = datetime.utcnow()

    # Create 100 sample logs over the past 72 hours
    for i in range(100):
        # Random timestamp within last 72 hours
        hours_ago = random.randint(0, 72)
        minutes_ago = random.randint(0, 59)
        timestamp = now - timedelta(hours=hours_ago, minutes=minutes_ago)

        action = random.choice(actions)

        # Higher probability of INFO for ALLOW, WARNING/CRITICAL for DENY/DROP/REJECT
        if action == "ALLOW":
            severity = random.choices(severities, weights=[0.8, 0.15, 0.05])[0]
        else:
            severity = random.choices(severities, weights=[0.2, 0.5, 0.3])[0]

        protocol = random.choice(protocols)

        log = Log(
            timestamp=timestamp,
            source_ip=random.choice(source_ips),
            source_port=random.choice(ports) if random.random() > 0.2 else None,
            destination_ip=random.choice(dest_ips),
            destination_port=random.choice(ports),
            protocol=protocol,
            action=action,
            packet_size=random.randint(64, 1500) if random.random() > 0.3 else None,
            rule_name=f"RULE_{random.randint(1, 20)}" if random.random() > 0.3 else None,
            interface=random.choice(interfaces),
            message=f"{action} {protocol} connection from {random.choice(source_ips)} to {random.choice(dest_ips)}",
            severity=severity,
            is_reviewed=random.random() > 0.7  # 30% reviewed
        )
        logs.append(log)

    for log in logs:
        db.add(log)

    db.commit()
    print(f"[OK] Created {len(logs)} sample logs")


def create_sample_alerts(db):
    """Create sample alert settings."""
    print("Creating sample alert settings...")

    alerts = [
        AlertSetting(
            name="Critical Denied Connections",
            description="Alert when multiple critical denied connections are detected",
            conditions={
                "action": "DENY",
                "severity": "CRITICAL",
                "threshold_count": 10,
                "time_window_minutes": 5
            },
            alert_type="email",
            destination="security@firewall.com",
            priority="critical",
            is_enabled=True,
            cooldown_minutes=10,
            trigger_count=0
        ),
        AlertSetting(
            name="High Traffic from Single IP",
            description="Alert when a single IP generates excessive traffic",
            conditions={
                "threshold_count": 50,
                "time_window_minutes": 1,
                "check_field": "source_ip"
            },
            alert_type="slack",
            destination="https://hooks.slack.com/services/XXXXX/YYYYY/ZZZZZ",
            priority="high",
            is_enabled=True,
            cooldown_minutes=5,
            trigger_count=0
        )
    ]

    for alert in alerts:
        db.add(alert)

    db.commit()
    print(f"[OK] Created {len(alerts)} sample alert settings")


def main():
    """Main function to initialize database."""
    print("=" * 60)
    print("Database Initialization Script")
    print("=" * 60)

    # Check for --seed flag
    seed_data = "--seed" in sys.argv

    # Create tables
    print("\n[*] Creating database tables...")
    init_db()
    print("[OK] Database tables created successfully")

    # Seed sample data if requested
    if seed_data:
        print("\n[*] Seeding sample data...")
        db = SessionLocal()
        try:
            create_sample_users(db)
            create_sample_logs(db)
            create_sample_alerts(db)
            print("\n[OK] Sample data seeded successfully")
            print("\n[INFO] Sample user credentials (passwords are bcrypt hashed):")
            print("   Email: admin@firewall.com | Username: admin | Password: admin123")
            print("   Email: manager@firewall.com | Username: manager | Password: admin123")
            print("   Email: viewer@firewall.com | Username: viewer | Password: admin123")
        except Exception as e:
            print(f"\n[ERROR] Error seeding data: {e}")
            db.rollback()
        finally:
            db.close()
    else:
        print("\n[INFO] To seed sample data, run: python init_db.py --seed")

    print("\n" + "=" * 60)
    print("[OK] Database initialization complete!")
    print("=" * 60)


if __name__ == "__main__":
    main()

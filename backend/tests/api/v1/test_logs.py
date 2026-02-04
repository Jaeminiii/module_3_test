"""
Tests for logs API endpoints.
Feature 1-1: Database Models
Feature 1-2: Basic API Endpoints
"""
import pytest
from datetime import datetime


class TestLogsEndpoints:
    """Test suite for logs API endpoints."""

    def test_create_log_success(self, client):
        """Test creating a new firewall log entry."""
        log_data = {
            "source_ip": "192.168.1.100",
            "source_port": 54321,
            "destination_ip": "10.0.0.1",
            "destination_port": 443,
            "protocol": "TCP",
            "action": "ALLOW",
            "packet_size": 1500,
            "rule_name": "ALLOW_HTTPS",
            "interface": "eth0",
            "message": "HTTPS traffic allowed",
            "severity": "INFO",
            "is_reviewed": False
        }

        response = client.post("/api/v1/logs/", json=log_data)
        assert response.status_code == 201
        data = response.json()
        assert data["source_ip"] == log_data["source_ip"]
        assert data["destination_ip"] == log_data["destination_ip"]
        assert data["action"] == log_data["action"]
        assert data["severity"] == log_data["severity"]
        assert "id" in data
        assert "timestamp" in data

    def test_create_log_invalid_action(self, client):
        """Test creating a log with invalid action."""
        log_data = {
            "source_ip": "192.168.1.100",
            "destination_ip": "10.0.0.1",
            "protocol": "TCP",
            "action": "INVALID_ACTION",
            "severity": "INFO"
        }

        response = client.post("/api/v1/logs/", json=log_data)
        assert response.status_code == 422

    def test_create_log_invalid_severity(self, client):
        """Test creating a log with invalid severity."""
        log_data = {
            "source_ip": "192.168.1.100",
            "destination_ip": "10.0.0.1",
            "protocol": "TCP",
            "action": "ALLOW",
            "severity": "INVALID_SEVERITY"
        }

        response = client.post("/api/v1/logs/", json=log_data)
        assert response.status_code == 422

    def test_get_logs_empty(self, client):
        """Test getting logs when database is empty."""
        response = client.get("/api/v1/logs/")
        assert response.status_code == 200
        assert response.json() == []

    def test_get_logs_with_data(self, client):
        """Test getting logs with data in database."""
        # Create test logs
        logs = [
            {
                "source_ip": "192.168.1.100",
                "destination_ip": "10.0.0.1",
                "protocol": "TCP",
                "action": "ALLOW",
                "severity": "INFO"
            },
            {
                "source_ip": "192.168.1.200",
                "destination_ip": "10.0.0.2",
                "protocol": "UDP",
                "action": "DENY",
                "severity": "WARNING"
            },
            {
                "source_ip": "192.168.1.300",
                "destination_ip": "10.0.0.3",
                "protocol": "TCP",
                "action": "DROP",
                "severity": "CRITICAL"
            }
        ]

        for log in logs:
            client.post("/api/v1/logs/", json=log)

        response = client.get("/api/v1/logs/")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 3

    def test_get_logs_pagination(self, client):
        """Test pagination in logs endpoint."""
        # Create 10 test logs
        for i in range(10):
            log_data = {
                "source_ip": f"192.168.1.{i}",
                "destination_ip": "10.0.0.1",
                "protocol": "TCP",
                "action": "ALLOW",
                "severity": "INFO"
            }
            client.post("/api/v1/logs/", json=log_data)

        # Test skip and limit
        response = client.get("/api/v1/logs/?skip=5&limit=3")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 3

    def test_get_logs_filter_by_action(self, client):
        """Test filtering logs by action."""
        # Create logs with different actions
        actions = ["ALLOW", "DENY", "ALLOW", "DROP", "ALLOW"]
        for i, action in enumerate(actions):
            log_data = {
                "source_ip": f"192.168.1.{i}",
                "destination_ip": "10.0.0.1",
                "protocol": "TCP",
                "action": action,
                "severity": "INFO"
            }
            client.post("/api/v1/logs/", json=log_data)

        # Filter by ALLOW action
        response = client.get("/api/v1/logs/?action=ALLOW")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 3
        assert all(log["action"] == "ALLOW" for log in data)

    def test_get_logs_filter_by_severity(self, client):
        """Test filtering logs by severity."""
        # Create logs with different severities
        severities = ["INFO", "WARNING", "CRITICAL", "INFO", "WARNING"]
        for i, severity in enumerate(severities):
            log_data = {
                "source_ip": f"192.168.1.{i}",
                "destination_ip": "10.0.0.1",
                "protocol": "TCP",
                "action": "ALLOW",
                "severity": severity
            }
            client.post("/api/v1/logs/", json=log_data)

        # Filter by WARNING severity
        response = client.get("/api/v1/logs/?severity=WARNING")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 2
        assert all(log["severity"] == "WARNING" for log in data)

    def test_get_logs_filter_by_source_ip(self, client):
        """Test filtering logs by source IP."""
        test_ip = "192.168.1.100"

        # Create logs with different source IPs
        for i in range(5):
            log_data = {
                "source_ip": test_ip if i < 2 else f"192.168.1.{i}",
                "destination_ip": "10.0.0.1",
                "protocol": "TCP",
                "action": "ALLOW",
                "severity": "INFO"
            }
            client.post("/api/v1/logs/", json=log_data)

        # Filter by specific source IP
        response = client.get(f"/api/v1/logs/?source_ip={test_ip}")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 2
        assert all(log["source_ip"] == test_ip for log in data)

    def test_get_logs_filter_by_destination_ip(self, client):
        """Test filtering logs by destination IP."""
        test_ip = "10.0.0.100"

        # Create logs with different destination IPs
        for i in range(5):
            log_data = {
                "source_ip": "192.168.1.1",
                "destination_ip": test_ip if i < 3 else f"10.0.0.{i}",
                "protocol": "TCP",
                "action": "ALLOW",
                "severity": "INFO"
            }
            client.post("/api/v1/logs/", json=log_data)

        # Filter by specific destination IP
        response = client.get(f"/api/v1/logs/?destination_ip={test_ip}")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 3
        assert all(log["destination_ip"] == test_ip for log in data)

    def test_get_log_by_id(self, client):
        """Test getting a specific log by ID."""
        # Create a log
        log_data = {
            "source_ip": "192.168.1.100",
            "destination_ip": "10.0.0.1",
            "protocol": "TCP",
            "action": "ALLOW",
            "severity": "INFO"
        }
        create_response = client.post("/api/v1/logs/", json=log_data)
        created_log = create_response.json()
        log_id = created_log["id"]

        # Get the log by ID
        response = client.get(f"/api/v1/logs/{log_id}")
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == log_id
        assert data["source_ip"] == log_data["source_ip"]

    def test_get_log_by_id_not_found(self, client):
        """Test getting a non-existent log by ID."""
        response = client.get("/api/v1/logs/9999")
        assert response.status_code == 404
        assert "not found" in response.json()["detail"].lower()

    def test_action_case_insensitive(self, client):
        """Test that action is case-insensitive."""
        log_data = {
            "source_ip": "192.168.1.100",
            "destination_ip": "10.0.0.1",
            "protocol": "TCP",
            "action": "allow",  # lowercase
            "severity": "INFO"
        }

        response = client.post("/api/v1/logs/", json=log_data)
        assert response.status_code == 201
        data = response.json()
        assert data["action"] == "ALLOW"  # Should be uppercase

    def test_severity_case_insensitive(self, client):
        """Test that severity is case-insensitive."""
        log_data = {
            "source_ip": "192.168.1.100",
            "destination_ip": "10.0.0.1",
            "protocol": "TCP",
            "action": "ALLOW",
            "severity": "warning"  # lowercase
        }

        response = client.post("/api/v1/logs/", json=log_data)
        assert response.status_code == 201
        data = response.json()
        assert data["severity"] == "WARNING"  # Should be uppercase

    def test_log_ordering(self, client):
        """Test that logs are ordered by timestamp descending."""
        # Create logs with slight delays
        import time
        log_ids = []
        for i in range(3):
            log_data = {
                "source_ip": f"192.168.1.{i}",
                "destination_ip": "10.0.0.1",
                "protocol": "TCP",
                "action": "ALLOW",
                "severity": "INFO"
            }
            response = client.post("/api/v1/logs/", json=log_data)
            log_ids.append(response.json()["id"])
            time.sleep(0.01)

        # Get all logs
        response = client.get("/api/v1/logs/")
        data = response.json()

        # Most recent should be first
        assert data[0]["id"] == log_ids[-1]
        assert data[-1]["id"] == log_ids[0]

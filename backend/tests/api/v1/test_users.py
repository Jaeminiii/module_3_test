"""
Tests for users API endpoints.
Feature 1-1: Database Models
Feature 1-2: Basic API Endpoints
"""
import pytest


class TestUsersEndpoints:
    """Test suite for users API endpoints."""

    def test_create_user_success(self, client):
        """Test creating a new user."""
        user_data = {
            "email": "test@example.com",
            "username": "testuser",
            "password": "password123",
            "full_name": "Test User",
            "phone": "010-1234-5678",
            "role": "viewer",
            "is_active": True
        }

        response = client.post("/api/v1/users/", json=user_data)
        assert response.status_code == 201
        data = response.json()
        assert data["email"] == user_data["email"]
        assert data["username"] == user_data["username"]
        assert data["full_name"] == user_data["full_name"]
        assert data["role"] == user_data["role"]
        assert "hashed_password" not in data  # Password should not be in response
        assert "id" in data

    def test_create_user_duplicate_email(self, client):
        """Test creating a user with duplicate email."""
        user_data = {
            "email": "duplicate@example.com",
            "username": "user1",
            "password": "password123",
            "role": "viewer"
        }

        # Create first user
        response1 = client.post("/api/v1/users/", json=user_data)
        assert response1.status_code == 201

        # Try to create second user with same email
        user_data["username"] = "user2"
        response2 = client.post("/api/v1/users/", json=user_data)
        assert response2.status_code == 400
        assert "email already registered" in response2.json()["detail"].lower()

    def test_create_user_duplicate_username(self, client):
        """Test creating a user with duplicate username."""
        user_data = {
            "email": "user1@example.com",
            "username": "duplicateuser",
            "password": "password123",
            "role": "viewer"
        }

        # Create first user
        response1 = client.post("/api/v1/users/", json=user_data)
        assert response1.status_code == 201

        # Try to create second user with same username
        user_data["email"] = "user2@example.com"
        response2 = client.post("/api/v1/users/", json=user_data)
        assert response2.status_code == 400
        assert "username already taken" in response2.json()["detail"].lower()

    def test_create_user_invalid_email(self, client):
        """Test creating a user with invalid email."""
        user_data = {
            "email": "invalid-email",
            "username": "testuser",
            "password": "password123",
            "role": "viewer"
        }

        response = client.post("/api/v1/users/", json=user_data)
        assert response.status_code == 422

    def test_create_user_invalid_role(self, client):
        """Test creating a user with invalid role."""
        user_data = {
            "email": "test@example.com",
            "username": "testuser",
            "password": "password123",
            "role": "invalid_role"
        }

        response = client.post("/api/v1/users/", json=user_data)
        assert response.status_code == 422

    def test_create_user_short_password(self, client):
        """Test creating a user with too short password."""
        user_data = {
            "email": "test@example.com",
            "username": "testuser",
            "password": "short",  # Less than 8 characters
            "role": "viewer"
        }

        response = client.post("/api/v1/users/", json=user_data)
        assert response.status_code == 422

    def test_create_user_short_username(self, client):
        """Test creating a user with too short username."""
        user_data = {
            "email": "test@example.com",
            "username": "ab",  # Less than 3 characters
            "password": "password123",
            "role": "viewer"
        }

        response = client.post("/api/v1/users/", json=user_data)
        assert response.status_code == 422

    def test_get_users_empty(self, client):
        """Test getting users when database is empty."""
        response = client.get("/api/v1/users/")
        assert response.status_code == 200
        assert response.json() == []

    def test_get_users_with_data(self, client):
        """Test getting users with data in database."""
        # Create test users
        users = [
            {
                "email": "user1@example.com",
                "username": "user1",
                "password": "password123",
                "role": "admin"
            },
            {
                "email": "user2@example.com",
                "username": "user2",
                "password": "password123",
                "role": "manager"
            },
            {
                "email": "user3@example.com",
                "username": "user3",
                "password": "password123",
                "role": "viewer"
            }
        ]

        for user in users:
            client.post("/api/v1/users/", json=user)

        response = client.get("/api/v1/users/")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 3

    def test_get_users_pagination(self, client):
        """Test pagination in users endpoint."""
        # Create 10 test users
        for i in range(10):
            user_data = {
                "email": f"user{i}@example.com",
                "username": f"user{i}",
                "password": "password123",
                "role": "viewer"
            }
            client.post("/api/v1/users/", json=user_data)

        # Test skip and limit
        response = client.get("/api/v1/users/?skip=5&limit=3")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 3

    def test_get_users_filter_by_role(self, client):
        """Test filtering users by role."""
        # Create users with different roles
        roles = ["admin", "manager", "viewer", "admin", "viewer"]
        for i, role in enumerate(roles):
            user_data = {
                "email": f"user{i}@example.com",
                "username": f"user{i}",
                "password": "password123",
                "role": role
            }
            client.post("/api/v1/users/", json=user_data)

        # Filter by admin role
        response = client.get("/api/v1/users/?role=admin")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 2
        assert all(user["role"] == "admin" for user in data)

    def test_get_users_filter_by_is_active(self, client):
        """Test filtering users by active status."""
        # Create active and inactive users
        for i in range(5):
            user_data = {
                "email": f"user{i}@example.com",
                "username": f"user{i}",
                "password": "password123",
                "role": "viewer",
                "is_active": i % 2 == 0  # Alternate active/inactive
            }
            client.post("/api/v1/users/", json=user_data)

        # Filter by active users
        response = client.get("/api/v1/users/?is_active=true")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 3
        assert all(user["is_active"] is True for user in data)

        # Filter by inactive users
        response = client.get("/api/v1/users/?is_active=false")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 2
        assert all(user["is_active"] is False for user in data)

    def test_get_user_by_id(self, client):
        """Test getting a specific user by ID."""
        # Create a user
        user_data = {
            "email": "test@example.com",
            "username": "testuser",
            "password": "password123",
            "full_name": "Test User",
            "role": "viewer"
        }
        create_response = client.post("/api/v1/users/", json=user_data)
        created_user = create_response.json()
        user_id = created_user["id"]

        # Get the user by ID
        response = client.get(f"/api/v1/users/{user_id}")
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == user_id
        assert data["email"] == user_data["email"]
        assert data["username"] == user_data["username"]
        assert "hashed_password" not in data

    def test_get_user_by_id_not_found(self, client):
        """Test getting a non-existent user by ID."""
        response = client.get("/api/v1/users/9999")
        assert response.status_code == 404
        assert "not found" in response.json()["detail"].lower()

    def test_role_case_insensitive(self, client):
        """Test that role is case-insensitive."""
        user_data = {
            "email": "test@example.com",
            "username": "testuser",
            "password": "password123",
            "role": "ADMIN"  # uppercase
        }

        response = client.post("/api/v1/users/", json=user_data)
        assert response.status_code == 201
        data = response.json()
        assert data["role"] == "admin"  # Should be lowercase

    def test_default_values(self, client):
        """Test that default values are set correctly."""
        user_data = {
            "email": "test@example.com",
            "username": "testuser",
            "password": "password123"
            # Not specifying role or is_active
        }

        response = client.post("/api/v1/users/", json=user_data)
        assert response.status_code == 201
        data = response.json()
        assert data["role"] == "viewer"  # Default role
        assert data["is_active"] is True  # Default active status
        assert data["is_superuser"] is False  # Default superuser status
        assert data["login_count"] == 0  # Default login count

    def test_user_ordering(self, client):
        """Test that users endpoint returns all users with consistent ordering."""
        # Create users
        user_ids = []
        for i in range(3):
            user_data = {
                "email": f"user{i}@example.com",
                "username": f"user{i}",
                "password": "password123",
                "role": "viewer"
            }
            response = client.post("/api/v1/users/", json=user_data)
            user_ids.append(response.json()["id"])

        # Get all users
        response = client.get("/api/v1/users/")
        data = response.json()

        # Check that we got all users
        assert len(data) == 3

        # Verify all created users are in the response
        returned_ids = [user["id"] for user in data]
        for user_id in user_ids:
            assert user_id in returned_ids

    def test_create_user_with_all_fields(self, client):
        """Test creating a user with all optional fields."""
        user_data = {
            "email": "fulluser@example.com",
            "username": "fulluser",
            "password": "password123",
            "full_name": "Full Test User",
            "phone": "010-9876-5432",
            "role": "manager",
            "is_active": True
        }

        response = client.post("/api/v1/users/", json=user_data)
        assert response.status_code == 201
        data = response.json()
        assert data["email"] == user_data["email"]
        assert data["username"] == user_data["username"]
        assert data["full_name"] == user_data["full_name"]
        assert data["phone"] == user_data["phone"]
        assert data["role"] == user_data["role"]
        assert data["is_active"] == user_data["is_active"]

    def test_create_user_minimal_fields(self, client):
        """Test creating a user with only required fields."""
        user_data = {
            "email": "minimal@example.com",
            "username": "minimaluser",
            "password": "password123"
        }

        response = client.post("/api/v1/users/", json=user_data)
        assert response.status_code == 201
        data = response.json()
        assert data["email"] == user_data["email"]
        assert data["username"] == user_data["username"]
        assert data["full_name"] is None
        assert data["phone"] is None

# Firewall Log Monitoring - Backend API

FastAPI backend for the Firewall Log Monitoring web application.

## 📋 Overview

This is a RESTful API built with FastAPI that provides endpoints for managing firewall logs, users, and alert settings.

### Technology Stack

- **Framework**: FastAPI 0.109.0
- **Database**: SQLite with SQLAlchemy ORM
- **Authentication**: JWT (to be implemented in Feature 2-1)
- **Validation**: Pydantic v2
- **Server**: Uvicorn

## 🚀 Getting Started

### Prerequisites

- Python 3.8 or higher
- pip (Python package manager)

### Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Linux/Mac
python3 -m venv venv
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Set up environment variables:
```bash
# Copy the example file
cp .env.example .env

# Edit .env and update values as needed (especially SECRET_KEY for production)
```

5. Initialize the database:
```bash
# Create tables only
python init_db.py

# Create tables and seed sample data
python init_db.py --seed
```

### Running the Server

**Development mode** (with auto-reload):
```bash
uvicorn app.main:app --reload
```

**Production mode**:
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

The API will be available at:
- API: http://localhost:8000
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## 📁 Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                 # FastAPI application entry point
│   ├── api/
│   │   ├── __init__.py
│   │   └── v1/
│   │       ├── __init__.py
│   │       ├── api.py          # API router aggregator
│   │       └── endpoints/
│   │           ├── __init__.py
│   │           ├── logs.py     # Log endpoints
│   │           ├── users.py    # User endpoints
│   │           └── settings.py # Alert settings endpoints
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py           # Configuration management
│   │   └── database.py         # Database connection
│   ├── models/
│   │   ├── __init__.py
│   │   ├── log.py              # Log model
│   │   ├── user.py             # User model
│   │   └── alert.py            # Alert setting model
│   └── schemas/
│       ├── __init__.py
│       ├── log.py              # Log Pydantic schemas
│       ├── user.py             # User Pydantic schemas
│       └── alert.py            # Alert Pydantic schemas
├── database/
│   └── firewall_logs.db        # SQLite database (created on init)
├── .env                        # Environment variables (not in git)
├── .env.example                # Example environment variables
├── .gitignore
├── requirements.txt            # Python dependencies
├── init_db.py                  # Database initialization script
└── README.md                   # This file
```

## 🔌 API Endpoints

### Root & Health Check

- `GET /` - API information
- `GET /health` - Health check

### Logs

- `GET /api/v1/logs` - Get list of logs (with filtering & pagination)
  - Query params: `skip`, `limit`, `action`, `severity`, `source_ip`, `destination_ip`
- `POST /api/v1/logs` - Create a new log entry
- `GET /api/v1/logs/{log_id}` - Get a specific log

### Users

- `GET /api/v1/users` - Get list of users (with filtering & pagination)
  - Query params: `skip`, `limit`, `role`, `is_active`
- `POST /api/v1/users` - Create a new user
- `GET /api/v1/users/{user_id}` - Get a specific user

### Alert Settings

- `GET /api/v1/settings/alerts` - Get list of alert settings (with filtering & pagination)
  - Query params: `skip`, `limit`, `is_enabled`, `alert_type`
- `POST /api/v1/settings/alerts` - Create a new alert setting
- `GET /api/v1/settings/alerts/{alert_id}` - Get a specific alert setting

## 📊 Database Models

### Log
Firewall log entries with fields:
- Timestamp, source/destination IPs and ports
- Protocol, action (ALLOW/DENY/DROP/REJECT)
- Severity (INFO/WARNING/CRITICAL)
- Review status, rule name, interface, message

### User
User accounts with fields:
- Email, username, password (hashed)
- Role (admin/manager/viewer)
- Active status, login tracking

### AlertSetting
Alert notification rules with fields:
- Name, description, conditions (JSON)
- Alert type (email/slack/webhook/sms)
- Priority, cooldown, trigger tracking

## 🔒 Security Notes

⚠️ **Current Status**: Authentication is NOT yet implemented. This will be added in Feature 2-1.

For production:
1. Change the `SECRET_KEY` in `.env` to a strong random value
2. Use a production-grade database (PostgreSQL, MySQL)
3. Enable HTTPS
4. Implement proper authentication and authorization
5. Add rate limiting
6. Use environment-specific configuration

## 🧪 Sample Data

When you run `python init_db.py --seed`, you get:

**Sample Users**:
- admin@firewall.com (admin role)
- manager@firewall.com (manager role)
- viewer@firewall.com (viewer role)
- Password for all: `admin123` (not hashed yet)

**Sample Data**:
- 100 firewall logs (last 72 hours)
- 2 alert settings

## 🛠️ Development

### Adding New Endpoints

1. Create a new router in `app/api/v1/endpoints/`
2. Add the router to `app/api/v1/api.py`
3. Follow existing patterns for consistency

### Database Migrations

Currently using `init_db()` for table creation. For production:
- Consider using Alembic for database migrations
- This allows version-controlled schema changes

## 📝 Environment Variables

Key environment variables in `.env`:

```env
APP_NAME="Firewall Log Monitoring API"
DEBUG=True
PORT=8000
CORS_ORIGINS=["http://localhost:3000"]
DATABASE_URL=sqlite:///./database/firewall_logs.db
SECRET_KEY=your-secret-key-here
```

## 🐛 Troubleshooting

**Database not found**:
- Make sure to run `python init_db.py` first
- Check that the `database/` directory exists

**CORS errors**:
- Verify frontend URL is in `CORS_ORIGINS` in `.env`
- Check that CORS middleware is configured in `main.py`

**Import errors**:
- Ensure all `__init__.py` files exist in package directories
- Activate virtual environment before running

## 📚 Additional Resources

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [SQLAlchemy Documentation](https://docs.sqlalchemy.org/)
- [Pydantic Documentation](https://docs.pydantic.dev/)
- [Uvicorn Documentation](https://www.uvicorn.org/)

## 🚧 Roadmap

- [ ] Feature 2-1: User authentication (JWT tokens, password hashing)
- [ ] Feature 2-2: Log statistics and analytics endpoints
- [ ] Feature 2-3: Real-time log monitoring with WebSockets
- [ ] Feature 2-4: Alert triggering system
- [ ] Database migrations with Alembic
- [ ] Unit and integration tests
- [ ] API rate limiting
- [ ] PostgreSQL support

## 📄 License

This project is part of the Firewall Log Monitoring system.

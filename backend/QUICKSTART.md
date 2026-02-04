# Quick Start Guide - FastAPI Backend

## 🚀 Get Started in 3 Minutes

### Step 1: Install Dependencies (1 minute)

```bash
cd backend
pip install -r requirements.txt
```

### Step 2: Initialize Database (30 seconds)

```bash
python init_db.py --seed
```

This creates the database and adds:
- 100 sample firewall logs
- 3 users (admin, manager, viewer)
- 2 alert settings

### Step 3: Start Server (10 seconds)

```bash
uvicorn app.main:app --reload
```

### Step 4: Open API Documentation

Visit: http://localhost:8000/docs

---

## 🎯 Try These Endpoints

### Get All Logs
```bash
curl http://localhost:8000/api/v1/logs
```

### Get Logs with Filters
```bash
# Get only DENY actions
curl "http://localhost:8000/api/v1/logs?action=DENY&limit=5"

# Get CRITICAL severity logs
curl "http://localhost:8000/api/v1/logs?severity=CRITICAL&limit=5"
```

### Get Users
```bash
curl http://localhost:8000/api/v1/users
```

### Get Alert Settings
```bash
curl http://localhost:8000/api/v1/settings/alerts
```

### Create a New Log
```bash
curl -X POST http://localhost:8000/api/v1/logs \
  -H "Content-Type: application/json" \
  -d '{
    "source_ip": "192.168.1.100",
    "destination_ip": "8.8.8.8",
    "protocol": "TCP",
    "action": "DENY",
    "destination_port": 443,
    "severity": "WARNING",
    "message": "Blocked suspicious connection"
  }'
```

---

## 📊 Sample Users

| Email | Username | Password | Role |
|-------|----------|----------|------|
| admin@firewall.com | admin | admin123 | admin |
| manager@firewall.com | manager | admin123 | manager |
| viewer@firewall.com | viewer | admin123 | viewer |

⚠️ **Note**: Passwords are NOT hashed yet (will be in Feature 2-1)

---

## 🔍 Test Database

Run the test script to verify everything works:

```bash
python test_api.py
```

This will show:
- Total records in each table
- Sample data from each model
- Log statistics by action and severity

---

## 📚 API Documentation

Once the server is running, visit:

- **Swagger UI**: http://localhost:8000/docs
  - Interactive API documentation
  - Try endpoints directly in browser

- **ReDoc**: http://localhost:8000/redoc
  - Clean, readable documentation
  - Better for sharing with team

- **Root**: http://localhost:8000/
  - API info and links

- **Health Check**: http://localhost:8000/health
  - Service status

---

## 🛠️ Common Commands

### Start Development Server
```bash
uvicorn app.main:app --reload
```

### Start on Custom Port
```bash
uvicorn app.main:app --port 8080
```

### Recreate Database
```bash
# Delete old database
rm database/firewall_logs.db

# Create new with sample data
python init_db.py --seed
```

### Check Database Stats
```bash
python test_api.py
```

---

## 🎨 VS Code Setup (Optional)

Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "FastAPI",
      "type": "python",
      "request": "launch",
      "module": "uvicorn",
      "args": [
        "app.main:app",
        "--reload"
      ],
      "cwd": "${workspaceFolder}/backend",
      "console": "integratedTerminal"
    }
  ]
}
```

Press F5 to start debugging!

---

## 🐛 Troubleshooting

### Database Not Found
```bash
# Make sure you're in the backend directory
cd backend
python init_db.py --seed
```

### Import Errors
```bash
# Make sure dependencies are installed
pip install -r requirements.txt
```

### Port Already in Use
```bash
# Use a different port
uvicorn app.main:app --port 8001
```

### CORS Errors
Check that `.env` has:
```
CORS_ORIGINS=["http://localhost:3000"]
```

---

## 📈 What's Next?

After getting the backend running:

1. **Explore API**: Try all endpoints in Swagger UI
2. **Frontend Integration**: Connect Next.js frontend to `/api/v1` endpoints
3. **Feature 2-1**: Implement user authentication with JWT
4. **Testing**: Add pytest tests for endpoints
5. **Production**: Switch to PostgreSQL and add proper secrets

---

## 💡 Tips

- Use `/docs` for interactive testing
- Check SQLAlchemy logs in console (DEBUG mode)
- Sample data refreshes each time you run `init_db.py --seed`
- All endpoints support filtering and pagination
- JSON responses are automatically validated by Pydantic

---

## 🎉 Success!

If you can access http://localhost:8000/docs and see the API documentation, everything is working correctly!

Try creating a log entry or querying the sample data to get familiar with the API.

---

**Need Help?** Check:
- `README.md` - Full documentation
- `IMPLEMENTATION_SUMMARY.md` - Technical details
- http://localhost:8000/docs - API reference

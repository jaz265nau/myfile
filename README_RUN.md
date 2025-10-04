# Runbook (Backend)

## Prereqs
- Python 3.9+
- PostgreSQL 12+ (recommended)
- Environment variable `DATABASE_URL` set, e.g.:
  - `export DATABASE_URL=postgres://postgres:postgres@localhost:5432/okc_project`
- (Optional) For quick local dev, SQLite will be used if `DATABASE_URL` is not set.

## Install
```
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
```

## Migrate
```
python manage.py makemigrations app.dbmodels
python manage.py migrate
```

## Load data (idempotent)
```
python backend/scripts/load_data.py
```

## Run server
```
python manage.py runserver 8000
```
API example: `GET http://localhost:8000/api/v1/playerSummary/1`

---

# Frontend (Angular)
```
cd frontend
npm ci
npm start
```
The app expects the backend on `http://localhost:8000`. If needed, adjust proxy in `frontend/server.js`.
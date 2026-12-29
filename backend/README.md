# TimeMate Backend

FastAPI and PostgreSQL foundation shared by the customer and companion modules.

## Local setup (Windows PowerShell)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements-dev.txt
Copy-Item .env.example .env
docker compose up -d db
alembic upgrade head
pytest
uvicorn app.main:app --reload
```

## Local setup (POSIX)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -r requirements-dev.txt
cp .env.example .env
docker compose up -d db
alembic upgrade head
pytest
uvicorn app.main:app --reload
```

The backend is available at `http://localhost:8000`. OpenAPI documentation:

- `http://localhost:8000/docs`
- `http://localhost:8000/redoc`
- `http://localhost:8000/openapi.json`

Health checks:

- `http://localhost:8000/health`
- `http://localhost:8000/api/v1/health`

## Docker Compose

```powershell
cd backend
Copy-Item .env.example .env
docker compose up --build
```

The Compose backend command runs `alembic upgrade head` before starting Uvicorn.

## Environment and secrets

Keep real credentials in `.env`, which is ignored by Git. `.env.example` contains
synthetic development values only. Do not commit real database credentials.

## Test-only migration

The test suite runs the Alembic initial migration against a temporary SQLite
database. PostgreSQL integration is provided by Docker Compose.

## Bookings API (under `/api/v1`)

| Method | Path | Who |
|---|---|---|
| POST | `/bookings` | Customer |
| GET | `/bookings` | Customer or companion (own only) |
| GET | `/bookings/{reference_id}` | Booking participant |
| POST | `/bookings/{reference_id}/cancel` | Booking participant |
| POST | `/bookings/{reference_id}/accept` or `/decline` | Companion |

Real authentication is not built yet. For local testing only, set
`ALLOW_DEMO_AUTH=true` and send `X-Demo-User-Id: <user uuid>`.
Anyone who knows a user ID can act as that user, so never enable this on a deployed server.

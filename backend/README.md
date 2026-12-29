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

All booking routes need `Authorization: Bearer <token>`.

## Accounts

| Method | Path | Purpose |
|---|---|---|
| POST | `/auth/register` | Create a customer or companion account |
| POST | `/auth/login` | Get a token, valid for 7 days |
| GET | `/auth/me` | Current user |
| POST | `/auth/logout` | Revoke the current token |
| POST | `/profiles/customer` or `/profiles/companion` | Create your profile (18+) |

Run `alembic upgrade head` after pulling to add the new tables.

Before public deployment: serve over HTTPS, add IP rate limiting, email
verification, password reset and identity/age verification (age is self-declared).

## Companion search and availability

All routes need a bearer token.

| Method | Path | Purpose |
|---|---|---|
| GET | `/companions` | Filter by `city`, `activity`, `max_rate_paise`; page with `limit`, `offset` |
| GET | `/companions/{id}` | One public profile |
| GET | `/companions/{id}/availability` | Upcoming open slots |
| POST | `/availability` | Companion adds a slot (1 to 24 hours) |
| DELETE | `/availability/{slot_id}` | Companion removes a slot |

Bookings must fit entirely inside one open slot. Removing a slot does not cancel
existing bookings.

# TimeMate Complete QA and Security Report

Audit date: 2026-12-23

This report records actual execution evidence from the current local
workspace. It does not claim production readiness.

## Executive summary

| Category | Test cases | Passed | Failed | Blocked |
|---|---:|---:|---:|---:|
| Inspection and configuration | 6 | 6 | 0 | 0 |
| Frontend browser testing | 53 | 51 | 0 | 2 |
| Backend testing | 14 | 14 | 0 | 0 |
| Security testing | 10 | 6 | 1 | 3 |
| **Total** | **83** | **77** | **1** | **5** |

The one failed test is the publicly reachable provider/admin refund route.
The five blocked tests are capabilities that are intentionally absent or
cannot be tested in this demo-only local environment.

## Scope inspected

- Frontend: `frontend/src`, `frontend/public`, `frontend/package.json`,
  `frontend/vite.config.ts`, `frontend/tailwind.config.js`
- Backend: `backend/app`, `backend/alembic`, `backend/tests`,
  `backend/docker-compose.yml`, `backend/Dockerfile`, backend configuration
- Git: repository status, tracked/untracked files and secret-ignore behavior
- Browser: desktop, tablet and mobile viewports

The repository had existing untracked `frontend/`, `backend/` and `.vscode/`
directories. No commit or push was performed.

## Frontend test evidence

### Passed browser interactions

- Homepage loaded at desktop and mobile widths.
- Normal mobile menu open and close clicks worked; the menu was removed after
  the exit animation.
- Girls registration validation and valid demo registration completed.
- Girls login validation and valid demo login completed.
- Boys companion dialog remained intact and selected the companion role.
- Dashboard discovery contained only fictional adult male profiles:
  Karan, Arjun and Ravi.
- Search filters, no-match state and clear-search behavior worked.
- Favourite toggles and notification read state worked.
- Companion details displayed name, age, city, bio, interests, activities,
  hourly price and time slots.
- Booking creation calculated 4-hour and 6-hour totals.
- Booking creation persisted a unique reference and `Pending` status.
- Customer interface did not expose accept or decline controls.
- Booking cancellation and status filters worked.
- Accepted-only chat eligibility worked.
- Pending booking chat was unavailable.
- Unread indicators cleared on conversation open.
- Customer message timestamps persisted.
- XSS payload was rendered as text, with no injected image element or page error.
- Public venue accept and change-request flows persisted.
- Report and block interfaces persisted demo state.
- Profile edit cancel, save and refresh persistence worked.
- Settings persistence worked.
- Password fields were validated without storing password values.
- Blocked companion names persisted and appeared in settings.
- Account deletion cleared demo profile/settings keys.
- Logout navigated to the demo login page.
- Demo payment accepted-only gating worked.
- Public venue was mandatory before payment.
- Integer paise values were verified:
  `480000`, `48000`, `528000`.
- Duplicate payment was prevented; one payment record remained.
- Failed, retry, refund-pending and refunded states worked.
- Completed-booking review eligibility worked.
- One review per booking was enforced.
- Review history persisted.
- Safety report, block and dispute history persisted.
- Desktop, tablet and mobile layouts had no horizontal overflow.
- All tested internal routes returned HTTP 200.
- No browser console errors or page errors were observed on tested routes.
- No frontend API requests were observed on dashboard/checkout navigation.

### Blocked frontend tests

1. **Browser download event**
   - The browser automation sandbox did not emit a Playwright `download` event
     for the receipt link.
   - The actual receipt file was verified by `curl` and browser `fetch`.
   - This test remains blocked at the browser-download-event layer, not at
     file-content verification.

2. **Frontend-to-backend integration**
   - Browser network capture observed zero `/api/` requests.
   - The frontend uses localStorage demo stores and has no real backend
     integration.
   - This is a blocked/unimplemented capability, not an integration failure.

### Failed frontend/security test

- `/girls/provider/refunds` was directly reachable without authentication or
  role enforcement.
- A pending refund was changed to `Refunded` through the provider/admin demo
  page.
- The current effect is local demo-state spoofing; no real financial transfer
  occurred.

## Backend test evidence

### Commands and results

```powershell
cd backend
python -m pytest
```

Result: `4 passed`, 8 warnings.

```powershell
$env:DATABASE_URL='sqlite:///./migration-final.db'
python -m alembic upgrade head
python -m alembic current
python -m alembic downgrade base
```

Result:

- Upgrade completed
- Current revision: `20261223_0001 (head)`
- Downgrade completed

```powershell
docker compose -f backend/docker-compose.yml config
docker compose -f backend/docker-compose.yml ps
```

Result:

- Compose configuration valid
- `backend-backend-1` running
- `backend-db-1` running and healthy

```powershell
docker compose -f backend/docker-compose.yml exec -T db pg_isready -U timemate -d timemate
docker compose -f backend/docker-compose.yml exec -T backend alembic current
docker compose -f backend/docker-compose.yml exec -T db psql -U timemate -d timemate -c '\dt'
```

Result:

- PostgreSQL: accepting connections
- Alembic: `20261223_0001 (head)`
- Tables present: `alembic_version`, `availability`, `bookings`,
  `companion_profiles`, `customer_profiles`, `messages`, `payments`,
  `reports`, `reviews`, `users`

```powershell
curl.exe http://127.0.0.1:8010/health
curl.exe http://127.0.0.1:8010/openapi.json
```

Result:

- Health: `{"status":"ok","database":"ok","environment":"development"}`
- OpenAPI exposed health, contract catalog and shared response schemas.

```powershell
curl.exe --include --request OPTIONS http://127.0.0.1:8010/health `
  --header 'Origin: http://localhost:5173' `
  --header 'Access-Control-Request-Method: GET'
```

Result:

- CORS preflight: HTTP 200
- Allowed origin: `http://localhost:5173`

Pylance workspace diagnostics for the backend returned no diagnostics.

### Backend tests that remain blocked or unimplemented

- Server-side authentication and authorization
- Server-side booking ownership and object-level access
- Server-side booking, payment, message, review and report CRUD
- Server-side SQL injection tests
- Real payment/refund processing
- Real public-venue backend enforcement

The backend currently exposes health and contract-documentation endpoints only.

## Security findings

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | ⚪ LOW | frontend/src/main.tsx; frontend/src/components/ProviderRefundPage.tsx; frontend/src/paymentApi.ts | 33,37-38;56-58;119-120 | Provider/admin refund route is directly reachable without authentication or role enforcement. | 10/10 |

### Security checks that passed

- Password fields were not written to localStorage.
- XSS payload was rendered as text and did not create an injected element.
- Duplicate demo payments were prevented.
- Public venue acceptance was required before checkout.
- Customer UI did not expose refund completion controls.
- Secret file `.env` was ignored by Git.

### Security checks blocked

- Server-side authentication and authorization are absent.
- Server-side BOLA cannot be tested because there are no object APIs.
- SQL injection cannot be tested against an input-backed database query.
- Real payments/refunds were not performed.

## Identified and fixed defects

### Fixed: blocked companion name fallback

Root cause:

- Blocked conversations stored only a booking reference.
- Settings tried to infer the companion name from the booking store.
- If that booking was absent, it displayed `Demo companion`.

Fix:

- Persist the companion name alongside the blocked reference.
- Read the persisted name in settings.
- Preserve backward compatibility for existing localStorage entries.

Browser retest:

- Blocked companion displayed `Karan`.
- Generic `Demo companion` fallback was absent.
- Unblock removed the blocked entry.

### Fixed: receipt file encoding

Root cause:

- The static receipt contained Unicode rupee symbols that could be decoded
  inconsistently by browser/static-file handling.

Fix:

- Replaced receipt currency text with ASCII `INR` labels.

Verification:

- `curl` downloaded the actual file.
- Browser `fetch` read the actual file.
- File content contained demo label, transaction reference and total.

## Remaining issues

1. Provider/admin refund route remains publicly reachable in the demo-only
   frontend. Real server-side authorization is not implemented.
2. Frontend authentication is demo-only and direct Girls routes remain
   accessible.
3. Frontend data is localStorage-only; it is not connected to the backend.
4. Backend has schema and contract foundations but no CRUD/auth/payment APIs.
5. Browser automation did not emit a download event in the sandbox. The actual
   receipt file was verified by HTTP download/fetch instead.
6. No real payment, refund, identity, email or account operation was tested.

## Demo-only features

- Girls registration/login
- Local profile/settings persistence
- Booking creation/cancellation
- Chat messages and venue proposals
- Payment states and receipt
- Reviews
- Reports, blocks and disputes
- Provider/admin refund simulation

No demo feature is a real account, payment or backend transaction.

## Changed files in this QA/fix phase

Frontend:

- `frontend/src/chatApi.ts`
- `frontend/src/components/GirlsSettingsPage.tsx`
- `frontend/src/components/GirlsMessagesPage.tsx`
- `frontend/src/components/GirlsSafetyPage.tsx`
- `frontend/public/receipts/PAY-DEMO-TM-DEMO-2401.txt`

Report:

- `TEST_REPORT.md`

The backend foundation was inspected and validated; no backend source was
changed during this QA session.

## Exact setup commands

### Frontend

```powershell
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
npm run build
npm run lint
```

No frontend test script is currently available in `package.json`.

### Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
Copy-Item .env.example .env
docker compose up -d db
alembic upgrade head
python -m pytest
uvicorn app.main:app --reload
```

### Docker Compose

```powershell
cd backend
Copy-Item .env.example .env
docker compose up --build
```

The `.env` file is ignored by Git and must not be committed.

## Follow-up options

1. Fix highest severity issues
2. Fix all issues
3. Commit a summary of findings

The third option requires explicit approval because this audit did not commit
or push anything.

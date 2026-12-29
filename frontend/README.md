# TimeMate frontend

```bash
npm ci
npm run dev
```

By default, the homepage and most Girls Module screens are browser-only demos.
The `/girls/live` companion search and `/girls/live/bookings` pages use the
backend when it is configured.

To enable those pages:

1. Copy `.env.example` to `.env.local`.
2. Set `VITE_API_URL` to the backend API root, for example
   `http://localhost:8000/api/v1`.
3. Start the backend and ensure its `CORS_ORIGINS` includes the frontend origin
   (the default development origin is `http://localhost:5173`).
4. Restart the frontend dev server so Vite reads the environment setting.

Run `npm run build` and `npm run lint` to check the frontend.

Backend-enabled pages: `/girls/register`, `/girls/login`, `/girls/live`, and
`/girls/live/bookings`. Other pages continue to use demo data in the browser;
the backend does not provide payment, messaging, review, or safety workflows.

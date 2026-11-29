# UniTree deployment guide

This project is prepared for the documented deployment targets:

- React frontend: Vercel
- Django API: Render
- PostgreSQL database: Neon or another managed PostgreSQL provider

## Backend on Render

The root `render.yaml` defines the backend service. In Render, create the service from the repository blueprint or configure these values manually:

```text
Root directory: backend
Build command: pip install -r requirements.txt && python manage.py migrate
Start command: gunicorn config.wsgi:application --bind 0.0.0.0:$PORT
Health check: /api/health/
```

Set these environment variables:

```text
DJANGO_DEBUG=False
DJANGO_SECRET_KEY=<long-random-secret>
DJANGO_ALLOWED_HOSTS=<render-hostname>
DATABASE_URL=<Neon PostgreSQL connection string>
FRONTEND_URL=https://<vercel-project>.vercel.app
```

The settings file reads `DATABASE_URL` and enables PostgreSQL SSL by default. Render runs migrations during the build command. Create the first administrator from the Render shell:

```text
python manage.py createsuperuser
```

## University images

University images are optional and are uploaded only for university root nodes. Local development serves them from `backend/media/`. That directory is intentionally ignored by Git.

Render's filesystem is ephemeral, so configure persistent object storage before relying on uploaded images in production. Until then, use images for local demonstrations only or add a persistent media provider as part of the deployment setup.

## Frontend on Vercel

Import the repository into Vercel with `frontend` as the project root. Vercel will use the existing Vite build settings, or configure:

```text
Build command: npm run build
Output directory: dist
```

Set this environment variable in Vercel:

```text
VITE_API_BASE_URL=https://<render-backend-hostname>/api
```

The root `vercel.json` rewrites client-side routes such as `/universities/<id>` and `/admin` to the React entry point.

## Deployment verification

After both services are live:

1. Open `<render-url>/api/health/` and confirm the `ok` response.
2. Open the Vercel URL and confirm the university directory loads.
3. Sign in at `/admin/login` with the staff administrator.
4. Create a test node, refresh the browser, and confirm it remains available.
5. Open the public explorer in a private window and verify no sign-in is required.
6. Confirm a non-staff account cannot perform a write operation.
7. Remove the test data after verification.

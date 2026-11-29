# UniTree

UniTree is a web-based university academic structure and course explorer. It represents university organization and academic programmes as independent N-ary trees.

The project is designed to demonstrate tree data structures through a practical application. Visitors will be able to browse academic structures without signing in, while authenticated administrators will eventually manage the structures dynamically.

## Project goals

- Represent multiple universities as independent academic trees.
- Support flexible structures where colleges, faculties, and schools may be optional.
- Organize programmes into levels, semesters, and courses.
- Demonstrate insertion, searching, deletion, updating, and tree traversal.
- Persist academic information in PostgreSQL.
- Keep the tree implementation separate from Django persistence and the React interface.

## Technology stack

### Frontend

- React
- JavaScript
- Vite
- Tailwind CSS
- React Router

### Backend

- Python
- Django
- Django REST Framework
- django-cors-headers
- PostgreSQL through psycopg

### Deployment targets

- Frontend: Vercel
- Backend: Render
- Database: Neon PostgreSQL

## Architecture

UniTree is divided into four responsibilities:

1. The custom N-ary Tree manages academic hierarchy operations independently of Django and React.
2. Django manages validation, authentication, API routing, and persistence.
3. PostgreSQL stores academic node records using an adjacency-list structure.
4. React renders the explorer and communicates with the backend API.

The database is not used as a replacement for the tree. When a university is retrieved, its records will be reconstructed into the custom N-ary Tree before tree operations or hierarchy responses are produced.

## Repository structure

```text
UniTree/
|-- backend/
|   |-- academic/              Main Django application
|   |-- config/                Django project configuration
|   |-- manage.py              Django command-line entry point
|   |-- requirements.txt       Backend dependencies
|   `-- .env.example           Backend environment template
|-- frontend/
|   |-- src/                   React source code
|   |-- public/                Static frontend assets
|   |-- vite.config.js         Vite configuration and API proxy
|   |-- tailwind.config.js     Tailwind configuration
|   |-- postcss.config.js      PostCSS configuration
|   |-- package.json           Frontend dependencies and scripts
|   `-- .env.example           Frontend environment template
|-- docs/
|   |-- PROJECT_SPECIFICATION.md
|   `-- IMPLEMENTATION_PLAN.m
|-- AGENTS.MD
`-- README.md
```

## Prerequisites

- Node.js and npm
- Python 3.12 or later
- PostgreSQL for the persistent database environment

## Frontend setup

From the project root:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

The frontend runs at `http://localhost:5173`.

Available frontend commands:

```powershell
npm run dev       # Start the Vite development server
npm run build     # Create a production build
npm run lint      # Run the frontend linter
npm run preview   # Preview the production build
```

## Backend setup

From the project root:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
python manage.py migrate
python manage.py check
python manage.py runserver
```

The backend runs at `http://127.0.0.1:8000`.

The Phase 1 health endpoint is:

```text
GET http://127.0.0.1:8000/api/health/
```

Expected response:

```json
{
  "status": "ok",
  "service": "unitree-backend"
}
```

## Environment variables

### Frontend

The frontend uses [frontend/.env.example](frontend/.env.example):

```env
VITE_API_BASE_URL=/api
```

During development, Vite proxies `/api` requests to `http://127.0.0.1:8000`. For deployment, set this value to the deployed backend API base URL.

### Backend

The backend uses [backend/.env.example](backend/.env.example):

```env
DJANGO_DEBUG=True
DJANGO_SECRET_KEY=change-me-for-local-development
DJANGO_ALLOWED_HOSTS=127.0.0.1,localhost
FRONTEND_URL=http://localhost:5173
DB_ENGINE=django.db.backends.postgresql
DB_NAME=unitree
DB_USER=postgres
DB_PASSWORD=postgres
DB_HOST=127.0.0.1
DB_PORT=5432
```

The code defaults to SQLite when `DB_ENGINE` is not set, allowing the Phase 1 health check to run without a local PostgreSQL server. PostgreSQL is the required database target for academic data and should be selected explicitly for database-backed development and deployment.

## Frontend/backend communication

The React frontend calls the backend using the `/api` base path. In local development, the Vite proxy forwards those requests to Django:

```text
Browser -> Vite /api -> Django http://127.0.0.1:8000/api
```

The initial frontend setup view checks the backend health endpoint and displays the connection status.

## Planned academic hierarchy

The supported node types are:

```text
University
|-- College
|-- Faculty
|-- School
|-- Department
|-- Programme
|-- Level
|-- Semester
`-- Course
```

These are configurable relationships, not a mandatory structure. For example, a university may contain a department directly, without a college or faculty.

## Development phases

Development follows [docs/IMPLEMENTATION_PLAN.m](docs/IMPLEMENTATION_PLAN.m):

1. Project setup and architecture
2. Independent N-ary Tree implementation
3. Django models and PostgreSQL persistence
4. REST API development
5. Frontend design and implementation
6. Administration and tree operations
7. Testing and refinement
8. Deployment and presentation preparation

## Current status

Phase 8 preparation is complete. The current implementation includes:

- Vite React frontend
- Tailwind CSS
- React Router
- Minimal Django project
- Django REST Framework installation
- CORS configuration
- PostgreSQL configuration
- Environment variable templates
- Frontend-to-backend development proxy
- Backend health-check endpoint
- Independent `TreeNode` and `NaryTree` implementation in `backend/academic/tree.py`
- Configurable parent-child validation for academic node types
- Node insertion, searching, updating, subtree deletion and path retrieval
- Preorder, postorder and level-order traversal
- Node counting and subtree retrieval
- Independent Django test coverage for the tree implementation
- `AcademicNode` adjacency-list model with UUID IDs and JSON metadata
- Initial database migration for academic nodes
- Tree reconstruction from persisted database rows
- Transactional create, update and subtree-delete persistence services
- Persistence tests covering database-backed tree operations
- Public REST endpoints for universities, trees, nodes, paths, children, search and statistics
- Token-based administrator login and logout
- Protected administrator create, update and delete endpoints
- API tests for public access, authorization and tree operations
- Responsive university directory with API-backed search
- University explorer route with recursive expandable hierarchy
- Selected-node details, academic path and tree statistics
- Loading, empty and error states for the browsing experience
- Staff administrator login at `/admin/login`
- Protected React administration dashboard at `/admin`
- Session-only administrator token storage with logout
- Admin create, edit and subtree-delete controls
- Parent-aware node type selection and metadata editing
- Optional university-root image uploads for directory cards and explorer details
- Staff authorization boundary with `403 Forbidden` coverage
- Backend integration coverage for the complete academic workflow
- Dependency-free frontend logic tests using Node's built-in test runner
- Production build and lint verification
- Render deployment blueprint and Gunicorn production server configuration
- Vercel SPA rewrite configuration
- Production environment templates for the API and frontend
- Deployment runbook and academic presentation guide

The following require external deployment accounts and credentials:

- Creating the production Render service
- Creating the Neon PostgreSQL database
- Creating the Vercel project
- Setting production environment variables
- Running the final live smoke test

- Administration interface

## Project constraints

- Do not replace the custom tree with ORM relationships or a tree library.
- Do not hardcode universities, programmes, departments, or courses.
- Do not use browser storage as the primary database.
- Keep Django minimal and limited to the responsibilities described in the specification.
- Keep the interface focused on academic hierarchy exploration rather than generic dashboard features.

## Documentation

- [Project specification](docs/PROJECT_SPECIFICATION.md)
- [Implementation plan](docs/IMPLEMENTATION_PLAN.m)
- [Agent instructions](AGENTS.MD)
- [Deployment guide](docs/DEPLOYMENT.md)
- [Presentation guide](docs/PRESENTATION_GUIDE.md)

# Hostel Outing & Leave Pass System

A role-aware campus application for students to request hostel outings and leave, and for wardens and administrators to manage hostel access.

## Stack

- Backend: Node.js, Express 5, PostgreSQL, `pg`, bcryptjs, JWT in an httpOnly cookie
- Frontend: Vite, React, React Router, Tailwind CSS v4

## Project structure

```text
backendB/
  server.js
  src/
    config/       database setup
    controllers/  request handlers
    middleware/   authentication, roles, and errors
    models/       database queries
    routes/       API route definitions
    scripts/      database and administrator commands
    utils/        validation and shared helpers
frontend/
  src/
    api/          backend requests
    components/   shared UI
    context/      authentication state
    layouts/      page layouts
    pages/        route screens
```

## Setup

### Backend

1. Install PostgreSQL and create/configure a local database account.
2. Copy `backendB/.env.example` to `backendB/.env` and set the database values and a long random `JWT_SECRET`.
3. Start the API:

   ```sh
   cd backendB
   npm install
   npm run dev
   ```

The backend listens on `http://localhost:8001`. User and pass-request tables and database migrations are initialized when it starts.

To provision the initial administrator, set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in the backend environment and run `npm run create-admin` from `backendB`. The command only creates the initial administrator when none exists. Administrators can create further warden and administrator accounts from **Staff accounts** in the app.

### Frontend

1. Copy `frontend/.env.example` to `frontend/.env` if the API is not at its default URL.
2. Start the Vite development server:

   ```sh
   cd frontend
   npm install
   npm run dev
   ```

Vite runs at `http://localhost:5173`. The frontend sends cookie credentials to the API.

## Environment variables

| Variable | Used by | Description |
| --- | --- | --- |
| `DB_HOST` | Backend | PostgreSQL host |
| `DB_PORT` | Backend | PostgreSQL port |
| `DB_NAME` | Backend | Database name |
| `DB_USER` | Backend | PostgreSQL user |
| `DB_PASSWORD` | Backend | PostgreSQL password |
| `JWT_SECRET` | Backend | Long, random signing key; keep private |
| `JWT_EXPIRES_IN` | Backend | JWT lifetime (default `1d`) |
| `CLIENT_URL` | Backend | Allowed browser origin (default `http://localhost:5173`) |
| `PORT` | Backend | HTTP listen port (default `8001`) |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Backend | Initial admin credentials used once by `npm run create-admin` |
| `VITE_API_URL` | Frontend | API base URL (default `http://localhost:8001/api`) |

Never commit either `.env` file. The `.env.example` files contain placeholders only.

## API endpoints

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a student account |
| `POST` | `/api/auth/login` | Public | Log in and set the httpOnly `token` cookie |
| `POST` | `/api/auth/logout` | Public | Clear the login cookie |
| `GET` | `/api/auth/me` | Authenticated | Return the current safe user profile |
| `GET` | `/api/dashboard` | Authenticated | Return the current user's name, role, and creation time |
| `POST` | `/api/admin/users` | Admin | Create a warden or administrator account |
| `GET` | `/api/passes` | Authenticated | List the signed-in student's passes, or all passes for wardens/admins |
| `GET` | `/api/passes/:id` | Owner, warden, or admin | Read a pass request |
| `POST` | `/api/passes` | Student | Create an outing or leave request |
| `PUT` | `/api/passes/:id` | Owner of pending pass | Edit a pending request |
| `DELETE` | `/api/passes/:id` | Owner of pending pass or admin | Delete a pending request, or an admin may remove any pass |
| `PATCH` | `/api/passes/:id/review` | Warden or admin | Approve or reject a pending request |
| `GET` | `/api/students` | Authenticated | List sample student records |
| `GET` | `/api/students/:id` | Authenticated | Read a sample student record |
| `POST` | `/api/students` | Admin or warden | Create a sample student record |
| `PUT` | `/api/students/:id` | Admin or warden | Update a sample student record |
| `DELETE` | `/api/students/:id` | Admin only | Delete a sample student record |
| `GET` | `/api/health` | Public | Check API health |

Public registration always assigns the student role. Only signed-in administrators can create warden or administrator accounts through the staff account page. Login uses the role stored on the account and does not ask users to select one. Students can view only their own pass requests and can edit or delete them only while pending. Wardens and admins can review all requests; administrators can delete any pass.

# Hostel Outing & Leave Pass System

A role-aware campus application for students to request hostel outings and leave, and for wardens and administrators to manage hostel access.

## Stack

- Backend: Node.js, Express 5, PostgreSQL, `pg`, bcryptjs, JWT in an httpOnly cookie
- Frontend: Vite, React, React Router, Tailwind CSS v4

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

The backend listens on `http://localhost:8000`. User and pass-request tables and database migrations are initialized when it starts.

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
| `PORT` | Backend | HTTP listen port (default `8000`) |
| `VITE_API_URL` | Frontend | API base URL (default `http://localhost:8000/api`) |

Never commit either `.env` file. The `.env.example` files contain placeholders only.

## API endpoints

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register as a student or warden |
| `POST` | `/api/auth/login` | Public | Log in and set the httpOnly `token` cookie |
| `POST` | `/api/auth/logout` | Public | Clear the login cookie |
| `GET` | `/api/auth/me` | Authenticated | Return the current safe user profile |
| `GET` | `/api/dashboard` | Authenticated | Return the current user's name, role, and creation time |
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

Students can view only their own pass requests and can edit or delete them only while pending. Wardens and admins can review all requests; administrators can delete any pass. Public registration does not create administrator accounts. A login role selection is checked against the account's stored role.

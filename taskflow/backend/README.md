# TaskFlow

TaskFlow is a full-stack project management web app with JWT auth, role-based access control, project/task management, dashboard analytics, and admin user controls.

## Features
- JWT authentication, protected routes, auto logout on 401
- Global and project-level role-based access control
- Project and task CRUD with scoped permissions
- Dashboard metrics, chart visualization, and recent activity
- Admin user role management
- Zod validation and standardized API responses

## Tech Stack
| Layer | Stack |
|---|---|
| Backend | Node.js 20+, Express.js, Prisma, PostgreSQL |
| Frontend | React 18, Vite, React Router v6, Context API + useReducer |
| Auth | JWT, bcryptjs |
| Security | helmet, cors, express-rate-limit |
| Validation | Zod |
| UI | Tailwind CSS v3, Lucide React, React Hot Toast |
| Charts | Recharts |
| Deployment | Railway / Vercel |

## Local Setup
1. `cd taskflow/backend && npm install`
2. `cd ../frontend && npm install`
3. Copy `.env.example` files to `.env`
4. `cd ../backend && npx prisma generate && npx prisma migrate dev --name init`
5. `npm run seed`
6. Run backend: `npm run dev`
7. Run frontend: `cd ../frontend && npm run dev`

## Environment Variables
Backend:
- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `PORT`
- `CLIENT_URL`
- `NODE_ENV`

Frontend:
- `VITE_API_URL`

## API Documentation
Base URL: `http://localhost:5000/api`

Auth:
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

Projects:
- `GET /api/projects`
- `POST /api/projects`
- `GET /api/projects/:id`
- `PUT /api/projects/:id`
- `DELETE /api/projects/:id`
- `POST /api/projects/:id/members`
- `DELETE /api/projects/:id/members/:userId`

Tasks:
- `GET /api/tasks?projectId=&status=&assigneeId=`
- `POST /api/tasks`
- `GET /api/tasks/:id`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`

Users:
- `GET /api/users`
- `PUT /api/users/:id/role`

Success:
```json
{ "success": true, "data": {}, "message": "..." }
```

Error:
```json
{ "success": false, "error": "...", "details": [] }
```

## Role & Permission Matrix
| Action | Global ADMIN | Global MEMBER | Project ADMIN | Project MEMBER |
|---|---|---|---|---|
| Create project | Yes | No | - | - |
| View joined projects | Yes | Yes | Yes | Yes |
| Manage project members | Yes | No | Yes | No |
| Create/edit/delete tasks | Yes | No | Yes | No |
| Update task status | Yes | Yes | Yes | Yes |
| Manage users | Yes | No | - | - |

## Demo Credentials
- `admin@taskflow.com / Admin@1234`
- `alice@taskflow.com / Member@1234`
- `bob@taskflow.com / Member@1234`

## Deployment (Railway)
1. Create Railway project + PostgreSQL service
2. Deploy backend with `Procfile` (`web: node server.js`)
3. Set backend env vars
4. Run `npx prisma migrate deploy`
5. Deploy frontend separately on Railway static or Vercel
6. Set `VITE_API_URL` to backend URL + `/api`

## Screenshots Placeholder
- Login
- Register
- Dashboard
- Projects
- Project Detail
- Task Detail
- Admin Users

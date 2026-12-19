# Smart Hospital Queue Management System

A MERN-stack MVP for a single clinic/hospital. Patients register, choose a department and generate a digital token. Staff can call the next patient and update token status. Queue updates are broadcast with Socket.IO.

## Features
- Patient registration and login (JWT + bcrypt password hashing)
- Patient token generation and queue status
- Staff dashboard: call next, complete, skip   
- Admin/staff roles, sample departments and counters
- Socket.IO queue update events
- Input validation, role-based authorization, Helmet and rate limiting

> This is an educational MVP, not a certified hospital system. Use dummy data only. Before real deployment, obtain hospital approval and complete security, privacy, availability, backup, concurrency and operational reviews. Do not use it for emergency triage.

## Requirements
- Node.js LTS and npm
- MongoDB local instance or MongoDB Atlas connection string
- Git (optional)

## Setup

### 1. Backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and set `MONGODB_URI` and a long random `JWT_SECRET`.
```bash
npm run seed
npm run dev
```
Backend: `http://localhost:5000`

Demo accounts created by seed:
- Admin: `admin@hospital.com` / `Admin123!`
- Staff: `staff@hospital.com` / `Staff123!`

Change these passwords immediately if you use the app beyond local testing.

### 2. Frontend
Open another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in terminal (normally `http://localhost:5173`).

## Patient usage
1. Register a patient account.
2. Log in.
3. Select a department and generate a token.
4. View token status and estimated wait.

## Staff/Admin usage
Log in with the seeded staff/admin account. Staff can call next, complete, or skip a patient. Admin can do the same in this MVP; service management is seeded for demonstration.

## API overview
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/services`
- `POST /api/queue`
- `GET /api/queue/mine`
- `GET /api/queue/service/:serviceId`
- `POST /api/queue/:serviceId/call-next` (staff/admin)
- `PATCH /api/queue/:tokenId/complete` (staff/admin)
- `PATCH /api/queue/:tokenId/skip` (staff/admin)

## Architecture
- `frontend/`: React + Vite UI, Axios API client, Socket.IO client
- `backend/`: Express REST API, Mongoose models, JWT middleware, Socket.IO server
- MongoDB stores users, services, daily counters and queue tokens.

## Code0 / AI development log
Fill this section honestly after using Code0:
1. Task: [describe a prompt/task you actually gave Code0]
   Help received: [what it generated or explained]
   Independent verification: [what you checked, tested or changed]
   Outcome: [result]
2. Task: [actual task]
   Help received: [...]
   Independent verification: [...]
   Outcome: [...]
3. Task: [actual task]
   Help received: [...]
   Independent verification: [...]
   Outcome: [...]

## Testing checklist
- [ ] Register a patient with valid details
- [ ] Try invalid email / short password and verify validation
- [ ] Log in and generate a token
- [ ] Log in as staff and call next
- [ ] Complete or skip a token
- [ ] Confirm patient queue status refreshes
- [ ] Confirm patient cannot access staff actions

# CareQueue – Smart Hospital Queue Management System

CareQueue is a MERN-stack web application designed to simplify hospital queue management. It allows patients to register, generate queue tokens, and track their queue status. Staff members can manage patient queues, while administrators can manage the system.

> **Project Status:** Educational MVP developed for a software development internship assessment. It is not a certified hospital management system and should not be used with real patient data.

## 1. Features

### Patient
- Register and log in.
- Generate a queue token for an available hospital service.
- View personal queue tokens and their status.
- Receive real-time queue updates.

### Staff
- Log in using staff credentials.
- View the service queue.
- Call the next waiting patient.
- Complete or skip a patient's token.

### Admin
- Admin login.
- Access administrative dashboard and queue information.

### General
- JWT-based authentication.
- Role-based access control.
- MongoDB database integration.
- Real-time updates using Socket.IO.
- Backend input validation and error handling.
- REST API architecture.

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Token (JWT) |
| Real-time communication | Socket.IO |
| HTTP requests | Axios |
| Development tools | VS Code, npm, Git |

## 3. Project Architecture

CareQueue follows a client-server architecture.

- **Frontend:** React provides the user interface. Axios communicates with backend REST APIs, while Socket.IO Client receives real-time updates.
- **Backend:** Express handles API requests, authentication, authorization, validation, and queue operations.
- **Database:** MongoDB stores users, hospital services, queue tokens, and daily counters.
- **Real-time communication:** Socket.IO sends queue updates to connected clients.

### Request Flow

**Patient generates a token:**

1. Patient clicks the Generate Token button.
2. React sends an API request using Axios.
3. Express receives and validates the request.
4. Mongoose interacts with MongoDB and creates the token.
5. Socket.IO broadcasts a `queueUpdated` event.
6. Connected frontend clients update their queue information.

**Staff calls the next patient:**

1. Staff selects Call Next.
2. Frontend sends a request to the backend.
3. Backend identifies the next waiting token.
4. The token status changes to serving.
5. Socket.IO broadcasts the queue update.
6. Connected clients receive the updated queue information.

### User Roles

- **Patient:** Register, log in, generate tokens, and view personal queue information.
- **Staff:** Manage the service queue and update token statuses.
- **Admin:** Access administrative functionality.

### Token Lifecycle

`Waiting → Serving → Completed`

Other possible outcomes:
- Waiting → Cancelled
- Serving → Skipped

### Folder Structure

```text
SmartQueueManagement/
│
├── backend/
│   ├── models/          # MongoDB models
│   ├── routes/          # Backend API routes
│   ├── middleware/      # Authentication and authorization
│   ├── server.js        # Backend entry point
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/  # React UI components
│   │   ├── api.js       # API communication
│   │   └── App.jsx      # Main application component
│   ├── package.json
│   └── .env.example
│
└── README.md
```

## 4. Prerequisites

Before running the project, install:

- Node.js and npm.
- MongoDB locally or a MongoDB Atlas account.
- Git (optional, for cloning and version control).
- A code editor such as Visual Studio Code.

The project was developed and tested using Node.js v26.15.1 and npm v11.21.3.

## 5. Installation and Setup

### Step 1: Clone the repository

```bash
git clone https://github.com/hujaifa2002/SmartQueueManagement-Project.git
cd SmartQueueManagement-Project
```

### Step 2: Configure the backend

Open a terminal inside the backend folder:

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure the following variables using the names expected by the backend:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/smart_hospital_queue
JWT_SECRET=replace_with_a_secure_secret
CLIENT_URL=http://localhost:5173
```

For MongoDB Atlas, replace the local MongoDB URI with your Atlas connection string.

Make sure MongoDB is running or the Atlas cluster is accessible before continuing.

### Step 3: Seed demo data

From the backend folder:

```bash
npm run seed
```

This command creates the demo accounts and hospital services required for testing. The seed operation is designed to avoid overwriting existing seeded records.

### Step 4: Configure the frontend

Open another terminal inside the frontend folder:

```bash
cd frontend
npm install
```

Create a frontend `.env` file using the variables expected by the frontend:

```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

Check `.env.example` to confirm the exact environment variable names before using these examples.

## 6. Running the Application

Start the services in this order.

### Terminal 1 – Backend

```bash
cd backend
npm run dev
```

Expected backend output:

```text
MongoDB connected
API running on http://localhost:5000
```

### Terminal 2 – Frontend

```bash
cd frontend
npm run dev
```

Open the frontend in your browser:

```text
http://localhost:5173
```

The backend uses port 5000 and the Vite frontend normally uses port 5173.

**Note:** The backend `npm run dev` command uses Nodemon for development. The backend `npm start` command is intended for normal Node.js startup.

If a CORS error occurs, check that `CLIENT_URL` in the backend environment file matches the actual frontend URL.

## 7. MongoDB Database

CareQueue uses MongoDB to store application data.

### Main Collections

| Collection | Purpose |
|---|---|
| users | Stores user accounts and roles |
| services | Stores hospital service information |
| tokens | Stores patient queue tokens and statuses |
| daily_counters | Maintains daily token sequence counters |

### Important Database Concepts

- **Email uniqueness:** Prevents duplicate user accounts with the same email.
- **Token sequence:** A unique service, date, and sequence combination helps prevent duplicate token numbers.
- **dateKey:** A date string used to separate queue counters by day. The current implementation uses UTC, which may differ from the hospital's local date.
- **Seed data:** Running the seed command again is designed not to overwrite existing seeded records.

Use a separate test database when experimenting with database resets. Never delete a production database to troubleshoot a demo.

## 8. Testing Guide

The project currently uses a manual testing checklist. An automated test suite has not yet been added.

| Test | Expected Result |
|---|---|
| Register a patient | Account should be created |
| Enter an invalid email | Validation error should appear |
| Enter a short password | Password validation should appear |
| Log in with valid credentials | User should reach the appropriate dashboard |
| Generate a token | A new queue token should appear |
| Staff calls next patient | Next waiting token should become serving |
| Complete a token | Token status should become completed |
| Skip a token | Token status should become skipped |
| Cancel a waiting token | Token status should become cancelled |
| Patient tries staff-only action | Access should be denied |
| Open two browser sessions | Queue changes should be reflected through real-time updates |

### Demo Accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@hospital.com | Admin123! |
| Staff | staff@hospital.com | Staff123! |

Patients can register through the application.

### Additional Testing Recommendations

The following tests are recommended before production use:

- Expired JWT authentication.
- Invalid MongoDB ObjectId handling.
- Duplicate token generation.
- Simultaneous staff requests.
- Simultaneous token status updates.
- API testing using Postman or similar tools.
- Automated backend API tests using Supertest.

## 9. Known Limitations

CareQueue is an educational MVP. It has limitations that must be addressed before real-world deployment.

- **Concurrent queue operations:** Simultaneous staff actions may cause inconsistent queue states. Atomic operations and transaction-based safeguards should be evaluated.
- **Duplicate token generation:** Concurrent requests may create duplicate active tokens unless appropriate database safeguards are implemented.
- **UTC date handling:** The system uses UTC for its daily date key, which may not match the hospital's local date.
- **Session handling:** JWT sessions have a configured expiry. More robust handling of expired sessions is needed.
- **Input validation:** Invalid IDs and some missing request fields need stronger validation and consistent error responses.
- **Audit logging:** There is no complete audit trail showing which staff member completed or skipped a patient.
- **Pagination:** The personal queue endpoint currently returns a limited set of recent tokens rather than providing full pagination.
- **Password recovery:** Password reset and email verification functionality are not implemented.
- **Deployment readiness:** Production monitoring, backups, privacy controls, and availability planning require further work.
- **Multi-clinic support:** The current project is designed for a single-clinic setup.

## 10. Future Enhancements

- Add automated backend and frontend tests.
- Improve concurrency handling using database transactions and atomic operations.
- Add audit logs for staff actions.
- Implement password reset and email verification.
- Add pagination and advanced queue filters.
- Improve session expiration handling.
- Add configurable hospital time zones.
- Implement multi-clinic support.
- Add production monitoring, backup, and security improvements.

## 11. AI Tools and Development Assistance

AI-assisted tools were used to support learning, code understanding, project review, and documentation.

### CodeZero Activities

CodeZero, a VS Code AI extension, was used for the following activities:

1. **Architecture and Bug Review:** Reviewed the existing MERN architecture, frontend components, backend APIs, MongoDB integration, and potential issues.
2. **Improvement Planning:** Prepared a prioritized plan for identified issues, including validation, concurrency, authentication, and database improvements.
3. **Production Readiness Review:** Identified five important improvements and explained their technical concepts and manual verification approaches.
4. **Documentation Review:** Reviewed the README and suggested improvements to architecture, setup, database configuration, testing instructions, and known limitations.

CodeZero was used for review and recommendations. These activities did not automatically implement the suggested code changes.

The project was independently run and its available application workflows were manually tested.

## 12. Disclaimer

CareQueue is developed for educational and demonstration purposes only.

It is not a certified hospital information system. Do not use real patient information or rely on this application for emergency triage or medical decisions.

Real-world deployment requires professional security, privacy, concurrency, reliability, and operational reviews.

## 13. Author

**Hujaifa Ansari**

BSc Cyber Security Student

GitHub: https://github.com/hujaifa2002

**Project:** CareQueue – Smart Hospital Queue Management System

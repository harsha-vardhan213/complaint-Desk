# Complaint Management System (MERN Stack)

A full-stack MERN application to simplify complaint handling and improve transparency
between **Users**, **Agents**, and **Administrators**.

## Project Structure

```
harsha_project/
├── backend/          # Node.js + Express + MongoDB API
│   ├── config/        # DB connection
│   ├── controllers/   # Route handlers (business logic)
│   ├── middleware/     # auth, role, validation, error handling, logging
│   ├── models/         # Mongoose schemas: User, Complaint, Agent, Feedback
│   ├── routes/          # Express routers
│   ├── seed/             # Admin seed script
│   ├── utils/             # JWT + email helpers
│   └── server.js
└── frontend/          # React (Vite) client
    └── src/
        ├── api/         # Axios instance
        ├── context/      # AuthContext, ComplaintContext (global state)
        ├── components/    # Navbar, PrivateRoute, StarRating
        └── pages/          # Home, Login, Register, Dashboard, ComplaintDetails,
                              AgentDashboard, AdminDashboard, Feedback
```

## 1. Prerequisites

- Node.js v18+
- MongoDB running locally (or a MongoDB Atlas URI)
- npm

## 2. Backend Setup

```bash
cd harsha_project/backend
npm install
cp .env.example .env     # then fill in MONGO_URI, JWT_SECRET, EMAIL_* values
npm run dev               # starts on http://localhost:5000 (uses nodemon)
```

Seed an initial admin account:

```bash
node seed/seedAdmin.js
# Creates: admin@complaints.com / Admin@123
```

## 3. Frontend Setup

```bash
cd harsha_project/frontend
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:5000/api
npm run dev                # starts on http://localhost:5173
```

## 4. Roles & Flow

| Role  | Capabilities |
|-------|--------------|
| USER  | Register, submit complaints, track status, chat with agent, give feedback |
| AGENT | View assigned complaints, update status, chat with user, see own performance stats |
| ADMIN | View all complaints, assign agents, manage users, view analytics dashboard |

Register a new account as **User** or **Agent** from the Register page. To get an
**Admin** account, run the seed script above (public registration cannot create admins,
by design, for security).

## 5. Key API Endpoints

```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/profile
PUT    /api/auth/profile

POST   /api/complaints
GET    /api/complaints
GET    /api/complaints/:id
PUT    /api/complaints/:id/status     (AGENT, ADMIN)
POST   /api/complaints/:id/messages
DELETE /api/complaints/:id

GET    /api/agents                     (ADMIN)
PUT    /api/agents/assign/:complaintId (ADMIN)
PUT    /api/agents/unassign/:complaintId (ADMIN)
GET    /api/agents/me/stats            (AGENT)

POST   /api/feedback/:complaintId      (USER)
GET    /api/feedback                   (ADMIN, AGENT)

GET    /api/admin/users                (ADMIN)
PUT    /api/admin/users/:id            (ADMIN)
DELETE /api/admin/users/:id            (ADMIN)
GET    /api/admin/analytics            (ADMIN)
```

## 6. Security Features

- JWT-based authentication (`Authorization: Bearer <token>`)
- Passwords hashed with bcrypt.js
- Role-based middleware (`authorize("ADMIN", "AGENT")`)
- `helmet` + `cors` for HTTP hardening
- `express-validator` for input validation on register/login/complaint/feedback

## 7. Monitoring & Optimization

- MongoDB indexes on `status`, `email`, `category`, `role`, `user`, `agent`
- Centralized Express error-handling middleware (`middleware/errorHandler.js`)
- Mongoose `.populate()` used for complaint/user/agent relations instead of manual joins
- Request activity logged to `backend/activity.log` via `middleware/logger.js` + `morgan`
- React Context split into `AuthContext` and `ComplaintContext` to minimize re-renders

## 8. Testing

- Import the endpoints above into Postman (or create a collection) to test CRUD and
  role-based access. Suggested flow:
  1. Register a USER and an AGENT.
  2. Login as seeded ADMIN, assign the AGENT to a complaint submitted by the USER.
  3. Update complaint status as AGENT.
  4. Submit feedback as USER once status is RESOLVED.
  5. Check `/api/admin/analytics` as ADMIN.

## 9. Git

```bash
cd harsha_project
git init
git add .
git commit -m "Initial commit: MERN complaint management system"
```

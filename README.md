# TaskFlow – Task & Workflow Management

A beginner-friendly task management application with a Kanban workflow. This is a separate project from DocAppointment.

**Developer:** Jeshvar V  
**Project type:** Individual project

## Technology stack

- Frontend: React.js with Vite
- Backend: Node.js and Express.js
- Database: MongoDB with Mongoose
- API: REST endpoints with JSON

## MVP features

- Dashboard summary for total, in-progress, completed, and overdue work
- Kanban workflow: To Do, In Progress, and Done
- Create, edit, and delete tasks
- Priority levels: Low, Medium, and High
- Project/category labels and due dates
- Search and status/priority filtering
- Responsive layout for desktop and mobile

## Repository structure

```text
TaskFlow_Management/
├── frontend/       # React + Vite interface
├── backend/        # Express API + MongoDB model
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js LTS and npm
- MongoDB Community Server or MongoDB Atlas

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Vite will print the local URL (normally http://localhost:5173).

## Run the backend

```bash
cd backend
npm install
cp .env.example .env
```

Set `MONGODB_URI` in `backend/.env`, then run:

```bash
npm run dev
```

The API health endpoint is `http://localhost:5000/api/health`; task endpoints are under `/api/tasks`.

The initial React board uses browser-memory sample data. The Express/MongoDB API is scaffolded separately and will be connected to the frontend in a subsequent step. No account system or multi-user permissions are included in this first MVP.

## Security

Never commit real credentials. Keep `.env` files private; they are excluded by `.gitignore`.

## Status

Initial MVP scaffold. Verify the app locally and connect the React interface to the API as the next development milestone.

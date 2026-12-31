# TaskFlow Backend

Express REST API with MongoDB persistence through Mongoose.

## Setup

1. Run `npm install` in this folder.
2. Copy `.env.example` to `.env`.
3. Configure `MONGODB_URI` for local MongoDB or MongoDB Atlas.
4. Run `npm run dev`.

## Endpoints

- `GET /api/health` – API and database status
- `GET /api/tasks` – List tasks
- `POST /api/tasks` – Create a task
- `PATCH /api/tasks/:id` – Update a task
- `DELETE /api/tasks/:id` – Delete a task

The React UI currently uses sample tasks in local component state. Connecting it to these API endpoints is a next-step integration task. This starter API has no authentication or multi-user isolation.

Never commit the local `.env` file or database credentials.

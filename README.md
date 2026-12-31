# TaskFlow — Modular Full-Stack CRUD App (React + Node.js + TypeScript + MongoDB + Mongoose)

A clean, simple, and modular full-stack **TypeScript** CRUD application using **React (Vite + TS)** on the frontend, **Node.js + Express (TS)** with a feature-module architecture on the backend, and **MongoDB** via **Mongoose (`v9`)**.

## Setup & Run Instructions

### 1. Backend Setup

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` if you want to customize the URI or port:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/task_manager_db
```

Optional seed, typecheck, build, and start:

```bash
npm run seed
npm run typecheck
npm run build
npm run dev       # Development (tsx watch)
npm start         # Production (node dist/server.js)
```

### 2. Frontend Setup

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` and proxies `/api` to `http://localhost:5000`.

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health & MongoDB connectivity check |
| `GET` | `/api/tasks` | List tasks (`search`, `status`, `priority`, `sortBy`, `sortOrder`) + summary stats |
| `GET` | `/api/tasks/:id` | Get a single task by ObjectId |
| `POST` | `/api/tasks` | Create a new task |
| `PATCH` / `PUT` | `/api/tasks/:id` | Update a task |
| `DELETE` | `/api/tasks/:id` | Delete a task |

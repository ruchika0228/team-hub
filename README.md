# CollabPM - Collaborative Project Management System

CollabPM is a lightweight, modern, and collaborative fullstack project management system. It allows teams to create projects, upload deliverables (documents/files), assign those deliverables to specific users as task-like work items, update their status, and receive real-time notifications about project updates.

---

## 🚀 Features

- **🔐 Robust User Authentication**: Secure sign up and log in using password hashing (Bcrypt) and JSON Web Tokens (JWT).
- **📋 Collaborative Project Spaces**: Create, view, and organize projects easily.
- **📁 File & Task Management (Deliverables)**:
  - Upload workspace assets or project files.
  - Assign deliverables/tasks to specific team members.
  - Track deliverables via statuses: `Unassigned`, `Assigned`, `Pending`, or `Completed`.
- **🔔 Real-time Notifications**: Dropdown-based notification system alerting team members when they are assigned a deliverable, or when statuses are updated.
- **🐳 Containerized Deployment**: Production-ready Docker Compose orchestration supporting instant database seeding and hot-reloads.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18 (Vite)
- **Routing**: React Router DOM (v6) with Protected Routes for authentication security.
- **HTTP Client**: Axios with interceptors for seamless JWT attachment.
- **Styling**: Modern, responsive, and polished Vanilla CSS with dark/light visual cues and custom UI components.

### Backend
- **Runtime**: Node.js & Express
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT & Bcryptjs
- **File Uploads**: Multer middleware for handling disk-storage uploads
- **Environment**: Dotenv for secure local configuration

### Infrastructure
- **Containerization**: Docker, Dockerfiles (optimized multi-stage build for Nginx frontend), and `docker-compose` orchestration.

---

## 📂 Project Structure

```text
collab-pm/
├── backend/                  # Express API Server
│   ├── config/               # Database Configuration (Mongoose)
│   ├── controllers/          # Business Logic (Auth, Projects, Files, Notifications)
│   ├── middleware/           # Auth (JWT Verification) & Upload (Multer)
│   ├── models/               # MongoDB Mongoose Schemas (User, Project, File, Notification)
│   ├── routes/               # Express Endpoint Handlers
│   ├── seed.js               # Database seeding utility for mock data
│   ├── server.js             # Main API Gateway entrypoint
│   └── Dockerfile            # Backend Docker instructions
├── frontend/                 # React SPA (Vite)
│   ├── src/
│   │   ├── components/       # Reusable components (Navbar, Dropdowns, Modals, PrivateRoute)
│   │   ├── context/          # App-wide global Authentication Context
│   │   ├── pages/            # View Pages (Dashboard, ProjectDetails, Login, Register)
│   │   ├── services/         # API Service Integration Layer
│   │   ├── App.jsx           # App shell and routing layout
│   │   └── main.jsx          # Vite React mounting point
│   ├── Dockerfile            # Multi-stage production Nginx deployment
│   └── vite.config.js        # Vite compilation configuration
└── docker-compose.yml        # Orchestrates MongoDB, Node API, and Nginx React server
```

---

## ⚡ Getting Started

You can run CollabPM in two ways: using **Docker Compose** (recommended and fastest) or **Manually/Locally**.

### Option A: Using Docker Compose (Recommended)

Make sure you have [Docker](https://www.docker.com/) and [Docker Compose](https://docs.docker.com/compose/) installed.

1. **Launch the entire system**:
   In the root directory, run:
   ```bash
   docker-compose up --build
   ```
2. **Access the Application**:
   - **Frontend UI**: [http://localhost:4000](http://localhost:4000)
   - **Backend API**: [http://localhost:5050](http://localhost:5050)
   - **MongoDB Instance**: running on port `27017` locally (internal to Docker network, exposed as needed).

*(Note: The Docker Compose container mounts volumes for persistent MongoDB data and uploaded project files.)*

---

### Option B: Manual Local Setup

If you prefer to run the components separately on your local machine, make sure you have **Node.js (v18+)** and **MongoDB** running locally.

#### 1. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on the local environment defaults:
   ```bash
   # Copy environment variables or create `.env` manually
   # Example contents:
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/collab-pm
   JWT_SECRET=your_jwt_secret_key_here
   ```
4. **Seed the database with test users**:
   ```bash
   npm run dev -- seed.js  # Or: node seed.js
   ```
   *This seeds three default users: Alice, Bob, and Charlie (all with password `password123`).*
5. Start the backend development server:
   ```bash
   npm run dev
   ```
   *The backend will be live at [http://localhost:5000](http://localhost:5000).*

#### 2. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite dev server:
   ```bash
   npm run dev
   ```
   *The frontend dev server will be live at [http://localhost:5173](http://localhost:5173) (or check your terminal console).*

---

## 🔑 Seeding / Demo Users

To make exploring CollabPM easy, run the seed script to create three default users.

| Name | Email | Password | Role |
| :--- | :--- | :--- | :--- |
| **Alice** | `alice@test.com` | `password123` | Collaborator / Manager |
| **Bob** | `bob@test.com` | `password123` | Collaborator / Team Member |
| **Charlie** | `charlie@test.com` | `password123` | Collaborator / Team Member |

---

## 📡 API Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| **POST** | `/api/auth/register` | Register a new user | No |
| **POST** | `/api/auth/login` | Login and receive JWT | No |
| **GET** | `/api/auth/users` | List all registered users | Yes |
| **GET** | `/api/projects` | Get all projects user is part of | Yes |
| **POST** | `/api/projects` | Create a new project space | Yes |
| **GET** | `/api/projects/:id` | Get details of a single project | Yes |
| **GET** | `/api/files/project/:projectId` | Get deliverables for a project | Yes |
| **POST** | `/api/files/upload` | Upload a deliverable & attach to project | Yes |
| **PUT** | `/api/files/:fileId/assign` | Assign a deliverable to a user | Yes |
| **PUT** | `/api/files/:fileId/status` | Update deliverable status | Yes |
| **GET** | `/api/notifications` | Get notifications for logged-in user | Yes |
| **PUT** | `/api/notifications/read` | Mark all notifications as read | Yes |

---

## 🛡️ License

This project is licensed under the MIT License. Feel free to use, modify, and distribute it for personal or educational purposes.

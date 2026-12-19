# Campus Lost & Found Portal (MERN Stack)

A beginner-friendly MERN stack web application for college students to report, search, view, and delete lost or found items.

## Folder Structure

```text
campus-lost-found/
├── backend/
│   ├── models/
│   │   └── Report.js
│   ├── routes/
│   │   └── reportRoutes.js
│   ├── .env
│   ├── .env.example
│   ├── server.js
│   └── package.json
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   └── ReportForm.js
    │   ├── App.css
    │   ├── App.js
    │   └── index.js
    └── package.json
```

## How to Run Locally (Windows PowerShell / VS Code)

> Note: If `npm` gives a script execution error in PowerShell, use `npm.cmd` instead.

### 1. Start MongoDB
Make sure your local MongoDB service is running (or update `MONGO_URI` in `backend/.env` with your MongoDB Atlas connection string).

### 2. Start the Backend Server
```powershell
cd backend
npm.cmd run dev
```
Backend runs on: `http://localhost:5000`

### 3. Start the React Frontend (in a second terminal)
```powershell
cd frontend
npm.cmd start
```
Frontend runs on: `http://localhost:3000`

## API Endpoints

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `POST` | `/api/reports` | Add a new lost/found report |
| `GET` | `/api/reports` | Retrieve all reports |
| `DELETE` | `/api/reports/:id` | Delete a report by ID |

## Deployment (MongoDB Atlas + Render / Vercel)

1. **MongoDB Atlas:** Create a free cluster, create a database user, allow network access (`0.0.0.0/0`), and copy the connection string (`MONGO_URI`).
2. **Backend (Render):** Deploy `backend/` as a Web Service with Build Command `npm install`, Start Command `npm start`, and environment variable `MONGO_URI` (your Atlas URL).
3. **Frontend (Vercel or Netlify):** Deploy `frontend/` with environment variable `REACT_APP_API_URL` set to `https://<your-backend-url>/api/reports`, Build Command `npm run build`, and output folder `build`.

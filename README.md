# CareerHub Admin Panel

Standalone Next.js Admin Panel for managing CareerHub via the Node.js + MySQL backend (`/api/admin/...`).

## Setup & Run

```bash
cd admin-panel
npm install
copy .env.example .env.local
npm run dev
```

- Runs on **http://localhost:3001** by default (so it runs alongside the student frontend on `http://localhost:3000` and the backend on `http://localhost:5000`).
- Sign in using an admin account created via `backend/src/db/init.js` (default from `backend/.env.example`: `admin@careerhub.com` / `Admin@123456`).

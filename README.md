# SPET — Sardar Patel Education Trust Portal

White-label UPSC & GPSC Exam, Contest, Course & Billing Portal built with **React + TypeScript + Vite** (Frontend) and **Node.js + Express + MongoDB** (Backend).

## Project Structure

- `backend/` — Express + TypeScript + Mongoose REST API, Nodemailer OTR verification, and file uploads
- `frontend/` — React + TypeScript + Vite portal (Admin Panel & Student Portal)

## Setup Instructions

### 1. Environment Variables

Copy the example files and fill in your own values (never commit `.env` files):

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

In `backend/.env`, configure:
- `MONGO_URI` — Your MongoDB / MongoDB Atlas connection string
- `JWT_SECRET` — A strong random secret key
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` — SMTP credentials for OTR verification emails

### 2. Install & Run

**Backend**
```bash
cd backend
npm install
npm run dev
```

**Frontend**
```bash
cd frontend
npm install
npm run dev
```

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:4000/api`

## Demo Credentials

- **Super Admin**: `admin@spet.edu.in` / `Admin@123`
- **Student**: `aarav.mehta@spet.edu.in` / `Student@123`

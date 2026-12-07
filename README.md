# Client Lead Management System (Mini CRM)

A frontend-only CRM application built with React, Vite, and Tailwind CSS for managing client leads using browser `localStorage` persistence.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js + Vite + Tailwind CSS |
| Storage | Browser `localStorage` (pre-seeded demo data) |
| Charts | Recharts |
| Icons | Lucide React |

## Features

- **Authentication** – Demo admin login (`admin@crm.com` / `admin123`) with protected routes
- **Dashboard** – Live stats: total, new, contacted, converted leads + conversion rate
- **Lead Management** – Full CRUD with search, filter by status, and pagination
- **Lead Details** – View full lead info, update status, manage notes
- **Notes & Follow-ups** – Add dated notes with follow-up reminders per lead
- **Analytics** – Bar charts, pie charts, conversion funnel with Recharts
- **Admin Profile** – Update name, email, and password
- **Dark Mode** – Full dark/light theme toggle
- **Responsive** – Mobile-first design

## Project Structure

```
crm/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── dashboard/
│   │   │   ├── layout/
│   │   │   └── leads/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── utils/api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
└── package.json
```

## Quick Start

### Prerequisites
- Node.js 18+

### Run Locally

```bash
cd frontend
npm install
npm run dev
```

Or from the root directory:

```bash
npm run install:all
npm run dev
```

### Demo Login

Use the **Use Demo Login** button on the login page, or sign in with:
- **Email:** `admin@crm.com`
- **Password:** `admin123`

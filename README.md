# PG Hostel CRM

A management dashboard for PG and hostel owners — tenants, rooms and beds, rent collection, dues and WhatsApp reminders, all in one place instead of notebooks and WhatsApp messages.

**Live demo:** https://kokkulaspandana.github.io/PG-Hostel-CRM/

## Features
- **Owner dashboard** — total tenants, rent collected, pending dues, room occupancy, and a clickable "Vacating soon" card showing each vacating tenant's room, contact numbers, joined/vacating dates, days left, rent status and Aadhar status
- **Tenants** — search, Paid/Due/Vacating filters, add tenant with mobile + emergency number and Aadhar card upload, vacate notice with 15-day rule and owner alerts
- **Rooms** — owner can add rooms and edit room number, price and sharing; bed-wise occupancy
- **Payments & WhatsApp reminders** — collected / not-collected checkbox and separate buttons; due date auto-calculated from each tenant's joined date every month; reminders 2 days and 1 day before at 10:00 AM with owner payment QR attached (WhatsApp Business API needed for real auto-sending)
- **Security deposit & settlement** — deposit recorded at joining; at vacating, pending rent and deductions are adjusted and the refund is calculated
- **Payment history & receipts** — every collection is recorded month-wise with a printable rent receipt
- **Expenses** — owner expense tracking by category (food, staff, bills, maintenance)
- **Reports** — income, expenses, net profit, occupancy and collection summary
- **PG settings** — edit PG name, area and owner QR code
- **Database connected** — Spring Boot + JPA backend (H2 locally, MySQL in production); frontend syncs tenants, rooms, expenses, payments and settings with the API, with localStorage fallback in demo mode

## Tech Stack
- **Frontend:** React 19, Vite, Lucide icons
- **Backend (included):** Java 17, Spring Boot 3, Spring Data JPA, MySQL — tenant REST API in `backend/`

## Run the frontend
```bash
npm install
npm run dev
```

## Run the backend API
```bash
cd backend
mvn spring-boot:run
```
Runs on http://localhost:8080 with an embedded H2 file database by default (no setup needed).
For MySQL, set `DB_URL=jdbc:mysql://host:3306/pg_hostel_crm`, `DB_USER` and `DB_PASSWORD`.
API: `GET/POST /api/tenants`, `PUT /api/tenants/bulk`, `GET /api/tenants/dues`, `PUT /api/tenants/{id}/pay`, `GET/PUT /api/rooms/bulk`, `/api/expenses/bulk`, `/api/payments/bulk`, `GET/PUT /api/settings`, `GET /api/health`.
Sample tenants/rooms are seeded automatically on first run.

## Connect frontend to backend
Build the frontend with the API URL:
```bash
VITE_API_URL=https://your-api-host npm run build
```
When the API is reachable the app loads and syncs all data with the database; otherwise it falls back to browser localStorage demo mode.
A `render.yaml` + `backend/Dockerfile` are included for deploying the API on Render.

## Note
Demo project with sample tenant data; phone numbers are masked.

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
- Data persists in the browser (localStorage) in the demo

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
# set DB_USER and DB_PASSWORD for your MySQL
mvn spring-boot:run
```
API: `GET /api/tenants`, `POST /api/tenants`, `GET /api/tenants/dues`, `PUT /api/tenants/{id}/pay`

## Note
Demo project with sample tenant data; phone numbers are masked.

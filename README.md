# Appointment Booking System (MERN)

Production-ready booking app with:
- JWT auth (customer / consultant)
- MongoDB + Mongoose models with double-booking protection
- Email confirmations + reminder worker
- Framer Motion transitions, Tailwind + shadcn-style UI

## Project structure
```
appointment-booking-system/
  backend/   # Express API, Mongo, JWT, email, reminders
  frontend/  # React + Vite + Tailwind + Framer Motion frontend
```

## Quick start
1) Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

2) Frontend
```bash
cd ../frontend
cp .env.example .env
npm install
npm run dev
```

Open frontend at http://localhost:5175 and health check at http://localhost:3001/health.

Key routes (public):
- `/` consultant directory (no login)
- `/consultants/:consultantId` booking page (login only on confirm)
- `/login`, `/register`

Auth routes:
- `/me` (customer appointments)
- `/consultant` (consultant schedule)
- `/consultant/availability` (edit working hours, slot length, breaks)

## Environment
- Put your Mongo URI in `server/.env` as `MONGODB_URI`. **Do not commit secrets.**
- If your Mongo password has special chars (e.g. `@`), URL-encode them (`@` → `%40`). Example:
  `mongodb+srv://user:Uppi%401122@cluster0.67yblz2.mongodb.net/appointment_booking?retryWrites=true&w=majority`
- Set `JWT_SECRET` to a long random string.
- For email, add `EMAIL_USER`, `EMAIL_PASS` (Gmail app password) or leave blank to log emails.

## Scripts
- `npm run dev` (server) – nodemon hot reload
- `npm run start` (server) – production
- `npm run dev` (client) – Vite dev server
- `npm run build` (client) – production bundle

## Notes
- Reminder worker runs every minute inside the API process (see `server/src/workers/reminderWorker.js`).
- Appointment model enforces unique `(consultantId, startAt)` for status `booked` to prevent double booking.
- Default availability is created when a consultant registers; adjust via `/api/consultant/availability`.

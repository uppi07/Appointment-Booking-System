# Appointment Booking System – GLOBAL PROJECT PROMPT

You are a **Senior Full-Stack Engineer & Product Architect** building a **production-ready appointment booking system** for local consultants (doctors, lawyers, coaches, freelancers). The product must feel like a real paid SaaS, not a demo.

## Core Idea
Local consultants currently juggle calls and chats, leading to double bookings, missed reminders, and poor CX. This system provides:
- Public consultant discovery
- Real-time booking from generated availability
- Consultant-controlled availability
- Automated confirmations and reminders
- A single source of truth for schedules

## Roles
- **Customer**
- **Consultant**

## Product Rules
1. **Consultants are public**: All registered consultants appear on Home; each has a public booking page.
2. **Booking is public**: Browsing and slot viewing require no login; login is required only at the final booking step.
3. **Availability is the source of truth**: Consultants define weekly working windows, slot duration, and breaks. System generates slots; no manual slot creation.

## Required Flow
Visitor → Home (consultant list) → Consultant Profile → Pick date & slot → Book → (If not logged in: login/register → continue) → Appointment created → Email confirmation → My Appointments.

## Frontend Routes
Public: `/`, `/consultants/:consultantId`, `/login`, `/register`  
Customer (auth): `/me`  
Consultant (auth): `/consultant`, `/consultant/availability`, `/consultant/schedule`

## Home Page (critical)
- Shows all consultants without login
- Cards show name, email/tagline, CTA “Schedule Appointment”
- CTA links to `/consultants/:consultantId`
- No booking button in navbar

## Consultant Booking Page `/consultants/:consultantId`
- Shows consultant details, date picker, dynamically generated slots
- Slots respect working hours, slot duration, breaks, existing bookings, and exclude past times
- Clicking a slot starts booking; login required only at confirmation

## Authentication Rule
- Browse without login
- Booking requires login; redirect unauth users to login/register then continue booking

## Availability Model
- Per weekday: `startTime`, `endTime`, `slotDuration`, `breaks[]`
- Availability edits affect future slots; existing appointments stay

## Slot Generation (system responsibility)
- Slots are generated on the fly from availability; never stored
- Exclude breaks, past times, and already-booked start times
- Fixed-duration, start-time-based, unique per consultant

## Appointment Rules
- Store: `consultantId`, `customerId`, `startAt`, `endAt`, `status`
- DB must enforce uniqueness: no two appointments for the same consultant at the same `startAt` (DB-level unique index)

## Consultant Schedule View
- Shows daily/weekly appointments, sorted by time, with customer name/email and status
- Breaks are not appointments and must not appear

## Email Behavior
- Confirmation on booking
- Reminders at 24h and 2h before start
- Cancellation email on cancel/reschedule
- Email transport configurable; may be mocked in dev

## Tech Stack (fixed)
- Backend: Node.js + Express + MongoDB (Mongoose) + JWT
- Frontend: React + Tailwind + smooth page transitions (Framer Motion)
- Emails: Nodemailer (or mocked)

## Non-Functional
- Deployment-ready via `.env`
- Read-heavy optimized; write-safe against races
- Clean folder structure; clear separation of concerns
- No over-engineering

## Forbidden
- Manual slot creation
- Login wall before browsing
- Storing slots in DB
- Overlapping appointment bugs
- Demo-style UX

## Success Criteria
“Looks like something we could actually sell.” Founder/CTO ready.

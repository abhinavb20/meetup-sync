# MeetupSync

MeetupSync is a full-stack meetup event management application built with Next.js, Express.js, MySQL, and Docker.

Users can log in, create and manage meetup events, view event details, RSVP to events, and see other attendees.

## Features

- Guest landing page
- User login/logout
- JWT authentication
- HTTP-only authentication cookie
- Password hashing with bcrypt
- Dashboard
- Create meetup events
- View event details
- Edit own events
- Delete own events
- RSVP with:
  - Going
  - Maybe
  - Declined
- Update RSVP
- Cancel RSVP
- View event attendees
- Event capacity checking
- Duplicate RSVP prevention
- Server-side event ownership authorization
- Responsive Tailwind CSS UI
- Docker-based development environment
- Automatic MySQL database initialization
- Seeded users and test event

## Tech Stack

### Frontend

- Next.js
- React
- Tailwind CSS
- JavaScript

### Backend

- Node.js
- Express.js
- JWT
- bcrypt
- MySQL2

### Database

- MySQL 8.4

### DevOps

- Docker
- Docker Compose

## Project Structure

```text
local-meetup-practice/
│
├── backend/
│   ├── db/
│   ├── middleware/
│   ├── routes/
│   ├── utils/
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── public/
│   ├── .gitignore
│   ├── package.json
│   └── ...
│
├── mysql/
│   └── init/
│       └── 01-schema.sql
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Getting Started

### Requirements

Install:

- Git
- Docker Desktop

You do not need to install Node.js, npm, or MySQL separately.

### 1. Clone the Repository

```bash
git clone https://github.com/abhinavb20/meetup-sync.git
```

Go to the project directory:

```bash
cd meetup-sync
```

### 2. Start the Application

```bash
docker compose up
```

Docker Compose automatically starts the:

- Frontend
- Backend
- MySQL database

### 3. Open the Application

Open:

```text
http://localhost:3000
```

Backend:

```text
http://localhost:5000
```

No manual database setup or `npm install` is required on the host.

## Database Initialization

MySQL automatically runs:

```text
mysql/init/01-schema.sql
```

when the database is initialized for the first time.

The SQL file creates:

- Database
- Users table
- Events table
- RSVPs table
- Relationships
- Database constraints
- Seed users
- Test event

## Seeded Test Accounts

| Email | Password |
|---|---|
| user1@test.com | password123 |
| user2@test.com | password123 |

Use either account to test the application.

## Application Flow

```text
Guest Page
    ↓
Login
    ↓
Dashboard
    ↓
Create / View Event
    ↓
RSVP
    ↓
Edit / Delete Own Event
    ↓
Logout
```

## Authentication

The application uses:

- JWT authentication
- HTTP-only cookies
- bcrypt password hashing
- Protected API routes

Only authenticated users can create events and RSVP.

Only the creator of an event can edit or delete it.

## RSVP

Users can choose:

- Going
- Maybe
- Declined

Users can also:

- Update their RSVP
- Cancel their RSVP
- View event attendees

The application prevents duplicate RSVPs and checks event capacity.

## Docker Commands

### Start

```bash
docker compose up
```

### Start in background

```bash
docker compose up -d
```

### Check containers

```bash
docker compose ps
```

### View logs

```bash
docker compose logs
```

### Stop

```bash
docker compose down
```

### Rebuild

```bash
docker compose up --build
```

### Reset Database

To completely reset the MySQL database:

```bash
docker compose down -v
docker compose up --build
```

> Warning: `docker compose down -v` deletes the MySQL Docker volume and all stored database data.

## Security

- Passwords are hashed using bcrypt.
- JWT is stored in an HTTP-only cookie.
- Protected operations require authentication.
- Only event creators can edit or delete their events.
- Duplicate RSVPs are prevented.
- Sensitive `.env` files are excluded from Git.

## Repository

https://github.com/abhinavb20/meetup-sync

## License

This project was created as a technical assessment project.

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
│   ├── .env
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
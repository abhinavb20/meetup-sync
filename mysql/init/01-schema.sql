CREATE DATABASE IF NOT EXISTS meetup_db;

USE meetup_db;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    location VARCHAR(255) NOT NULL,
    event_date DATETIME NOT NULL,
    capacity INT NOT NULL,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

CREATE TABLE rsvps (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    event_id INT NOT NULL,
    status ENUM('going', 'maybe', 'declined') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    FOREIGN KEY (event_id) REFERENCES events(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    UNIQUE KEY unique_user_event (user_id, event_id)
);

INSERT INTO users (name, email, password)
VALUES
(
    'Test User 1',
    'user1@test.com',
    '$2b$10$9JXgUyOZt8oOa6qS4hzkpelNklGD6j5MWxCFwyOgXwtfJrS.GeYpW'
),
(
    'Test User 2',
    'user2@test.com',
    '$2b$10$9JXgUyOZt8oOa6qS4hzkpelNklGD6j5MWxCFwyOgXwtfJrS.GeYpW'
);

INSERT INTO events (
    title,
    description,
    location,
    event_date,
    capacity,
    created_by
)
VALUES (
    'MERN Stack Meetup',
    'A meetup for MERN Stack developers.',
    'Kochi',
    '2026-08-25 18:00:00',
    20,
    1
);
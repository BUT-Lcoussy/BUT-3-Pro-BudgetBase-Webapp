-- graph/connect/data/schema.sql
-- SET default schema
CREATE SCHEMA IF NOT EXISTS budgetbase;
SET search_path TO budgetbase;

-- DROP (dev reset)
DROP TABLE IF EXISTS Event_participants;
DROP TABLE IF EXISTS Events;
DROP TABLE IF EXISTS Users;

-- DROP TYPE si existe
DROP TYPE IF EXISTS Event_category;

-- Enum type
CREATE TYPE Event_category AS ENUM ('SOCIAL','TECH','MEETUP','OTHER');

-- Users
CREATE TABLE Users (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL
);

-- Events
CREATE TABLE Events (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    category event_category NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    date DATE,
    organizer_id VARCHAR(36) NOT NULL,
    CONSTRAINT fk_events_organizer FOREIGN KEY (organizer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Event participants (N-N)
CREATE TABLE Event_participants (
    event_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    PRIMARY KEY (event_id, user_id),
    CONSTRAINT fk_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
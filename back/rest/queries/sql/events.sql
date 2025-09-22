-- -- queries/sql/events.sql

-- -- name: ListEvents :many
-- SELECT id, title, category, start_date, end_date, date, organizer_id
-- FROM budgetbase.events
-- ORDER BY id;

-- -- name: GetEventByID :one
-- SELECT id, title, category, start_date, end_date, date, organizer_id
-- FROM budgetbase.events
-- WHERE id = $1;

-- -- name: SearchEventsByTitle :many
-- SELECT id, title, category, start_date, end_date, date, organizer_id
-- FROM budgetbase.events
-- WHERE LOWER(title) LIKE LOWER($1);

-- -- name: GetEventsOrganizedByUserID :many
-- SELECT id, title, category, start_date, end_date, date, organizer_id
-- FROM budgetbase.events
-- WHERE organizer_id = $1;

-- -- name: GetEventsParticipatedByUserID :many
-- SELECT e.id, e.title, e.category, e.start_date, e.end_date, e.date, e.organizer_id
-- FROM budgetbase.events e
-- JOIN budgetbase.event_participants ep ON ep.event_id = e.id
-- WHERE ep.user_id = $1;

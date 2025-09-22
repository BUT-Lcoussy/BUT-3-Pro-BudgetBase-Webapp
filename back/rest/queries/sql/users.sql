-- -- queries/sql/users.sql

-- -- name: ListUsers :many
-- SELECT id, name
-- FROM budgetbase.users
-- ORDER BY id;

-- -- name: GetUserByID :one
-- SELECT id, name
-- FROM budgetbase.users
-- WHERE id = $1;

-- -- name: SearchUsersByName :many
-- SELECT id, name
-- FROM budgetbase.users
-- WHERE LOWER(name) LIKE LOWER($1);

-- -- name: GetUsersParticipantsByEventID :many
-- SELECT u.id, u.name
-- FROM budgetbase.users u
-- JOIN budgetbase.event_participants ep ON ep.user_id = u.id
-- WHERE ep.event_id = $1;

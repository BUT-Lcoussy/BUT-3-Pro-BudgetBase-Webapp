-- graph/connect/data/seed.sql

INSERT INTO users (id, name) VALUES
  ('1', 'Alice'),
  ('2', 'Bob'),
  ('3', 'Charlie');

INSERT INTO events (id, title, category, start_date, end_date, date, organizer_id) VALUES
  ('101', 'Soirée jeux', 'SOCIAL', '2025-10-01', '2025-10-01', '2025-10-01', '1'),
  ('102', 'Hackathon', 'TECH', '2025-11-15', '2025-11-16', '2025-11-15', '2');

INSERT INTO event_participants (event_id, user_id) VALUES
  ('101', '1'),
  ('101', '2'),
  ('102', '2'),
  ('102', '3');

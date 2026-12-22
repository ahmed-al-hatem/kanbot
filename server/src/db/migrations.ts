/**
 * Schema migrations, applied in order at startup and by the seed script.
 * Never edit a migration that has shipped: add a new one instead.
 *
 * Ids are text (crypto.randomUUID() strings) so a malformed id in a URL is a
 * plain 404, not a Postgres cast error. Timestamps are timestamptz; calendar
 * dates (sprint start/end, due date) are `date`.
 */
export const MIGRATIONS: { id: string; sql: string }[] = [
  {
    id: '001_init',
    sql: `
CREATE TABLE users (
  id            text PRIMARY KEY,
  name          text NOT NULL,
  email         text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL
);

CREATE TABLE projects (
  id                 text PRIMARY KEY,
  user_id            text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name               text NOT NULL,
  key                text NOT NULL,
  description        text NOT NULL DEFAULT '',
  next_todo_number   integer NOT NULL DEFAULT 1,
  next_sprint_number integer NOT NULL DEFAULT 1,
  created_at         timestamptz NOT NULL,
  updated_at         timestamptz NOT NULL,
  UNIQUE (user_id, key)
);

CREATE TABLE sprints (
  id              text PRIMARY KEY,
  project_id      text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name            text NOT NULL,
  goal            text NOT NULL DEFAULT '',
  start_date      date,
  end_date        date,
  status          text NOT NULL CHECK (status IN ('planned', 'active', 'completed')),
  started_at      timestamptz,
  completed_at    timestamptz,
  completed_stats jsonb,
  summary         jsonb,
  created_at      timestamptz NOT NULL,
  updated_at      timestamptz NOT NULL
);
CREATE INDEX sprints_project_idx ON sprints (project_id);
-- At most one active sprint per project.
CREATE UNIQUE INDEX sprints_one_active_idx ON sprints (project_id) WHERE status = 'active';

CREATE TABLE todos (
  id           text PRIMARY KEY,
  project_id   text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  sprint_id    text REFERENCES sprints(id) ON DELETE RESTRICT,
  key          text NOT NULL,
  title        text NOT NULL,
  description  text NOT NULL DEFAULT '',
  type         text NOT NULL CHECK (type IN ('story', 'task', 'bug')),
  status       text NOT NULL CHECK (status IN ('todo', 'in_progress', 'in_review', 'done')),
  priority     text NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  story_points integer,
  labels       text[] NOT NULL DEFAULT '{}',
  due_date     date,
  position     integer NOT NULL DEFAULT 0,
  created_at   timestamptz NOT NULL,
  updated_at   timestamptz NOT NULL,
  completed_at timestamptz,
  UNIQUE (project_id, key)
);
CREATE INDEX todos_list_idx ON todos (project_id, sprint_id, status, position);
CREATE INDEX todos_sprint_idx ON todos (sprint_id);
`,
  },
];

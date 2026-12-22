/**
 * Every SQL statement of the app. Functions take a `Queryable` so they run
 * either on the pool or inside a transaction. Rows come back as the record
 * types in ./records.ts, with timestamps as ISO strings (…sssZ) and dates as YYYY-MM-DD.
 */
import type { TodoPriority, TodoStatus, TodoType } from '../types/api.js';
import type { Queryable } from './client.js';
import type { ProjectRecord, SprintRecord, TodoRecord, UserRecord } from './records.js';

const ts = (col: string, as: string) => `to_char(${col} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS "${as}"`;
const day = (col: string, as: string) => `to_char(${col}, 'YYYY-MM-DD') AS "${as}"`;

const USER = `id, name, email, password_hash AS "passwordHash", ${ts('created_at', 'createdAt')}`;
const PROJECT = (p = '') =>
  `${p}id, ${p}user_id AS "userId", ${p}name, ${p}key, ${p}description, ${p}next_todo_number AS "nextTodoNumber", ` +
  `${p}next_sprint_number AS "nextSprintNumber", ${ts(`${p}created_at`, 'createdAt')}, ${ts(`${p}updated_at`, 'updatedAt')}`;
const SPRINT = (p = '') =>
  `${p}id, ${p}project_id AS "projectId", ${p}name, ${p}goal, ${day(`${p}start_date`, 'startDate')}, ${day(`${p}end_date`, 'endDate')}, ` +
  `${p}status, ${ts(`${p}started_at`, 'startedAt')}, ${ts(`${p}completed_at`, 'completedAt')}, ` +
  `${p}completed_stats AS "completedStats", ${p}summary, ${ts(`${p}created_at`, 'createdAt')}, ${ts(`${p}updated_at`, 'updatedAt')}`;
const TODO = (p = '') =>
  `${p}id, ${p}project_id AS "projectId", ${p}sprint_id AS "sprintId", ${p}key, ${p}title, ${p}description, ${p}type, ` +
  `${p}status, ${p}priority, ${p}story_points AS "storyPoints", ${p}labels, ${day(`${p}due_date`, 'dueDate')}, ` +
  `${p}position AS "order", ${ts(`${p}created_at`, 'createdAt')}, ${ts(`${p}updated_at`, 'updatedAt')}, ${ts(`${p}completed_at`, 'completedAt')}`;


/** Same order as the in-memory sort it replaces: position, then creation time. */
const BY_ORDER = 'position, created_at';

const one = <T>(rows: T[]): T | undefined => rows[0];
const json = (v: unknown) => (v == null ? null : JSON.stringify(v));

// ───────────── Users ─────────────

export const users = {
  byId: async (q: Queryable, id: string) => one(await q.query<UserRecord>(`SELECT ${USER} FROM users WHERE id = $1`, [id])),
  byEmail: async (q: Queryable, email: string) =>
    one(await q.query<UserRecord>(`SELECT ${USER} FROM users WHERE email = $1`, [email])),
  insert: async (q: Queryable, u: UserRecord) => {
    await q.query('INSERT INTO users (id, name, email, password_hash, created_at) VALUES ($1, $2, $3, $4, $5)', [
      u.id,
      u.name,
      u.email,
      u.passwordHash,
      u.createdAt,
    ]);
  },
};

// ───────────── Projects ─────────────

export const projects = {
  /** The user's projects, most recently updated first. */
  listOfUser: (q: Queryable, userId: string) =>
    q.query<ProjectRecord>(`SELECT ${PROJECT()} FROM projects WHERE user_id = $1 ORDER BY updated_at DESC`, [userId]),
  byIdForUser: async (q: Queryable, userId: string, id: string) =>
    one(await q.query<ProjectRecord>(`SELECT ${PROJECT()} FROM projects WHERE id = $1 AND user_id = $2`, [id, userId])),
  /** Same as byIdForUser, and locks the row until the transaction ends: serializes writes to one project. */
  lockForUser: async (q: Queryable, userId: string, id: string) =>
    one(await q.query<ProjectRecord>(`SELECT ${PROJECT()} FROM projects WHERE id = $1 AND user_id = $2 FOR UPDATE`, [id, userId])),
  keyTaken: async (q: Queryable, userId: string, key: string, exceptId?: string) =>
    (
      await q.query('SELECT 1 FROM projects WHERE user_id = $1 AND key = $2 AND id <> $3 LIMIT 1', [userId, key, exceptId ?? ''])
    ).length > 0,
  insert: async (q: Queryable, p: ProjectRecord) => {
    await q.query(
      `INSERT INTO projects (id, user_id, name, key, description, next_todo_number, next_sprint_number, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [p.id, p.userId, p.name, p.key, p.description, p.nextTodoNumber, p.nextSprintNumber, p.createdAt, p.updatedAt],
    );
  },
  update: async (q: Queryable, p: ProjectRecord) => {
    await q.query(
      `UPDATE projects SET name = $2, key = $3, description = $4, next_todo_number = $5, next_sprint_number = $6, updated_at = $7
       WHERE id = $1`,
      [p.id, p.name, p.key, p.description, p.nextTodoNumber, p.nextSprintNumber, p.updatedAt],
    );
  },
  touch: async (q: Queryable, id: string, at: string) => {
    await q.query('UPDATE projects SET updated_at = $2 WHERE id = $1', [id, at]);
  },
  /** Deletes the project with its todos and sprints (todos first: they reference sprints). */
  delete: async (q: Queryable, id: string) => {
    await q.query('DELETE FROM todos WHERE project_id = $1', [id]);
    await q.query('DELETE FROM projects WHERE id = $1', [id]);
  },
  /** Counts for the project list, in one query per project. */
  stats: async (q: Queryable, projectId: string) =>
    one(
      await q.query<{ backlogCount: number; totalTodos: number; activeId: string | null; activeName: string | null }>(
        `SELECT
           (SELECT count(*)::int FROM todos WHERE project_id = $1 AND sprint_id IS NULL) AS "backlogCount",
           (SELECT count(*)::int FROM todos WHERE project_id = $1) AS "totalTodos",
           s.id AS "activeId", s.name AS "activeName"
         FROM (SELECT 1) x LEFT JOIN sprints s ON s.project_id = $1 AND s.status = 'active'`,
        [projectId],
      ),
    )!,
};

// ───────────── Sprints ─────────────

export const sprints = {
  ofProject: (q: Queryable, projectId: string) =>
    q.query<SprintRecord>(`SELECT ${SPRINT()} FROM sprints WHERE project_id = $1`, [projectId]),
  inProject: async (q: Queryable, projectId: string, id: string) =>
    one(await q.query<SprintRecord>(`SELECT ${SPRINT()} FROM sprints WHERE id = $1 AND project_id = $2`, [id, projectId])),
  byId: async (q: Queryable, id: string) => one(await q.query<SprintRecord>(`SELECT ${SPRINT()} FROM sprints WHERE id = $1`, [id])),
  /** The sprint and its project, only if the project belongs to the user. */
  byIdForUser: async (q: Queryable, userId: string, id: string, lock = false) => {
    const row = one(
      await q.query<{ sprintId: string; projectId: string }>(
        `SELECT s.id AS "sprintId", p.id AS "projectId" FROM sprints s JOIN projects p ON p.id = s.project_id
         WHERE s.id = $1 AND p.user_id = $2`,
        [id, userId],
      ),
    );
    if (!row) return undefined;
    const project = lock ? await projects.lockForUser(q, userId, row.projectId) : await projects.byIdForUser(q, userId, row.projectId);
    const sprint = await sprints.byId(q, row.sprintId);
    return project && sprint ? { sprint, project } : undefined;
  },
  active: async (q: Queryable, projectId: string) =>
    one(await q.query<SprintRecord>(`SELECT ${SPRINT()} FROM sprints WHERE project_id = $1 AND status = 'active'`, [projectId])),
  insert: async (q: Queryable, s: SprintRecord) => {
    await q.query(
      `INSERT INTO sprints (id, project_id, name, goal, start_date, end_date, status, started_at, completed_at,
         completed_stats, summary, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11::jsonb, $12, $13)`,
      [
        s.id,
        s.projectId,
        s.name,
        s.goal,
        s.startDate,
        s.endDate,
        s.status,
        s.startedAt,
        s.completedAt,
        json(s.completedStats),
        json(s.summary),
        s.createdAt,
        s.updatedAt,
      ],
    );
  },
  update: async (q: Queryable, s: SprintRecord) => {
    await q.query(
      `UPDATE sprints SET name = $2, goal = $3, start_date = $4, end_date = $5, status = $6, started_at = $7,
         completed_at = $8, completed_stats = $9::jsonb, summary = $10::jsonb, updated_at = $11
       WHERE id = $1`,
      [s.id, s.name, s.goal, s.startDate, s.endDate, s.status, s.startedAt, s.completedAt, json(s.completedStats), json(s.summary), s.updatedAt],
    );
  },
  delete: async (q: Queryable, id: string) => {
    await q.query('DELETE FROM sprints WHERE id = $1', [id]);
  },
};

// ───────────── Todos ─────────────

export interface TodoFilters {
  /** A sprint id, or null for the backlog. Undefined = every todo of the project. */
  sprintId?: string | null;
  status?: TodoStatus;
  priority?: TodoPriority;
  type?: TodoType;
  /** Case-insensitive match on key, title, description or any label. */
  search?: string;
}

export const todos = {
  byId: async (q: Queryable, id: string) => one(await q.query<TodoRecord>(`SELECT ${TODO()} FROM todos WHERE id = $1`, [id])),
  /** The todo and its project, only if the project belongs to the user. */
  byIdForUser: async (q: Queryable, userId: string, id: string, lock = false) => {
    const row = one(
      await q.query<{ projectId: string }>(
        `SELECT p.id AS "projectId" FROM todos t JOIN projects p ON p.id = t.project_id WHERE t.id = $1 AND p.user_id = $2`,
        [id, userId],
      ),
    );
    if (!row) return undefined;
    const project = lock ? await projects.lockForUser(q, userId, row.projectId) : await projects.byIdForUser(q, userId, row.projectId);
    const todo = await todos.byId(q, id);
    return project && todo ? { todo, project } : undefined;
  },
  inProject: async (q: Queryable, projectId: string, id: string) =>
    one(await q.query<TodoRecord>(`SELECT ${TODO()} FROM todos WHERE id = $1 AND project_id = $2`, [id, projectId])),
  search: (q: Queryable, projectId: string, f: TodoFilters) => {
    const where = ['project_id = $1'];
    const params: unknown[] = [projectId];
    const add = (sql: string, value: unknown) => {
      params.push(value);
      where.push(sql.replaceAll('?', `$${params.length}`));
    };
    if (f.sprintId === null) where.push('sprint_id IS NULL');
    else if (f.sprintId !== undefined) add('sprint_id = ?', f.sprintId);
    if (f.status) add('status = ?', f.status);
    if (f.priority) add('priority = ?', f.priority);
    if (f.type) add('type = ?', f.type);
    if (f.search) {
      add(
        `(strpos(lower(key), ?) > 0 OR strpos(lower(title), ?) > 0 OR strpos(lower(description), ?) > 0
          OR EXISTS (SELECT 1 FROM unnest(labels) l WHERE strpos(lower(l), ?) > 0))`,
        f.search.toLowerCase(),
      );
    }
    return q.query<TodoRecord>(`SELECT ${TODO()} FROM todos WHERE ${where.join(' AND ')} ORDER BY ${BY_ORDER}`, params);
  },
  /**
   * One ordered list: the backlog of a project (any status), or one status column of a sprint.
   * `exceptId` leaves one todo out (the one being moved).
   */
  list: (q: Queryable, where: Pick<TodoRecord, 'projectId' | 'sprintId' | 'status'>, exceptId?: string) =>
    where.sprintId === null
      ? q.query<TodoRecord>(
          `SELECT ${TODO()} FROM todos WHERE project_id = $1 AND sprint_id IS NULL AND id <> $2 ORDER BY ${BY_ORDER}`,
          [where.projectId, exceptId ?? ''],
        )
      : q.query<TodoRecord>(
          `SELECT ${TODO()} FROM todos WHERE project_id = $1 AND sprint_id = $2 AND status = $3 AND id <> $4 ORDER BY ${BY_ORDER}`,
          [where.projectId, where.sprintId, where.status, exceptId ?? ''],
        ),
  ofSprint: (q: Queryable, sprintId: string) =>
    q.query<TodoRecord>(`SELECT ${TODO()} FROM todos WHERE sprint_id = $1 ORDER BY ${BY_ORDER}`, [sprintId]),
  backlog: (q: Queryable, projectId: string) =>
    q.query<TodoRecord>(`SELECT ${TODO()} FROM todos WHERE project_id = $1 AND sprint_id IS NULL ORDER BY ${BY_ORDER}`, [projectId]),
  insert: async (q: Queryable, t: TodoRecord) => {
    await q.query(
      `INSERT INTO todos (id, project_id, sprint_id, key, title, description, type, status, priority, story_points,
         labels, due_date, position, created_at, updated_at, completed_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
      [
        t.id,
        t.projectId,
        t.sprintId,
        t.key,
        t.title,
        t.description,
        t.type,
        t.status,
        t.priority,
        t.storyPoints,
        t.labels,
        t.dueDate,
        t.order,
        t.createdAt,
        t.updatedAt,
        t.completedAt,
      ],
    );
  },
  update: async (q: Queryable, t: TodoRecord) => {
    await q.query(
      `UPDATE todos SET sprint_id = $2, title = $3, description = $4, type = $5, status = $6, priority = $7,
         story_points = $8, labels = $9, due_date = $10, position = $11, updated_at = $12, completed_at = $13
       WHERE id = $1`,
      [t.id, t.sprintId, t.title, t.description, t.type, t.status, t.priority, t.storyPoints, t.labels, t.dueDate, t.order, t.updatedAt, t.completedAt],
    );
  },
  /** Writes only `position` for each todo of a renumbered list. */
  savePositions: async (q: Queryable, list: TodoRecord[]) => {
    if (!list.length) return;
    await q.query(
      `UPDATE todos SET position = v.position FROM unnest($1::text[], $2::int[]) AS v(id, position) WHERE todos.id = v.id`,
      [list.map((t) => t.id), list.map((t) => t.order)],
    );
  },
  delete: async (q: Queryable, id: string) => {
    await q.query('DELETE FROM todos WHERE id = $1', [id]);
  },
};


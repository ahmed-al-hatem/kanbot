/**
 * Domain logic shared by the routes: ownership checks, ordering, sprint stats
 * and serializers (record → API shape). Functions that touch the database take
 * a `Queryable` (the pool, or a transaction) as their first argument.
 */
import type { Queryable } from '../db/client.js';
import type { ProjectRecord, SprintRecord, TodoRecord, UserRecord } from '../db/records.js';
import { projects, sprints, todos } from '../db/repo.js';
import { conflict, notFound } from '../lib/errors.js';
import {
  TODO_STATUSES,
  type Project,
  type ProjectWithStats,
  type Sprint,
  type SprintStats,
  type Todo,
  type TodoStatus,
  type User,
} from '../types/api.js';

export const now = () => new Date().toISOString();
export const today = () => new Date().toISOString().slice(0, 10);
export const addDays = (date: string, days: number) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

// ───────────── Ownership lookups (404 for other users' data, never 403) ─────────────
// `lock` takes a row lock on the project until the transaction ends, so two
// writes to the same project (todo numbers, list positions) never interleave.

export async function getProject(q: Queryable, userId: string, projectId: string, lock = false): Promise<ProjectRecord> {
  const project = lock ? await projects.lockForUser(q, userId, projectId) : await projects.byIdForUser(q, userId, projectId);
  if (!project) throw notFound('Project');
  return project;
}

export async function getSprint(
  q: Queryable,
  userId: string,
  sprintId: string,
  lock = false,
): Promise<{ sprint: SprintRecord; project: ProjectRecord }> {
  const found = await sprints.byIdForUser(q, userId, sprintId, lock);
  if (!found) throw notFound('Sprint');
  return found;
}

export async function getTodo(
  q: Queryable,
  userId: string,
  todoId: string,
  lock = false,
): Promise<{ todo: TodoRecord; project: ProjectRecord }> {
  const found = await todos.byIdForUser(q, userId, todoId, lock);
  if (!found) throw notFound('Todo');
  return found;
}

/** A sprint id coming from a request body: must belong to the project and not be completed. */
export async function assertOpenSprint(q: Queryable, projectId: string, sprintId: string | null | undefined, field = 'sprintId') {
  if (sprintId == null) return;
  const sprint = await sprints.inProject(q, projectId, sprintId);
  if (!sprint) throw Object.assign(notFound('Sprint'), { details: [{ path: field, message: 'Sprint not found' }] });
  if (sprint.status === 'completed') throw conflict('You cannot add todos to a completed sprint.');
}

/** Todos of a completed sprint keep their status and sprint (they are history). */
export async function assertMovable(q: Queryable, todo: TodoRecord) {
  const sprint = todo.sprintId ? await sprints.byId(q, todo.sprintId) : undefined;
  if (sprint?.status === 'completed') throw conflict(`${todo.key} belongs to a completed sprint and cannot be moved.`);
}

// ───────────── Ordering ─────────────
// A "list" is the backlog of a project (status ignored), or one status column of one sprint.

export const listOf = (q: Queryable, where: Pick<TodoRecord, 'projectId' | 'sprintId' | 'status'>, exceptId?: string) =>
  todos.list(q, where, exceptId);

export const byOrder = (a: TodoRecord, b: TodoRecord) => a.order - b.order || a.createdAt.localeCompare(b.createdAt);

/** Rewrites `order` as 0..n-1 following the array order (in memory; save with todos.savePositions). */
export function renumber(list: TodoRecord[]) {
  list.forEach((t, i) => (t.order = i));
}

/** Renumbers a list and saves the new positions. */
export async function renumberList(q: Queryable, where: Pick<TodoRecord, 'projectId' | 'sprintId' | 'status'>) {
  const list = await listOf(q, where);
  renumber(list);
  await todos.savePositions(q, list);
}

export async function nextOrder(q: Queryable, where: Pick<TodoRecord, 'projectId' | 'sprintId' | 'status'>): Promise<number> {
  const list = await listOf(q, where);
  return list.length ? list[list.length - 1]!.order + 1 : 0;
}

/** Sets status and keeps completedAt in sync. */
export function applyStatus(todo: TodoRecord, status: TodoStatus) {
  if (todo.status !== 'done' && status === 'done') todo.completedAt = now();
  if (status !== 'done') todo.completedAt = null;
  todo.status = status;
}

/**
 * Moves a todo to (sprintId, status) at `position`, renumbering both lists, and saves it.
 * Run inside a transaction that holds the project lock.
 */
export async function moveTodo(
  q: Queryable,
  todo: TodoRecord,
  target: { sprintId: string | null; status: TodoStatus; position: number },
) {
  const from = await listOf(q, todo, todo.id);
  renumber(from);
  await todos.savePositions(q, from);
  todo.sprintId = target.sprintId;
  applyStatus(todo, target.status);
  const to = await listOf(q, todo, todo.id);
  const position = Math.max(0, Math.min(target.position, to.length));
  to.splice(position, 0, todo);
  renumber(to);
  todo.updatedAt = now();
  await todos.savePositions(
    q,
    to.filter((t) => t !== todo),
  );
  await todos.update(q, todo);
}

// ───────────── Sprint stats ─────────────

export function statsFor(list: TodoRecord[]): SprintStats {
  const byStatus = Object.fromEntries(TODO_STATUSES.map((s) => [s, 0])) as Record<TodoStatus, number>;
  let totalPoints = 0;
  let donePoints = 0;
  for (const t of list) {
    byStatus[t.status]++;
    totalPoints += t.storyPoints ?? 0;
    if (t.status === 'done') donePoints += t.storyPoints ?? 0;
  }
  return { totalTodos: list.length, doneTodos: byStatus.done, totalPoints, donePoints, byStatus };
}

export const todosOfSprint = (q: Queryable, sprintId: string) => todos.ofSprint(q, sprintId);

export const activeSprintOf = (q: Queryable, projectId: string) => sprints.active(q, projectId);

const STATUS_RANK = { active: 0, planned: 1, completed: 2 } as const;
export function sortSprints(list: SprintRecord[]): SprintRecord[] {
  return [...list].sort((a, b) => {
    const rank = STATUS_RANK[a.status] - STATUS_RANK[b.status];
    if (rank) return rank;
    if (a.status === 'completed') return (b.completedAt ?? '').localeCompare(a.completedAt ?? '');
    return a.createdAt.localeCompare(b.createdAt);
  });
}

// ───────────── Serializers ─────────────

export const toUser = (u: UserRecord): User => ({ id: u.id, name: u.name, email: u.email, createdAt: u.createdAt });

export const toProject = (p: ProjectRecord): Project => ({
  id: p.id,
  name: p.name,
  key: p.key,
  description: p.description,
  createdAt: p.createdAt,
  updatedAt: p.updatedAt,
});

export async function toProjectWithStats(q: Queryable, p: ProjectRecord): Promise<ProjectWithStats> {
  const s = await projects.stats(q, p.id);
  return {
    ...toProject(p),
    stats: {
      backlogCount: s.backlogCount,
      totalTodos: s.totalTodos,
      activeSprint: s.activeId && s.activeName !== null ? { id: s.activeId, name: s.activeName } : null,
    },
  };
}

export const toTodo = (t: TodoRecord): Todo => ({ ...t, labels: [...t.labels] });

export async function toSprint(q: Queryable, s: SprintRecord): Promise<Sprint> {
  return {
    id: s.id,
    projectId: s.projectId,
    name: s.name,
    goal: s.goal,
    startDate: s.startDate,
    endDate: s.endDate,
    status: s.status,
    startedAt: s.startedAt,
    completedAt: s.completedAt,
    completedStats: s.completedStats,
    summary: s.summary,
    stats: statsFor(await todosOfSprint(q, s.id)),
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
  };
}

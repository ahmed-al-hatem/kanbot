import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { db, type Queryable } from '../db/client.js';
import type { ProjectRecord, TodoRecord } from '../db/records.js';
import { projects, todos as todosRepo } from '../db/repo.js';
import { currentUser } from '../middleware/auth.js';
import { parse } from '../middleware/validate.js';
import {
  applyStatus,
  assertMovable,
  assertOpenSprint,
  byOrder,
  getProject,
  getTodo,
  moveTodo,
  nextOrder,
  now,
  renumberList,
  toTodo,
} from '../services/board.service.js';
import type { BulkCreateTodosResponse, TodoListResponse } from '../types/api.js';
import { TODO_STATUSES } from '../types/api.js';
import { createTodoSchema, priority, status, todoType, updateTodoSchema } from './schemas.js';

/** Mounted at /api. */
export const todosRouter = Router();

type CreateInput = z.infer<typeof createTodoSchema>;

/**
 * Inserts a todo at the end of its list and takes the project's next todo number.
 * Run inside a transaction that holds the project lock; save the project afterwards.
 */
async function insertTodo(q: Queryable, project: ProjectRecord, input: CreateInput): Promise<TodoRecord> {
  const todo: TodoRecord = {
    id: randomUUID(),
    projectId: project.id,
    sprintId: input.sprintId,
    key: `${project.key}-${project.nextTodoNumber++}`,
    title: input.title,
    description: input.description,
    type: input.type,
    status: 'todo',
    priority: input.priority,
    storyPoints: input.storyPoints,
    labels: input.labels,
    dueDate: input.dueDate,
    order: 0,
    createdAt: now(),
    updatedAt: now(),
    completedAt: null,
  };
  applyStatus(todo, input.status);
  todo.order = await nextOrder(q, todo);
  await todosRepo.insert(q, todo);
  return todo;
}

const STATUS_RANK = Object.fromEntries(TODO_STATUSES.map((s, i) => [s, i])) as Record<string, number>;

const listQuery = z.object({
  sprintId: z.string().optional(),
  status: status.optional(),
  priority: priority.optional(),
  type: todoType.optional(),
  search: z.string().trim().max(100).optional(),
});

todosRouter.get('/projects/:projectId/todos', async (req, res) => {
  const project = await getProject(db, currentUser(req).id, req.params.projectId);
  const q = parse(listQuery, req.query);
  const found = await todosRepo.search(db, project.id, {
    sprintId: q.sprintId === undefined ? undefined : q.sprintId === 'backlog' ? null : q.sprintId,
    status: q.status,
    priority: q.priority,
    type: q.type,
    search: q.search || undefined,
  });
  // Grouped by sprint (backlog first), then by board column, then by position.
  const todos = found.sort((a, b) =>
      a.sprintId === b.sprintId
        ? (a.sprintId === null ? 0 : STATUS_RANK[a.status]! - STATUS_RANK[b.status]!) || byOrder(a, b)
        : (a.sprintId ?? '').localeCompare(b.sprintId ?? ''),
    );
  res.json({ todos: todos.map(toTodo) } satisfies TodoListResponse);
});

todosRouter.post('/projects/:projectId/todos', async (req, res) => {
  const body = parse(createTodoSchema, req.body);
  const todo = await db.transaction(async (q) => {
    const project = await getProject(q, currentUser(req).id, req.params.projectId, true);
    await assertOpenSprint(q, project.id, body.sprintId);
    const t = await insertTodo(q, project, body);
    project.updatedAt = now();
    await projects.update(q, project);
    return t;
  });
  res.status(201).json({ todo: toTodo(todo) });
});

todosRouter.post('/projects/:projectId/todos/bulk', async (req, res) => {
  const body = parse(z.object({ todos: z.array(createTodoSchema).min(1).max(50) }), req.body);
  const todos = await db.transaction(async (q) => {
    const project = await getProject(q, currentUser(req).id, req.params.projectId, true);
    for (const [i, t] of body.todos.entries()) await assertOpenSprint(q, project.id, t.sprintId, `todos.${i}.sprintId`);
    const created: TodoRecord[] = [];
    // One by one so nextOrder sees the previous ones.
    for (const input of body.todos) created.push(await insertTodo(q, project, input));
    project.updatedAt = now();
    await projects.update(q, project);
    return created;
  });
  res.status(201).json({ todos: todos.map(toTodo) } satisfies BulkCreateTodosResponse);
});

todosRouter.get('/todos/:todoId', async (req, res) => {
  const { todo } = await getTodo(db, currentUser(req).id, req.params.todoId);
  res.json({ todo: toTodo(todo) });
});

todosRouter.patch('/todos/:todoId', async (req, res) => {
  const { sprintId, status: newStatus, ...fields } = parse(updateTodoSchema, req.body);
  const todo = await db.transaction(async (q) => {
    const { todo, project } = await getTodo(q, currentUser(req).id, req.params.todoId, true);
    const sprintChanges = sprintId !== undefined && sprintId !== todo.sprintId;
    if (sprintChanges || (newStatus && newStatus !== todo.status)) await assertMovable(q, todo);
    if (sprintChanges) await assertOpenSprint(q, project.id, sprintId);

    Object.assign(todo, fields, { updatedAt: now() });
    const targetSprint = sprintId === undefined ? todo.sprintId : sprintId;
    const targetStatus = newStatus ?? todo.status;
    const listChanges = targetSprint !== todo.sprintId || (targetSprint !== null && targetStatus !== todo.status);
    if (listChanges) {
      // Moving to another list: append at the end of it.
      await moveTodo(q, todo, { sprintId: targetSprint, status: targetStatus, position: Number.MAX_SAFE_INTEGER });
    } else {
      applyStatus(todo, targetStatus); // backlog todos can change status without moving
      await todosRepo.update(q, todo);
    }
    await projects.touch(q, project.id, now());
    return todo;
  });
  res.json({ todo: toTodo(todo) });
});

todosRouter.post('/todos/:todoId/move', async (req, res) => {
  const body = parse(
    z.object({
      sprintId: z.string().nullable().optional(),
      status: status.optional(),
      position: z.number().int().min(0, 'Position must be 0 or more'),
    }),
    req.body,
  );
  const todo = await db.transaction(async (q) => {
    const { todo, project } = await getTodo(q, currentUser(req).id, req.params.todoId, true);
    await assertMovable(q, todo);
    const sprintId = body.sprintId === undefined ? todo.sprintId : body.sprintId;
    if (sprintId !== todo.sprintId) await assertOpenSprint(q, project.id, sprintId);
    await moveTodo(q, todo, { sprintId, status: body.status ?? todo.status, position: body.position });
    await projects.touch(q, project.id, now());
    return todo;
  });
  res.json({ todo: toTodo(todo) });
});

todosRouter.delete('/todos/:todoId', async (req, res) => {
  await db.transaction(async (q) => {
    const { todo } = await getTodo(q, currentUser(req).id, req.params.todoId, true);
    await todosRepo.delete(q, todo.id);
    await renumberList(q, todo);
  });
  res.status(204).end();
});

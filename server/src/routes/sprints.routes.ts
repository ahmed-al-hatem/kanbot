import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/client.js';
import type { SprintRecord } from '../db/records.js';
import { projects, sprints as sprintsRepo, todos as todosRepo } from '../db/repo.js';
import { badRequest, conflict } from '../lib/errors.js';
import { currentUser } from '../middleware/auth.js';
import { parse } from '../middleware/validate.js';
import {
  activeSprintOf,
  addDays,
  getProject,
  getSprint,
  moveTodo,
  now,
  renumberList,
  sortSprints,
  statsFor,
  today,
  todosOfSprint,
  toSprint,
  toTodo,
} from '../services/board.service.js';
import { TODO_STATUSES, type SprintBoardResponse, type SprintListResponse, type Todo, type TodoStatus } from '../types/api.js';
import { dateOnly } from './schemas.js';

/** Mounted at /api. */
export const sprintsRouter = Router();

const fields = {
  name: z.string().trim().min(1, 'Name is required').max(80),
  goal: z.string().trim().max(300),
  startDate: dateOnly.nullable(),
  endDate: dateOnly.nullable(),
};

function assertDates(startDate: string | null | undefined, endDate: string | null | undefined) {
  if (startDate && endDate && endDate < startDate) throw badRequest('End date must be on or after the start date', 'endDate');
}

sprintsRouter.get('/projects/:projectId/sprints', async (req, res) => {
  const project = await getProject(db, currentUser(req).id, req.params.projectId);
  const sprints = sortSprints(await sprintsRepo.ofProject(db, project.id));
  res.json({ sprints: await Promise.all(sprints.map((s) => toSprint(db, s))) } satisfies SprintListResponse);
});

sprintsRouter.post('/projects/:projectId/sprints', async (req, res) => {
  const body = parse(
    z.object({
      name: fields.name.optional(),
      goal: fields.goal.default(''),
      startDate: fields.startDate.default(null),
      endDate: fields.endDate.default(null),
      todoIds: z.array(z.string()).max(100).default([]),
    }),
    req.body,
  );
  assertDates(body.startDate, body.endDate);

  const sprint = await db.transaction(async (q) => {
    const project = await getProject(q, currentUser(req).id, req.params.projectId, true);
    const todos = [];
    for (const [i, id] of body.todoIds.entries()) {
      const todo = await todosRepo.inProject(q, project.id, id);
      if (!todo) throw badRequest('Todo not found', `todoIds.${i}`);
      if (todo.sprintId !== null) throw badRequest(`${todo.key} is not in the backlog`, `todoIds.${i}`);
      todos.push(todo);
    }
    const s: SprintRecord = {
      id: randomUUID(),
      projectId: project.id,
      name: body.name ?? `Sprint ${project.nextSprintNumber}`,
      goal: body.goal,
      startDate: body.startDate,
      endDate: body.endDate,
      status: 'planned',
      startedAt: null,
      completedAt: null,
      completedStats: null,
      summary: null,
      createdAt: now(),
      updatedAt: now(),
    };
    project.nextSprintNumber++;
    project.updatedAt = now();
    await projects.update(q, project);
    await sprintsRepo.insert(q, s);
    for (const todo of todos) await moveTodo(q, todo, { sprintId: s.id, status: todo.status, position: Number.MAX_SAFE_INTEGER });
    return s;
  });
  res.status(201).json({ sprint: await toSprint(db, sprint) });
});

sprintsRouter.get('/sprints/:sprintId', async (req, res) => {
  const { sprint } = await getSprint(db, currentUser(req).id, req.params.sprintId);
  res.json({ sprint: await toSprint(db, sprint) });
});

/** The board: the sprint plus its todos grouped by status column. */
sprintsRouter.get('/sprints/:sprintId/todos', async (req, res) => {
  const { sprint } = await getSprint(db, currentUser(req).id, req.params.sprintId);
  const columns = Object.fromEntries(TODO_STATUSES.map((s) => [s, [] as Todo[]])) as Record<TodoStatus, Todo[]>;
  for (const todo of await todosOfSprint(db, sprint.id)) columns[todo.status].push(toTodo(todo));
  res.json({ sprint: await toSprint(db, sprint), columns } satisfies SprintBoardResponse);
});

sprintsRouter.patch('/sprints/:sprintId', async (req, res) => {
  const body = parse(z.object(fields).partial(), req.body);
  const sprint = await db.transaction(async (q) => {
    const { sprint, project } = await getSprint(q, currentUser(req).id, req.params.sprintId, true);
    assertDates(body.startDate === undefined ? sprint.startDate : body.startDate, body.endDate === undefined ? sprint.endDate : body.endDate);
    Object.assign(sprint, body, { updatedAt: now() });
    await sprintsRepo.update(q, sprint);
    await projects.touch(q, project.id, now());
    return sprint;
  });
  res.json({ sprint: await toSprint(db, sprint) });
});

/** Only planned sprints can be deleted; their todos go back to the end of the backlog. */
sprintsRouter.delete('/sprints/:sprintId', async (req, res) => {
  await db.transaction(async (q) => {
    const { sprint } = await getSprint(q, currentUser(req).id, req.params.sprintId, true);
    if (sprint.status !== 'planned') throw conflict('Only planned sprints can be deleted.');
    for (const todo of await todosOfSprint(q, sprint.id)) {
      await moveTodo(q, todo, { sprintId: null, status: todo.status, position: Number.MAX_SAFE_INTEGER });
    }
    await sprintsRepo.delete(q, sprint.id);
  });
  res.status(204).end();
});

sprintsRouter.post('/sprints/:sprintId/start', async (req, res) => {
  const body = parse(z.object({ startDate: dateOnly.optional(), endDate: dateOnly.optional() }), req.body ?? {});
  const sprint = await db.transaction(async (q) => {
    const { sprint, project } = await getSprint(q, currentUser(req).id, req.params.sprintId, true);
    if (sprint.status !== 'planned') throw conflict('Only planned sprints can be started.');
    const active = await activeSprintOf(q, project.id);
    if (active) throw conflict(`"${active.name}" is still active. Complete it before starting another sprint.`);
    const startDate = body.startDate ?? sprint.startDate ?? today();
    const endDate = body.endDate ?? (sprint.endDate && sprint.endDate >= startDate ? sprint.endDate : addDays(startDate, 14));
    assertDates(startDate, endDate);
    Object.assign(sprint, { status: 'active', startDate, endDate, startedAt: now(), updatedAt: now() });
    await sprintsRepo.update(q, sprint);
    await projects.touch(q, project.id, now());
    return sprint;
  });
  res.json({ sprint: await toSprint(db, sprint) });
});

sprintsRouter.post('/sprints/:sprintId/complete', async (req, res) => {
  const body = parse(z.object({ moveUnfinishedTo: z.string().min(1).default('backlog') }), req.body ?? {});
  const sprint = await db.transaction(async (q) => {
    const { sprint, project } = await getSprint(q, currentUser(req).id, req.params.sprintId, true);
    if (sprint.status !== 'active') throw conflict('Only the active sprint can be completed.');

    let target: string | null = null;
    if (body.moveUnfinishedTo !== 'backlog') {
      const next = await sprintsRepo.inProject(q, project.id, body.moveUnfinishedTo);
      if (!next || next.status !== 'planned') throw badRequest('Choose the backlog or a planned sprint', 'moveUnfinishedTo');
      target = next.id;
    }

    const todos = await todosOfSprint(q, sprint.id);
    const unfinished = todos.filter((t) => t.status !== 'done');
    sprint.completedStats = { ...statsFor(todos), carriedOver: unfinished.length };
    for (const todo of unfinished) await moveTodo(q, todo, { sprintId: target, status: todo.status, position: Number.MAX_SAFE_INTEGER });
    await renumberList(q, { projectId: project.id, sprintId: sprint.id, status: 'done' });
    Object.assign(sprint, { status: 'completed', completedAt: now(), updatedAt: now() });
    await sprintsRepo.update(q, sprint);
    await projects.touch(q, project.id, now());
    return sprint;
  });
  res.json({ sprint: await toSprint(db, sprint) });
});

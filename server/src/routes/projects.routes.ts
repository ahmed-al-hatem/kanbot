import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { db, type Queryable } from '../db/client.js';
import type { ProjectRecord } from '../db/records.js';
import { projects } from '../db/repo.js';
import { conflict } from '../lib/errors.js';
import { currentUser } from '../middleware/auth.js';
import { parse } from '../middleware/validate.js';
import { getProject, now, toProjectWithStats } from '../services/board.service.js';

export const projectsRouter = Router();

const keySchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{2,6}$/, 'Key must be 2–6 letters');

const createSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80),
  key: keySchema.optional(),
  description: z.string().trim().max(500).default(''),
});

const updateSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80),
  key: keySchema,
  description: z.string().trim().max(500),
}).partial();

/** "Mobile App Redesign" → "MAR", "Kanbot" → "KAN". */
function keyFromName(name: string): string {
  const words = name.toUpperCase().replace(/[^A-Z ]/g, ' ').split(/\s+/).filter(Boolean);
  const key = words.length > 1 ? words.map((w) => w[0]).join('').slice(0, 4) : (words[0] ?? '').slice(0, 3);
  return key.length >= 2 ? key : 'PRJ';
}

async function assertUniqueKey(q: Queryable, userId: string, key: string, exceptId?: string) {
  if (await projects.keyTaken(q, userId, key, exceptId)) {
    throw Object.assign(conflict(`You already have a project with the key "${key}".`), {
      details: [{ path: 'key', message: 'This key is already used by another project' }],
    });
  }
}

projectsRouter.get('/', async (req, res) => {
  const user = currentUser(req);
  const list = await projects.listOfUser(db, user.id);
  res.json({ projects: await Promise.all(list.map((p) => toProjectWithStats(db, p))) });
});

projectsRouter.post('/', async (req, res) => {
  const user = currentUser(req);
  const body = parse(createSchema, req.body);
  let key = body.key ?? keyFromName(body.name);
  if (!body.key) {
    // If the generated key is taken, try KANA, KANB, ...
    const base = key;
    for (let i = 0; await projects.keyTaken(db, user.id, key); i++) {
      key = (base + String.fromCharCode(65 + i)).slice(0, 6);
    }
  }
  await assertUniqueKey(db, user.id, key);
  const project: ProjectRecord = {
    id: randomUUID(),
    userId: user.id,
    name: body.name,
    key,
    description: body.description,
    nextTodoNumber: 1,
    nextSprintNumber: 1,
    createdAt: now(),
    updatedAt: now(),
  };
  await projects.insert(db, project);
  res.status(201).json({ project: await toProjectWithStats(db, project) });
});

projectsRouter.get('/:projectId', async (req, res) => {
  const project = await getProject(db, currentUser(req).id, req.params.projectId);
  res.json({ project: await toProjectWithStats(db, project) });
});

projectsRouter.patch('/:projectId', async (req, res) => {
  const user = currentUser(req);
  const body = parse(updateSchema, req.body);
  const project = await db.transaction(async (q) => {
    const p = await getProject(q, user.id, req.params.projectId, true);
    if (body.key) await assertUniqueKey(q, user.id, body.key, p.id);
    Object.assign(p, body, { updatedAt: now() });
    // Note: existing todo keys keep their old prefix — keys never change.
    await projects.update(q, p);
    return p;
  });
  res.json({ project: await toProjectWithStats(db, project) });
});

projectsRouter.delete('/:projectId', async (req, res) => {
  await db.transaction(async (q) => {
    const project = await getProject(q, currentUser(req).id, req.params.projectId, true);
    await projects.delete(q, project.id);
  });
  res.status(204).end();
});

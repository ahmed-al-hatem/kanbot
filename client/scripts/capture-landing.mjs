/**
 * Takes the landing page's product screenshots from the real app (src/features/landing/shots):
 * five screens × English / Arabic × light / dark × desktop / phone, as WebP.
 *
 *   npm run dev          (terminal 1, with VITE_FEATURE_AR=true in .env)
 *   npm run shots        (terminal 2; Playwright's Chromium must be installed)
 *
 * No API is needed: every request is answered here with sample data (the design canvas's project,
 * in the language of the screenshot), at a fixed date, so a new run gives the same pictures. Run
 * it again after a visible change to the board, the AI dialogs, the drawer or Sprints.
 */
/* global document, Image -- inside page.evaluate() */
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const APP = process.env.APP_URL ?? 'http://localhost:5173';
const OUT = fileURLToPath(new URL('../src/features/landing/shots/', import.meta.url));
const NOW = new Date('2026-10-29T10:00:00');
const CREATED = '2026-10-01T09:00:00.000Z';
const PROJECT = 'p1';

const COPY = {
  en: {
    user: 'Sara Ahmed',
    project: 'Kanbot App',
    description: 'Frontend for the Kanbot sprint board.',
    sprint: (n) => `Sprint ${n}`,
    goals: {
      1: 'Project foundations',
      2: 'A working four-column board',
      3: 'Users can sign up, log in and manage their first board',
      4: 'Ship the user profile page',
    },
    todos: {
      21: 'Password reset email',
      24: 'Empty state for board',
      25: 'Validate signup form',
      27: 'Session expires too early',
      18: 'Drag & drop between columns',
      19: 'Sprint progress bar',
      15: 'Login page UI',
      16: 'Fix avatar upload crash',
      11: 'Project setup & routing',
      12: 'Register page UI',
      13: 'Auth API integration',
      14: 'Sidebar navigation',
      31: 'Dark mode toggle',
      32: 'Keyboard shortcuts for board',
      33: 'Filter board by label',
      34: 'Crash when sprint has no todos',
      35: 'Due date reminders',
      36: 'Export sprint report',
      37: 'Improve loading skeletons',
    },
    shipped: [
      'Board columns',
      'Todo cards',
      'Todo details dialog',
      'Move todos with the keyboard',
      'Create todos on the board',
      'Backlog list',
      'Reorder the backlog',
      'Start sprint dialog',
      'Priority and type icons',
      'Fix column counts after a move',
      'Board loading skeleton',
    ],
    prompt: 'User profile page with avatar upload, editable name and email.',
    drafts: [
      'Profile page layout',
      'Avatar upload with preview',
      'Edit name & email form',
      'Show API validation errors',
      'Profile page loading skeleton',
    ],
    planGoal: 'Fix the top-priority bugs and polish the board experience.',
    reasoning:
      'Picked the high-priority bug first (KAN-34), then the medium todos that improve the board. One low-priority todo stays in the backlog: it does not fit in 13 points. Keep some room for bugs found during the sprint.',
    chat: [
      'Break down “User profile page” into todos for the backlog.',
      'Here is a first split:\n\n- **Profile page layout** · 5 pts\n- **Avatar upload** · 5 pts\n- **Edit name & email** · 3 pts\n- **Profile API errors** · 2 pts\n\nUse **Create todos** to review and add them.',
      'How is Sprint 3 going?',
      'Sprint 3 is **38% done**. 5 points are waiting in In Review. Reviewing those today keeps the sprint on track.',
    ],
    summary:
      '### Highlights\n\n- The four columns and the todo cards shipped.\n- Velocity up from 24 to 30 points vs Sprint 1.\n- All high-priority bugs closed.\n\n### Not finished\n\n- KAN-22 Board filters (2 points) moved to the backlog.\n\n### Suggestions\n\n- Split stories larger than 5 points before planning.\n- Keep about 10% buffer for bugs.',
  },
  ar: {
    user: 'سارة أحمد',
    project: 'تطبيق Kanbot',
    description: 'واجهة لوحة السبرنت Kanbot.',
    sprint: (n) => `سبرنت ${n}`,
    goals: {
      1: 'أساسيات المشروع',
      2: 'لوحة تعمل بأربعة أعمدة',
      3: 'يستطيع المستخدم التسجيل والدخول وإدارة لوحته الأولى',
      4: 'إطلاق صفحة الملف الشخصي',
    },
    todos: {
      21: 'بريد إعادة تعيين كلمة المرور',
      24: 'حالة فارغة للوحة',
      25: 'التحقق من نموذج التسجيل',
      27: 'الجلسة تنتهي مبكرًا جدًا',
      18: 'السحب والإفلات بين الأعمدة',
      19: 'شريط تقدّم السبرنت',
      15: 'واجهة صفحة تسجيل الدخول',
      16: 'إصلاح تعطّل رفع الصورة الشخصية',
      11: 'إعداد المشروع والتوجيه',
      12: 'واجهة صفحة التسجيل',
      13: 'ربط واجهة المصادقة البرمجية',
      14: 'التنقل في الشريط الجانبي',
      31: 'زر الوضع الداكن',
      32: 'اختصارات لوحة المفاتيح للوحة',
      33: 'تصفية اللوحة حسب الوسم',
      34: 'تعطّل عندما يخلو السبرنت من البنود',
      35: 'تذكيرات تاريخ الاستحقاق',
      36: 'تصدير تقرير السبرنت',
      37: 'تحسين هياكل التحميل',
    },
    shipped: [
      'أعمدة اللوحة',
      'بطاقات البنود',
      'نافذة تفاصيل البند',
      'نقل البنود بلوحة المفاتيح',
      'إنشاء البنود من اللوحة',
      'صفحة قائمة الانتظار',
      'إعادة ترتيب قائمة الانتظار',
      'نافذة بدء السبرنت',
      'أيقونات الأولوية والنوع',
      'إصلاح عدد البنود بعد النقل',
      'هيكل تحميل اللوحة',
    ],
    prompt: 'صفحة الملف الشخصي مع رفع الصورة وتعديل الاسم والبريد.',
    drafts: [
      'تخطيط صفحة الملف الشخصي',
      'رفع الصورة الشخصية مع معاينة',
      'نموذج تعديل الاسم والبريد',
      'عرض أخطاء التحقق من الواجهة البرمجية',
      'هيكل تحميل صفحة الملف الشخصي',
    ],
    planGoal: 'إصلاح الأخطاء الأعلى أولوية وتحسين تجربة اللوحة.',
    reasoning:
      'اخترت الخلل عالي الأولوية أولًا (KAN-34)، ثم البنود المتوسطة التي تحسّن اللوحة. يبقى بند منخفض الأولوية في قائمة الانتظار لأنه لا يتّسع في 13 نقطة. اترك متّسعًا للأخطاء المكتشفة أثناء السبرنت.',
    chat: [
      'قسّم «صفحة الملف الشخصي» إلى بنود لقائمة الانتظار.',
      'هذا تقسيم أولي:\n\n- **تخطيط صفحة الملف الشخصي** · 5 نقاط\n- **رفع الصورة الشخصية** · 5 نقاط\n- **تعديل الاسم والبريد** · 3 نقاط\n- **أخطاء واجهة الملف الشخصي** · نقطتان\n\nاستخدم **إنشاء بنود** لمراجعتها وإضافتها.',
      'كيف يسير سبرنت 3؟',
      'سبرنت 3 منجز بنسبة **38%**. 5 نقاط بانتظار المراجعة. مراجعتها اليوم تُبقي السبرنت على المسار.',
    ],
    summary:
      '### أبرز النقاط\n\n- تم تسليم الأعمدة الأربعة وبطاقات البنود.\n- ارتفعت السرعة من 24 إلى 30 نقطة مقارنةً بسبرنت 1.\n- أُغلقت جميع الأخطاء عالية الأولوية.\n\n### لم يُنجز\n\n- نُقل KAN-22 «مرشحات اللوحة» (نقطتان) إلى قائمة الانتظار.\n\n### اقتراحات\n\n- قسّم القصص الأكبر من 5 نقاط قبل التخطيط.\n- احتفظ بهامش 10% تقريبًا للأخطاء.',
  },
};

/** number → [type, priority, points] */
const BOARD = {
  todo: { 21: 'story medium 3', 24: 'task low 1', 25: 'task high 2', 27: 'bug high 2' },
  in_progress: { 18: 'story high 5', 19: 'task medium 3' },
  in_review: { 15: 'story medium 3', 16: 'bug high 2' },
  done: { 11: 'task medium 3', 12: 'story medium 3', 13: 'story high 5', 14: 'task low 2' },
};
const BACKLOG = {
  34: 'bug high 1',
  33: 'task medium 2',
  35: 'story medium 3',
  37: 'task medium 2',
  31: 'story low 3',
  32: 'story low 2',
  36: 'task low 2',
};
const PLANNED = ['34', '33', '35', '37', '31', '32'];
const DRAFTS = ['story medium 5', 'story high 5', 'story medium 3', 'task medium 2', 'task low 1'];

const sum = (todos) => todos.reduce((total, todo) => total + todo.storyPoints, 0);

function buildData(copy) {
  const todoOf = (spec, number, order, status, sprintId) => {
    const [type, priority, points] = spec.split(' ');
    return {
      id: `t${number}`,
      projectId: PROJECT,
      sprintId,
      key: `KAN-${number}`,
      title: copy.todos[number],
      description: '',
      type,
      status,
      priority,
      storyPoints: Number(points),
      labels: [],
      dueDate: number === '18' ? '2026-10-30' : null,
      order,
      createdAt: CREATED,
      updatedAt: CREATED,
      completedAt: status === 'done' ? CREATED : null,
    };
  };
  const columns = Object.fromEntries(
    Object.entries(BOARD).map(([status, todos]) => [
      status,
      Object.entries(todos).map(([number, spec], i) => todoOf(spec, number, i, status, 's3')),
    ]),
  );
  const backlog = Object.entries(BACKLOG).map(([number, spec], i) =>
    todoOf(spec, number, i, 'todo', null),
  );
  const boardTodos = Object.values(columns).flat();

  const stats = (total, done, totalPoints, donePoints, byStatus) => ({
    totalTodos: total,
    doneTodos: done,
    totalPoints,
    donePoints,
    byStatus: byStatus ?? { todo: total - done, in_progress: 0, in_review: 0, done },
  });
  const sprint = (n, status, startDate, endDate, numbers, extra = {}) => ({
    id: `s${n}`,
    projectId: PROJECT,
    name: copy.sprint(n),
    goal: copy.goals[n],
    startDate,
    endDate,
    status,
    startedAt: status === 'planned' ? null : `${startDate}T09:00:00.000Z`,
    completedAt: status === 'completed' ? `${endDate}T15:00:00.000Z` : null,
    completedStats: null,
    summary: null,
    stats: numbers,
    createdAt: CREATED,
    updatedAt: CREATED,
    ...extra,
  });
  const active = sprint(
    3,
    'active',
    '2026-10-20',
    '2026-11-02',
    stats(
      boardTodos.length,
      columns.done.length,
      sum(boardTodos),
      sum(columns.done),
      Object.fromEntries(Object.entries(columns).map(([status, list]) => [status, list.length])),
    ),
  );
  const second = stats(12, 11, 32, 30);
  const first = stats(11, 9, 30, 24);
  const sprints = [
    active,
    sprint(4, 'planned', '2026-11-03', '2026-11-16', stats(3, 0, 13, 0)),
    sprint(2, 'completed', '2026-10-06', '2026-10-19', second, {
      completedStats: { ...second, carriedOver: 1 },
      summary: { content: copy.summary, source: 'ai', generatedAt: '2026-10-19T15:05:00.000Z' },
    }),
    sprint(1, 'completed', '2026-09-22', '2026-10-05', first, {
      completedStats: { ...first, carriedOver: 2 },
    }),
  ];
  const project = {
    id: PROJECT,
    name: copy.project,
    key: 'KAN',
    description: copy.description,
    createdAt: CREATED,
    updatedAt: CREATED,
    stats: {
      backlogCount: backlog.length,
      totalTodos: backlog.length + boardTodos.length,
      activeSprint: { id: 's3', name: active.name },
    },
  };
  // Sprint 2's eleven done todos, listed under its summary.
  const shipped = copy.shipped.map((title, i) => ({
    ...columns.done[0],
    id: `s2-${i}`,
    sprintId: 's2',
    key: `KAN-${i + 1}`,
    title,
    order: i,
  }));
  return { columns, shipped, backlog, boardTodos, sprints, project };
}

/** The API, answered from the sample data. An unknown path fails loudly instead of showing an error. */
async function mockApi(page, copy) {
  const { columns, shipped, backlog, boardTodos, sprints, project } = buildData(copy);
  const all = [...backlog, ...boardTodos];
  await page.route(
    (url) => url.pathname.startsWith('/api/'),
    async (route) => {
      const url = new URL(route.request().url());
      const path = url.pathname.slice('/api'.length);
      const sprintId = /^\/sprints\/(s\d)/.exec(path)?.[1];
      const body = {
        '/auth/me': {
          user: { id: 'u1', name: copy.user, email: 'sara@example.com', createdAt: CREATED },
        },
        '/health': { status: 'ok', version: '1.0.0', time: NOW.toISOString() },
        '/projects': { projects: [project] },
        [`/projects/${PROJECT}`]: { project },
        [`/projects/${PROJECT}/sprints`]: { sprints },
        [`/projects/${PROJECT}/todos`]: {
          todos: url.searchParams.get('sprintId') === 'backlog' ? backlog : all,
        },
        '/ai/status': { mode: 'ai', model: 'sample' },
        [`/projects/${PROJECT}/ai/generate-todos`]: {
          source: 'ai',
          todos: copy.drafts.map((title, i) => {
            const [type, priority, points] = DRAFTS[i].split(' ');
            return { title, description: '', type, priority, storyPoints: Number(points) };
          }),
        },
        [`/projects/${PROJECT}/ai/plan-sprint`]: {
          source: 'ai',
          goal: copy.planGoal,
          todoIds: PLANNED.map((number) => `t${number}`),
          totalPoints: 13,
          reasoning: copy.reasoning,
        },
        ...(sprintId && {
          [`/sprints/${sprintId}`]: { sprint: sprints.find((s) => s.id === sprintId) },
          [`/sprints/${sprintId}/todos`]: {
            sprint: sprints.find((s) => s.id === sprintId),
            columns:
              sprintId === 's3'
                ? columns
                : {
                    todo: [],
                    in_progress: [],
                    in_review: [],
                    done: sprintId === 's2' ? shipped : [],
                  },
          },
        }),
      }[path];
      if (!body) throw new Error(`No sample answer for ${path}`);
      await route.fulfill({ json: body });
    },
  );
}

/** Opens the drawer or a dialog through the app's own store: the buttons' places differ between the sizes. */
async function openAssistant(page, call, request) {
  await page.evaluate(
    async ([name, argument]) => {
      const { useAssistant } = await import('/src/stores/assistant.ts');
      useAssistant.getState()[name](argument);
    },
    [call, request],
  );
}

/** The drawer with its conversation, once the lazy Markdown renderer has formatted the answers. */
async function openChat(page) {
  await openAssistant(page, 'setOpen', true);
  await page.getByRole('dialog').locator('strong').last().waitFor();
}

const SCREENS = {
  hero: async (page) => {
    await page.goto(`${APP}/projects/${PROJECT}/board`);
    await page.getByText('KAN-11').waitFor();
    // The phone shows the board itself; on desktop the assistant is open beside it.
    if (page.viewportSize().width > 640) await openChat(page);
  },
  chat: async (page) => {
    // Shorter on a phone, so the whole drawer is in the picture.
    if (page.viewportSize().width <= 640) await page.setViewportSize({ width: 390, height: 560 });
    await page.goto(`${APP}/projects/${PROJECT}/board`);
    await page.getByText('KAN-11').waitFor();
    await openChat(page);
  },
  generate: async (page, copy) => {
    await page.goto(`${APP}/projects/${PROJECT}/backlog`);
    await page.getByText('KAN-34').first().waitFor();
    await openAssistant(page, 'openDialog', {
      kind: 'generate',
      projectId: PROJECT,
      prompt: copy.prompt,
    });
    const dialog = page.getByRole('dialog');
    await dialog.locator('form button[type=submit], button:has-text("Generate")').first().click();
    await dialog.locator(`input[value="${copy.drafts[4]}"]`).waitFor();
  },
  plan: async (page) => {
    await page.goto(`${APP}/projects/${PROJECT}/backlog`);
    await page.getByText('KAN-34').first().waitFor();
    await openAssistant(page, 'openDialog', { kind: 'plan', projectId: PROJECT });
    const dialog = page.getByRole('dialog');
    await dialog.locator('input').first().fill('13');
    await dialog.locator('button[type=submit]').first().click();
    await dialog.getByText('KAN-37').first().waitFor({ state: 'attached' });
  },
  summary: async (page) => {
    await page.goto(`${APP}/projects/${PROJECT}/sprints/s2`);
    const summary = page.getByText('KAN-22').first();
    await summary.waitFor();
    // On a phone the list of sprints comes first: show the summary itself.
    if (page.viewportSize().width <= 640) {
      await page.evaluate(() => {
        const heading = [...document.querySelectorAll('h3')].find((h) => h.closest('section'));
        heading?.closest('section')?.scrollIntoView({ block: 'start' });
      });
    }
  },
};

/** What each picture shows of the screen: `x` is where the interesting part is, mirrored in Arabic. */
const CLIPS = {
  hero: { x: 0, y: 0, width: 1440, height: 900 },
  generate: { x: 132, y: 60, width: 1176, height: 780 },
  plan: { x: 132, y: 60, width: 1176, height: 780 },
  chat: { x: 264, y: 0, width: 1176, height: 780 },
  summary: { x: 264, y: 0, width: 1176, height: 780 },
};
const SIZES = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 },
};

function clipOf(name, size, locale) {
  if (size === 'mobile') return { x: 0, y: 0, width: 390, height: name === 'hero' ? 720 : 560 };
  const clip = CLIPS[name];
  return locale === 'ar' ? { ...clip, x: 1440 - clip.width - clip.x } : clip;
}

/** Chromium writes PNG or JPEG only, but its canvas encodes WebP: no image library needed. */
async function toWebp(encoder, png) {
  const base64 = await encoder.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext('2d').drawImage(image, 0, 0);
    return canvas.toDataURL('image/webp', 0.86).split(',')[1];
  }, png.toString('base64'));
  return Buffer.from(base64, 'base64');
}

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const encoder = await browser.newPage();
const only = process.argv[2];
try {
  for (const [locale, copy] of Object.entries(COPY)) {
    for (const theme of ['light', 'dark']) {
      for (const [size, options] of Object.entries(SIZES)) {
        const context = await browser.newContext({
          ...options,
          locale: 'en-US',
          reducedMotion: 'reduce',
        });
        const chat = copy.chat.map((content, i) => ({
          id: `m${i}`,
          role: i % 2 === 0 ? 'user' : 'assistant',
          content,
          createdAt: NOW.toISOString(),
        }));
        await context.addInitScript(
          (entries) => {
            for (const [key, value] of entries) localStorage.setItem(key, JSON.stringify(value));
          },
          [
            ['kanbot.token', { state: { token: 'sample' }, version: 0 }],
            ['kanbot.locale', { state: { locale }, version: 0 }],
            ['kanbot.theme', { state: { theme, source: 'user' }, version: 1 }],
            ['kanbot.chats', { state: { chats: { [PROJECT]: chat } }, version: 1 }],
          ],
        );
        const page = await context.newPage();
        await page.clock.setFixedTime(NOW);
        await mockApi(page, copy);
        for (const [name, open] of Object.entries(SCREENS)) {
          if (only && only !== name) continue;
          await page.setViewportSize(options.viewport);
          await open(page, copy);
          await page.evaluate(() => document.fonts.ready);
          // No focus ring or caret in the pictures.
          await page.addStyleTag({
            content:
              ':focus, :focus-visible { outline: none !important; box-shadow: none !important; } ' +
              'textarea:focus { border-color: var(--border-input) !important; }',
          });
          await page.waitForTimeout(400);
          const png = await page.screenshot({ clip: clipOf(name, size, locale), caret: 'hide' });
          const file = `${name}-${size}-${locale}-${theme}.webp`;
          const webp = await toWebp(encoder, png);
          writeFileSync(`${OUT}${file}`, webp);
          console.log(`${file}  ${Math.round(webp.length / 1024)} KB`);
        }
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}

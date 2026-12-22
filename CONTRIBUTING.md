# Contributing to Kanbot

Thank you for helping. Kanbot is an open-source sprint board with an AI assistant, in English with an optional
Arabic interface. Bug reports, ideas and pull requests are all welcome.

<div dir="rtl">

**بالعربية باختصار:** يسعدنا إسهامك. افتح Issue للمشكلة أو الفكرة (بالعربية أو الإنجليزية) واكتب الخطوات وما توقعته وما حدث. للكود: أنشئ فرعًا من `dev`، واتبع قواعد [CLAUDE.md](CLAUDE.md)، وتأكد أن `npm run lint && npm run typecheck && npm test -- --run && npm run build` تنجح داخل `client/`، ثم افتح Pull Request إلى `dev`. أي نص جديد في الواجهة يُكتب في `en.ts` و`ar.ts` معًا. أي تعديل في `server/` يحتاج Issue وموافقة مسبقة. الثغرات الأمنية لا تُنشر في Issue: راجع [SECURITY.md](SECURITY.md).

</div>

## Reporting a problem

Open an [issue](https://github.com/ahmed-al-hatem/kanbot/issues/new), in English or Arabic. Please include:

- what you did, step by step (the page, and the project, sprint or todo if it matters);
- what you expected and what happened (a screenshot helps);
- the language and theme, and your browser and device.

If the problem is with an AI answer, say which tool you used (chat, Generate todos, Plan sprint or the summary) and
whether the app showed the **Mock AI** badge. Data on the live app resets on every server restart, so a todo that
"disappeared" there is expected; see [Deployment](client/README.md#12-deployment).

Accessibility barriers are bugs too: see [ACCESSIBILITY.md](ACCESSIBILITY.md).

Security problems are the exception: do not open a public issue; follow [SECURITY.md](SECURITY.md).

## Suggesting a feature

Open an issue describing who it helps and an example of how it would be used. For large changes, please wait for a
reply before writing code, so the work fits the requirements in [docs/](docs/REQUIREMENTS.en.md) and the decisions in
[client/README.md § Decisions](client/README.md#8-decisions).

## Sending a pull request

1. **Set up** (Node.js 24, npm): fork the repository, then
   ```bash
   git clone https://github.com/<you>/kanbot.git && cd kanbot
   git switch dev
   cd server && npm install && cp .env.example .env && npm run seed && npm run dev   # terminal 1
   cd client && npm install && npm run dev                                           # terminal 2
   ```
2. **Branch from `dev`**: `git switch -c fix/short-description` (`feat/`, `fix/`, `docs/`, `chore/`, `refactor/`, `test/`).
3. **Follow the project rules** in [CLAUDE.md](CLAUDE.md). The important ones:
   - **`server/` is the API contract.** Open an issue and wait for the maintainer's agreement before changing it.
     `client/src/types/api.ts` is a copy of `server/src/types/api.ts` and is never edited by hand;
   - server data lives only in TanStack Query, UI state in Zustand, and `fetch` only in `client/src/api/`;
   - no hex colours outside `client/src/styles/tokens.css`, and logical CSS properties only;
   - no user-visible text in components: every string goes in `client/src/i18n/messages/`, in **both** `en.ts`
     and `ar.ts`, with Arabic terms from [docs/I18N-GLOSSARY.md](docs/I18N-GLOSSARY.md). English behaviour must not
     change because of Arabic;
   - every view has loading, empty and error states, every change gives feedback, and every icon-only button has an
     `aria-label`;
   - tests next to new logic, and a Playwright spec in `client/e2e/` for a new flow.
4. **Check** before you push, from `client/`:
   ```bash
   npm run lint && npm run typecheck && npm test -- --run && npm run build
   npm run e2e   # for UI changes; run `npx playwright install chromium` once first
   ```
   After a visible change to the board, the AI dialogs, the drawer or Sprints, run `npm run shots` (with
   `npm run dev` running) to retake the screenshots used in the README and on the landing page.
5. **Update the docs** when behaviour or status changes: [client/README.md](client/README.md) §7 Progress, §8 Decisions
   and §11 Known issues.
6. **Commit** with [Conventional Commits](https://www.conventionalcommits.org/): `fix(board): keep focus after a keyboard move`.
7. **Open the pull request into `dev`** (not `main`): what changes for the user, how you tested it, and screenshots
   for UI changes (light and dark, and Arabic when the layout is affected). CI runs lint, typecheck, unit tests, the
   build and the Playwright tests in both languages.

The maintainer reviews every pull request and merges it into `dev`. Releases go from `dev` to `main`. A change in
`client/` deploys the app to https://kanbot.ahmadhatem.dev and a change in `server/` deploys the API, once it reaches
`main`.

Using a coding agent? [CLAUDE.md](CLAUDE.md) is written for it.

## Licence of contributions

By contributing, you agree that your contribution is released under the [MIT License](LICENSE) of this project.

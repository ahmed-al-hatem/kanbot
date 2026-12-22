<p align="center">
  <a href="https://kanbot.ahmadhatem.dev"><img src="design/logo/kanbot-icon.svg" alt="Kanbot logo" width="96" height="96"></a>
</p>

<h1 align="center">Kanbot</h1>

<p align="center">
  <strong>Your sprint board with an AI teammate.</strong><br>
  Backlog · Sprints · Board · AI assistant
</p>

<p align="center">
  <a href="https://github.com/ahmed-al-hatem/kanbot/actions/workflows/client.yml"><img src="https://github.com/ahmed-al-hatem/kanbot/actions/workflows/client.yml/badge.svg?branch=main" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License: MIT"></a>
  <a href="https://kanbot.ahmadhatem.dev"><img src="https://img.shields.io/badge/live-kanbot.ahmadhatem.dev-4F46E5.svg" alt="Live app"></a>
  <img src="https://img.shields.io/badge/React%2019-TypeScript-3178C6.svg" alt="React 19 and TypeScript">
  <img src="https://img.shields.io/badge/UI-English%20%7C%20Arabic%20(RTL)-E1B549.svg" alt="English and Arabic">
  <a href="ACCESSIBILITY.md"><img src="https://img.shields.io/badge/a11y-WCAG%202.1%20AA%20checked-2E9E6A.svg" alt="Accessibility: checked against WCAG 2.1 AA"></a>
</p>

<p align="center">
  <a href="https://kanbot.ahmadhatem.dev"><b>Open the app</b></a> ·
  <a href="client/README.md">Documentation</a> ·
  <a href="CONTRIBUTING.md">Contributing</a> ·
  <a href="https://github.com/ahmed-al-hatem/kanbot/issues/new">Report a problem</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="client/src/features/landing/shots/hero-desktop-en-dark.webp">
    <img src="client/src/features/landing/shots/hero-desktop-en-light.webp" alt="The Kanbot board for Sprint 3: To Do, In Progress and In Review columns with story, task and bug cards, and the Kanbot Assistant open beside it with a chat about the sprint" width="100%">
  </picture>
</p>

Kanbot is a personal todo app built around agile sprints. Ideas go into a **backlog**, you plan them into a
**sprint**, and you move them across a four-column **board** until they are done. An **AI assistant** works beside
you: it drafts todos from a short description, plans a sprint within your capacity and summarises a finished sprint.
Nothing the AI suggests is saved until you confirm it.

**Try it:** open <https://kanbot.ahmadhatem.dev> and log in with `demo@kanbot.dev` / `password123`.
The demo data resets on every server restart.

<div dir="rtl">

**بالعربية:** Kanbot تطبيق مهام شخصي مبني على السبرنتات: تضع أفكارك في قائمة الانتظار، وتخطط لها في سبرنت، وتنقلها على لوحة من أربعة أعمدة حتى تنتهي. وبجانبك مساعد ذكي يكتب البنود من وصف قصير، ويخطط السبرنت حسب طاقتك، ويلخّص السبرنت عند انتهائه، ولا يُحفظ شيء مما يقترحه حتى توافق عليه. الواجهة بالإنجليزية افتراضيًا، وفيها وضع عربي كامل من اليمين لليسار، ووضع فاتح وداكن. جرّبه على <a href="https://kanbot.ahmadhatem.dev">kanbot.ahmadhatem.dev</a> بالحساب التجريبي <code>demo@kanbot.dev</code> / <code>password123</code>.

</div>

## Contents

- [What you can do](#what-you-can-do)
- [The AI assistant](#the-ai-assistant)
- [Light and dark, English and Arabic](#light-and-dark-english-and-arabic)
- [Highlights](#highlights)
- [Quick start](#quick-start)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Documentation](#documentation)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [Security](#security)
- [Accessibility](#accessibility)
- [License](#license)

## What you can do

- **Projects:** a grid with search, create, edit and delete, and a project switcher in the sidebar.
- **Backlog:** active, planned and backlog groups; quick create; search and filters kept in the URL; reorder and
  move todos between sprints by drag and drop, by keyboard or from a menu, with Undo.
- **Sprints:** create, edit, start and complete a sprint. Unfinished todos go back to the backlog or into a planned
  sprint, and every finished sprint keeps its stats in the history.
- **Board:** To Do, In Progress, In Review and Done, with live progress, drag and drop, arrow keys, a ⋯ menu and a
  composer in each column.
- **Todo details:** every field of a todo (type, priority, story points, labels, due date, description) in one dialog.

## The AI assistant

The assistant lives in a drawer beside every page, keeps a chat per project, and has three tools. Every suggestion is
a draft you can edit, and nothing is saved until you confirm it.

<table>
  <tr>
    <td width="50%" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="client/src/features/landing/shots/generate-desktop-en-dark.webp">
        <img src="client/src/features/landing/shots/generate-desktop-en-light.webp" alt="The Generate todos dialog: five editable draft todos for a user profile page, each with a type, priority and story points">
      </picture>
      <p><b>Generate todos</b>: describe a feature and get editable drafts. Untick the ones you don't want, edit the rest, and add them to the backlog in one step.</p>
    </td>
    <td width="50%" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="client/src/features/landing/shots/plan-desktop-en-dark.webp">
        <img src="client/src/features/landing/shots/plan-desktop-en-light.webp" alt="The Plan sprint with AI dialog: a capacity of 13 points, a suggested sprint goal, six backlog todos picked for 13 of 13 points, and the AI's reasoning">
      </picture>
      <p><b>Plan sprint</b>: give a capacity in story points and an optional focus. The AI picks backlog todos that fit, suggests a goal and explains its choice.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="client/src/features/landing/shots/summary-desktop-en-dark.webp">
        <img src="client/src/features/landing/shots/summary-desktop-en-light.webp" alt="The Sprints page: the sprint history and Sprint 2's stats with its AI summary of highlights, unfinished work and suggestions">
      </picture>
      <p><b>Sprint summary</b>: a short report on a sprint with its highlights, what was left unfinished and suggestions for the next one.</p>
    </td>
    <td width="50%" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="client/src/features/landing/shots/chat-desktop-en-dark.webp">
        <img src="client/src/features/landing/shots/chat-desktop-en-light.webp" alt="The Kanbot Assistant drawer with a conversation that breaks a feature into todos and reports how the sprint is going">
      </picture>
      <p><b>Chat</b>: ask about your project in plain language. Answers are formatted Markdown, and todo keys in them link to the todo.</p>
    </td>
  </tr>
</table>

Without an AI key the server runs a free **mock mode** with canned answers, so the whole app works offline in
development.

## Light and dark, English and Arabic

The theme follows your system until you choose one. English is the default; an optional full Arabic interface, laid
out right to left, is one click away in the language switcher. The layout works from wide desktops down to 390px phones.

<table>
  <tr>
    <td width="50%" valign="top"><img src="client/src/features/landing/shots/plan-desktop-en-light.webp" alt="Plan sprint in the light theme"></td>
    <td width="50%" valign="top"><img src="client/src/features/landing/shots/plan-desktop-en-dark.webp" alt="Plan sprint in the dark theme"></td>
  </tr>
</table>

<table>
  <tr>
    <td width="70%" valign="top"><img src="client/src/features/landing/shots/hero-desktop-ar-light.webp" alt="The Kanbot board in Arabic, laid out right to left, with the assistant open on the left"></td>
    <td width="30%" valign="top"><img src="client/src/features/landing/shots/hero-mobile-ar-dark.webp" alt="The Kanbot board on a phone in Arabic, in the dark theme"></td>
  </tr>
</table>

## Highlights

- **Optimistic and safe:** moves show at once, run one at a time, and a failed move goes back with a message.
- **Keyboard first:** every drag has a keyboard and a menu alternative, plus shortcuts (`c`, `/`, `g b`, `g k`, `g s`, `?`).
- **No blank screens:** every view has loading, empty and error states, and every change gives feedback.
- **Accessible:** axe checks in end-to-end tests for both themes and both languages, and Lighthouse Accessibility
  100 on the main pages ([details](ACCESSIBILITY.md)).
- **Fast:** no request waterfalls, prefetch on hover and focus, lazy pages, and Lighthouse Performance 98 to 100 on desktop.
- **Tested:** unit and component tests with Vitest, Testing Library, MSW and axe; Playwright end-to-end tests in
  English and Arabic; all of it in GitHub Actions.

<details>
<summary><b>More details</b></summary>

- **Auth:** register, log in, stay signed in across reloads, return to the page you asked for, a session-expiry
  dialog, and log out that follows you across tabs.
- **AI extras:** example prompts per page, Copy on answers, *Improve this todo*, a starter backlog for new projects
  and *Ask AI to find it* on the 404 page.
- **Polish:** an Undo toast on moves, an offline banner with Retry now, overdue chips, swipeable board columns on
  phones, reduced motion, and error boundaries with a reload when a new version is out.
- **Security:** only the token is stored in the browser, AI Markdown is shown without raw HTML, and redirects after
  log in stay inside the app.
- **Landing page:** a public page at `/` with screenshots of the app and one click into the demo account.

The full list, with every requirement and how it is met, is in [client/README.md](client/README.md).

</details>

## Quick start

You need Node.js 24 (see `client/.nvmrc`; 22.22 or later also works) and npm.

```bash
git clone https://github.com/ahmed-al-hatem/kanbot.git
cd kanbot

# Terminal 1: the API on http://localhost:4000
cd server
npm install
cp .env.example .env   # the AI runs in free mock mode until you set AI_API_KEY
npm run seed           # demo account: demo@kanbot.dev / password123
npm run dev            # http://localhost:4000/api/health

# Terminal 2: the app on http://localhost:5173
cd client
npm install
npm run dev
```

Useful client scripts:

```bash
npm run lint        # ESLint + CSS rules
npm run typecheck   # TypeScript for the app, configs and e2e specs
npm test -- --run   # unit and component tests (Vitest)
npm run e2e         # Playwright in English and Arabic; run `npx playwright install chromium` once first
npm run build       # production build in dist/
npm run shots       # retake the screenshots used here and on the landing page
```

Every script is described in [client/README.md § Scripts](client/README.md#3-scripts).

## Tech stack

| Area | Tools |
|---|---|
| App | React 19, TypeScript (strict), Vite, React Router |
| State | TanStack Query for server data, Zustand for UI state |
| UI | CSS Modules with design tokens, Radix primitives, dnd-kit, react-hook-form + zod, react-markdown |
| i18n | Typed English and Arabic dictionaries with the browser's `Intl`, no library |
| API | Express 5, TypeScript, JWT auth, zod validation, rate limiting, an LLM or a mock AI |
| Quality | ESLint (with jsx-a11y), Prettier, Vitest, Testing Library, MSW, axe, Playwright, GitHub Actions |
| Hosting | Vercel (app), Render (API) |

Why each choice was made: [client/README.md § Tech stack](client/README.md#4-tech-stack-and-why).

## Project structure

```
client/      the React app
  src/       api/, hooks/, stores/, components/, features/, i18n/, styles/ …
  e2e/       Playwright specs, English and Arabic
  scripts/   screenshots, icon generation, CSS checks
server/      the Express API: auth, projects, backlog, sprints, board, AI (the API contract)
docs/        requirements, implementation and frontend plans (English and Arabic), i18n glossary
design/      DESIGN.md, the logo, and low-fidelity wireframes
```

The API contract, with every request and response type, is [`server/src/types/api.ts`](server/src/types/api.ts).
How the client is built: [client/README.md § Architecture](client/README.md#5-architecture).

## Documentation

| | English | العربية |
|---|---|---|
| The client: progress, decisions, testing, deployment | [client/README.md](client/README.md) | |
| Requirements and acceptance criteria | [REQUIREMENTS.en.md](docs/REQUIREMENTS.en.md) | [REQUIREMENTS.ar.md](docs/REQUIREMENTS.ar.md) |
| Implementation plan and API design | [IMPLEMENTATION-PLAN.en.md](docs/IMPLEMENTATION-PLAN.en.md) | [IMPLEMENTATION-PLAN.ar.md](docs/IMPLEMENTATION-PLAN.ar.md) |
| Frontend plan | [FRONTEND-PLAN.en.md](docs/FRONTEND-PLAN.en.md) | [FRONTEND-PLAN.ar.md](docs/FRONTEND-PLAN.ar.md) |
| Arabic terms | | [I18N-GLOSSARY.md](docs/I18N-GLOSSARY.md) |
| Design system: tokens, components, motion | [design/DESIGN.md](design/DESIGN.md) | |

## Deployment

| | URL | Host |
|---|---|---|
| App | <https://kanbot.ahmadhatem.dev> | Vercel, builds when `client/` changes |
| API | <https://kanbot-api.onrender.com/api> | Render free tier, builds when `server/` changes |

Vercel forwards `/api/*` to Render, so the browser talks to one origin. The API keeps its data in a JSON file, and
the free tier has no persistent disk, so the live data resets to the seed on every deploy or restart. Details:
[client/README.md § Deployment](client/README.md#12-deployment).

## Contributing

Bug reports, ideas and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first: work goes on a
branch from `dev`, and pull requests target `dev`.

## Security

Please do not report vulnerabilities in public issues. See [SECURITY.md](SECURITY.md).

## Accessibility

Kanbot aims for WCAG 2.1 AA. What is checked, what is known to be missing and how to report a barrier:
[ACCESSIBILITY.md](ACCESSIBILITY.md).

## License

Kanbot is released under the [MIT License](LICENSE).

# Accessibility

Kanbot should work for everyone: with a keyboard, with a screen reader, with zoom and high contrast, and without
motion. The target is [WCAG 2.1](https://www.w3.org/TR/WCAG21/) level **AA**, in English and in Arabic (right to
left), in the light and the dark theme.

## What Kanbot does

- **Structure:** landmarks, one `h1` per page, a skip link to the main content, and focus moved to the new page's
  heading after a navigation.
- **Keyboard:** every action works without a mouse. Every drag has a keyboard alternative and a ⋯ menu: ↑ / ↓ to
  reorder the backlog, ← → ↑ ↓ to move cards on the board (← and → follow the columns as drawn in Arabic).
  Shortcuts (`c`, `/`, `g b`, `g k`, `g s`) are listed with `?`, and are ignored while you type.
- **Focus:** a visible `:focus-visible` ring on every control. Dialogs trap focus, close with Esc and give focus back
  to where it was. Focus stays on a card after a keyboard move.
- **Screen readers:** labelled fields, an `aria-label` on every icon-only button, moves and other changes announced in
  a live region, toasts spoken by a `role="status"` region, and the AI chat as a `role="log"`. In Arabic, names and
  keys inside sentences are isolated so they are read in the right direction.
- **Colour:** priority and type are shown with an icon and text, never colour alone. Colours come from one set of
  design tokens checked for AA contrast in both themes.
- **Motion:** animations and stagger delays turn off with `prefers-reduced-motion`.
- **Layout:** usable from wide desktops down to 390px phones, without horizontal page scroll.
- **Errors:** form errors are shown under their field in words, and every view has a loading, empty and error state.

## How it is checked

- **Lint:** `eslint-plugin-jsx-a11y` runs on every change.
- **Unit and component tests:** `vitest-axe` on components and dialogs.
- **End-to-end tests:** `@axe-core/playwright` with WCAG 2.1 A and AA rules, colour contrast included, in the light and
  the dark theme and in English and Arabic: the landing page, log in, sign up, projects, backlog, Todo details, the
  AI drawer with a chat, the board, sprints (active and completed with a summary) and the 404 page. There are no
  violations on any of them, and CI runs these checks on every pull request.
- **Lighthouse:** Accessibility **100** on log in, projects, backlog, board and sprints, on desktop and mobile, in
  both themes.

Details are in [client/README.md § Testing & CI](client/README.md#10-testing--ci).

## Known limits

- Touch drag (a 200 ms long press) is checked by hand only; the automated tests drive mouse and keyboard moves.
- AI answers are not streamed: a slow answer shows a thinking indicator for up to 45 seconds, then a timeout with
  Try again.
- The rail's tooltips need Firefox 128 or later; older Firefox versions may read a label twice.
- Automated checks find only part of the problems. Kanbot has not yet had a full manual audit with screen readers such
  as NVDA, JAWS, VoiceOver or TalkBack.

The full list of known issues is in [client/README.md § Known issues](client/README.md#11-known-issues).

## Reporting a barrier

If something in Kanbot is hard or impossible to use for you, please
[open an issue](https://github.com/ahmed-al-hatem/kanbot/issues/new) in English or Arabic. Say what you were trying
to do, the page, and the browser, device and assistive technology you use (for example NVDA with Firefox, or
VoiceOver on iPhone). Accessibility problems are treated as bugs.

<div dir="rtl">

**بالعربية:** هدف Kanbot أن يعمل للجميع، بلوحة المفاتيح وقارئات الشاشة ومع تقليل الحركة، وفق مستوى AA من WCAG 2.1، بالعربية والإنجليزية وفي الوضعين الفاتح والداكن. كل سحب وإفلات له بديل بلوحة المفاتيح وبقائمة ⋯، والتطبيق يُفحص آليًا بـ axe في كل Pull Request. إذا واجهتك صعوبة في استخدامه، افتح [Issue](https://github.com/ahmed-al-hatem/kanbot/issues/new) واذكر ما حاولت فعله والصفحة والمتصفح والجهاز والتقنية المساعدة التي تستخدمها.

</div>

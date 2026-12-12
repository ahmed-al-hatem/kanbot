import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { DEMO_ACCOUNT } from '@/features/auth/demoAccount';
import { useSession } from '@/stores/session';
import { expectNoAxeViolations } from '@/test/axe';
import { switchToArabic } from '@/test/locale';
import { projectHandlers } from '@/test/projects';
import { preloadPages, renderApp, TEST_USER } from '@/test/renderApp';
import { apiUrl, server } from '@/test/server';

beforeAll(async () => {
  await preloadPages();
  await import('@/i18n/messages/ar');
}, 30_000);

// Section links change jsdom's real URL, which outlives the test (the page scrolls to its hash).
afterEach(() => {
  window.history.replaceState(null, '', '/');
});

const heading = () => screen.findByRole('heading', { level: 1 });

describe('landing page', () => {
  it('is what a signed-out visitor gets at /, and passes axe', async () => {
    const { container, router } = renderApp('/');

    expect(await heading()).toHaveTextContent('Your sprint board with an AI teammate.');
    expect(router.state.location.pathname).toBe('/');
    expect(document.title).toBe('Kanbot — Your sprint board with an AI teammate');
    await expectNoAxeViolations(container);
  });

  it('sends a signed-in user to Projects', async () => {
    useSession.setState({ token: 'test.jwt.token' });
    server.use(
      http.get(apiUrl('/auth/me'), () => HttpResponse.json({ user: TEST_USER })),
      ...projectHandlers(),
    );
    const { router } = renderApp('/');

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/projects');
    });
  });

  it('opens log in with the demo account filled in', async () => {
    const user = userEvent.setup();
    const { router } = renderApp('/');
    await heading();

    await user.click(screen.getByRole('link', { name: 'Log in to the demo' }));

    expect(await screen.findByRole('textbox', { name: 'Email' })).toHaveValue(DEMO_ACCOUNT.email);
    expect(screen.getByLabelText('Password')).toHaveValue(DEMO_ACCOUNT.password);
    expect(router.state.location.pathname).toBe('/login');
  });

  it('leaves the ordinary log in page empty', async () => {
    renderApp('/login');

    expect(await screen.findByRole('textbox', { name: 'Email' })).toHaveValue('');
    expect(screen.getByLabelText('Password')).toHaveValue('');
  });

  it('copies the demo details and says so', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await heading();

    await user.click(screen.getByRole('button', { name: /^Copy details/ }));

    expect(await screen.findByRole('button', { name: 'Copied' })).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toBe(
      `${DEMO_ACCOUNT.email}\n${DEMO_ACCOUNT.password}`,
    );
    expect(screen.getByTestId('live-polite')).toHaveTextContent('Demo email and password copied');
  });

  it('shows an error toast when copying fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('denied'));
    renderApp('/');
    await heading();

    await user.click(screen.getByRole('button', { name: 'Copy email' }));

    expect(await screen.findByText(/^Couldn't copy/)).toBeInTheDocument();
  });

  it('keeps one answer open at a time', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await heading();
    const free = screen.getByRole('button', { name: 'Is it free?' });
    const team = screen.getByRole('button', { name: 'Can I use it with a team?' });
    expect(free).toHaveAttribute('aria-expanded', 'true');

    await user.click(team);
    expect(team).toHaveAttribute('aria-expanded', 'true');
    expect(free).toHaveAttribute('aria-expanded', 'false');

    await user.click(team);
    expect(team).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes the menu with Escape and with a link', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await heading();
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(screen.getByRole('navigation', { name: 'Menu' })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    const open = screen.getByRole('button', { name: 'Open menu' });
    expect(open).toHaveFocus();

    await user.click(open);
    await user.click(
      within(screen.getByRole('navigation', { name: 'Menu' })).getByRole('link', { name: 'FAQ' }),
    );
    expect(screen.getByRole('button', { name: 'Open menu' })).toBeInTheDocument();
  });

  it('says nothing about Arabic when the flag is off', async () => {
    renderApp('/');
    await heading();

    expect(screen.queryByRole('button', { name: /العربية/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Is there Arabic?' })).not.toBeInTheDocument();
  });

  it('renders in Arabic and passes axe', async () => {
    await switchToArabic();
    const { container } = renderApp('/');

    expect(await heading()).toHaveTextContent('لوحة السبرنت الخاصة بك، مع زميل ذكاء اصطناعي.');
    expect(screen.getByRole('button', { name: 'هل توجد نسخة عربية؟' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /^English/ }).length).toBeGreaterThan(0);
    await expectNoAxeViolations(container);
  });
});

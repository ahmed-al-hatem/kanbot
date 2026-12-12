/**
 * The public demo account the server's seed always creates (README §12). Not a secret: the
 * landing page shows it to every visitor.
 */
export const DEMO_ACCOUNT = { email: 'demo@kanbot.dev', password: 'password123' };

const DEMO_PARAM = 'demo';

/** Log in with the demo account already filled in; the visitor still presses "Log in". */
export const DEMO_LOGIN_PATH = `/login?${DEMO_PARAM}=1`;

export function isDemoLogin(search: URLSearchParams): boolean {
  return search.has(DEMO_PARAM);
}

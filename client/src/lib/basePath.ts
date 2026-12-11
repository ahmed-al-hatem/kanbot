/**
 * The folder the app is served from, without the trailing slash: "/kanbot" in production
 * (`BASE_PATH` in vercel.json), "" in development and tests.
 */
export const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, '');

/**
 * The folder the app is served from, without the trailing slash: "" in production
 * (served at the root of kanbot.ahmadhatem.dev), in development and in tests; only a
 * build with `BASE_PATH` set gives a folder such as "/kanbot".
 */
export const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, '');

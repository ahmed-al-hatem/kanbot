import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import { AppLoading } from '@/app/AppLoading';
import { GuestRoute } from '@/features/auth/GuestRoute';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { RootErrorBoundary, RouteErrorBoundary } from '@/features/errors/RouteErrorBoundary';
import { BASE_PATH } from '@/lib/basePath';
import { NOT_FOUND_HANDLE } from '@/lib/routeHandle';
import { pageChunks } from '@/routeChunks';

/**
 * Dev-only design-system catalogue. `import.meta.env.DEV` is replaced by `false` in
 * `vite build`, so this branch and its lazy chunk are dropped from the production bundle.
 */
const devRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: '/__ui',
        lazy: async () => {
          const { UiPage } = await import('@/dev/UiPage');
          return { Component: UiPage };
        },
      },
    ]
  : [];

/**
 * Guest pages (the landing page at `/` included), then the private layout (plan §4, IMPLEMENTATION-PLAN §3.1): the guard, the
 * app shell, then Projects and the project pages. Every page is lazy-loaded (plan §5.4); the
 * guards are tiny and load with the app.
 *
 * Errors (plan §9.3): the pages under the shell share `RouteErrorBoundary`, so the sidebar
 * stays; anything above it (guest pages, the shell chunk) reaches `RootErrorBoundary`. The
 * catch-all renders the 404 page — in the shell when signed in, centered when signed out
 * (`ProtectedRoute` checks `NOT_FOUND_HANDLE`) — instead of redirecting (DESIGN §9).
 */
export const routes: RouteObject[] = [
  {
    // Shown while the first route chunk loads.
    hydrateFallbackElement: <AppLoading />,
    ErrorBoundary: RootErrorBoundary,
    children: [
      ...devRoutes,
      {
        Component: GuestRoute,
        children: [
          // The landing page; GuestRoute sends signed-in visitors on to Projects.
          {
            path: '/',
            lazy: async () => ({ Component: (await pageChunks.landing()).LandingPage }),
          },
          {
            path: '/login',
            lazy: async () => {
              const { LoginPage } = await import('@/features/auth/LoginPage');
              return { Component: LoginPage };
            },
          },
          {
            path: '/register',
            lazy: async () => {
              const { RegisterPage } = await import('@/features/auth/RegisterPage');
              return { Component: RegisterPage };
            },
          },
          {
            path: '/forgot-password',
            lazy: async () => {
              const { ForgotPasswordPage } = await import('@/features/auth/ForgotPasswordPage');
              return { Component: ForgotPasswordPage };
            },
          },
        ],
      },
      {
        Component: ProtectedRoute,
        children: [
          {
            lazy: async () => ({ Component: (await pageChunks.shell()).AppShell }),
            children: [
              {
                ErrorBoundary: RouteErrorBoundary,
                children: [
                  {
                    path: '/projects',
                    lazy: async () => ({ Component: (await pageChunks.projects()).ProjectsPage }),
                  },
                  {
                    path: '/projects/:projectId',
                    lazy: async () => ({ Component: (await pageChunks.project()).ProjectLayout }),
                    children: [
                      { index: true, element: <Navigate to="backlog" replace /> },
                      {
                        path: 'backlog',
                        lazy: async () => ({ Component: (await pageChunks.backlog()).BacklogPage }),
                      },
                      {
                        path: 'board',
                        lazy: async () => ({ Component: (await pageChunks.board()).BoardPage }),
                      },
                      {
                        path: 'sprints/:sprintId?',
                        lazy: async () => ({ Component: (await pageChunks.sprints()).SprintsPage }),
                      },
                    ],
                  },
                  {
                    path: '*',
                    handle: NOT_FOUND_HANDLE,
                    lazy: async () => ({ Component: (await pageChunks.notFound()).NotFoundPage }),
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(routes, { basename: BASE_PATH || '/' });

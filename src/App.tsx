import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { PublicLayout } from './components/PublicLayout';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

const ArticlesPage = lazy(() =>
  import('./pages/ArticlesPage').then((mod) => ({ default: mod.ArticlesPage })),
);
const ShowcasePage = lazy(() =>
  import('./pages/ShowcasePage').then((mod) => ({ default: mod.ShowcasePage })),
);
const AboutPage = lazy(() => import('./pages/AboutPage').then((mod) => ({ default: mod.AboutPage })));
const ArticleDetailPage = lazy(() =>
  import('./pages/ArticleDetailPage').then((mod) => ({ default: mod.ArticleDetailPage })),
);
const LoginPage = lazy(() => import('./admin/LoginPage').then((mod) => ({ default: mod.LoginPage })));
const RequireAdmin = lazy(() =>
  import('./admin/RequireAdmin').then((mod) => ({ default: mod.RequireAdmin })),
);
const AdminLayout = lazy(() => import('./admin/AdminLayout').then((mod) => ({ default: mod.AdminLayout })));
const ArticlesAdminPage = lazy(() =>
  import('./admin/ArticlesAdminPage').then((mod) => ({ default: mod.ArticlesAdminPage })),
);
const ArticleEditorPage = lazy(() =>
  import('./admin/ArticleEditorPage').then((mod) => ({ default: mod.ArticleEditorPage })),
);
const ProjectsAdminPage = lazy(() =>
  import('./admin/ProjectsAdminPage').then((mod) => ({ default: mod.ProjectsAdminPage })),
);
const TaxonomyAdminPage = lazy(() =>
  import('./admin/TaxonomyAdminPage').then((mod) => ({ default: mod.TaxonomyAdminPage })),
);
const SettingsAdminPage = lazy(() =>
  import('./admin/SettingsAdminPage').then((mod) => ({ default: mod.SettingsAdminPage })),
);

function RouteFallback({ children }: { children: ReactNode }) {
  return <Suspense fallback={<div role="status">加载中</div>}>{children}</Suspense>;
}

const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      {
        path: '/articles',
        element: (
          <RouteFallback>
            <ArticlesPage />
          </RouteFallback>
        ),
      },
      {
        path: '/articles/:slug',
        element: (
          <RouteFallback>
            <ArticleDetailPage />
          </RouteFallback>
        ),
      },
      {
        path: '/showcase',
        element: (
          <RouteFallback>
            <ShowcasePage />
          </RouteFallback>
        ),
      },
      {
        path: '/about',
        element: (
          <RouteFallback>
            <AboutPage />
          </RouteFallback>
        ),
      },
      { path: '/404', element: <NotFoundPage /> },
    ],
  },
  {
    path: '/admin/login',
    element: (
      <RouteFallback>
        <LoginPage />
      </RouteFallback>
    ),
  },
  {
    element: (
      <RouteFallback>
        <RequireAdmin />
      </RouteFallback>
    ),
    children: [
      {
        path: '/admin',
        element: (
          <RouteFallback>
            <AdminLayout />
          </RouteFallback>
        ),
        children: [
          { index: true, element: <Navigate to="articles" replace /> },
          {
            path: 'articles',
            element: (
              <RouteFallback>
                <ArticlesAdminPage />
              </RouteFallback>
            ),
          },
          {
            path: 'articles/new',
            element: (
              <RouteFallback>
                <ArticleEditorPage />
              </RouteFallback>
            ),
          },
          {
            path: 'articles/:id/edit',
            element: (
              <RouteFallback>
                <ArticleEditorPage />
              </RouteFallback>
            ),
          },
          {
            path: 'projects',
            element: (
              <RouteFallback>
                <ProjectsAdminPage />
              </RouteFallback>
            ),
          },
          {
            path: 'taxonomy',
            element: (
              <RouteFallback>
                <TaxonomyAdminPage />
              </RouteFallback>
            ),
          },
          {
            path: 'settings',
            element: (
              <RouteFallback>
                <SettingsAdminPage />
              </RouteFallback>
            ),
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/404" replace /> },
]);

export default function App() {
  return <RouterProvider router={router} />;
}

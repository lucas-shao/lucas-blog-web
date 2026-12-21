import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { PublicLayout } from './components/PublicLayout';
import { ArticlesPage } from './pages/ArticlesPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ShowcasePage } from './pages/ShowcasePage';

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
      { path: '/articles', element: <ArticlesPage /> },
      {
        path: '/articles/:slug',
        element: (
          <RouteFallback>
            <ArticleDetailPage />
          </RouteFallback>
        ),
      },
      { path: '/showcase', element: <ShowcasePage /> },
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

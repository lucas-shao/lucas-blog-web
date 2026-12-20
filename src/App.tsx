import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { PublicLayout } from './components/PublicLayout';
import { AboutPage } from './pages/AboutPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { ArticlesPage } from './pages/ArticlesPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ShowcasePage } from './pages/ShowcasePage';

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

function AdminFallback({ children }: { children: ReactNode }) {
  return <Suspense fallback={<div role="status">加载中</div>}>{children}</Suspense>;
}

const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/articles', element: <ArticlesPage /> },
      { path: '/articles/:slug', element: <ArticleDetailPage /> },
      { path: '/showcase', element: <ShowcasePage /> },
      { path: '/about', element: <AboutPage /> },
      { path: '/404', element: <NotFoundPage /> },
    ],
  },
  {
    path: '/admin/login',
    element: (
      <AdminFallback>
        <LoginPage />
      </AdminFallback>
    ),
  },
  {
    element: (
      <AdminFallback>
        <RequireAdmin />
      </AdminFallback>
    ),
    children: [
      {
        path: '/admin',
        element: (
          <AdminFallback>
            <AdminLayout />
          </AdminFallback>
        ),
        children: [
          { index: true, element: <Navigate to="articles" replace /> },
          {
            path: 'articles',
            element: (
              <AdminFallback>
                <ArticlesAdminPage />
              </AdminFallback>
            ),
          },
          {
            path: 'articles/new',
            element: (
              <AdminFallback>
                <ArticleEditorPage />
              </AdminFallback>
            ),
          },
          {
            path: 'articles/:id/edit',
            element: (
              <AdminFallback>
                <ArticleEditorPage />
              </AdminFallback>
            ),
          },
          {
            path: 'projects',
            element: (
              <AdminFallback>
                <ProjectsAdminPage />
              </AdminFallback>
            ),
          },
          {
            path: 'taxonomy',
            element: (
              <AdminFallback>
                <TaxonomyAdminPage />
              </AdminFallback>
            ),
          },
          {
            path: 'settings',
            element: (
              <AdminFallback>
                <SettingsAdminPage />
              </AdminFallback>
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

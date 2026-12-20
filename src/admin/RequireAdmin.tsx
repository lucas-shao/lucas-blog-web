import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { rememberAdminTarget } from '../lib/authRedirect';

export function RequireAdmin() {
  const { admin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div role="status">加载中</div>;
  }
  if (!admin) {
    const target = `${location.pathname}${location.search}${location.hash}`;
    rememberAdminTarget(target);
    return <Navigate to={`/admin/login?redirect=${encodeURIComponent(target)}`} replace />;
  }
  return <Outlet />;
}

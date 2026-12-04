import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getToken } from '../../services/api';

export default function RequireAuth({ children }) {
  const { user, loading, error, retryAuth, logout } = useAuth();
  const location = useLocation();
  if (loading) return <p role="status" className="p-8 text-center text-gray-500">Verificando sua sessão…</p>;
  if (!user && error && getToken()) return <div className="p-8 text-center">
    <p role="alert">{error}</p>
    <button onClick={retryAuth} className="m-3 text-purple-800">Tentar novamente</button>
    <button onClick={logout} className="m-3 text-purple-800">Entrar novamente</button>
  </div>;
  if (!user) return <Navigate to="/entrar" state={{ from: location.pathname }} replace />;
  return children;
}

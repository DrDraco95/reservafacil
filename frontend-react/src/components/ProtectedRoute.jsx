
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ rolesPermitidos }) {
  const { usuario, autenticado } = useAuth();

  // Si no ha iniciado sesión, volver al login.
  if (!autenticado) {
    return <Navigate to="/login" replace />;
  }

  // Si la ruta exige un rol específico, comprobarlo.
const rol = String(usuario?.role || '').toUpperCase();

if (
  rolesPermitidos &&
  !rolesPermitidos.includes(rol)
) {
  return <Navigate to="/dashboard" replace />;
}
  return <Outlet />;
}

export default ProtectedRoute;

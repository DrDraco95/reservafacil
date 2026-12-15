
import { useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate
} from 'react-router-dom';

import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from './pages/Dashboard';

import './reservafacil.css';

const API_URL = 'http://localhost:3000';

function Autenticacion({ modo }) {
  const esRegistro = modo === 'registro';

  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState(false);
  const [cargando, setCargando] = useState(false);

  const { guardarSesion } = useAuth();
  const navigate = useNavigate();

  async function enviarFormulario(e) {
    e.preventDefault();

    setMensaje('');
    setError(false);
    setCargando(true);

    const formulario = new FormData(e.currentTarget);

    const datos = {
      email: formulario.get('email').trim().toLowerCase(),
      password: formulario.get('password')
    };

    if (esRegistro) {
      datos.nombre = formulario.get('nombre').trim();
      datos.role = 'CLIENTE';
    }

    try {
      const respuesta = await fetch(
        `${API_URL}/${esRegistro ? 'register' : 'login'}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(datos)
        }
      );

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          resultado.message ||
          resultado.error ||
          'No fue posible completar la operación.'
        );
      }

      guardarSesion(resultado.user, resultado.accessToken);

      navigate('/dashboard');

    } catch (err) {
      setError(true);
      setMensaje(err.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <>
      <header className="topbar">
        <div>
          <strong>ReservaFácil</strong>
          <small>Gestión de espacios</small>
        </div>
      </header>

      <main className="container">
        <section className="panel auth-panel">

          <h1>Bienvenido a ReservaFácil</h1>

          <p>Inicia sesión para gestionar tus reservas.</p>

          <div className="tabs">
            <Link
              to="/login"
              className={`tab ${!esRegistro ? 'active' : ''}`}
            >
              Iniciar sesión
            </Link>

            <Link
              to="/registro"
              className={`tab ${esRegistro ? 'active' : ''}`}
            >
              Crear cuenta
            </Link>
          </div>

          <form onSubmit={enviarFormulario}>

            {esRegistro && (
              <label>
                Nombre completo
                <input
                  name="nombre"
                  type="text"
                  required
                  minLength="3"
                />
              </label>
            )}

            <label>
              Correo electrónico
              <input
                name="email"
                type="email"
                required
              />
            </label>

            <label>
              Contraseña
              <input
                name="password"
                type="password"
                required
                minLength="6"
              />
            </label>

            <button
              className="primary"
              type="submit"
              disabled={cargando}
            >
              {cargando
                ? 'Procesando...'
                : esRegistro
                  ? 'Crear cuenta'
                  : 'Ingresar'}
            </button>

          </form>

          {mensaje && (
            <p className={error ? 'error' : 'success'}>
              {mensaje}
            </p>
          )}

        </section>
      </main>
    </>
  );
}

// Página provisional para las funcionalidades que migraremos después.
function PaginaPendiente({ titulo }) {
  return (
    <main className="container">
      <section className="panel">
        <h1>{titulo}</h1>
        <p>Esta sección se implementará en los siguientes pasos.</p>
        <Link to="/dashboard">Volver al panel principal</Link>
      </section>
    </main>
  );
}

function App() {
  const { autenticado } = useAuth();

  return (
    <BrowserRouter>
      <Routes>

        {/* Rutas públicas */}
        <Route
          path="/"
          element={
            <Navigate
              to={autenticado ? '/dashboard' : '/login'}
              replace
            />
          }
        />

        <Route
          path="/login"
          element={
            autenticado
              ? <Navigate to="/dashboard" replace />
              : <Autenticacion modo="login" />
          }
        />

        <Route
          path="/registro"
          element={
            autenticado
              ? <Navigate to="/dashboard" replace />
              : <Autenticacion modo="registro" />
          }
        />

        {/* Rutas para usuarios autenticados */}
        <Route element={<ProtectedRoute />}>

          <Route path="/dashboard" element={<Dashboard />} />

          <Route
            path="/espacios"
            element={<PaginaPendiente titulo="Espacios disponibles" />}
          />

          <Route
            path="/espacios/:id"
            element={<PaginaPendiente titulo="Detalle del espacio" />}
          />

          <Route
            path="/mis-reservas"
            element={<PaginaPendiente titulo="Mis reservas" />}
          />

          <Route
            path="/reservas/nueva"
            element={<PaginaPendiente titulo="Crear reserva" />}
          />

        </Route>

        {/* Rutas exclusivas para ADMIN */}
        <Route element={<ProtectedRoute rolesPermitidos={['ADMIN']} />}>

          <Route
            path="/espacios/nuevo"
            element={<PaginaPendiente titulo="Registrar espacio" />}
          />

          <Route
            path="/reservas"
            element={<PaginaPendiente titulo="Administración de reservas" />}
          />

        </Route>

        {/* Ruta inexistente */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;

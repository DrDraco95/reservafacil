
import { useAuth } from '../context/AuthContext';

function Dashboard() {
  const { usuario, cerrarSesion } = useAuth();

  return (
    <main className="container">
      <section className="panel">
        <h1>Panel principal</h1>

        <p>
          Bienvenido, {usuario?.nombre || usuario?.email}.
        </p>

        <p>Rol: {usuario?.role}</p>

        <button
          className="primary"
          onClick={cerrarSesion}
        >
          Cerrar sesión
        </button>
      </section>
    </main>
  );
}

export default Dashboard;

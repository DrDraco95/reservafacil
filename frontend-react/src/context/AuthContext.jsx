
import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const guardado = sessionStorage.getItem('rf_user');
    return guardado ? JSON.parse(guardado) : null;
  });

  const [token, setToken] = useState(() => {
    return sessionStorage.getItem('rf_token');
  });

  function guardarSesion(user, accessToken) {
    sessionStorage.setItem('rf_user', JSON.stringify(user));
    sessionStorage.setItem('rf_token', accessToken);

    setUsuario(user);
    setToken(accessToken);
  }

  function cerrarSesion() {
    sessionStorage.removeItem('rf_user');
    sessionStorage.removeItem('rf_token');

    setUsuario(null);
    setToken(null);
  }

  return (
    <AuthContext.Provider
      value={{
        usuario,
        token,
        guardarSesion,
        cerrarSesion,
        autenticado: Boolean(usuario && token)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider');
  }

  return contexto;
}

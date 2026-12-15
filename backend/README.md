# Backend simulado — ReservaFácil

## Requisitos
- Node.js y npm instalados.
- Terminal abierta en esta carpeta.

## Instalar y ejecutar
```bash
npm install
npm start
```
El servidor queda disponible en `http://localhost:3000`.

## Endpoints principales
- `POST /register` — registrar cliente.
- `POST /login` — iniciar sesión y recibir token.
- `GET /users` — usuarios.
- `GET /espacios` — consultar espacios.
- `POST /espacios` — crear espacio.
- `PATCH /espacios/:id` — actualizar/desactivar espacio.
- `GET /reservas` — consultar reservas.
- `POST /reservas` — crear reserva.
- `PATCH /reservas/:id` — cancelar reserva.

JSON Server Auth agrega autenticación JWT para las rutas de autenticación. Para el ejercicio, el frontend envía `Authorization: Bearer <token>` en las peticiones protegidas.

**Importante para clase:** este backend es una simulación didáctica. Las reglas de negocio y la separación ADMIN/CLIENTE se validan también en el frontend para que los aprendices comprendan el flujo, pero una aplicación real debe hacer cumplir autorización por rol, propiedad de los datos, validación de horarios y transacciones en el backend. No se debe considerar segura una validación hecha solamente en JavaScript del navegador.

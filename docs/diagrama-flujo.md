# Diagrama de flujo (texto)

1) Usuario visita `/` y hace clic en **Ingresar** → Redirección al **Universal Login** de Auth0.
2) Auth0 autentica → redirige a `http://localhost:3000/callback` con el código → la app completa el **intercambio de tokens**.
3) Usuario autenticado puede ir a `/account`.
4) La app obtiene **token de Management API** (client credentials) y llama a `GET /api/v2/users/{id}` para leer `user_metadata` y **prellenar** el formulario.
5) Al enviar el formulario, la app llama a `PATCH /api/v2/users/{id}` con `user_metadata` actualizado.
6) Respuesta OK → mostrar mensaje **“Datos guardados correctamente.”** y recargar valores.

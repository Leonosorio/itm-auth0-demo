# 🧠 ITM • Auth0 Demo  
**Guía 3 – Aplicaciones y Servicios Web**  
Integración de autenticación con **Auth0**, personalización del *Universal Login*, y manejo de `user_metadata` mediante la **Auth0 Management API** en una aplicación Node.js.

## 🚀 Descripción
Aplicación **Node.js + Express + EJS** que implementa:
- Login con Auth0 (Regular Web App)
- Personalización de Universal Login (Branding)
- Ruta protegida **/account** con formulario para editar `user_metadata`
- Consumo de **Auth0 Management API** (`read:users`, `update:users`)

## ⚙️ Requisitos
- Node.js 18+
- Cuenta en Auth0 (tenant)

## 📦 Instalación
```bash
npm install
cp .env.example .env   # crea tu .env con tus credenciales reales
npm start              # http://localhost:3000
```

## 🔧 Variables de entorno (.env)
```bash
BASE_URL=http://localhost:3000
SESSION_SECRET=<cadena_segura>

# Regular Web App
AUTH0_ISSUER_BASE_URL=https://<tu-tenant>.auth0.com
AUTH0_CLIENT_ID=<client-id-web>
AUTH0_CLIENT_SECRET=<client-secret-web>

# Management API (M2M)
AUTH0_DOMAIN=<tu-tenant>.auth0.com
AUTH0_AUDIENCE=https://<tu-tenant>.auth0.com/api/v2/
AUTH0_MGMT_CLIENT_ID=<client-id-m2m>
AUTH0_MGMT_CLIENT_SECRET=<client-secret-m2m>
```

> ⚠️ **No subas tu `.env`** al repositorio. Usa `.env.example` como plantilla.

## ▶️ Uso
1. Ir a **http://localhost:3000** y pulsar *Ingresar con Auth0*  
2. Iniciar sesión en el Universal Login  
3. Ir a **/account** y guardar datos personales → se actualizan en `user_metadata`

## 🧭 Flujo resumido
1) Home → Ingresar con Auth0 → Universal Login  
2) Callback → sesión iniciada  
3) `/account` lee `user_metadata` (GET /api/v2/users/{id})  
4) Guardar → `PATCH /api/v2/users/{id}`  
5) Mensaje: *Datos guardados correctamente*

## 📸 Evidencias (ver informe)
- Home con sesión iniciada
- Universal Login personalizado
- `/account` con datos
- Mensaje de éxito
- Código `axios.patch` en `app.js`

## 👨‍💻 Autor
Felipe León Osorio — ITM

# Recordatorios de Facturas — Frontend

Interfaz web en React (Vite) para visualizar el resumen de facturas de todos
los clientes, filtrar por cliente/estado, ejecutar el proceso de
recordatorios y configurar el correo SMTP usado para enviarlos.

## Requisitos

- Node.js 18+
- La API del backend corriendo (ver repositorio `prueba-backend`)

## Variables de entorno (`.env`, ver `.env.example`)

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL base del backend. Vacía en desarrollo (usa el proxy de Vite hacia `http://localhost:4000`). En producción, la URL pública del backend en Render, sin slash final. |

## Instalación y uso en desarrollo

```bash
npm install
cp .env.example .env    # deja VITE_API_URL vacía para usar el proxy local
npm run dev               # http://localhost:5173
```

En desarrollo, si `VITE_API_URL` está vacía, `vite.config.js` redirige las
peticiones `/api/*` hacia `http://localhost:4000` (el backend local).

## Build de producción

```bash
npm run build     # genera la carpeta dist/
npm run preview   # sirve el build localmente para probarlo
```

## Despliegue

Pensado para desplegarse en **Netlify**:

1. Build command: `npm run build`
2. Publish directory: `dist`
3. Configura la variable de entorno `VITE_API_URL` en Netlify (Site settings
   → Environment variables) con la URL pública del backend en Render, por
   ejemplo `https://prueba-backend.onrender.com` (sin slash final). Vite la
   incrusta en el build, así que cualquier cambio requiere un nuevo deploy.

## Funcionalidad

- Tarjetas de resumen por estado (pendiente, primer/segundo recordatorio,
  desactivado, pagado).
- Filtros por cliente y por estado.
- Tabla completa de facturas.
- Botón para ejecutar el proceso de recordatorios, con log del resultado
  (correos enviados/simulados y cambios de estado).
- Modal de configuración SMTP (servidor, puerto, usuario, contraseña,
  remitente) con prueba de conexión.

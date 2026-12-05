# Recordatorios de Facturas — Frontend

Interfaz web en React (Vite) para visualizar el resumen de facturas de todos
los clientes, filtrar por cliente/estado, ejecutar el proceso de
recordatorios y configurar el correo SMTP usado para enviarlos.

## Requisitos

- Node.js 18+
- La API del backend corriendo (ver repositorio `prueba-backend`)

## Instalación y uso en desarrollo

```bash
npm install
npm run dev     # http://localhost:5173
```

En desarrollo, `vite.config.js` redirige las peticiones `/api/*` hacia
`http://localhost:4000` (el backend local).

## Build de producción

```bash
npm run build     # genera la carpeta dist/
npm run preview   # sirve el build localmente para probarlo
```

## Despliegue

Pensado para desplegarse en **Netlify**:

1. Build command: `npm run build`
2. Publish directory: `dist`
3. Configura una variable o regla de redirect para que `/api/*` apunte a la
   URL pública del backend desplegado en Render (por ejemplo mediante un
   archivo `netlify.toml` con una regla de `redirects`), ya que en
   producción no existe el proxy de Vite.

## Funcionalidad

- Tarjetas de resumen por estado (pendiente, primer/segundo recordatorio,
  desactivado, pagado).
- Filtros por cliente y por estado.
- Tabla completa de facturas.
- Botón para ejecutar el proceso de recordatorios, con log del resultado
  (correos enviados/simulados y cambios de estado).
- Modal de configuración SMTP (servidor, puerto, usuario, contraseña,
  remitente) con prueba de conexión.

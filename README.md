# Basura Ki'teer Front

Aplicación web de una tienda de productos de Warframe, construida con React 19, Vite, React Router y React Bootstrap. Se conecta por REST a un backend Spring Boot (base de datos en Neon, desplegado en Render).

## Requisitos

- Node.js 20 o superior
- npm

## Instalación

npm install
cp .envpacopiar .env
npm run dev

La aplicación queda disponible en `http://localhost:5173`

## Variables de entorno

| `VITE_API_URL` | URL del backend (sin `/api/v1`, aunque si se incluye también funciona) |
| `VITE_USAR_MOCK` | `true` usa datos de demostración sin backend; `false` usa la API real |
| `VITE_IMGBB_KEY` | API key de imgbb para subir imágenes de productos desde el panel de administración|

Para conectar con el backend real:

```env
VITE_API_URL="url"
VITE_USAR_MOCK=false
VITE_IMGBB_KEY="imgbb"
```

## Autenticación y roles

- El login y el registro usan **correo electrónico**.
- Roles y accesos:

| Cliente | Tienda, carrito, compra y "Mis compras" |
| Administrador | Todo: tienda, "Mis compras" y panel con CRUD de productos y órdenes |

- Las rutas se protegen con `RutaProtegida`; quien no tiene el rol ve la pantalla de acceso denegado. La protección del frontend es de experiencia de usuario: la seguridad real la aplica el backend validando token y rol en cada endpoint.

### Modo demostración

Usuarios de prueba: `admin@warframe.cl` / `testing123456`, cliente `banan@gmail.com` / `123123`



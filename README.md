# Basura Ki'teer — Frontend

Tienda online (parodia sin fines de lucro) desarrollada como parte de la Evaluación Parcial 3 de DSY1104 Desarrollo Fullstack II.
Este repositorio contiene el **frontend**, que consume la API REST del backend en Spring Boot.

- Backend: https://github.com/RomanOliva/proyectohtml-Back
- Integrantes: Roman Oliva, Gerardo Silva, Steven Peralta

## Tecnologías

- React 19 y Vite 8
- react-bootstrap / Bootstrap 5 (estilos)
- react-router-dom (rutas)
- react-hook-form (formularios y validaciones)
- Karma + Jasmine + Testing Library (pruebas), Oxlint (lint)

## Cómo ejecutarlo

Requisitos: Node.js 20 o superior.

```bash
npm install
npm run dev
```

La aplicación queda en `http://localhost:5173`.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compila para producción |
| `npm run lint` | Revisa el código con Oxlint |
| `npm test` | Ejecuta las pruebas unitarias (requiere Chrome) |

## Configuración (`.env`)

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL base del backend (por defecto `http://localhost:8080`) |
| `VITE_USAR_MOCK` | `true` usa datos de ejemplo en memoria; `false` usa la API real |

Después de editar el `.env` hay que reiniciar `npm run dev`.

### Modo de prueba (`VITE_USAR_MOCK=true`)

Permite usar la aplicación sin backend. Usuarios de ejemplo:

| Rol | Correo | Contraseña |
|---|---|---|
| ADMIN | admin@test.cl | admin123 |
| VENDEDOR | vendedor@test.cl | vendedor123 |
| CLIENTE | cliente@test.cl | cliente123 |

En este modo los datos viven en la memoria de la página: se pierden al recargar.

## Roles y permisos

| Rol | Acceso |
|---|---|
| Administrador | Tienda y panel con acceso total (CRUD de productos y órdenes) |
| Vendedor | Solo panel en modo lectura: lista y detalle de productos y de órdenes |
| Cliente | Solo la tienda (productos, carrito y compra) |

## Autenticación y sesión

1. El login (`POST /api/v1/auth/login`) devuelve un token JWT.
2. El token se guarda en `localStorage` y es la única fuente de la sesión: de él se leen el correo, el rol y la fecha de vencimiento.
3. Al cargar la página, `AuthProvider` lee el token guardado, por eso la sesión **sobrevive a una recarga**. Si venció, se elimina y se cierra la sesión.
4. `api.js` envía el token en la cabecera `Authorization: Bearer ...` en cada petición.
5. El front controla qué se ve según el rol (`RutaProtegida`, menú y botones), pero **la seguridad real la aplica el backend** con Spring Security.

## Estructura

```
src/
├── components/   atoms, molecules y organisms (diseño atómico)
├── pages/        una página por ruta
├── routes/       RutaProtegida (control de acceso por rol)
├── context/      AuthProvider y useAuth (sesión)
├── services/     comunicación con la API (api, auth, productos, categorías, órdenes)
├── data/         datos de ejemplo para el modo mock
└── utils/        funciones puras (carrito, token, rutas)
```

## Endpoints que consume el front

| Método | Ruta | Uso |
|---|---|---|
| POST | `/api/v1/auth/login` | Iniciar sesión |
| POST | `/api/v1/auth/register` | Registrar cliente |
| GET | `/api/v1/productos` | Listar productos (público) |
| POST / PUT / DELETE | `/api/v1/productos`, `/api/v1/productos/{id}` | CRUD de productos |
| GET | `/api/v1/categorias` | Listar categorías |
| GET | `/api/v1/boletas` | Listar órdenes (panel) |
| POST | `/api/v1/boletas` | Crear una orden desde el carrito |
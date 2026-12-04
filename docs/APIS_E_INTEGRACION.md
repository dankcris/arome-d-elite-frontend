# Documento APIs e Integración — Frontend ↔ Backend

## Arquitectura
Navegador (Next.js :3000) → `lib/api.ts` (fetch + JSON) → Spring Boot (:8080) → MariaDB de XAMPP (:3306, base `arome`).
CORS del backend permite `http://localhost:3000` (`app.cors.origenes`). URL del backend en `.env.local`: `NEXT_PUBLIC_API_URL`.

## Cliente REST (`lib/api.ts`)
Función `pedir<T>(ruta, {metodo, cuerpo, token})`: arma la URL, agrega `Content-Type` y `Authorization: Bearer`, convierte errores en `ErrorApi(estado, mensaje, errores)` y devuelve `undefined` en 204.

## CRUD por recurso
| Operación | Función frontend | Endpoint | Pantalla |
|---|---|---|---|
| Leer productos | `listar_productos`, `buscar_producto_api` | GET /api/productos, /slug/{slug} | Productos, Ofertas, Detalle |
| Crear producto | `crear_producto` | POST /api/productos | Admin → Productos |
| Actualizar producto | `actualizar_producto` | PUT /api/productos/{id} | Admin → Productos |
| Eliminar producto | `eliminar_producto` | DELETE /api/productos/{id} | Admin → Productos |
| Crear pedido | `crear_pedido` | POST /api/pedidos | Carrito (BotonComprar) |
| Leer pedidos | `mis_pedidos`, `todos_los_pedidos` | GET /api/pedidos/mis-pedidos, /api/pedidos | Mis pedidos, Admin |
| Actualizar pedido | `cancelar_pedido`, `cambiar_estado_pedido` | PUT …/cancelar, PATCH …/estado | Mis pedidos, Admin |
| Crear contacto | `enviar_contacto` | POST /api/contactos | Contacto |
| Leer/eliminar contacto | `listar_contactos`, `eliminar_contacto` | GET/DELETE /api/contactos | Admin |
| Usuarios | `listar_usuarios`, `cambiar_rol`, `eliminar_usuario` | /api/usuarios | Admin |

## Flujo de autenticación
1. `login_api` / `registro_api` → el backend responde `accessToken` (30 min) y `refreshToken` (7 días).
2. `AuthProvider` guarda la sesión en localStorage (`lib/sesion.ts`) → sobrevive a recargas.
3. Cada llamada protegida envía el access token.
4. Antes de vencer (lectura de `exp`) o ante un 401, `AuthProvider` llama `/api/auth/refresh` y repite la llamada una vez. Si falla, cierra sesión.
5. Backend: `JwtFilter` lee el token en cada petición; `SecurityConfig` define rutas públicas y por rol; sin token → 401, rol insuficiente → 403.
6. Frontend: `RutaProtegida` y `Navbar` ocultan/bloquean según rol (solo UX; la seguridad real es el backend).

## Manejo de errores en la interfaz
`ErrorApi.errores` (por campo) se muestra bajo cada input; `ErrorApi.mensaje` se muestra en una alerta. Estado 0 = servidor apagado. Si el backend no responde, Productos y Ofertas muestran el catálogo local con aviso.

## Cómo probar la integración
1. Swagger: login con `admin@aromedelite.cl` → copiar `accessToken` → *Authorize* → probar endpoints.
2. Frontend: login como CLIENTE, comprar, ver *Mis pedidos*; login como ADMIN, editar un producto y ver el cambio en Productos.
3. phpMyAdmin → base `arome`: comprobar filas en `pedidos`, `items_pedido` y el stock en `productos`.

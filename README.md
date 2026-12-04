# Arome d'elite — Evaluación Final Transversal (DSY1104 Desarrollo Fullstack II)

Tienda de perfumes con **Next.js + React + Bootstrap 5** (frontend) conectada a un **backend Spring Boot** con base de datos,
API REST documentada en Swagger y autenticación con **JWT y roles**.
Integrantes: Tomás González, Matías Noriega, Matías Obreque.

- Frontend: este repositorio.
- Backend: carpeta/repositorio `arome-backend` (Spring Boot + JPA + Spring Security).

## Cómo ejecutar todo

0. **XAMPP**: iniciar MySQL y ejecutar `database/arome.sql` (repositorio backend) en phpMyAdmin.
1. **Backend** (puerto 8080): en `arome-backend` ejecutar `mvn spring-boot:run` (Java 17 o superior).
   Swagger: http://localhost:8080/swagger-ui.html
2. **Frontend** (puerto 3000): en esta carpeta

```bash
npm install
cp .env.example .env.local      # NEXT_PUBLIC_API_URL=http://localhost:8080
npm run dev                     # http://localhost:3000
```

Usuarios de prueba (los crea el backend la primera vez que arranca):

| Rol | Correo | Contraseña |
|---|---|---|
| ADMIN | admin@aromedelite.cl | Admin123! |
| CLIENTE | cliente@aromedelite.cl | Cliente123! |

Si el backend está apagado, Productos y Ofertas muestran el catálogo local de ejemplo con un aviso.

## Comandos

```bash
npm run dev            # desarrollo
npm run build          # build de producción
npm test               # Karma + Jasmine en Chrome headless
npm run test:jsdom     # lo mismo sin Chrome instalado (jsdom)
npm run test:cov       # pruebas + cobertura (carpeta coverage/)
npm run lint
npm run typecheck
```

## Qué se agregó en el parcial 3

```
lib/api.ts              cliente de la API REST (fetch + token en Authorization + manejo de errores)
lib/sesion.ts           sesión en localStorage, lectura de exp del JWT, tiene_rol
components/AuthProvider estado global de sesión: login, registro, logout, renovación automática del token
components/RutaProtegida  bloquea páginas según sesión y rol
components/Navbar       muestra Ingresar/Salir y el enlace Admin solo si el rol es ADMIN
components/CatalogoProductos, DetalleProducto   productos leídos desde la API
components/BotonComprar  POST /api/pedidos (requiere sesión)
components/MisPedidos    pedidos del usuario (cancelar los pendientes)
components/admin/*       panel ADMIN: CRUD de productos, pedidos, mensajes de contacto y usuarios
app/login, app/registro, app/admin, app/mis-pedidos   páginas nuevas
test/                   122 pruebas (92 % de cobertura de sentencias)
docs/                   ERS, manual de usuario, cobertura, APIs, APIs e integración, guía de presentación
```

## Dónde está cada indicador de la rúbrica (parcial 3)

| Indicador | Dónde verlo |
|---|---|
| IE3.1.1 Backend + BD + lógica de negocio | `arome-backend`: `model/`, `repository/`, `service/PedidoService` (stock, total, cancelar) |
| IE3.2.1 API REST + Swagger | `arome-backend`: `controller/*`, http://localhost:8080/swagger-ui.html |
| IE3.2.2 Integración front–back | `lib/api.ts`, `CatalogoProductos`, `BotonComprar`, `ContactoConApi`, panel admin |
| IE3.3.1 Autenticación JWT con roles | `arome-backend`: `security/JwtService`, `JwtFilter`, `config/SecurityConfig`, `AuthService` |
| IE3.3.2 Gestión de sesión | `components/AuthProvider.tsx`, `lib/sesion.ts` |
| IE3.3.3 Restricciones de acceso | `components/RutaProtegida.tsx`, `Navbar.tsx`, `app/admin`, `app/mis-pedidos` |
| Documentos | carpeta `docs/` |

## Qué se mantuvo de los parciales anteriores

Textos, productos, precios, imágenes, video, enlaces de Instagram y Gmail, las funciones `validar_texto`, `validar_correo`,
`agregar_carrito`, la lógica del carrito (stock, +/-, eliminar con confirmación, localStorage) y las pruebas del parcial 2.

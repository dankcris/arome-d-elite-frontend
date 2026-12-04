# Documento ERS — Arome d'elite
Evaluación Final Transversal · DSY1104 Desarrollo Fullstack II
Integrantes: Tomás González, Matías Noriega, Matías Obreque

## 1. Propósito
Tienda online de perfumes. Permite ver el catálogo, comprar con carrito, registrarse, iniciar sesión y administrar productos, pedidos, usuarios y mensajes de contacto según el rol.

## 2. Alcance
- Frontend: Next.js + React + Bootstrap 5 (responsivo), puerto 3000.
- Backend: Spring Boot 3.3 + Spring Data JPA + Spring Security (JWT) + Swagger, puerto 8080.
- Base de datos: MariaDB/MySQL de XAMPP, base `arome`.

## 3. Usuarios
| Rol | Descripción |
|---|---|
| Visitante | Ve catálogo, ofertas, nosotros y contacto; usa el carrito. |
| CLIENTE | Visitante + compra y ve/cancela sus pedidos. |
| ADMIN | CLIENTE + panel de administración. |

## 4. Requisitos funcionales
| Id | Requisito | Rol |
|---|---|---|
| RF01 | Ver catálogo de productos y detalle por slug | Todos |
| RF02 | Ver ofertas (productos con precio de oferta) | Todos |
| RF03 | Agregar al carrito, cambiar cantidad (+/-), eliminar con confirmación; respeta stock; persiste en localStorage | Todos |
| RF04 | Registrarse (siempre queda como CLIENTE) | Visitante |
| RF05 | Iniciar y cerrar sesión; la sesión sobrevive a recargas | Todos |
| RF06 | Renovar automáticamente el token con el refresh token | Autenticado |
| RF07 | Comprar: crear pedido desde el carrito, descuenta stock | CLIENTE/ADMIN |
| RF08 | Ver mis pedidos y cancelar los pendientes (repone stock) | CLIENTE/ADMIN |
| RF09 | Enviar mensaje de contacto con formulario validado | Todos |
| RF10 | CRUD de productos | ADMIN |
| RF11 | Ver todos los pedidos y cambiar su estado (PENDIENTE, PAGADO, ENVIADO, CANCELADO) | ADMIN |
| RF12 | Ver y eliminar mensajes de contacto | ADMIN |
| RF13 | Listar usuarios, cambiar rol y eliminar | ADMIN |

## 5. Requisitos no funcionales
| Id | Requisito |
|---|---|
| RNF01 | HTML5 semántico y CSS (Bootstrap 5 + globals.css); diseño responsivo |
| RNF02 | Validación de formularios en JS con mensajes claros junto al campo |
| RNF03 | Contraseñas con BCrypt; JWT HS256 (access 30 min, refresh 7 días) |
| RNF04 | Rutas protegidas por rol en frontend y en backend (la seguridad real es la del backend) |
| RNF05 | Errores de la API siempre en JSON `{estado, mensaje, errores}` |
| RNF06 | API documentada en Swagger |
| RNF07 | Pruebas unitarias Jasmine + Karma, cobertura ≥ 90 % de sentencias |
| RNF08 | Código versionado en GitHub con commits descriptivos |

## 6. Modelo de datos (MariaDB, base `arome`)
- `usuarios` (id, nombre, correo único, password BCrypt, rol)
- `productos` (id, slug único, nombre, marca, categoria, descripcion, precio, precioOferta, stock, imagen)
- `pedidos` (id, usuario_id → usuarios, fecha, estado, total)
- `items_pedido` (id, pedido_id → pedidos, producto_id → productos, precioUnitario, cantidad)
- `contactos` (id, nombre, correo, mensaje, fecha)

## 7. Reglas de negocio
1. Todo registro público crea un CLIENTE; el rol solo lo cambia un ADMIN.
2. Al crear un pedido se valida stock, se usa el precio de oferta si existe y se descuenta el stock.
3. Solo el dueño (si está PENDIENTE) o un ADMIN cancela un pedido; al cancelar se repone el stock.
4. Un pedido solo lo ve su dueño o un ADMIN.

## 8. Credenciales de prueba
| Rol | Correo | Contraseña |
|---|---|---|
| ADMIN | admin@aromedelite.cl | Admin123! |
| CLIENTE | cliente@aromedelite.cl | Cliente123! |

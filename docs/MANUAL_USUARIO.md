# Manual de usuario — Arome d'elite

## Puesta en marcha
1. XAMPP: Start en **MySQL**. En phpMyAdmin ejecutar `database/arome.sql` (repositorio backend).
2. Backend: `mvn spring-boot:run` (http://localhost:8080).
3. Frontend: `npm install`, `cp .env.example .env.local`, `npm run dev` (http://localhost:3000).

## Visitante
- **Inicio / Nosotros / Contacto**: navegación desde la barra superior.
- **Productos**: catálogo con tarjetas; clic en un perfume abre su detalle.
- **Ofertas**: solo productos con precio rebajado.
- **Carrito**: botón *Agregar*; en la página Carrito usar **+ / −** para cambiar cantidad (no supera el stock) y **Eliminar** (pide confirmación). El carrito se conserva al recargar.
- **Contacto**: completar nombre, correo y mensaje; los errores aparecen bajo cada campo.

## Registro e inicio de sesión
- **Registro**: nombre, correo y contraseña válidos → queda como CLIENTE y entra con sesión iniciada.
- **Ingresar**: correo y contraseña. **Salir** cierra la sesión.
- La sesión se mantiene al recargar y se renueva sola mientras el refresh token sea válido; si vence, se pide ingresar de nuevo.

## Cliente
- **Comprar**: en Carrito, botón *Comprar* (requiere sesión). Se crea el pedido y baja el stock.
- **Mis pedidos**: lista con estado y total. Los pendientes tienen botón *Cancelar*.

## Administrador (enlace *Admin* en la barra, solo rol ADMIN)
- **Productos**: crear, editar y eliminar.
- **Pedidos**: ver todos y cambiar estado.
- **Mensajes**: leer y eliminar mensajes de contacto.
- **Usuarios**: cambiar rol o eliminar.

## Mensajes frecuentes
| Mensaje | Qué hacer |
|---|---|
| No se pudo conectar con el servidor | Iniciar el backend y MySQL de XAMPP |
| Debes iniciar sesión | Ir a Ingresar |
| No tienes permisos | La página es solo para ADMIN |
| Correo o contraseña incorrectos | Revisar credenciales |

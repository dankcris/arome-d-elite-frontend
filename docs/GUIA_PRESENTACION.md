# Guía de presentación (defensa individual, 60 %)

| Indicador | Qué mostrar | Dónde |
|---|---|---|
| IE1.1.2 HTML/CSS | Etiquetas semánticas (header, nav, main, section, article, footer), Bootstrap + `globals.css` | `app/layout.tsx`, `components/Navbar.tsx`, `Footer.tsx`, `app/globals.css`, carpeta `Arome d'elite/` (versión HTML original) |
| IE1.2.2 Formularios JS | Etiquetas asociadas (`label htmlFor`), `autoComplete`, mensajes por campo, bloqueo de envío inválido | `lib/validaciones.ts`, `FormularioContacto`, `FormularioLogin`, `FormularioRegistro` |
| IE1.3.2 Repositorio | Historial de commits, ramas, aportes de cada integrante | GitHub frontend y backend |
| IE2.1.2 Frontend React | Componentes, props, estado (`useState`), contextos (`AuthProvider`, `CarritoProvider`), grilla Bootstrap responsiva (achicar la ventana) | `components/`, `app/` |
| IE2.3.2 Testeo | Correr `npm run test:cov`; explicar unitaria, mock, DOM, cobertura | `test/`, `docs/COBERTURA_TESTING.md` |
| IE3.1.2 Backend + BD | Entidades JPA, repositorios, servicios; tablas en phpMyAdmin (base `arome`) | `model/`, `repository/`, `service/` |
| IE3.2.2 REST + CRUD | Swagger y frontend haciendo crear/leer/actualizar/eliminar producto | `lib/api.ts`, `controller/`, `docs/APIS_E_INTEGRACION.md` |
| IE3.3.2 Acceso/seguridad | Login ADMIN vs CLIENTE; enlace Admin oculto; 401/403 en Swagger; recarga mantiene sesión; token renovado | `security/`, `SecurityConfig`, `AuthProvider`, `RutaProtegida` |

Orden sugerido (≈10 min): HTML/CSS → formularios → repo → React → pruebas → backend/BD → REST → seguridad.

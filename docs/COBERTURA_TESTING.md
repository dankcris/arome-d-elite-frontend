# Documento de cobertura del testing — Frontend

## Herramientas
Jasmine 5 (pruebas) + Karma (ejecutor) + webpack/Babel + Testing Library (DOM) + karma-coverage (Istanbul).
Navegador: Chrome headless (`npm test`) o jsdom (`npm run test:jsdom`).

## Comandos
```bash
npm test             # ejecutar pruebas
npm run test:cov     # pruebas + cobertura (carpeta coverage/, abrir coverage/html/index.html)
```

## Resultado (npm run test:cov:jsdom)
**122 pruebas, 122 correctas.**

| Métrica | Cobertura |
|---|---|
| Sentencias | 92.45 % (380/411) |
| Ramas | 89.65 % (208/232) |
| Funciones | 86.84 % (99/114) |
| Líneas | 92.40 % (377/408) |

## Cobertura por archivo (sentencias)
| Archivo | % | Archivo | % |
|---|---|---|---|
| AuthProvider | 93.44 | Navbar | 90.47 |
| AvisoCarrito | 100 | ProductoCard | 100 |
| BotonAgregar | 100 | RutaProtegida | 100 |
| CarritoProvider | 100 | TablaCarrito | 100 |
| Footer | 100 | ListaProductos | 100 |
| FormularioContacto | 81.08 | data/productos | 100 |
| FormularioLogin | 100 | lib/carrito | 100 |
| FormularioRegistro | 91.66 | lib/sesion | 96.66 |
| lib/api | 69.76 | lib/validaciones | 96.07 |

`lib/api` queda más bajo porque las funciones del panel admin se prueban por integración manual (Swagger + panel).

## Pruebas por archivo
| Archivo de pruebas | N° | Qué verifica |
|---|---|---|
| carrito.spec.ts | 21 | agregar, stock, +/-, eliminar, total, localStorage |
| sesion.spec.ts | 13 | guardar/cargar/borrar sesión, lectura de `exp`, roles |
| TablaCarrito.spec.tsx | 11 | render, cantidades, confirmación al eliminar |
| AuthProvider.spec.tsx | 10 | login, logout, recarga, renovación de token, fallos |
| api.spec.ts | 10 | cliente REST: token, errores, 401 → renovar |
| Navbar.spec.tsx | 9 | enlaces según sesión y rol |
| validaciones-api.spec.ts | 8 | validación de datos de login/registro/producto |
| validaciones.spec.ts | 7 | validar_texto, validar_correo |
| FormularioContacto.spec.tsx | 6 | errores por campo, envío |
| ProductoCard.spec.tsx | 6 | precio, oferta, stock |
| FormularioLogin.spec.tsx | 5 | validación y envío |
| ListaProductos.spec.tsx | 5 | listado y filtros |
| RutaProtegida.spec.tsx | 5 | sin sesión, sin rol, con rol |
| productos.spec.ts | 3 | datos locales |
| BotonAgregar.spec.tsx | 2 | agregar al carrito |
| Footer.spec.tsx | 1 | contenido del footer |

## Conceptos de testeo aplicados
- **Prueba unitaria**: una función o componente aislado.
- **Mock/stub**: `next/link`, `next/navigation` y `fetch` simulados (`test/mocks`, `test/ayudas.ts`).
- **Casos felices y de error**: ej. login correcto vs. 401, token vencido.
- **Manipulación del DOM**: Testing Library (render, clic, escribir, buscar por rol/texto).
- **Cobertura**: medida con Istanbul.

## Backend (`mvn test`, H2 en memoria)
`JwtServiceTest` (generar, tipo, firma inválida, vencido) · `PedidoServiceTest` (Mockito: stock, oferta, cancelar) · `ApiIntegracionTest` (401, 403, CRUD admin, login, refresh).

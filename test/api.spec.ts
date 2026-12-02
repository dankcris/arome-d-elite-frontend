import {
  ErrorApi,
  actualizar_producto,
  crear_pedido,
  enviar_contacto,
  eliminar_producto,
  listar_productos,
  login_api,
  normalizar_producto,
} from "@/lib/api";
import { crear_sesion, simular_fetch } from "./ayudas";

const producto_api = {
  id: 1,
  slug: "sauvage-dior",
  nombre: "Sauvage",
  marca: "Dior",
  categoria: "Masculinos",
  descripcion: null,
  precio: 89990,
  precio_oferta: null,
  stock: 10,
  imagen: "x.jpg",
};

describe("cliente de la API", () => {
  const fetchOriginal = (window as unknown as { fetch: unknown }).fetch;
  afterEach(() => {
    (window as unknown as { fetch: unknown }).fetch = fetchOriginal;
  });

  it("normalizar_producto convierte null en undefined / texto vacío", () => {
    const p = normalizar_producto(producto_api);
    expect(p.precio_oferta).toBeUndefined();
    expect(p.descripcion).toBe("");
  });

  it("listar_productos llama GET /api/productos y normaliza", async () => {
    const llamadas = simular_fetch(() => ({ estado: 200, cuerpo: [producto_api] }));
    const lista = await listar_productos();
    expect(llamadas[0].url).toBe("http://api.test/api/productos");
    expect(llamadas[0].init?.method).toBe("GET");
    expect(lista.length).toBe(1);
    expect(lista[0].precio_oferta).toBeUndefined();
  });

  it("login_api envía correo y clave en el cuerpo JSON", async () => {
    const sesion = crear_sesion();
    const llamadas = simular_fetch(() => ({ estado: 200, cuerpo: sesion }));
    const resultado = await login_api("a@b.cl", "clave123");
    expect(llamadas[0].url).toBe("http://api.test/api/auth/login");
    expect(llamadas[0].init?.method).toBe("POST");
    expect(JSON.parse(llamadas[0].init?.body as string)).toEqual({
      correo: "a@b.cl",
      password: "clave123",
    });
    expect(resultado.usuario.correo).toBe("tomas@test.cl");
  });

  it("las rutas protegidas envían el token en la cabecera Authorization", async () => {
    const llamadas = simular_fetch(() => ({ estado: 201, cuerpo: { id: 7, total: 100 } }));
    await crear_pedido("TOKEN123", [{ productoId: 1, cantidad: 2 }]);
    const cabeceras = llamadas[0].init?.headers as Record<string, string>;
    expect(cabeceras["Authorization"]).toBe("Bearer TOKEN123");
    expect(cabeceras["Content-Type"]).toBe("application/json");
  });

  it("las rutas públicas no envían Authorization", async () => {
    const llamadas = simular_fetch(() => ({ estado: 201, cuerpo: { id: 1 } }));
    await enviar_contacto({ nombre: "A", correo: "a@b.cl", mensaje: "hola" });
    const cabeceras = llamadas[0].init?.headers as Record<string, string>;
    expect(cabeceras["Authorization"]).toBeUndefined();
  });

  it("PUT y DELETE usan el método y la ruta correctos", async () => {
    const llamadas = simular_fetch((l) =>
      l.init?.method === "DELETE" ? { estado: 204 } : { estado: 200, cuerpo: producto_api }
    );
    await actualizar_producto("T", 5, {
      nombre: "N",
      marca: "M",
      categoria: "Unisex",
      descripcion: "",
      precio: 1000,
      stock: 1,
      imagen: "i",
    });
    await eliminar_producto("T", 5);
    expect(llamadas[0].init?.method).toBe("PUT");
    expect(llamadas[0].url).toBe("http://api.test/api/productos/5");
    expect(llamadas[1].init?.method).toBe("DELETE");
  });

  it("una respuesta 204 devuelve undefined sin leer el cuerpo", async () => {
    simular_fetch(() => ({ estado: 204 }));
    expect(await eliminar_producto("T", 1)).toBeUndefined();
  });

  it("un error del servidor se convierte en ErrorApi con su estado y mensaje", async () => {
    simular_fetch(() => ({ estado: 401, cuerpo: { estado: 401, mensaje: "Correo o contraseña incorrectos" } }));
    let error: unknown;
    try {
      await login_api("a@b.cl", "mala");
    } catch (e) {
      error = e;
    }
    expect(error instanceof ErrorApi).toBeTrue();
    expect((error as ErrorApi).estado).toBe(401);
    expect((error as ErrorApi).message).toBe("Correo o contraseña incorrectos");
  });

  it("conserva los errores de validación por campo (400)", async () => {
    simular_fetch(() => ({
      estado: 400,
      cuerpo: { estado: 400, mensaje: "Datos inválidos", errores: { correo: "debe ser un correo" } },
    }));
    let error: ErrorApi | null = null;
    try {
      await login_api("x", "y");
    } catch (e) {
      error = e as ErrorApi;
    }
    expect(error?.errores?.correo).toBe("debe ser un correo");
  });

  it("si no hay conexión lanza ErrorApi con estado 0", async () => {
    simular_fetch(() => new Error("fallo de red"));
    let error: ErrorApi | null = null;
    try {
      await listar_productos();
    } catch (e) {
      error = e as ErrorApi;
    }
    expect(error?.estado).toBe(0);
    expect(error?.message).toBe("No se pudo conectar con el servidor");
  });
});

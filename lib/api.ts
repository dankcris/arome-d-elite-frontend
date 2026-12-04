// Cliente de la API REST (Spring Boot). Todas las llamadas al backend pasan por aquí.
import type { Producto } from "@/data/productos";
import type { Rol, Sesion } from "@/lib/sesion";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export class ErrorApi extends Error {
  estado: number;
  errores?: Record<string, string>;

  constructor(estado: number, mensaje: string, errores?: Record<string, string>) {
    super(mensaje);
    this.estado = estado;
    this.errores = errores;
  }
}

type Opciones = {
  metodo?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  cuerpo?: unknown;
  token?: string;
};

async function pedir<T>(ruta: string, opciones: Opciones = {}): Promise<T> {
  const cabeceras: Record<string, string> = {};
  if (opciones.cuerpo !== undefined) {
    cabeceras["Content-Type"] = "application/json";
  }
  if (opciones.token) {
    cabeceras["Authorization"] = "Bearer " + opciones.token;
  }

  let respuesta;
  try {
    respuesta = await fetch(API_URL + ruta, {
      method: opciones.metodo ?? "GET",
      headers: cabeceras,
      body: opciones.cuerpo !== undefined ? JSON.stringify(opciones.cuerpo) : undefined,
    });
  } catch {
    throw new ErrorApi(0, "No se pudo conectar con el servidor");
  }

  if (respuesta.status === 204) {
    return undefined as T;
  }

  let datos: { mensaje?: string; errores?: Record<string, string> } | null = null;
  try {
    datos = await respuesta.json();
  } catch {
    datos = null;
  }

  if (!respuesta.ok) {
    throw new ErrorApi(
      respuesta.status,
      datos?.mensaje ?? "Error " + respuesta.status,
      datos?.errores
    );
  }
  return datos as T;
}

// ---------- Tipos de la API ----------

export type ProductoApi = Omit<Producto, "categoria" | "precio_oferta" | "descripcion"> & {
  categoria: string;
  descripcion: string | null;
  precio_oferta: number | null;
};

export type ProductoEntrada = {
  nombre: string;
  marca: string;
  categoria: string;
  descripcion: string;
  precio: number;
  precio_oferta?: number;
  stock: number;
  imagen: string;
};

export type ItemPedidoApi = {
  productoId: number;
  nombre: string;
  precioUnitario: number;
  cantidad: number;
  subtotal: number;
};

export type EstadoPedido = "PENDIENTE" | "PAGADO" | "ENVIADO" | "CANCELADO";

export type PedidoApi = {
  id: number;
  fecha: string;
  estado: EstadoPedido;
  total: number;
  cliente: string;
  items: ItemPedidoApi[];
};

export type ContactoApi = {
  id: number;
  nombre: string;
  correo: string;
  mensaje: string;
  fecha: string;
};

export type UsuarioApi = { id: number; nombre: string; correo: string; rol: Rol };

// El backend manda null cuando no hay oferta; el frontend usa undefined
export function normalizar_producto(p: ProductoApi): Producto {
  return {
    id: p.id,
    slug: p.slug,
    nombre: p.nombre,
    marca: p.marca,
    categoria: p.categoria as Producto["categoria"],
    descripcion: p.descripcion ?? "",
    precio: p.precio,
    precio_oferta: p.precio_oferta ?? undefined,
    stock: p.stock,
    imagen: p.imagen,
  };
}

// ---------- Autenticación ----------

export function login_api(correo: string, password: string): Promise<Sesion> {
  return pedir<Sesion>("/api/auth/login", { metodo: "POST", cuerpo: { correo, password } });
}

export function registro_api(nombre: string, correo: string, password: string): Promise<Sesion> {
  return pedir<Sesion>("/api/auth/registro", {
    metodo: "POST",
    cuerpo: { nombre, correo, password },
  });
}

export function refrescar_token(refreshToken: string): Promise<Sesion> {
  return pedir<Sesion>("/api/auth/refresh", { metodo: "POST", cuerpo: { refreshToken } });
}

// ---------- Productos ----------

export async function listar_productos(): Promise<Producto[]> {
  const lista = await pedir<ProductoApi[]>("/api/productos");
  return lista.map(normalizar_producto);
}

export async function buscar_producto_api(slug: string): Promise<Producto> {
  const p = await pedir<ProductoApi>("/api/productos/slug/" + encodeURIComponent(slug));
  return normalizar_producto(p);
}

export function crear_producto(token: string, datos: ProductoEntrada): Promise<ProductoApi> {
  return pedir<ProductoApi>("/api/productos", { metodo: "POST", cuerpo: datos, token });
}

export function actualizar_producto(
  token: string,
  id: number,
  datos: ProductoEntrada
): Promise<ProductoApi> {
  return pedir<ProductoApi>("/api/productos/" + id, { metodo: "PUT", cuerpo: datos, token });
}

export function eliminar_producto(token: string, id: number): Promise<void> {
  return pedir<void>("/api/productos/" + id, { metodo: "DELETE", token });
}

// ---------- Pedidos ----------

export function crear_pedido(
  token: string,
  items: { productoId: number; cantidad: number }[]
): Promise<PedidoApi> {
  return pedir<PedidoApi>("/api/pedidos", { metodo: "POST", cuerpo: { items }, token });
}

export function mis_pedidos(token: string): Promise<PedidoApi[]> {
  return pedir<PedidoApi[]>("/api/pedidos/mis-pedidos", { token });
}

export function todos_los_pedidos(token: string): Promise<PedidoApi[]> {
  return pedir<PedidoApi[]>("/api/pedidos", { token });
}

export function cancelar_pedido(token: string, id: number): Promise<PedidoApi> {
  return pedir<PedidoApi>("/api/pedidos/" + id + "/cancelar", { metodo: "PUT", token });
}

export function cambiar_estado_pedido(
  token: string,
  id: number,
  estado: EstadoPedido
): Promise<PedidoApi> {
  return pedir<PedidoApi>("/api/pedidos/" + id + "/estado", {
    metodo: "PATCH",
    cuerpo: { estado },
    token,
  });
}

// ---------- Contacto ----------

export function enviar_contacto(datos: {
  nombre: string;
  correo: string;
  mensaje: string;
}): Promise<ContactoApi> {
  return pedir<ContactoApi>("/api/contactos", { metodo: "POST", cuerpo: datos });
}

export function listar_contactos(token: string): Promise<ContactoApi[]> {
  return pedir<ContactoApi[]>("/api/contactos", { token });
}

export function eliminar_contacto(token: string, id: number): Promise<void> {
  return pedir<void>("/api/contactos/" + id, { metodo: "DELETE", token });
}

// ---------- Usuarios (solo ADMIN) ----------

export function listar_usuarios(token: string): Promise<UsuarioApi[]> {
  return pedir<UsuarioApi[]>("/api/usuarios", { token });
}

export function cambiar_rol(token: string, id: number, rol: Rol): Promise<UsuarioApi> {
  return pedir<UsuarioApi>("/api/usuarios/" + id + "/rol", {
    metodo: "PUT",
    cuerpo: { rol },
    token,
  });
}

export function eliminar_usuario(token: string, id: number): Promise<void> {
  return pedir<void>("/api/usuarios/" + id, { metodo: "DELETE", token });
}

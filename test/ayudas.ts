import type { Sesion } from "@/lib/sesion";

function base64url(texto: string): string {
  return btoa(texto).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// Crea un JWT falso (sin firma real) con la expiración indicada, en segundos desde ahora
export function crear_token(segundos: number): string {
  const exp = Math.floor(Date.now() / 1000) + segundos;
  return base64url('{"alg":"HS256"}') + "." + base64url(JSON.stringify({ exp })) + ".firma";
}

export function crear_sesion(rol: "ADMIN" | "CLIENTE" = "CLIENTE", segundosAccess = 1800): Sesion {
  return {
    accessToken: crear_token(segundosAccess),
    refreshToken: crear_token(3600),
    usuario: { id: 1, nombre: "Tomás", correo: "tomas@test.cl", rol },
  };
}

type Llamada = { url: string; init?: RequestInit };

// Reemplaza fetch por una función simulada. Devuelve la lista de llamadas realizadas.
export function simular_fetch(
  responder: (llamada: Llamada) => { estado: number; cuerpo?: unknown } | Error
): Llamada[] {
  const llamadas: Llamada[] = [];
  (window as unknown as { fetch: unknown }).fetch = (url: string, init?: RequestInit) => {
    const llamada = { url, init };
    llamadas.push(llamada);
    const r = responder(llamada);
    if (r instanceof Error) {
      return Promise.reject(r);
    }
    return Promise.resolve({
      ok: r.estado >= 200 && r.estado < 300,
      status: r.estado,
      json: () =>
        r.cuerpo === undefined ? Promise.reject(new Error("sin cuerpo")) : Promise.resolve(r.cuerpo),
    });
  };
  return llamadas;
}

// Espera hasta que se cumpla una condición. Se usa en vez de waitFor(() => expect(...)) porque
// los expect de Jasmine no lanzan error al fallar y waitFor terminaría de inmediato.
export async function esperar_que(condicion: () => boolean, ms: number = 2000): Promise<void> {
  const limite = Date.now() + ms;
  while (!condicion()) {
    if (Date.now() > limite) {
      throw new Error("La condición no se cumplió a tiempo");
    }
    await new Promise((r) => setTimeout(r, 10));
  }
}

// Manejo de la sesión en el navegador: se guarda en localStorage para que sobreviva a las recargas de página.

export type Rol = "ADMIN" | "CLIENTE";

export type UsuarioSesion = {
  id: number;
  nombre: string;
  correo: string;
  rol: Rol;
};

export type Sesion = {
  accessToken: string;
  refreshToken: string;
  usuario: UsuarioSesion;
};

const CLAVE = "sesion_arome";

export function guardar_sesion(sesion: Sesion): void {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(sesion));
  } catch {
    // sin almacenamiento disponible: la sesión dura hasta recargar
  }
}

export function cargar_sesion(): Sesion | null {
  try {
    const texto = localStorage.getItem(CLAVE);
    if (!texto) {
      return null;
    }
    const datos = JSON.parse(texto);
    // se revisa la forma de los datos: si alguien los modificó a mano, se descarta la sesión
    if (
      typeof datos.accessToken !== "string" ||
      typeof datos.refreshToken !== "string" ||
      !datos.usuario ||
      typeof datos.usuario.correo !== "string" ||
      (datos.usuario.rol !== "ADMIN" && datos.usuario.rol !== "CLIENTE")
    ) {
      return null;
    }
    return datos as Sesion;
  } catch {
    return null;
  }
}

export function borrar_sesion(): void {
  try {
    localStorage.removeItem(CLAVE);
  } catch {
    // se ignora
  }
}

// Lee el campo "exp" (segundos) del payload de un JWT. Devuelve null si el token no se puede leer.
export function leer_exp(token: string): number | null {
  try {
    const partes = token.split(".");
    if (partes.length !== 3) {
      return null;
    }
    const base64 = partes[1].replace(/-/g, "+").replace(/_/g, "/");
    const relleno = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(relleno));
    return typeof payload.exp === "number" ? payload.exp : null;
  } catch {
    return null;
  }
}

// Un token se considera vencido 10 segundos antes de su hora real (margen por demoras de red)
export function token_expirado(token: string, ahora: number = Date.now()): boolean {
  const exp = leer_exp(token);
  if (exp === null) {
    return true;
  }
  return exp * 1000 - 10000 <= ahora;
}

export function tiene_rol(usuario: UsuarioSesion | null, roles: Rol[]): boolean {
  if (!usuario) {
    return false;
  }
  return roles.includes(usuario.rol);
}

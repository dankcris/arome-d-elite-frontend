"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ErrorApi, login_api, refrescar_token, registro_api } from "@/lib/api";
import {
  borrar_sesion,
  cargar_sesion,
  guardar_sesion,
  tiene_rol,
  token_expirado,
} from "@/lib/sesion";
import type { Rol, Sesion, UsuarioSesion } from "@/lib/sesion";

type ContextoAuth = {
  sesion: Sesion | null;
  usuario: UsuarioSesion | null;
  cargando: boolean;
  login: (correo: string, password: string) => Promise<void>;
  registro: (nombre: string, correo: string, password: string) => Promise<void>;
  logout: () => void;
  autenticado: <T>(accion: (token: string) => Promise<T>) => Promise<T>;
  tieneRol: (roles: Rol[]) => boolean;
};

const Contexto = createContext<ContextoAuth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [cargando, setCargando] = useState(true);
  // la referencia siempre tiene la sesión más nueva (útil dentro de funciones async)
  const sesionRef = useRef<Sesion | null>(null);

  const fijar = useCallback((nueva: Sesion | null) => {
    sesionRef.current = nueva;
    setSesion(nueva);
    if (nueva) {
      guardar_sesion(nueva);
    } else {
      borrar_sesion();
    }
  }, []);

  // Renueva los tokens con el refresh token. Si falla, se cierra la sesión.
  const renovar = useCallback(async (): Promise<Sesion> => {
    const actual = sesionRef.current;
    if (!actual) {
      throw new ErrorApi(401, "Debes iniciar sesión");
    }
    try {
      const nueva = await refrescar_token(actual.refreshToken);
      fijar(nueva);
      return nueva;
    } catch {
      fijar(null);
      throw new ErrorApi(401, "Tu sesión expiró. Inicia sesión nuevamente.");
    }
  }, [fijar]);

  // Al cargar la página (o recargarla) se recupera la sesión guardada
  useEffect(() => {
    let activo = true;
    async function restaurar() {
      const guardada = cargar_sesion();
      if (guardada) {
        sesionRef.current = guardada;
        if (!token_expirado(guardada.accessToken)) {
          setSesion(guardada);
        } else if (!token_expirado(guardada.refreshToken)) {
          try {
            await renovar();
          } catch {
            // renovar ya cerró la sesión
          }
        } else {
          fijar(null);
        }
      }
      if (activo) {
        setCargando(false);
      }
    }
    restaurar();
    return () => {
      activo = false;
    };
  }, [fijar, renovar]);

  const login = useCallback(
    async (correo: string, password: string) => {
      fijar(await login_api(correo, password));
    },
    [fijar]
  );

  const registro = useCallback(
    async (nombre: string, correo: string, password: string) => {
      fijar(await registro_api(nombre, correo, password));
    },
    [fijar]
  );

  const logout = useCallback(() => {
    fijar(null);
  }, [fijar]);

  // Ejecuta una llamada que necesita token. Renueva el token antes si venció,
  // y si el servidor responde 401 intenta renovar una vez y repetir la llamada.
  const autenticado = useCallback(
    async <T,>(accion: (token: string) => Promise<T>): Promise<T> => {
      let actual = sesionRef.current;
      if (!actual) {
        throw new ErrorApi(401, "Debes iniciar sesión");
      }
      if (token_expirado(actual.accessToken)) {
        actual = await renovar();
      }
      try {
        return await accion(actual.accessToken);
      } catch (error) {
        if (error instanceof ErrorApi && error.estado === 401) {
          const nueva = await renovar();
          return await accion(nueva.accessToken);
        }
        throw error;
      }
    },
    [renovar]
  );

  const usuario = sesion ? sesion.usuario : null;

  function tieneRol(roles: Rol[]): boolean {
    return tiene_rol(usuario, roles);
  }

  return (
    <Contexto.Provider
      value={{ sesion, usuario, cargando, login, registro, logout, autenticado, tieneRol }}
    >
      {children}
    </Contexto.Provider>
  );
}

export function useAuth(): ContextoAuth {
  const contexto = useContext(Contexto);
  if (!contexto) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return contexto;
}

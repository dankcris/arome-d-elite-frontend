"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useAuth } from "@/components/AuthProvider";
import type { Rol } from "@/lib/sesion";

type Props = {
  roles?: Rol[];
  children: ReactNode;
};

// Muestra el contenido solo si hay sesión y (si se indican roles) el usuario tiene uno de ellos.
// Importante: esto protege la interfaz; la seguridad real la hace el backend con JWT.
export function RutaProtegida({ roles, children }: Props) {
  const { usuario, cargando, tieneRol } = useAuth();

  if (cargando) {
    return <p className="text-muted">Cargando sesión...</p>;
  }

  if (!usuario) {
    return (
      <div className="alert alert-warning" role="alert">
        Debes iniciar sesión para ver esta página.{" "}
        <Link href="/login" className="alert-link">
          Iniciar sesión
        </Link>
      </div>
    );
  }

  if (roles && !tieneRol(roles)) {
    return (
      <div className="alert alert-danger" role="alert">
        No tienes permisos para ver esta página.{" "}
        <Link href="/" className="alert-link">
          Volver al inicio
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}

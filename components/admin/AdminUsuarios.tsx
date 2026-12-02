"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { cambiar_rol, eliminar_usuario, listar_usuarios } from "@/lib/api";
import type { UsuarioApi } from "@/lib/api";
import type { Rol } from "@/lib/sesion";

export function AdminUsuarios() {
  const { autenticado, usuario: yo } = useAuth();
  const [usuarios, setUsuarios] = useState<UsuarioApi[]>([]);
  const [error, setError] = useState("");

  const cargar = useCallback(() => {
    autenticado((token) => listar_usuarios(token))
      .then((lista) => setUsuarios(lista))
      .catch((err) => setError(err instanceof Error ? err.message : "Error al cargar"));
  }, [autenticado]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function cambiarRol(id: number, rol: Rol) {
    setError("");
    try {
      await autenticado((token) => cambiar_rol(token, id, rol));
      cargar();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cambiar el rol");
    }
  }

  async function eliminar(u: UsuarioApi) {
    if (!window.confirm("¿Eliminar al usuario " + u.correo + "?")) {
      return;
    }
    setError("");
    try {
      await autenticado((token) => eliminar_usuario(token, u.id));
      cargar();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo eliminar");
    }
  }

  return (
    <div>
      {error && <p className="alert alert-danger" role="alert">{error}</p>}
      <div className="table-responsive">
        <table className="table table-striped align-middle">
          <thead>
            <tr>
              <th>Id</th>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Rol</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => {
              const esYo = yo !== null && yo.correo === u.correo;
              return (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.nombre}</td>
                  <td>{u.correo}</td>
                  <td>
                    <select
                      className="form-select form-select-sm"
                      aria-label={"Rol de " + u.correo}
                      value={u.rol}
                      disabled={esYo}
                      onChange={(e) => cambiarRol(u.id, e.target.value as Rol)}
                    >
                      <option value="CLIENTE">CLIENTE</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                  <td>
                    {!esYo && (
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => eliminar(u)}>
                        Eliminar
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

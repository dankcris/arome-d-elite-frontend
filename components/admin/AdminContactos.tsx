"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { eliminar_contacto, listar_contactos } from "@/lib/api";
import type { ContactoApi } from "@/lib/api";

export function AdminContactos() {
  const { autenticado } = useAuth();
  const [mensajes, setMensajes] = useState<ContactoApi[]>([]);
  const [error, setError] = useState("");

  const cargar = useCallback(() => {
    autenticado((token) => listar_contactos(token))
      .then((lista) => setMensajes(lista))
      .catch((err) => setError(err instanceof Error ? err.message : "Error al cargar"));
  }, [autenticado]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function eliminar(id: number) {
    if (!window.confirm("¿Eliminar este mensaje?")) {
      return;
    }
    try {
      await autenticado((token) => eliminar_contacto(token, id));
      cargar();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo eliminar");
    }
  }

  return (
    <div>
      {error && <p className="alert alert-danger" role="alert">{error}</p>}
      {mensajes.length === 0 ? (
        <p className="alert alert-secondary">No hay mensajes.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped align-middle">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Mensaje</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {mensajes.map((m) => (
                <tr key={m.id}>
                  <td>{new Date(m.fecha).toLocaleString("es-CL")}</td>
                  <td>{m.nombre}</td>
                  <td>{m.correo}</td>
                  <td>{m.mensaje}</td>
                  <td>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => eliminar(m.id)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

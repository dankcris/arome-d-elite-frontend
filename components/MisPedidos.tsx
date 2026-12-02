"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { cancelar_pedido, mis_pedidos } from "@/lib/api";
import type { PedidoApi } from "@/lib/api";
import { formato_clp } from "@/lib/carrito";

export function MisPedidos() {
  const { autenticado } = useAuth();
  const [pedidos, setPedidos] = useState<PedidoApi[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargar = useCallback(() => {
    autenticado((token) => mis_pedidos(token))
      .then((lista) => setPedidos(lista))
      .catch((err) => setError(err instanceof Error ? err.message : "No se pudieron cargar los pedidos"))
      .finally(() => setCargando(false));
  }, [autenticado]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function cancelar(id: number) {
    if (!window.confirm("¿Seguro que deseas cancelar este pedido?")) {
      return;
    }
    setError("");
    try {
      await autenticado((token) => cancelar_pedido(token, id));
      cargar();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cancelar el pedido");
    }
  }

  if (cargando) {
    return <p className="text-muted">Cargando pedidos...</p>;
  }

  return (
    <section>
      <h2>Mis pedidos</h2>
      {error && (
        <p className="alert alert-danger" role="alert">
          {error}
        </p>
      )}
      {pedidos.length === 0 ? (
        <p className="alert alert-secondary">Aún no tienes pedidos.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped align-middle">
            <thead>
              <tr>
                <th>N°</th>
                <th>Fecha</th>
                <th>Detalle</th>
                <th>Total</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {pedidos.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{new Date(p.fecha).toLocaleString("es-CL")}</td>
                  <td>{p.items.map((i) => i.cantidad + " x " + i.nombre).join(", ")}</td>
                  <td>{formato_clp(p.total)}</td>
                  <td>
                    <span className="badge text-bg-secondary">{p.estado}</span>
                  </td>
                  <td>
                    {p.estado === "PENDIENTE" && (
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => cancelar(p.id)}
                      >
                        Cancelar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

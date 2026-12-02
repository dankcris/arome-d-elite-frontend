"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { cambiar_estado_pedido, todos_los_pedidos } from "@/lib/api";
import type { EstadoPedido, PedidoApi } from "@/lib/api";
import { formato_clp } from "@/lib/carrito";

const ESTADOS: EstadoPedido[] = ["PENDIENTE", "PAGADO", "ENVIADO", "CANCELADO"];

export function AdminPedidos() {
  const { autenticado } = useAuth();
  const [pedidos, setPedidos] = useState<PedidoApi[]>([]);
  const [error, setError] = useState("");

  const cargar = useCallback(() => {
    autenticado((token) => todos_los_pedidos(token))
      .then((lista) => setPedidos(lista))
      .catch((err) => setError(err instanceof Error ? err.message : "Error al cargar"));
  }, [autenticado]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function cambiar(id: number, estado: EstadoPedido) {
    setError("");
    try {
      await autenticado((token) => cambiar_estado_pedido(token, id, estado));
      cargar();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cambiar el estado");
    }
  }

  return (
    <div>
      {error && <p className="alert alert-danger" role="alert">{error}</p>}
      {pedidos.length === 0 ? (
        <p className="alert alert-secondary">No hay pedidos.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped align-middle">
            <thead>
              <tr>
                <th>N°</th>
                <th>Cliente</th>
                <th>Detalle</th>
                <th>Total</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {pedidos.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.cliente}</td>
                  <td>{p.items.map((i) => i.cantidad + " x " + i.nombre).join(", ")}</td>
                  <td>{formato_clp(p.total)}</td>
                  <td>
                    <select
                      className="form-select form-select-sm"
                      aria-label={"Estado del pedido " + p.id}
                      value={p.estado}
                      disabled={p.estado === "CANCELADO"}
                      onChange={(e) => cambiar(p.id, e.target.value as EstadoPedido)}
                    >
                      {ESTADOS.map((e) => (
                        <option key={e} value={e}>{e}</option>
                      ))}
                    </select>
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

"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useCarrito } from "@/components/CarritoProvider";
import { crear_pedido } from "@/lib/api";
import { calcular_total, formato_clp } from "@/lib/carrito";

// Finaliza la compra: envía el carrito al backend (POST /api/pedidos). Requiere sesión.
export function BotonComprar() {
  const { carrito, vaciar } = useCarrito();
  const { usuario, cargando, autenticado } = useAuth();
  const [enviando, setEnviando] = useState(false);
  const [exito, setExito] = useState("");
  const [error, setError] = useState("");

  if (carrito.length === 0 && !exito) {
    return null;
  }

  async function comprar() {
    setError("");
    setExito("");
    setEnviando(true);
    try {
      const items = carrito.map((item) => ({ productoId: item.id, cantidad: item.cantidad }));
      const pedido = await autenticado((token) => crear_pedido(token, items));
      vaciar();
      setExito("Pedido #" + pedido.id + " creado por " + formato_clp(pedido.total) + ".");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear el pedido");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="mt-3">
      {exito && (
        <div className="alert alert-success" role="status">
          {exito} <Link href="/mis-pedidos">Ver mis pedidos</Link>
        </div>
      )}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      {carrito.length > 0 && !cargando && !usuario && (
        <div className="alert alert-warning" role="alert">
          Para finalizar la compra debes{" "}
          <Link href="/login" className="alert-link">
            iniciar sesión
          </Link>{" "}
          o{" "}
          <Link href="/registro" className="alert-link">
            crear una cuenta
          </Link>
          .
        </div>
      )}
      {carrito.length > 0 && usuario && (
        <div className="text-end">
          <button type="button" className="btn btn-success btn-lg" disabled={enviando} onClick={comprar}>
            {enviando ? "Procesando..." : "Finalizar compra (" + formato_clp(calcular_total(carrito)) + ")"}
          </button>
        </div>
      )}
    </div>
  );
}

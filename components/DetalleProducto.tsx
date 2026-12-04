"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { buscar_producto } from "@/data/productos";
import type { Producto } from "@/data/productos";
import { ErrorApi, buscar_producto_api } from "@/lib/api";
import { formato_clp } from "@/lib/carrito";
import { BotonAgregar } from "@/components/BotonAgregar";

export function DetalleProducto({ slug }: { slug: string }) {
  const [producto, setProducto] = useState<Producto | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;
    buscar_producto_api(slug)
      .then((p) => {
        if (activo) {
          setProducto(p);
        }
      })
      .catch((error) => {
        // 404 = no existe. Si el servidor no responde se usa el catálogo local.
        if (activo && !(error instanceof ErrorApi && error.estado === 404)) {
          setProducto(buscar_producto(slug) ?? null);
        }
      })
      .finally(() => {
        if (activo) {
          setCargando(false);
        }
      });
    return () => {
      activo = false;
    };
  }, [slug]);

  if (cargando) {
    return <p className="text-muted">Cargando producto...</p>;
  }

  if (!producto) {
    return (
      <div className="alert alert-warning">
        Producto no encontrado. <Link href="/productos">Ver productos</Link>
      </div>
    );
  }

  return (
    <div className="row g-4">
      <div className="col-12 col-md-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={producto.imagen} alt={producto.nombre} className="img-fluid rounded" />
      </div>
      <div className="col-12 col-md-7">
        <span className="badge text-bg-secondary mb-2">{producto.categoria}</span>
        <h2>
          {producto.nombre} - {producto.marca}
        </h2>
        <p>{producto.descripcion}</p>
        <p className="fs-4">
          {producto.precio_oferta !== undefined ? (
            <>
              <span className="text-decoration-line-through text-muted me-2">
                {formato_clp(producto.precio)}
              </span>
              <span className="fw-bold text-danger">{formato_clp(producto.precio_oferta)}</span>
            </>
          ) : (
            <span className="fw-bold">{formato_clp(producto.precio)}</span>
          )}
        </p>
        <p className="text-muted">Stock disponible: {producto.stock}</p>
        <div className="d-flex gap-2">
          <BotonAgregar producto={producto} />
          <Link href="/productos" className="btn btn-outline-secondary btn-lg">
            Volver
          </Link>
        </div>
      </div>
    </div>
  );
}

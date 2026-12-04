"use client";

import { useEffect, useState } from "react";
import { productos as productos_locales } from "@/data/productos";
import type { Producto } from "@/data/productos";
import { listar_productos } from "@/lib/api";
import { ListaProductos } from "@/components/ListaProductos";

type Props = {
  titulo: string;
  soloOfertas?: boolean;
};

// Carga los productos desde el backend. Si el servidor no responde, muestra el catálogo local.
export function CatalogoProductos({ titulo, soloOfertas }: Props) {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [sinServidor, setSinServidor] = useState(false);

  useEffect(() => {
    let activo = true;
    listar_productos()
      .then((lista) => {
        if (activo) {
          setProductos(lista);
        }
      })
      .catch(() => {
        if (activo) {
          setProductos(productos_locales);
          setSinServidor(true);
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
  }, []);

  if (cargando) {
    return <p className="text-muted">Cargando productos...</p>;
  }

  const lista = soloOfertas ? productos.filter((p) => p.precio_oferta !== undefined) : productos;

  return (
    <>
      {sinServidor && (
        <div className="alert alert-warning" role="alert">
          No hay conexión con el servidor. Se muestra el catálogo local de ejemplo.
        </div>
      )}
      <ListaProductos productos={lista} titulo={titulo} />
    </>
  );
}

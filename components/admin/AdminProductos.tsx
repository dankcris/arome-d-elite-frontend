"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useAuth } from "@/components/AuthProvider";
import { CATEGORIAS } from "@/data/productos";
import type { Producto } from "@/data/productos";
import {
  actualizar_producto,
  crear_producto,
  eliminar_producto,
  listar_productos,
} from "@/lib/api";
import { formato_clp } from "@/lib/carrito";
import { validar_producto } from "@/lib/validaciones";
import type { DatosProducto, ErroresProducto } from "@/lib/validaciones";

const VACIO: DatosProducto = {
  nombre: "",
  marca: "",
  categoria: "Unisex",
  precio: "",
  precio_oferta: "",
  stock: "",
  imagen: "",
};

// CRUD de productos (solo ADMIN): lista, crear, editar y eliminar
export function AdminProductos() {
  const { autenticado } = useAuth();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [datos, setDatos] = useState<DatosProducto>(VACIO);
  const [descripcion, setDescripcion] = useState("");
  const [editando, setEditando] = useState<number | null>(null);
  const [errores, setErrores] = useState<ErroresProducto>({});
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const cargar = useCallback(() => {
    listar_productos()
      .then((lista) => setProductos(lista))
      .catch((err) => setError(err instanceof Error ? err.message : "Error al cargar"));
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  function cambiar(campo: keyof DatosProducto, valor: string) {
    setDatos({ ...datos, [campo]: valor });
  }

  function limpiar() {
    setDatos(VACIO);
    setDescripcion("");
    setEditando(null);
    setErrores({});
  }

  function editar(p: Producto) {
    setEditando(p.id);
    setDescripcion(p.descripcion);
    setDatos({
      nombre: p.nombre,
      marca: p.marca,
      categoria: p.categoria,
      precio: String(p.precio),
      precio_oferta: p.precio_oferta !== undefined ? String(p.precio_oferta) : "",
      stock: String(p.stock),
      imagen: p.imagen,
    });
    setMensaje("");
    setError("");
  }

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMensaje("");
    setError("");
    const nuevos = validar_producto(datos);
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) {
      return;
    }
    const cuerpo = {
      nombre: datos.nombre.trim(),
      marca: datos.marca.trim(),
      categoria: datos.categoria,
      descripcion: descripcion.trim(),
      precio: Number(datos.precio),
      precio_oferta: datos.precio_oferta.trim() === "" ? undefined : Number(datos.precio_oferta),
      stock: Number(datos.stock),
      imagen: datos.imagen.trim(),
    };
    try {
      if (editando === null) {
        await autenticado((token) => crear_producto(token, cuerpo));
        setMensaje("Producto creado.");
      } else {
        await autenticado((token) => actualizar_producto(token, editando, cuerpo));
        setMensaje("Producto actualizado.");
      }
      limpiar();
      cargar();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar");
    }
  }

  async function eliminar(p: Producto) {
    if (!window.confirm("¿Eliminar el producto " + p.nombre + "?")) {
      return;
    }
    setMensaje("");
    setError("");
    try {
      await autenticado((token) => eliminar_producto(token, p.id));
      setMensaje("Producto eliminado.");
      cargar();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo eliminar");
    }
  }

  function campo(nombre: keyof DatosProducto, etiqueta: string, tipo: string = "text") {
    return (
      <div className="col-12 col-md-6">
        <label htmlFor={"prod_" + nombre} className="form-label">{etiqueta}</label>
        <input
          id={"prod_" + nombre}
          type={tipo}
          className={errores[nombre] ? "form-control is-invalid" : "form-control"}
          value={datos[nombre]}
          onChange={(e) => cambiar(nombre, e.target.value)}
        />
        <div className="invalid-feedback">{errores[nombre]}</div>
      </div>
    );
  }

  return (
    <div>
      {mensaje && <p className="alert alert-success" role="status">{mensaje}</p>}
      {error && <p className="alert alert-danger" role="alert">{error}</p>}

      <form onSubmit={guardar} noValidate className="card card-body mb-4" aria-label="Formulario de producto">
        <h3 className="h5">{editando === null ? "Nuevo producto" : "Editar producto"}</h3>
        <div className="row g-3">
          {campo("nombre", "Nombre")}
          {campo("marca", "Marca")}
          <div className="col-12 col-md-6">
            <label htmlFor="prod_categoria" className="form-label">Categoría</label>
            <select
              id="prod_categoria"
              className="form-select"
              value={datos.categoria}
              onChange={(e) => cambiar("categoria", e.target.value)}
            >
              {CATEGORIAS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          {campo("precio", "Precio")}
          {campo("precio_oferta", "Precio de oferta (opcional)")}
          {campo("stock", "Stock")}
          {campo("imagen", "Dirección de la imagen")}
          <div className="col-12 col-md-6">
            <label htmlFor="prod_descripcion" className="form-label">Descripción</label>
            <input
              id="prod_descripcion"
              type="text"
              className="form-control"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />
          </div>
        </div>
        <div className="d-flex gap-2 mt-3">
          <button type="submit" className="btn btn-primary">
            {editando === null ? "Crear" : "Guardar cambios"}
          </button>
          {editando !== null && (
            <button type="button" className="btn btn-outline-secondary" onClick={limpiar}>
              Cancelar edición
            </button>
          )}
        </div>
      </form>

      <div className="table-responsive">
        <table className="table table-striped align-middle">
          <thead>
            <tr>
              <th>Id</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Oferta</th>
              <th>Stock</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.nombre} - {p.marca}</td>
                <td>{p.categoria}</td>
                <td>{formato_clp(p.precio)}</td>
                <td>{p.precio_oferta !== undefined ? formato_clp(p.precio_oferta) : "-"}</td>
                <td>{p.stock}</td>
                <td>
                  <div className="d-flex gap-2">
                    <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => editar(p)}>
                      Editar
                    </button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => eliminar(p)}>
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

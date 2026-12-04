"use client";

import { useState } from "react";
import { AdminContactos } from "@/components/admin/AdminContactos";
import { AdminPedidos } from "@/components/admin/AdminPedidos";
import { AdminProductos } from "@/components/admin/AdminProductos";
import { AdminUsuarios } from "@/components/admin/AdminUsuarios";

const pestanas = ["Productos", "Pedidos", "Mensajes", "Usuarios"];

export function PanelAdmin() {
  const [activa, setActiva] = useState("Productos");

  return (
    <section>
      <h2 className="mb-3">Panel de administración</h2>
      <ul className="nav nav-tabs mb-3">
        {pestanas.map((nombre) => (
          <li className="nav-item" key={nombre}>
            <button
              type="button"
              className={activa === nombre ? "nav-link active" : "nav-link"}
              onClick={() => setActiva(nombre)}
            >
              {nombre}
            </button>
          </li>
        ))}
      </ul>
      {activa === "Productos" && <AdminProductos />}
      {activa === "Pedidos" && <AdminPedidos />}
      {activa === "Mensajes" && <AdminContactos />}
      {activa === "Usuarios" && <AdminUsuarios />}
    </section>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { ReactNode } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useCarrito } from "@/components/CarritoProvider";
import { calcular_total, contar_items, formato_clp } from "@/lib/carrito";

const enlaces = [
  { href: "/", texto: "Inicio" },
  { href: "/productos", texto: "Productos" },
  { href: "/ofertas", texto: "Ofertas" },
  { href: "/nosotros", texto: "Nosotros" },
  { href: "/contacto", texto: "Contacto" },
];

export function Navbar() {
  const pathname = usePathname();
  const { carrito } = useCarrito();
  const { usuario, cargando, tieneRol, logout } = useAuth();
  const [abierto, setAbierto] = useState(false);

  const items: ReactNode[] = [];
  enlaces.forEach((enlace) => {
    const activo = pathname === enlace.href;
    items.push(
      <li className="nav-item" key={enlace.href}>
        <Link
          className={activo ? "nav-link active" : "nav-link"}
          href={enlace.href}
          aria-current={activo ? "page" : undefined}
          onClick={() => setAbierto(false)}
        >
          {enlace.texto}
        </Link>
      </li>
    );
  });

  // enlaces que dependen del rol: el panel Admin solo lo ve un ADMIN
  if (usuario) {
    items.push(
      <li className="nav-item" key="/mis-pedidos">
        <Link
          className={pathname === "/mis-pedidos" ? "nav-link active" : "nav-link"}
          href="/mis-pedidos"
          onClick={() => setAbierto(false)}
        >
          Mis pedidos
        </Link>
      </li>
    );
  }
  if (tieneRol(["ADMIN"])) {
    items.push(
      <li className="nav-item" key="/admin">
        <Link
          className={pathname === "/admin" ? "nav-link active" : "nav-link"}
          href="/admin"
          onClick={() => setAbierto(false)}
        >
          Admin
        </Link>
      </li>
    );
  }

  let zonaSesion: ReactNode = null;
  if (!cargando) {
    zonaSesion = usuario ? (
      <div className="d-flex align-items-center gap-2 me-lg-3 mb-2 mb-lg-0">
        <span className="navbar-text text-light" data-testid="nombre-usuario">
          Hola, {usuario.nombre}
        </span>
        <button type="button" className="btn btn-outline-light btn-sm" onClick={logout}>
          Salir
        </button>
      </div>
    ) : (
      <div className="d-flex gap-2 me-lg-3 mb-2 mb-lg-0">
        <Link className="btn btn-outline-light btn-sm" href="/login">
          Ingresar
        </Link>
        <Link className="btn btn-outline-light btn-sm" href="/registro">
          Registrarse
        </Link>
      </div>
    );
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark navbar-arome">
      <div className="container">
        <Link className="navbar-brand" href="/">
          Arome d&apos;elite
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          aria-label="Abrir menú"
          aria-expanded={abierto}
          onClick={() => setAbierto(!abierto)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div
          className={abierto ? "collapse navbar-collapse show" : "collapse navbar-collapse"}
          id="menu-principal"
        >
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">{items}</ul>
          {zonaSesion}
          <Link className="btn btn-warning" href="/carrito">
            Carrito{" "}
            <span className="badge text-bg-dark" data-testid="cantidad-carrito">
              {contar_items(carrito)}
            </span>{" "}
            <span data-testid="total-carrito">{formato_clp(calcular_total(carrito))}</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}

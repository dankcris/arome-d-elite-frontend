import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AuthProvider } from "@/components/AuthProvider";
import { Navbar } from "@/components/Navbar";
import { CarritoProvider, useCarrito } from "@/components/CarritoProvider";
import { fijarRuta } from "./mocks/next-navigation";
import { guardar_sesion } from "@/lib/sesion";
import { chanel5 } from "./datos";
import { crear_sesion } from "./ayudas";

function AgregarDePrueba() {
  const { agregar } = useCarrito();
  return <button onClick={() => agregar(chanel5)}>agregar-prueba</button>;
}

function dibujar() {
  return render(
    <AuthProvider>
      <CarritoProvider>
        <Navbar />
        <AgregarDePrueba />
      </CarritoProvider>
    </AuthProvider>
  );
}

describe("Navbar", () => {
  beforeEach(() => fijarRuta("/"));

  it("muestra la marca y los enlaces de navegación", () => {
    dibujar();
    expect(screen.getByText("Arome d'elite")).toBeTruthy();
    ["Inicio", "Productos", "Ofertas", "Nosotros", "Contacto"].forEach((texto) => {
      expect(screen.getByRole("link", { name: texto })).toBeTruthy();
    });
  });

  it("marca como activo el enlace de la ruta actual (mock de usePathname)", () => {
    fijarRuta("/ofertas");
    dibujar();
    expect(screen.getByRole("link", { name: "Ofertas" }).className).toContain("active");
    expect(screen.getByRole("link", { name: "Inicio" }).className).not.toContain("active");
  });

  it("el botón hamburguesa abre y cierra el menú (estado)", () => {
    dibujar();
    const menu = document.getElementById("menu-principal") as HTMLElement;
    const boton = screen.getByRole("button", { name: "Abrir menú" });
    expect(menu.className).not.toContain("show");
    fireEvent.click(boton);
    expect(menu.className).toContain("show");
    expect(boton.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(boton);
    expect(menu.className).not.toContain("show");
  });

  it("cerrar el menú al elegir un enlace", () => {
    dibujar();
    fireEvent.click(screen.getByRole("button", { name: "Abrir menú" }));
    fireEvent.click(screen.getByRole("link", { name: "Contacto" }));
    expect((document.getElementById("menu-principal") as HTMLElement).className).not.toContain(
      "show"
    );
  });

  it("el contador y el total del carrito reaccionan al agregar productos", () => {
    dibujar();
    expect(screen.getByTestId("cantidad-carrito").textContent).toBe("0");
    expect(screen.getByTestId("total-carrito").textContent).toBe("$0");
    act(() => {
      fireEvent.click(screen.getByText("agregar-prueba"));
    });
    expect(screen.getByTestId("cantidad-carrito").textContent).toBe("1");
    expect(screen.getByTestId("total-carrito").textContent).toBe("$99.990");
  });

  it("sin sesión muestra Ingresar y Registrarse, y no muestra Admin", async () => {
    dibujar();
    await waitFor(() => expect(screen.getByRole("link", { name: "Ingresar" })).toBeTruthy());
    expect(screen.getByRole("link", { name: "Registrarse" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Admin" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Mis pedidos" })).toBeNull();
  });

  it("un CLIENTE ve su nombre y Mis pedidos, pero no el enlace Admin", async () => {
    guardar_sesion(crear_sesion("CLIENTE"));
    dibujar();
    await waitFor(() => screen.getByText(/Hola, Tomás/));
    expect(screen.getByRole("link", { name: "Mis pedidos" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Admin" })).toBeNull();
  });

  it("un ADMIN ve el enlace Admin", async () => {
    guardar_sesion(crear_sesion("ADMIN"));
    dibujar();
    await waitFor(() => expect(screen.getByRole("link", { name: "Admin" })).toBeTruthy());
  });

  it("el botón Salir cierra la sesión", async () => {
    guardar_sesion(crear_sesion("ADMIN"));
    dibujar();
    await waitFor(() => expect(screen.getByRole("button", { name: "Salir" })).toBeTruthy());
    fireEvent.click(screen.getByRole("button", { name: "Salir" }));
    expect(screen.getByRole("link", { name: "Ingresar" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Admin" })).toBeNull();
  });
});

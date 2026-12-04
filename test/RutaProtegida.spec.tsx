import { render, screen, waitFor } from "@testing-library/react";
import { AuthProvider } from "@/components/AuthProvider";
import { RutaProtegida } from "@/components/RutaProtegida";
import { guardar_sesion } from "@/lib/sesion";
import { crear_sesion } from "./ayudas";

function dibujar(roles?: ("ADMIN" | "CLIENTE")[]) {
  return render(
    <AuthProvider>
      <RutaProtegida roles={roles}>
        <p>contenido secreto</p>
      </RutaProtegida>
    </AuthProvider>
  );
}

describe("RutaProtegida (restricciones de acceso en el frontend)", () => {
  const fetchOriginal = (window as unknown as { fetch: unknown }).fetch;
  afterEach(() => {
    (window as unknown as { fetch: unknown }).fetch = fetchOriginal;
  });

  it("sin sesión pide iniciar sesión y no muestra el contenido", async () => {
    dibujar(["ADMIN"]);
    await waitFor(() => expect(screen.getByText(/Debes iniciar sesión/)).toBeTruthy());
    expect(screen.queryByText("contenido secreto")).toBeNull();
    expect(screen.getByRole("link", { name: "Iniciar sesión" })).toBeTruthy();
  });

  it("un CLIENTE no puede ver una página de ADMIN", async () => {
    guardar_sesion(crear_sesion("CLIENTE"));
    dibujar(["ADMIN"]);
    await waitFor(() => expect(screen.getByText(/No tienes permisos/)).toBeTruthy());
    expect(screen.queryByText("contenido secreto")).toBeNull();
  });

  it("un ADMIN sí ve la página de ADMIN", async () => {
    guardar_sesion(crear_sesion("ADMIN"));
    dibujar(["ADMIN"]);
    await waitFor(() => expect(screen.getByText("contenido secreto")).toBeTruthy());
  });

  it("sin roles indicados basta con tener sesión", async () => {
    guardar_sesion(crear_sesion("CLIENTE"));
    dibujar();
    await waitFor(() => expect(screen.getByText("contenido secreto")).toBeTruthy());
  });

  it("mientras renueva la sesión muestra 'Cargando'", () => {
    guardar_sesion(crear_sesion("ADMIN", -60)); // access vencido: hay que llamar a la API
    (window as unknown as { fetch: unknown }).fetch = () => new Promise(() => {}); // nunca responde
    dibujar(["ADMIN"]);
    expect(screen.getByText(/Cargando sesión/)).toBeTruthy();
    expect(screen.queryByText("contenido secreto")).toBeNull();
  });
});

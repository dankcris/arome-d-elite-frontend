import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AuthProvider } from "@/components/AuthProvider";
import { FormularioLogin } from "@/components/FormularioLogin";
import { FormularioRegistro } from "@/components/FormularioRegistro";
import { cargar_sesion } from "@/lib/sesion";
import { crear_sesion, esperar_que, simular_fetch } from "./ayudas";

describe("Formularios de login y registro", () => {
  const fetchOriginal = (window as unknown as { fetch: unknown }).fetch;
  afterEach(() => {
    (window as unknown as { fetch: unknown }).fetch = fetchOriginal;
  });

  function escribir(etiqueta: string, valor: string) {
    fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
  }

  it("login: valida campos vacíos y no llama a la API", () => {
    const llamadas = simular_fetch(() => ({ estado: 200, cuerpo: crear_sesion() }));
    render(<AuthProvider><FormularioLogin /></AuthProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));
    expect(screen.getByText("Debe ingresar un correo válido")).toBeTruthy();
    expect(screen.getByText("Debe ingresar su contraseña")).toBeTruthy();
    expect(llamadas.length).toBe(0);
  });

  it("login correcto guarda la sesión y avisa con onExito", async () => {
    simular_fetch(() => ({ estado: 200, cuerpo: crear_sesion("CLIENTE") }));
    let exito = false;
    render(<AuthProvider><FormularioLogin onExito={() => { exito = true; }} /></AuthProvider>);
    escribir("Correo:", "tomas@test.cl");
    escribir("Contraseña:", "clave123");
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));
    await esperar_que(() => exito);
    expect(cargar_sesion()?.usuario.rol).toBe("CLIENTE");
  });

  it("login con clave incorrecta muestra el mensaje del servidor", async () => {
    simular_fetch(() => ({ estado: 401, cuerpo: { mensaje: "Correo o contraseña incorrectos" } }));
    render(<AuthProvider><FormularioLogin /></AuthProvider>);
    escribir("Correo:", "tomas@test.cl");
    escribir("Contraseña:", "mala");
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));
    await waitFor(() => expect(screen.getByText("Correo o contraseña incorrectos")).toBeTruthy());
    expect(cargar_sesion()).toBeNull();
  });

  it("registro: exige contraseña de al menos 6 caracteres", () => {
    render(<AuthProvider><FormularioRegistro /></AuthProvider>);
    escribir("Nombre:", "Tomás");
    escribir("Correo:", "tomas@test.cl");
    escribir("Contraseña:", "123");
    fireEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));
    expect(screen.getByText("La contraseña debe tener al menos 6 caracteres")).toBeTruthy();
  });

  it("registro correcto crea la sesión", async () => {
    const llamadas = simular_fetch(() => ({ estado: 201, cuerpo: crear_sesion("CLIENTE") }));
    render(<AuthProvider><FormularioRegistro /></AuthProvider>);
    escribir("Nombre:", "Tomás");
    escribir("Correo:", "tomas@test.cl");
    escribir("Contraseña:", "clave123");
    fireEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));
    await esperar_que(() => cargar_sesion() !== null);
    expect(llamadas[0].url).toBe("http://api.test/api/auth/registro");
  });
});

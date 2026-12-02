import { act, fireEvent, render, screen } from "@testing-library/react";
import { AuthProvider, useAuth } from "@/components/AuthProvider";
import { ErrorApi } from "@/lib/api";
import { cargar_sesion, guardar_sesion } from "@/lib/sesion";
import { crear_sesion, crear_token, esperar_que, simular_fetch } from "./ayudas";

function esperar_estado(valor: string) {
  return esperar_que(() => screen.getByTestId("estado").textContent === valor);
}

function Sonda({ accion }: { accion?: (auth: ReturnType<typeof useAuth>) => void }) {
  const auth = useAuth();
  return (
    <div>
      <span data-testid="estado">
        {auth.cargando ? "cargando" : auth.usuario ? "dentro:" + auth.usuario.rol : "fuera"}
      </span>
      <button onClick={() => accion && accion(auth)}>accion</button>
    </div>
  );
}

function dibujar(accion?: (auth: ReturnType<typeof useAuth>) => void) {
  return render(
    <AuthProvider>
      <Sonda accion={accion} />
    </AuthProvider>
  );
}

describe("AuthProvider (gestión de sesión)", () => {
  const fetchOriginal = (window as unknown as { fetch: unknown }).fetch;
  afterEach(() => {
    (window as unknown as { fetch: unknown }).fetch = fetchOriginal;
  });

  it("sin sesión guardada queda 'fuera'", async () => {
    dibujar();
    await esperar_estado("fuera");
  });

  it("recupera la sesión guardada al cargar la página (recarga)", async () => {
    guardar_sesion(crear_sesion("ADMIN"));
    dibujar();
    await esperar_estado("dentro:ADMIN");
  });

  it("si el access token venció pero el refresh sirve, renueva la sesión", async () => {
    guardar_sesion(crear_sesion("CLIENTE", -60));
    const nueva = crear_sesion("CLIENTE", 1800);
    const llamadas = simular_fetch(() => ({ estado: 200, cuerpo: nueva }));
    dibujar();
    await esperar_estado("dentro:CLIENTE");
    expect(llamadas[0].url).toBe("http://api.test/api/auth/refresh");
    expect(cargar_sesion()?.accessToken).toBe(nueva.accessToken);
  });

  it("si la renovación falla, cierra la sesión y borra los datos", async () => {
    guardar_sesion(crear_sesion("CLIENTE", -60));
    simular_fetch(() => ({ estado: 401, cuerpo: { mensaje: "expiró" } }));
    dibujar();
    await esperar_estado("fuera");
    expect(cargar_sesion()).toBeNull();
  });

  it("si access y refresh están vencidos, la sesión se descarta", async () => {
    const vieja = crear_sesion("CLIENTE", -60);
    guardar_sesion({ ...vieja, refreshToken: crear_token(-60) });
    dibujar();
    await esperar_estado("fuera");
    expect(cargar_sesion()).toBeNull();
  });

  it("login guarda la sesión en localStorage", async () => {
    const sesion = crear_sesion("CLIENTE");
    simular_fetch(() => ({ estado: 200, cuerpo: sesion }));
    dibujar((auth) => {
      auth.login("tomas@test.cl", "clave123");
    });
    await esperar_estado("fuera");
    await act(async () => {
      fireEvent.click(screen.getByText("accion"));
    });
    await esperar_estado("dentro:CLIENTE");
    expect(cargar_sesion()?.usuario.correo).toBe("tomas@test.cl");
  });

  it("logout limpia el estado y localStorage", async () => {
    guardar_sesion(crear_sesion("CLIENTE"));
    dibujar((auth) => auth.logout());
    await esperar_estado("dentro:CLIENTE");
    await act(async () => {
      fireEvent.click(screen.getByText("accion"));
    });
    expect(screen.getByTestId("estado").textContent).toBe("fuera");
    expect(cargar_sesion()).toBeNull();
  });

  it("autenticado envía el token vigente a la llamada", async () => {
    const sesion = crear_sesion("CLIENTE");
    guardar_sesion(sesion);
    let tokenUsado = "";
    dibujar((auth) => {
      auth.autenticado(async (token) => {
        tokenUsado = token;
      });
    });
    await esperar_estado("dentro:CLIENTE");
    await act(async () => {
      fireEvent.click(screen.getByText("accion"));
    });
    expect(tokenUsado).toBe(sesion.accessToken);
  });

  it("autenticado: ante un 401 renueva el token y repite la llamada una vez", async () => {
    guardar_sesion(crear_sesion("CLIENTE"));
    const nueva = crear_sesion("CLIENTE");
    simular_fetch(() => ({ estado: 200, cuerpo: nueva }));
    const tokens: string[] = [];
    dibujar((auth) => {
      auth.autenticado(async (token) => {
        tokens.push(token);
        if (tokens.length === 1) {
          throw new ErrorApi(401, "vencido");
        }
        return "ok";
      });
    });
    await esperar_estado("dentro:CLIENTE");
    await act(async () => {
      fireEvent.click(screen.getByText("accion"));
    });
    await esperar_que(() => tokens.length === 2);
    expect(tokens[1]).toBe(nueva.accessToken);
  });

  it("useAuth fuera del proveedor lanza un error claro", () => {
    function Suelto() {
      useAuth();
      return null;
    }
    expect(() => render(<Suelto />)).toThrowError("useAuth debe usarse dentro de AuthProvider");
  });
});

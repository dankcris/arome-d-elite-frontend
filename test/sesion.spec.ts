import {
  borrar_sesion,
  cargar_sesion,
  guardar_sesion,
  leer_exp,
  tiene_rol,
  token_expirado,
} from "@/lib/sesion";
import { crear_sesion, crear_token } from "./ayudas";

describe("sesion (persistencia en localStorage)", () => {
  it("guarda y vuelve a cargar la sesión (sobrevive a una recarga)", () => {
    const sesion = crear_sesion("ADMIN");
    guardar_sesion(sesion);
    expect(cargar_sesion()).toEqual(sesion);
  });

  it("devuelve null si no hay sesión guardada", () => {
    expect(cargar_sesion()).toBeNull();
  });

  it("descarta datos corruptos", () => {
    localStorage.setItem("sesion_arome", "esto no es json");
    expect(cargar_sesion()).toBeNull();
  });

  it("descarta una sesión con rol inventado", () => {
    const sesion = crear_sesion();
    localStorage.setItem(
      "sesion_arome",
      JSON.stringify({ ...sesion, usuario: { ...sesion.usuario, rol: "SUPERADMIN" } })
    );
    expect(cargar_sesion()).toBeNull();
  });

  it("borrar_sesion elimina los datos", () => {
    guardar_sesion(crear_sesion());
    borrar_sesion();
    expect(cargar_sesion()).toBeNull();
  });
});

describe("tokens JWT", () => {
  it("lee la fecha de expiración (exp)", () => {
    const ahora = Math.floor(Date.now() / 1000);
    const exp = leer_exp(crear_token(100)) as number;
    expect(exp).toBeGreaterThanOrEqual(ahora + 99);
    expect(exp).toBeLessThanOrEqual(ahora + 101);
  });

  it("un token mal formado no tiene exp y se considera vencido", () => {
    expect(leer_exp("abc")).toBeNull();
    expect(token_expirado("abc")).toBeTrue();
  });

  it("un token con tiempo de sobra no está vencido", () => {
    expect(token_expirado(crear_token(600))).toBeFalse();
  });

  it("un token ya vencido se detecta", () => {
    expect(token_expirado(crear_token(-5))).toBeTrue();
  });

  it("un token a punto de vencer (menos de 10 s) se trata como vencido", () => {
    expect(token_expirado(crear_token(5))).toBeTrue();
  });
});

describe("tiene_rol", () => {
  const cliente = crear_sesion("CLIENTE").usuario;
  const admin = crear_sesion("ADMIN").usuario;

  it("sin usuario nunca tiene rol", () => {
    expect(tiene_rol(null, ["ADMIN", "CLIENTE"])).toBeFalse();
  });

  it("un CLIENTE no tiene rol ADMIN", () => {
    expect(tiene_rol(cliente, ["ADMIN"])).toBeFalse();
    expect(tiene_rol(cliente, ["CLIENTE"])).toBeTrue();
  });

  it("un ADMIN tiene rol ADMIN", () => {
    expect(tiene_rol(admin, ["ADMIN"])).toBeTrue();
  });
});

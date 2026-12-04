import { validar_login, validar_producto, validar_registro } from "@/lib/validaciones";
import type { DatosProducto } from "@/lib/validaciones";

const valido: DatosProducto = {
  nombre: "Eros",
  marca: "Versace",
  categoria: "Masculinos",
  precio: "80000",
  precio_oferta: "",
  stock: "5",
  imagen: "eros.jpg",
};

describe("validaciones del parcial 3", () => {
  it("validar_login acepta datos correctos", () => {
    expect(validar_login("a@b.cl", "x")).toEqual({});
  });

  it("validar_login rechaza correo inválido y clave vacía", () => {
    const e = validar_login("no-es-correo", "  ");
    expect(e.correo).toBeDefined();
    expect(e.password).toBeDefined();
  });

  it("validar_registro pide nombre, correo y 6 caracteres de clave", () => {
    const e = validar_registro("", "mal", "123");
    expect(e.nombre).toBeDefined();
    expect(e.correo).toBeDefined();
    expect(e.password).toBeDefined();
    expect(validar_registro("Ana", "ana@x.cl", "123456")).toEqual({});
  });

  it("validar_producto acepta un producto correcto", () => {
    expect(validar_producto(valido)).toEqual({});
  });

  it("validar_producto rechaza precio 0, decimales y texto", () => {
    expect(validar_producto({ ...valido, precio: "0" }).precio).toBeDefined();
    expect(validar_producto({ ...valido, precio: "10.5" }).precio).toBeDefined();
    expect(validar_producto({ ...valido, precio: "abc" }).precio).toBeDefined();
  });

  it("validar_producto exige oferta menor al precio", () => {
    expect(validar_producto({ ...valido, precio_oferta: "90000" }).precio_oferta).toBeDefined();
    expect(validar_producto({ ...valido, precio_oferta: "70000" })).toEqual({});
  });

  it("validar_producto rechaza stock negativo y acepta 0", () => {
    expect(validar_producto({ ...valido, stock: "-1" }).stock).toBeDefined();
    expect(validar_producto({ ...valido, stock: "0" })).toEqual({});
  });

  it("validar_producto exige nombre, marca e imagen", () => {
    const e = validar_producto({ ...valido, nombre: " ", marca: "", imagen: "" });
    expect(e.nombre).toBeDefined();
    expect(e.marca).toBeDefined();
    expect(e.imagen).toBeDefined();
  });
});

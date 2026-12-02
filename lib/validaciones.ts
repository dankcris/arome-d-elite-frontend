// Validaciones del formulario de contacto (misma lógica del parcial 1)

export function validar_texto(valor: string): boolean {
  if (valor.trim().length == 0) {
    return false;
  }
  return true;
}

export function validar_correo(valor: string): boolean {
  if (valor.trim().length == 0) {
    return false;
  }
  const patron = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return patron.test(valor);
}

export type ErroresContacto = {
  nombre?: string;
  correo?: string;
  mensaje?: string;
};

export function validar_formulario(
  nombre: string,
  correo: string,
  mensaje: string
): ErroresContacto {
  const errores: ErroresContacto = {};
  if (!validar_texto(nombre)) {
    errores.nombre = "Debe ingresar su nombre";
  }
  if (!validar_correo(correo)) {
    errores.correo = "Debe ingresar un correo válido";
  }
  if (!validar_texto(mensaje)) {
    errores.mensaje = "Debe escribir un mensaje";
  }
  return errores;
}

// ---------- Validaciones de las pantallas con backend (parcial 3) ----------

export type ErroresLogin = { correo?: string; password?: string };

export function validar_login(correo: string, password: string): ErroresLogin {
  const errores: ErroresLogin = {};
  if (!validar_correo(correo)) {
    errores.correo = "Debe ingresar un correo válido";
  }
  if (!validar_texto(password)) {
    errores.password = "Debe ingresar su contraseña";
  }
  return errores;
}

export type ErroresRegistro = { nombre?: string; correo?: string; password?: string };

export function validar_registro(
  nombre: string,
  correo: string,
  password: string
): ErroresRegistro {
  const errores: ErroresRegistro = {};
  if (!validar_texto(nombre)) {
    errores.nombre = "Debe ingresar su nombre";
  }
  if (!validar_correo(correo)) {
    errores.correo = "Debe ingresar un correo válido";
  }
  if (password.length < 6) {
    errores.password = "La contraseña debe tener al menos 6 caracteres";
  }
  return errores;
}

export type DatosProducto = {
  nombre: string;
  marca: string;
  categoria: string;
  precio: string;
  precio_oferta: string;
  stock: string;
  imagen: string;
};

export type ErroresProducto = Partial<Record<keyof DatosProducto, string>>;

export function validar_producto(datos: DatosProducto): ErroresProducto {
  const errores: ErroresProducto = {};
  if (!validar_texto(datos.nombre)) {
    errores.nombre = "Debe ingresar el nombre";
  }
  if (!validar_texto(datos.marca)) {
    errores.marca = "Debe ingresar la marca";
  }
  if (!validar_texto(datos.categoria)) {
    errores.categoria = "Debe elegir una categoría";
  }
  const precio = Number(datos.precio);
  if (datos.precio.trim() === "" || !Number.isInteger(precio) || precio <= 0) {
    errores.precio = "El precio debe ser un número entero mayor a 0";
  }
  if (datos.precio_oferta.trim() !== "") {
    const oferta = Number(datos.precio_oferta);
    if (!Number.isInteger(oferta) || oferta <= 0) {
      errores.precio_oferta = "La oferta debe ser un número entero mayor a 0";
    } else if (!errores.precio && oferta >= precio) {
      errores.precio_oferta = "La oferta debe ser menor al precio normal";
    }
  }
  const stock = Number(datos.stock);
  if (datos.stock.trim() === "" || !Number.isInteger(stock) || stock < 0) {
    errores.stock = "El stock debe ser un número entero (0 o más)";
  }
  if (!validar_texto(datos.imagen)) {
    errores.imagen = "Debe ingresar la dirección de la imagen";
  }
  return errores;
}

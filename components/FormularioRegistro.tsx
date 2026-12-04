"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useAuth } from "@/components/AuthProvider";
import { validar_registro } from "@/lib/validaciones";
import type { ErroresRegistro } from "@/lib/validaciones";

type Props = {
  onExito?: () => void;
};

export function FormularioRegistro({ onExito }: Props) {
  const { registro } = useAuth();
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [errores, setErrores] = useState<ErroresRegistro>({});
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function procesar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const nuevos = validar_registro(nombre, correo, password);
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) {
      return;
    }
    setEnviando(true);
    try {
      await registro(nombre.trim(), correo.trim(), password);
      if (onExito) {
        onExito();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear la cuenta");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={procesar} noValidate aria-label="Formulario de registro">
      <div className="mb-3">
        <label htmlFor="registro_nombre" className="form-label">Nombre:</label>
        <input
          id="registro_nombre"
          autoComplete="name"
          placeholder="Ej: María Pérez"
          type="text"
          className={errores.nombre ? "form-control is-invalid" : "form-control"}
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
        <div className="invalid-feedback">{errores.nombre}</div>
      </div>
      <div className="mb-3">
        <label htmlFor="registro_correo" className="form-label">Correo:</label>
        <input
          id="registro_correo"
          autoComplete="email"
          placeholder="ejemplo@correo.cl"
          type="text"
          className={errores.correo ? "form-control is-invalid" : "form-control"}
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
        />
        <div className="invalid-feedback">{errores.correo}</div>
      </div>
      <div className="mb-3">
        <label htmlFor="registro_password" className="form-label">Contraseña:</label>
        <input
          id="registro_password"
          autoComplete="new-password"
          placeholder="Mínimo 6 caracteres"
          type="password"
          className={errores.password ? "form-control is-invalid" : "form-control"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <div className="invalid-feedback">{errores.password}</div>
      </div>
      {error && (
        <p className="alert alert-danger" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn btn-primary" disabled={enviando}>
        {enviando ? "Creando cuenta..." : "Crear cuenta"}
      </button>
    </form>
  );
}

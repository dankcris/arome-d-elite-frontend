"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useAuth } from "@/components/AuthProvider";
import { validar_login } from "@/lib/validaciones";
import type { ErroresLogin } from "@/lib/validaciones";

type Props = {
  onExito?: () => void;
};

export function FormularioLogin({ onExito }: Props) {
  const { login } = useAuth();
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [errores, setErrores] = useState<ErroresLogin>({});
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function procesar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const nuevos = validar_login(correo, password);
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) {
      return;
    }
    setEnviando(true);
    try {
      await login(correo.trim(), password);
      if (onExito) {
        onExito();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo iniciar sesión");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={procesar} noValidate aria-label="Formulario de inicio de sesión">
      <div className="mb-3">
        <label htmlFor="login_correo" className="form-label">Correo:</label>
        <input
          id="login_correo"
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
        <label htmlFor="login_password" className="form-label">Contraseña:</label>
        <input
          id="login_password"
          autoComplete="current-password"
          placeholder="Tu contraseña"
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
        {enviando ? "Ingresando..." : "Ingresar"}
      </button>
    </form>
  );
}

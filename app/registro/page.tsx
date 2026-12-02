"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormularioRegistro } from "@/components/FormularioRegistro";

export default function Registro() {
  const router = useRouter();
  return (
    <section style={{ maxWidth: "420px" }} className="mx-auto">
      <h2 className="mb-3">Crear cuenta</h2>
      <FormularioRegistro onExito={() => router.push("/")} />
      <p className="mt-3 mb-0">
        ¿Ya tienes cuenta? <Link href="/login">Inicia sesión</Link>
      </p>
    </section>
  );
}

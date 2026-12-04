"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormularioLogin } from "@/components/FormularioLogin";

export default function Login() {
  const router = useRouter();
  return (
    <section style={{ maxWidth: "420px" }} className="mx-auto">
      <h2 className="mb-3">Iniciar sesión</h2>
      <FormularioLogin onExito={() => router.push("/")} />
      <p className="mt-3 mb-0">
        ¿No tienes cuenta? <Link href="/registro">Regístrate</Link>
      </p>
    </section>
  );
}

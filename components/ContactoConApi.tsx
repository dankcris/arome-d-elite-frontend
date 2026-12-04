"use client";

import { FormularioContacto } from "@/components/FormularioContacto";
import { enviar_contacto } from "@/lib/api";

export function ContactoConApi() {
  return <FormularioContacto onEnviar={(datos) => enviar_contacto(datos)} />;
}

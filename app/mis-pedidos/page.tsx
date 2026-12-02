import { MisPedidos } from "@/components/MisPedidos";
import { RutaProtegida } from "@/components/RutaProtegida";

export default function MisPedidosPagina() {
  return (
    <RutaProtegida roles={["CLIENTE", "ADMIN"]}>
      <MisPedidos />
    </RutaProtegida>
  );
}

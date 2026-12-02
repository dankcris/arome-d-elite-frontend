import { PanelAdmin } from "@/components/admin/PanelAdmin";
import { RutaProtegida } from "@/components/RutaProtegida";

export default function Admin() {
  return (
    <RutaProtegida roles={["ADMIN"]}>
      <PanelAdmin />
    </RutaProtegida>
  );
}

import { BotonComprar } from "@/components/BotonComprar";
import { TablaCarrito } from "@/components/TablaCarrito";

export default function Carrito() {
  return (
    <section>
      <h2>Carrito de compras</h2>
      <TablaCarrito />
      <BotonComprar />
    </section>
  );
}

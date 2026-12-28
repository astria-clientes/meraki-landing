import Link from "next/link";
import { IconoFlecha } from "./Iconos";

type Parada = { href: string; nombre: string };

/** Al final de cada capítulo: invita a seguir el recorrido en orden, sin tener que volver al inicio. */
export default function NavegacionCapitulos({
  anterior,
  siguiente,
}: {
  anterior: Parada;
  siguiente?: Parada;
}) {
  return (
    <nav aria-label="Navegación entre capítulos" className="border-t border-tinta/10 bg-crema">
      <div className="mx-auto grid max-w-6xl divide-y divide-tinta/10 sm:grid-cols-2 sm:divide-y-0 sm:divide-x">
        <Link href={anterior.href} className="group flex items-center gap-4 px-4 py-8 md:px-6 md:py-10">
          <IconoFlecha className="h-4 w-4 shrink-0 rotate-180 text-tinta/40 transition-transform group-hover:-translate-x-1 group-hover:text-cobre" />
          <p className="font-display text-xl text-tinta md:text-2xl">{anterior.nombre}</p>
        </Link>

        {siguiente ? (
          <Link href={siguiente.href} className="group flex items-center justify-between gap-4 px-4 py-8 md:px-6 md:py-10 sm:justify-end sm:text-right">
            <p className="font-display text-xl text-tinta sm:order-1 md:text-2xl">{siguiente.nombre}</p>
            <IconoFlecha className="h-4 w-4 shrink-0 text-tinta/40 transition-transform group-hover:translate-x-1 group-hover:text-cobre sm:order-2" />
          </Link>
        ) : (
          <div className="hidden sm:block" />
        )}
      </div>
    </nav>
  );
}

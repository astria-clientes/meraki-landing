"use client";

import { usePathname } from "next/navigation";
import { contacto } from "@/config/contacto";

/** Pie de página, presente en todas las rutas del sitio — pero no en /admin,
 *  que tiene su propio panel y no necesita el pie del sitio público. */
export default function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="border-t border-crema/10 bg-tinta text-crema/40">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs md:flex-row md:px-6">
        <p>
          <span className="font-display text-base text-crema/70">Meraki</span> · Peluquería, terapias y piedras ·{" "}
          {contacto.direccion.ciudad}
        </p>
        <p>© {new Date().getFullYear()} Meraki</p>
      </div>
    </footer>
  );
}

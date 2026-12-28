"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const enlaces = [
  { href: "/peluqueria", texto: "Peluquería" },
  { href: "/terapias", texto: "Terapias" },
  { href: "/piedras", texto: "Piedras & bijou" },
  { href: "/visitanos", texto: "Visitanos" },
];

export default function Encabezado() {
  const pathname = usePathname();
  const [achicado, setAchicado] = useState(false);

  useEffect(() => {
    const alScrollear = () => setAchicado(window.scrollY > 24);
    alScrollear();
    window.addEventListener("scroll", alScrollear, { passive: true });
    return () => window.removeEventListener("scroll", alScrollear);
  }, []);

  // En el inicio no hay navbar: el Hero ya tiene su propio logo y los
  // links a los 3 capítulos. Aparece recién al entrar a un capítulo.
  // Tampoco en /admin: ese panel tiene su propia barra de navegación.
  if (pathname === "/" || pathname.startsWith("/admin")) return null;

  return (
    <header
      className={`sticky top-0 z-40 border-b border-tinta/10 bg-crema/85 backdrop-blur-md transition-shadow ${
        achicado ? "shadow-sm shadow-tinta/5" : ""
      }`}
    >
      <div
        className={`mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 transition-[height] duration-300 md:px-6 ${
          achicado ? "h-11 md:h-12" : "h-14 md:h-16"
        }`}
      >
        <Link
          href="/"
          className="flex items-center gap-2.5 font-display tracking-tight text-tinta transition-[font-size] duration-300"
          aria-label="Meraki, ir al inicio"
        >
          <span
            className={`relative shrink-0 transition-[width,height] duration-300 ${
              achicado ? "h-6 w-6 md:h-7 md:w-7" : "h-8 w-8 md:h-9 md:w-9"
            }`}
          >
            <Image src="/logos/estrella.png" alt="" fill sizes="36px" className="object-contain" />
          </span>
          <span className={`transition-[font-size] duration-300 ${achicado ? "text-lg" : "text-2xl"}`}>
            Meraki<span className="text-cobre">.</span>
          </span>
        </Link>
        <nav aria-label="Secciones" className="hidden items-center gap-7 text-sm font-medium text-tinta/75 md:flex">
          {enlaces.map((e) => {
            const activo = pathname === e.href;
            return (
              <Link
                key={e.href}
                href={e.href}
                aria-current={activo ? "page" : undefined}
                className={`transition-colors hover:text-cobre ${activo ? "font-semibold text-cobre-oscuro" : ""}`}
              >
                {e.texto}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

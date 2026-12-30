"use client";

/* ==========================================================================
 *  Tarjeta de una pieza del catálogo: en la grilla se ve chica, con las
 *  fotos rotando solas. Tocarla abre un panel (mismo patrón que las fichas
 *  del equipo) con todas las fotos navegables a mano y el botón de
 *  WhatsApp para consultar o pedir esa pieza puntual.
 * ========================================================================== */

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { contacto } from "@/config/contacto";
import { categorias, type Producto } from "@/data/productos";
import { conNombre, waLink } from "@/lib/whatsapp";
import { IconoCerrar, IconoWhatsApp } from "./Iconos";
import { Foto } from "./Medios";
import RotacionMedios from "./RotacionMedios";

function Galeria({ imagenes, alt }: { imagenes: string[]; alt: string }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <Foto
        src={imagenes[i] ?? null}
        alt={alt}
        className="aspect-square bg-tinta/40 text-crema/40"
        sizes="(min-width: 768px) 420px, 100vw"
        viva={false}
        degradado={false}
      />
      {imagenes.length > 1 && (
        <div className="sin-scrollbar mt-2 flex gap-2 overflow-x-auto">
          {imagenes.map((src, idx) => (
            <button
              key={src}
              type="button"
              onClick={() => setI(idx)}
              aria-label={`Ver foto ${idx + 1}`}
              aria-current={idx === i}
              className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-xl ring-2 transition-colors ${
                idx === i ? "ring-cobre" : "ring-transparent"
              }`}
            >
              <Foto src={src} alt="" className="h-full w-full" viva={false} degradado={false} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TarjetaProducto({ p }: { p: Producto }) {
  const [abierto, setAbierto] = useState(false);
  const categoria = categorias.find((c) => c.id === p.categoria)?.nombre;

  const cerrar = () => setAbierto(false);

  useEffect(() => {
    if (!abierto) return;
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === "Escape") cerrar();
    };
    document.addEventListener("keydown", alTeclear);
    const overflowOriginal = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", alTeclear);
      document.body.style.overflow = overflowOriginal;
    };
  }, [abierto]);

  return (
    <li className="group flex flex-col overflow-hidden rounded-3xl bg-crema/10 ring-1 ring-crema/15 backdrop-blur-md">
      <button
        type="button"
        onClick={() => setAbierto(true)}
        aria-haspopup="dialog"
        aria-label={`Ver todo sobre ${p.nombre}`}
        className="block text-left"
      >
        <RotacionMedios
          items={p.imagenes.length ? p.imagenes.map((src) => ({ src })) : [{ src: null }]}
          alt={p.nombre}
          className="aspect-square bg-tinta/40 text-crema/40"
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
        />
      </button>
      <div className="flex flex-1 flex-col p-3.5 md:p-4">
        <button type="button" onClick={() => setAbierto(true)} className="text-left">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-dorado-claro">
            {categoria}
            {p.piedra && <span className="text-crema/45"> · {p.piedra}</span>}
          </p>
          <h4 className="mt-1.5 flex-1 font-display text-[17px] leading-snug text-crema md:text-lg">{p.nombre}</h4>
        </button>
        <a
          href={waLink(conNombre(contacto.mensajesWhatsApp.producto, p.nombre))}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 self-start rounded-full bg-crema/10 px-3 py-1.5 text-[13px] font-semibold text-dorado-claro ring-1 ring-crema/15 transition-colors hover:bg-cobre hover:text-crema hover:ring-cobre"
        >
          <IconoWhatsApp className="h-4 w-4" /> Consultar
        </a>
      </div>

      {abierto &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 md:p-10"
            role="dialog"
            aria-modal="true"
            aria-label={p.nombre}
          >
            <div aria-hidden className="absolute inset-0 animate-entrada bg-tinta/80 backdrop-blur-sm" onClick={cerrar} />
            <div className="animate-entrada relative flex max-h-full w-full max-w-lg flex-col overflow-hidden rounded-[28px] bg-tinta-suave text-crema shadow-2xl sm:max-h-[90vh] md:max-w-3xl md:flex-row">
              <button
                type="button"
                onClick={cerrar}
                aria-label="Cerrar"
                className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-crema/40 bg-tinta/60 text-crema backdrop-blur-sm transition-colors hover:bg-tinta"
              >
                <IconoCerrar className="h-4 w-4" />
              </button>

              <div className="w-full shrink-0 p-4 md:w-[45%] md:p-6">
                <Galeria imagenes={p.imagenes} alt={p.nombre} />
              </div>

              <div className="sin-scrollbar overflow-y-auto p-6 pt-2 md:w-[55%] md:p-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cobre-claro">
                  {categoria}
                  {p.piedra && <span className="text-crema/60"> · {p.piedra}</span>}
                </p>
                <h3 className="mt-2 font-display text-2xl md:text-4xl">{p.nombre}</h3>
                {p.detalle && (
                  <p className="mt-4 text-sm leading-relaxed text-crema/80 md:text-base">{p.detalle}</p>
                )}
                <p className="mt-4 text-sm leading-relaxed text-crema/60 md:text-base">
                  Pieza sin precio online: consultá disponibilidad, valor y envío por WhatsApp.
                </p>
                <a
                  href={waLink(conNombre(contacto.mensajesWhatsApp.producto, p.nombre))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-cobre px-6 py-4 text-base font-semibold text-crema transition-colors hover:bg-cobre-oscuro md:w-auto"
                >
                  <IconoWhatsApp className="h-5 w-5" /> Consultar y pedir
                </a>
              </div>
            </div>
          </div>,
          document.body
        )}
    </li>
  );
}

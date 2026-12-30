"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { contacto } from "@/config/contacto";
import { coloresChakra, piedras, type Piedra } from "@/data/piedras";
import { productos } from "@/data/productos";
import { conNombre, waLink } from "@/lib/whatsapp";
import Gema from "./Gema";
import { IconoCerrar, IconoFlecha, IconoWhatsApp } from "./Iconos";
import { Foto } from "./Medios";
import TarjetaProducto from "./TarjetaProducto";

const PASO = 12;

/** "Ojo de Tigre" ~ "ojo de tigre": para cruzar el nombre de la piedra con
 *  el campo "piedra" (texto libre) de cada producto del catálogo. */
function normalizar(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function Chakras({ p }: { p: Piedra }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {p.chakras.map((c) => (
        <span
          key={c}
          className="inline-flex items-center gap-1 rounded-full border border-crema/15 px-2 py-0.5 text-[11px] font-medium text-crema/70"
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: coloresChakra[c] ?? p.color }} />
          {c}
        </span>
      ))}
    </div>
  );
}

function Tarjeta({ p, onAbrir }: { p: Piedra; onAbrir: () => void }) {
  return (
    <li className="flex flex-col rounded-3xl bg-crema/10 p-5 ring-1 ring-crema/15 backdrop-blur-md md:p-6">
      <button type="button" onClick={onAbrir} aria-haspopup="dialog" className="flex items-start gap-4 text-left">
        {p.foto ? (
          <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
            <Foto src={p.foto} alt="" className="h-full w-full" viva={false} degradado={false} />
          </span>
        ) : (
          <Gema id={p.id} color={p.color} className="h-14 w-14 shrink-0" />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-crema/45">{p.tipo}</p>
          <h4 className="mt-0.5 font-display text-2xl leading-tight text-crema">{p.nombre}</h4>
          <div className="mt-2">
            <Chakras p={p} />
          </div>
        </div>
      </button>

      <p className="mt-4 text-[15px] leading-relaxed text-crema/80">{p.energetica}</p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" onClick={onAbrir} className="text-sm font-semibold text-dorado-claro hover:underline">
          Leer más
        </button>
        <a
          href={waLink(conNombre(contacto.mensajesWhatsApp.piedra, p.nombre))}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-crema px-3.5 py-2 text-[13px] font-semibold text-tinta transition-colors hover:bg-cobre hover:text-crema"
        >
          <IconoWhatsApp className="h-4 w-4" /> Consultar
        </a>
      </div>
    </li>
  );
}

function PanelPiedra({
  p,
  posicion,
  total,
  onCerrar,
  onAnterior,
  onSiguiente,
}: {
  p: Piedra;
  posicion: number;
  total: number;
  onCerrar: () => void;
  onAnterior: () => void;
  onSiguiente: () => void;
}) {
  const [verMas, setVerMas] = useState(false);
  const relacionados = useMemo(
    () => productos.filter((prod) => prod.piedra && normalizar(prod.piedra) === normalizar(p.nombre)),
    [p.nombre]
  );

  // Al cambiar de piedra (con las flechas), el texto largo vuelve a cerrarse.
  useEffect(() => setVerMas(false), [p.id]);

  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCerrar();
      if (e.key === "ArrowRight") onSiguiente();
      if (e.key === "ArrowLeft") onAnterior();
    };
    document.addEventListener("keydown", alTeclear);
    const overflowOriginal = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", alTeclear);
      document.body.style.overflow = overflowOriginal;
    };
  }, [onCerrar, onAnterior, onSiguiente]);

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 md:p-10" role="dialog" aria-modal="true" aria-label={p.nombre}>
      <div aria-hidden className="absolute inset-0 animate-entrada bg-tinta/80 backdrop-blur-sm" onClick={onCerrar} />
      <div className="animate-entrada relative flex max-h-full w-full max-w-lg flex-col overflow-hidden rounded-[28px] bg-tinta-suave text-crema shadow-2xl sm:max-h-[90vh] md:max-w-3xl md:flex-row">
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-crema/40 bg-tinta/60 text-crema backdrop-blur-sm transition-colors hover:bg-tinta"
        >
          <IconoCerrar className="h-4 w-4" />
        </button>

        <div className="relative w-full shrink-0 p-6 md:w-[38%] md:p-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={p.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35, ease: [0.42, 0, 0.2, 1] }}
            >
              {p.foto ? (
                <span className="relative block aspect-square overflow-hidden rounded-2xl">
                  <Foto src={p.foto} alt={p.nombre} className="h-full w-full" viva={false} degradado={false} />
                </span>
              ) : (
                <div className="flex aspect-square items-center justify-center rounded-2xl bg-crema/5">
                  <Gema id={p.id} color={p.color} className="h-28 w-28" />
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navegación entre piedras, sin cerrar el panel */}
          <div className="mt-4 flex items-center justify-between">
            <button
              type="button"
              onClick={onAnterior}
              aria-label="Piedra anterior"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-crema/20 text-crema/70 transition-colors hover:border-dorado-claro hover:text-dorado-claro"
            >
              <IconoFlecha className="h-4 w-4 rotate-180" />
            </button>
            <span className="text-xs tabular-nums text-crema/45">
              {posicion} / {total}
            </span>
            <button
              type="button"
              onClick={onSiguiente}
              aria-label="Piedra siguiente"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-crema/20 text-crema/70 transition-colors hover:border-dorado-claro hover:text-dorado-claro"
            >
              <IconoFlecha className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="sin-scrollbar overflow-y-auto p-6 pt-2 md:w-[62%] md:p-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: [0.42, 0, 0.2, 1] }}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cobre-claro">{p.tipo}</p>
              <h3 className="mt-2 font-display text-3xl md:text-4xl">{p.nombre}</h3>
              <div className="mt-3">
                <Chakras p={p} />
              </div>

              <p className="mt-4 text-[15px] leading-relaxed text-crema/85">{p.energetica}</p>

              <a
                href={waLink(conNombre(contacto.mensajesWhatsApp.piedra, p.nombre))}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-cobre px-6 py-4 text-base font-semibold text-crema transition-colors hover:bg-cobre-oscuro md:w-auto"
              >
                <IconoWhatsApp className="h-5 w-5" /> Consultar por esta piedra
              </a>

              {relacionados.length > 0 && (
                <div className="mt-7 border-t border-crema/10 pt-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-crema/45">
                    Piezas con {p.nombre.toLowerCase()} en el catálogo
                  </p>
                  <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {relacionados.map((prod) => (
                      <TarjetaProducto key={prod.id} p={prod} />
                    ))}
                  </ul>
                </div>
              )}

              <div className={`${relacionados.length > 0 ? "mt-6" : "mt-7"} border-t border-crema/10 pt-5`}>
                <button
                  type="button"
                  onClick={() => setVerMas((v) => !v)}
                  aria-expanded={verMas}
                  className="text-sm font-semibold text-dorado-claro hover:underline"
                >
                  {verMas ? "Mostrar menos" : "Conocé esta piedra en profundidad"}
                </button>
                {verMas && (
                  <div className="mt-4 space-y-3 text-[15px] leading-relaxed text-crema/80">
                    <p>
                      <span className="font-semibold text-crema">Emocional. </span>
                      {p.emocional}
                    </p>
                    <p>
                      <span className="font-semibold text-crema">Espiritual. </span>
                      {p.espiritual}
                    </p>
                    <p>
                      <span className="font-semibold text-crema">En una sesión con Diego. </span>
                      {p.armonizacion}
                    </p>
                    <p className="text-crema/70">{p.descripcion}</p>
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function GuiaPiedras() {
  const [busqueda, setBusqueda] = useState("");
  const [visibles, setVisibles] = useState(PASO);
  const [abiertaIdx, setAbiertaIdx] = useState<number | null>(null);

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return piedras.filter((p) => {
      return !q || p.nombre.toLowerCase().includes(q) || p.tipo.toLowerCase().includes(q);
    });
  }, [busqueda]);

  return (
    <div>
      <input
        type="search"
        value={busqueda}
        onChange={(e) => {
          setBusqueda(e.target.value);
          setVisibles(PASO);
        }}
        placeholder="Buscar piedra o mineral…"
        aria-label="Buscar piedra"
        className="w-full rounded-full bg-crema/10 px-4 py-2 text-sm text-crema placeholder:text-crema/40 outline-none ring-1 ring-crema/15 backdrop-blur-sm focus:ring-dorado-claro md:w-64"
      />

      <p className="mt-4 text-sm text-crema/50">
        {filtradas.length} piedra{filtradas.length === 1 ? "" : "s"}
      </p>

      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtradas.slice(0, visibles).map((p) => (
          <Tarjeta key={p.id} p={p} onAbrir={() => setAbiertaIdx(filtradas.indexOf(p))} />
        ))}
      </ul>

      {filtradas.length === 0 && (
        <p className="mt-8 rounded-2xl border border-dashed border-crema/25 p-6 text-center text-crema/60">
          No encontramos ninguna piedra con ese nombre. Probá con otra palabra.
        </p>
      )}

      {visibles < filtradas.length && (
        <button
          type="button"
          onClick={() => setVisibles((v) => v + PASO)}
          className="mx-auto mt-8 block rounded-full border border-crema/25 px-6 py-2.5 text-sm font-semibold text-crema transition-colors hover:border-dorado-claro hover:text-dorado-claro"
        >
          Mostrar más piedras ({filtradas.length - visibles})
        </button>
      )}

      {abiertaIdx !== null && filtradas[abiertaIdx] && (
        <PanelPiedra
          p={filtradas[abiertaIdx]}
          posicion={abiertaIdx + 1}
          total={filtradas.length}
          onCerrar={() => setAbiertaIdx(null)}
          onAnterior={() => setAbiertaIdx((i) => (i! - 1 + filtradas.length) % filtradas.length)}
          onSiguiente={() => setAbiertaIdx((i) => (i! + 1) % filtradas.length)}
        />
      )}
    </div>
  );
}

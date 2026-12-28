"use client";

/* ==========================================================================
 *  Rota entre 2 (o más) fotos/videos cortos con un crossfade suave, uno a
 *  la vez, sin que la persona tenga que aparecer en ninguno — se usa en las
 *  fichas de perfil del equipo, que reemplazan la foto de la cara por
 *  videos ambientales (tijeras, peine, productos, geometría).
 * ========================================================================== */

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Foto } from "./Medios";

export type Medio = { src: string | null; video?: string | null };

export default function RotacionMedios({
  items,
  alt,
  className = "",
  sizes,
  posicion,
  viva = false,
  degradado = false,
}: {
  items: Medio[];
  alt: string;
  className?: string;
  sizes?: string;
  posicion?: string;
  viva?: boolean;
  degradado?: boolean;
}) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setI((v) => (v + 1) % items.length), 6000);
    return () => clearInterval(t);
  }, [items.length]);

  const actual = items[i] ?? items[0];

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <AnimatePresence initial={false}>
        <motion.div
          key={i}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9 }}
        >
          <Foto
            src={actual?.src ?? null}
            video={actual?.video}
            alt={alt}
            className="h-full w-full"
            sizes={sizes}
            posicion={posicion}
            viva={viva}
            degradado={degradado}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

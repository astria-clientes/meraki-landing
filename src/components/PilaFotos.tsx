"use client";

/* ==========================================================================
 *  Pila de fotos/videos que se arrastran para descartar (como una mano de
 *  cartas): la de adelante se agarra y se tira a un costado, y la de atrás
 *  pasa a ser la nueva frente. Reemplaza al carrusel de deslizar lateral
 *  por algo más juguetón, reusando <Foto> (ya sabe mostrar foto, video o
 *  el cartel de "pendiente").
 * ========================================================================== */

import { motion, PanInfo, useMotionValue, useTransform } from "framer-motion";
import { useState } from "react";
import type { Foto as FotoData } from "@/data/terapias";
import { Foto } from "./Medios";

const config = {
  width: 280,
  height: 373, // 3:4
  radius: 28,
  swipeThreshold: 120,
  stackRotation: 5,
  stackScale: 0.035,
  tiltStrength: 16,
  springStiffness: 300,
  springDamping: 30,
};

function Carta({
  children,
  esFrente,
  zIndex,
  onEnviarAlFondo,
}: {
  children: React.ReactNode;
  esFrente: boolean;
  zIndex: number;
  onEnviarAlFondo: () => void;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-200, 200], [config.tiltStrength, -config.tiltStrength]);
  const rotateY = useTransform(x, [-200, 200], [-config.tiltStrength, config.tiltStrength]);

  function alSoltar(_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    const sePudoDesplazar =
      Math.abs(info.offset.x) > config.swipeThreshold || Math.abs(info.offset.y) > config.swipeThreshold;
    if (sePudoDesplazar) {
      onEnviarAlFondo();
    } else {
      x.set(0);
      y.set(0);
    }
  }

  return (
    <motion.div
      className="absolute cursor-grab select-none active:cursor-grabbing"
      style={{
        width: config.width,
        height: config.height,
        x: esFrente ? x : 0,
        y: esFrente ? y : 0,
        rotateX: esFrente ? rotateX : 0,
        rotateY: esFrente ? rotateY : 0,
        zIndex,
      }}
      drag={esFrente}
      dragConstraints={{ top: 0, right: 0, bottom: 0, left: 0 }}
      dragElastic={0.5}
      onDragEnd={alSoltar}
      whileHover={esFrente ? { scale: 1.03 } : {}}
      transition={{ type: "spring", stiffness: config.springStiffness, damping: config.springDamping }}
    >
      {children}
    </motion.div>
  );
}

export default function PilaFotos({ items }: { items: FotoData[] }) {
  const [lista, setLista] = useState(items.map((f, i) => ({ ...f, id: i })));

  function enviarAlFondo(id: number) {
    setLista((prev) => {
      const copia = [...prev];
      const indice = copia.findIndex((c) => c.id === id);
      if (indice !== -1) {
        const [carta] = copia.splice(indice, 1);
        copia.push(carta);
      }
      return copia;
    });
  }

  return (
    <div className="flex select-none flex-col items-center justify-center gap-4">
      <div className="relative mx-auto" style={{ width: config.width, height: config.height, perspective: 1200 }}>
        {lista.map((item, index) => {
          const esFrente = index === 0;
          const zIndex = lista.length - index;
          return (
            <Carta key={item.id} esFrente={esFrente} zIndex={zIndex} onEnviarAlFondo={() => enviarAlFondo(item.id)}>
              <motion.div
                className="relative h-full w-full overflow-hidden shadow-xl"
                style={{ borderRadius: config.radius }}
                animate={{
                  rotateZ: index * config.stackRotation,
                  scale: 1 - index * config.stackScale,
                  transformOrigin: "85% 85%",
                }}
                initial={false}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
              >
                <Foto
                  src={item.src}
                  video={item.video}
                  alt={item.alt}
                  ayuda="/public/fotos/terapias"
                  className="h-full w-full border border-tinta-borde bg-tinta text-dorado/60"
                />
              </motion.div>
            </Carta>
          );
        })}
      </div>
      <p className="text-xs text-crema/50">Arrastrá la foto de adelante para ver la siguiente</p>
    </div>
  );
}

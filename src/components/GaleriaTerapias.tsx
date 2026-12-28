"use client";

/* ==========================================================================
 *  Carrusel de fotos/videos reales de sesiones y ambiente, en forma de arco.
 *  En celular se desliza con el dedo (una foto al centro, un poco más
 *  grande); en desktop entran las 4 juntas en fila, sin necesidad de
 *  deslizar — mismo componente, el breakpoint de Swiper hace el cambio.
 * ========================================================================== */

import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import "./GaleriaTerapias.css";
import type { Foto as FotoData } from "@/data/terapias";
import { Foto } from "./Medios";

export default function GaleriaTerapias({ items }: { items: FotoData[] }) {
  return (
    <div className="galeria-terapias">
      <Swiper
        modules={[Autoplay, Pagination]}
        grabCursor
        centeredSlides
        slidesPerView={1.6}
        spaceBetween={16}
        breakpoints={{
          640: { slidesPerView: 2.5, spaceBetween: 20 },
          1024: { slidesPerView: 4, spaceBetween: 20, centeredSlides: false },
        }}
        autoplay={{ delay: 3600, disableOnInteraction: true }}
        pagination={{ clickable: true }}
      >
        {items.map((f) => (
          <SwiperSlide key={f.alt}>
            <Foto
              src={f.src}
              video={f.video}
              alt={f.alt}
              ayuda="/public/fotos/terapias"
              className="aspect-[3/4] rounded-t-full rounded-b-3xl border border-tinta-borde bg-tinta text-dorado/60"
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}

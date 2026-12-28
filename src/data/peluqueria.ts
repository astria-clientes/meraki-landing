/* ==========================================================================
 *  CAPÍTULO 01 · PELUQUERÍA & BARBERÍA
 *  El contenido real vive en /content/peluqueria.json (editable a mano o
 *  desde /admin).
 *  - foto: ruta dentro de /public (ej. "/fotos/equipo/estacion-diego.jpg") o null.
 *  - Videos: cuando el cliente mande los .mp4 (los va a nombrar
 *    video-peluqueria-01.mp4, video-peluqueria-02.mp4, ...), subirlos a
 *    /public/videos/ con ese mismo nombre y completar "src".
 *    "poster" es la imagen que se ve antes de tocar play — mientras no haya
 *    video, esa misma foto se usa como adelanto.
 *    formato: "vertical" (reels / historias, 9:16) u "horizontal" (16:9).
 * ========================================================================== */
import peluqueriaJson from "../../content/peluqueria.json";

import type { Medio } from "@/components/RotacionMedios";

export type MedioPerfil = Medio;

export type Profesional = {
  nombre: string;
  especialidad: string;
  descripcion: string;
  /** Frase corta, en su propia voz — para darle identidad propia a cada perfil. */
  frase?: string;
  /** Historia más larga, en párrafos — se muestra plegada bajo "Conocé la historia completa". */
  relato?: string[];
  servicios: string[];
  /** Fotos o videos cortos que van rotando en la ficha (ninguno muestra la cara de la persona). */
  medios: MedioPerfil[];
  /** Qué mensaje de /config/contacto.ts usa su botón de WhatsApp. */
  mensaje: "barberia" | "peluqueria";
};

export type Video = {
  src: string | null;
  poster: string | null;
  titulo: string;
  formato: "vertical" | "horizontal";
};

const data = peluqueriaJson as { profesionales: Profesional[]; videos: Video[] };

export const profesionales = data.profesionales;
export const videos = data.videos;

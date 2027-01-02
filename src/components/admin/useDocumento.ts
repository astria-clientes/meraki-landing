"use client";

import { useEffect, useRef, useState } from "react";
import { guardarJson, leerJson } from "@/lib/github";

type Estado<T> =
  | { estado: "cargando" }
  | { estado: "error"; mensaje: string }
  | { estado: "listo"; datos: T; sha: string };

const ESPERA_AUTOGUARDADO_MS = 1800;

/** Carga un content/*.json, deja editar en memoria, y lo guarda (commit real)
 *  solo, unos segundos después de cada cambio, sin depender de que alguien
 *  se acuerde de tocar "Guardar" (eso antes hacía que ediciones y borrados
 *  se perdieran si la persona cerraba la pestaña sin guardar a mano). */
export function useDocumento<T>(rutaRepo: string) {
  const [estado, setEstado] = useState<Estado<T>>({ estado: "cargando" });
  const [guardando, setGuardando] = useState(false);
  const [guardadoOk, setGuardadoOk] = useState(false);

  const estadoRef = useRef(estado);
  estadoRef.current = estado;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const guardandoRef = useRef(false);
  const pendienteRef = useRef(false);
  const hayCambiosSinGuardarRef = useRef(false);

  useEffect(() => {
    let cancelado = false;
    leerJson<T>(rutaRepo)
      .then(({ datos, sha }) => {
        if (!cancelado) setEstado({ estado: "listo", datos, sha });
      })
      .catch((err) => {
        if (!cancelado) setEstado({ estado: "error", mensaje: err instanceof Error ? err.message : "Error" });
      });
    return () => {
      cancelado = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rutaRepo]);

  // Si queda algo sin guardar (p. ej. un guardado falló) y cierran la
  // pestaña, el navegador avisa antes de perderlo.
  useEffect(() => {
    function alSalir(e: BeforeUnloadEvent) {
      if (hayCambiosSinGuardarRef.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    }
    window.addEventListener("beforeunload", alSalir);
    return () => window.removeEventListener("beforeunload", alSalir);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function programarGuardado(mensaje: string) {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      guardar(mensaje);
    }, ESPERA_AUTOGUARDADO_MS);
  }

  function setDatos(datos: T) {
    setEstado((e) => (e.estado === "listo" ? { ...e, datos } : e));
    setGuardadoOk(false);
    hayCambiosSinGuardarRef.current = true;
    programarGuardado("Editar contenido desde el panel (autoguardado)");
  }

  async function guardar(mensaje: string) {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (guardandoRef.current) {
      // Ya hay un guardado en curso: cuando termine, se vuelve a guardar
      // con lo último (evita mandar dos PUT del mismo archivo a la vez).
      pendienteRef.current = true;
      return;
    }
    const actual = estadoRef.current;
    if (actual.estado !== "listo") return;

    guardandoRef.current = true;
    setGuardando(true);
    setGuardadoOk(false);
    try {
      const nuevoSha = await guardarJson(rutaRepo, actual.datos, actual.sha, mensaje);
      hayCambiosSinGuardarRef.current = false;
      // Solo se actualiza el sha: "datos" puede haber seguido cambiando
      // mientras el guardado estaba en vuelo, y no hay que pisarlo.
      setEstado((e) => (e.estado === "listo" ? { ...e, sha: nuevoSha } : e));
      setGuardadoOk(true);
    } catch (err) {
      setEstado({ estado: "error", mensaje: err instanceof Error ? err.message : "Error al guardar" });
    } finally {
      setGuardando(false);
      guardandoRef.current = false;
      if (pendienteRef.current) {
        pendienteRef.current = false;
        guardar(mensaje);
      }
    }
  }

  return { estado, setDatos, guardar, guardando, guardadoOk };
}

"use client";

import Image from "next/image";
import { useState } from "react";
import { Campo, CampoImagen, ListaObjetos, Parrafo, Select, Texto } from "./Campos";
import { Seccion } from "./Seccion";
import { TablaLista, VistaEdicion } from "./Tabla";

type Categoria = "dijes" | "collares" | "accesorios";
type CategoriaItem = { id: Categoria; nombre: string };
type Producto = {
  id: string;
  nombre: string;
  categoria: Categoria;
  piedra?: string;
  detalle?: string;
  imagenes: string[];
};
type Productos = { categorias: CategoriaItem[]; productos: Producto[] };

function normalizar(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Id interno automático: categoría + nombre de la pieza, sin espacios ni acentos.
 *  Si ya existe otro producto con el mismo id, le agrega -2, -3, etc. */
function generarId(categoria: string, nombre: string, productos: Producto[], indiceActual: number): string {
  const base = [normalizar(categoria), normalizar(nombre)].filter(Boolean).join("-") || "pieza";
  let id = base;
  let sufijo = 2;
  while (productos.some((p, i) => i !== indiceActual && p.id === id)) {
    id = `${base}-${sufijo}`;
    sufijo += 1;
  }
  return id;
}

function CampoImagenes({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  // Estado local con los espacios vacíos (src: null) que se van agregando con
  // "+ Agregar" antes de subir la foto: si se propagaran filtrados al padre
  // (como se hacía antes), el espacio recién creado desaparecía al toque.
  const [slots, setSlots] = useState<(string | null)[]>(() => value);
  const items = slots.map((src) => ({ src }));
  return (
    <ListaObjetos<{ src: string | null }>
      value={items}
      onChange={(v) => {
        const nuevos = v.map((it) => it.src);
        setSlots(nuevos);
        onChange(nuevos.filter((s): s is string => !!s));
      }}
      nuevo={() => ({ src: null })}
      titulo={(_, i) => `Foto ${i + 1}`}
    >
      {(it, actualizar) => <CampoImagen value={it.src} onChange={(v) => actualizar({ src: v })} />}
    </ListaObjetos>
  );
}

const OPCIONES_CATEGORIA = [
  { valor: "dijes", etiqueta: "Dijes" },
  { valor: "collares", etiqueta: "Collares" },
  { valor: "accesorios", etiqueta: "Accesorios" },
];

function Miniatura({ src }: { src: string | null }) {
  return (
    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-tinta/5 ring-1 ring-tinta/10">
      {src ? (
        <Image src={src} alt="" fill sizes="40px" className="object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-[8px] font-semibold uppercase text-tinta/30">
          Sin foto
        </div>
      )}
    </div>
  );
}

export default function ProductosForm() {
  const [editando, setEditando] = useState<number | null>(null);

  return (
    <Seccion<Productos> ruta="content/productos.json" titulo="Bijou & piedras (catálogo)">
      {(d, set) => {
        const actualizarProducto = (i: number, cambios: Partial<Producto>) => {
          const copia = [...d.productos];
          const actualizado = { ...copia[i], ...cambios };
          if (cambios.nombre !== undefined || cambios.categoria !== undefined) {
            actualizado.id = generarId(actualizado.categoria, actualizado.nombre, copia, i);
          }
          copia[i] = actualizado;
          set({ ...d, productos: copia });
        };

        const producto = editando !== null ? d.productos[editando] : undefined;
        if (producto) {
          return (
            <VistaEdicion
              eyebrow="Editar pieza"
              titulo={producto.nombre}
              onVolver={() => setEditando(null)}
              onBorrar={() => {
                set({ ...d, productos: d.productos.filter((_, j) => j !== editando) });
                setEditando(null);
              }}
            >
              <Campo label="Nombre">
                <Texto value={producto.nombre} onChange={(v) => actualizarProducto(editando!, { nombre: v })} />
              </Campo>
              <div className="grid gap-4 sm:grid-cols-2">
                <Campo label="Categoría">
                  <Select
                    value={producto.categoria}
                    onChange={(v) => actualizarProducto(editando!, { categoria: v as Categoria })}
                    opciones={OPCIONES_CATEGORIA}
                  />
                </Campo>
                <Campo label="Piedra principal (opcional)">
                  <Texto value={producto.piedra ?? ""} onChange={(v) => actualizarProducto(editando!, { piedra: v })} />
                </Campo>
              </div>
              <Campo label="Fotos" ayuda="Podés cargar más de una — van a rotar solas en la tarjeta del catálogo.">
                <CampoImagenes
                  value={producto.imagenes}
                  onChange={(v) => actualizarProducto(editando!, { imagenes: v })}
                />
              </Campo>
              <Campo
                label="Detalle de la pieza (opcional)"
                ayuda="Se muestra al tocar la pieza en el catálogo, junto a las fotos. Ej: tamaño, material, significado de la piedra."
              >
                <Parrafo value={producto.detalle ?? ""} onChange={(v) => actualizarProducto(editando!, { detalle: v })} />
              </Campo>
              <Campo label="Id interno" ayuda="Se genera solo a partir de la categoría y el nombre. Solo se usa internamente, no se ve en la página.">
                <p className="rounded-lg border border-tinta/10 bg-tinta/5 px-3 py-2 text-sm text-tinta/50">{producto.id}</p>
              </Campo>
            </VistaEdicion>
          );
        }

        return (
          <div className="max-w-4xl space-y-10">
            <TablaLista<Producto>
              titulo="Catálogo"
              cantidadEtiqueta={(n) => `${n} pieza${n === 1 ? "" : "s"} en el catálogo`}
              items={d.productos}
              etiquetaNuevo="+ Nueva pieza"
              onNuevo={() => {
                const id = generarId("dijes", "", d.productos, d.productos.length);
                const nuevo: Producto = { id, nombre: "", categoria: "dijes", piedra: "", detalle: "", imagenes: [] };
                set({ ...d, productos: [...d.productos, nuevo] });
                setEditando(d.productos.length);
              }}
              onEditar={(i) => setEditando(i)}
              onBorrar={(i) => set({ ...d, productos: d.productos.filter((_, j) => j !== i) })}
              columnas={[
                {
                  label: "Pieza",
                  render: (p) => (
                    <div className="flex items-center gap-3">
                      <Miniatura src={p.imagenes[0] ?? null} />
                      <span className="font-medium text-tinta">{p.nombre || "Sin nombre"}</span>
                    </div>
                  ),
                },
                {
                  label: "Categoría",
                  render: (p) => OPCIONES_CATEGORIA.find((o) => o.valor === p.categoria)?.etiqueta ?? p.categoria,
                },
                {
                  label: "Piedra",
                  render: (p) => p.piedra || <span className="text-tinta/30">—</span>,
                },
              ]}
            />

            <details className="group rounded-2xl border border-tinta/10 bg-crema/40 p-4 open:pb-5">
              <summary className="cursor-pointer select-none text-sm font-semibold text-tinta/50 group-open:text-tinta">
                Categorías del catálogo (avanzado)
              </summary>
              <div className="mt-4">
                <ListaObjetos<CategoriaItem>
                  value={d.categorias}
                  onChange={(v) => set({ ...d, categorias: v })}
                  nuevo={() => ({ id: "dijes", nombre: "" })}
                  titulo={(c) => c.nombre}
                >
                  {(c, actualizar) => (
                    <>
                      <Campo label="Id">
                        <Select value={c.id} onChange={(v) => actualizar({ id: v as Categoria })} opciones={OPCIONES_CATEGORIA} />
                      </Campo>
                      <Campo label="Nombre visible">
                        <Texto value={c.nombre} onChange={(v) => actualizar({ nombre: v })} />
                      </Campo>
                    </>
                  )}
                </ListaObjetos>
              </div>
            </details>
          </div>
        );
      }}
    </Seccion>
  );
}

"use client";

import { useState } from "react";
import { categorias, productos, type Categoria } from "@/data/productos";
import TarjetaProducto from "./TarjetaProducto";

function Chip({ activo, onClick, children }: { activo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activo}
      className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold backdrop-blur-sm transition-colors ${
        activo ? "bg-crema text-tinta" : "bg-crema/10 text-crema/75 ring-1 ring-crema/15 hover:bg-crema/20"
      }`}
    >
      {children}
    </button>
  );
}

export default function Catalogo() {
  const [filtro, setFiltro] = useState<Categoria | "todo">("todo");
  const lista = filtro === "todo" ? productos : productos.filter((p) => p.categoria === filtro);

  return (
    <div>
      <div className="sin-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0" role="group" aria-label="Filtrar catálogo">
        <Chip activo={filtro === "todo"} onClick={() => setFiltro("todo")}>
          Todo
        </Chip>
        {categorias.map((c) => (
          <Chip key={c.id} activo={filtro === c.id} onClick={() => setFiltro(c.id)}>
            {c.nombre}
          </Chip>
        ))}
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-4">
        {lista.map((p) => (
          <TarjetaProducto key={p.id} p={p} />
        ))}
      </ul>
    </div>
  );
}

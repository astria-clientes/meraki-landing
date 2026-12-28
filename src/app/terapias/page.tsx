import type { Metadata } from "next";
import NavegacionCapitulos from "@/components/NavegacionCapitulos";
import Terapias from "@/components/Terapias";

export const metadata: Metadata = {
  title: "Terapias alternativas — Meraki",
  description: "La pausa. Reiki y armonización sonora con Diego Campos, en el mismo espacio de Meraki.",
};

export default function TerapiasPage() {
  return (
    <main>
      <Terapias />
      <NavegacionCapitulos
        anterior={{ href: "/peluqueria", nombre: "Peluquería" }}
        siguiente={{ href: "/piedras", nombre: "Piedras & bijou" }}
      />
    </main>
  );
}

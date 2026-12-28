import type { Metadata } from "next";
import NavegacionCapitulos from "@/components/NavegacionCapitulos";
import Piedras from "@/components/Piedras";

export const metadata: Metadata = {
  title: "Piedras & bijou — Meraki",
  description:
    "La piedra. Catálogo de bijou con piedras semipreciosas y la colección educativa de más de 70 minerales de Diego.",
};

export default function PiedrasPage() {
  return (
    <main>
      <Piedras />
      <NavegacionCapitulos
        anterior={{ href: "/terapias", nombre: "Terapias" }}
        siguiente={{ href: "/visitanos", nombre: "Visitanos" }}
      />
    </main>
  );
}

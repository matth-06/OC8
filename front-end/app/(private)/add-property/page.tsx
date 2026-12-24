import type { Metadata } from "next";
import AddPropertyForm from "./AddPropertyForm";
import "./ajouter.css";

export const metadata: Metadata = {
  title: "Ajouter un logement | Kasa",
};

// Page privée : proxy.ts redirige vers /login si l'utilisateur n'est pas connecté
export default function AjouterLogementPage() {
  return (
    <div className="add">
      <AddPropertyForm />
    </div>
  );
}
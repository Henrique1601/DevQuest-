import { Metadata } from "next";
import { DsaVisualizerWorkspace } from "@/components/dsa/DsaVisualizerWorkspace";

export const metadata: Metadata = {
  title: "DSA Visualizer Lab | Estruturas de Dados & Algoritmos",
  description:
    "Aprenda algoritmos de ordenação (Quick, Merge, Insertion, Bubble) com execução sincronizada linha a linha, Árvore Binária de Busca (BST) e Lista Encadeada.",
};

export default function DsaVisualizerPage() {
  return (
    <div className="pt-20 min-h-screen bg-background">
      <DsaVisualizerWorkspace />
    </div>
  );
}

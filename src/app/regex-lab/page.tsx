import { Metadata } from "next";
import { RegexLabWorkspace } from "@/components/regex/RegexLabWorkspace";

export const metadata: Metadata = {
  title: "Regex Master Lab | Expressões Regulares Interativas",
  description:
    "Domine Expressões Regulares (Regex) na prática com highlight em tempo real, decompositor de tokens em português e missões de validação.",
};

export default function RegexLabPage() {
  return (
    <div className="pt-20 min-h-screen bg-background">
      <RegexLabWorkspace />
    </div>
  );
}

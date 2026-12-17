"use client";

import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Terminal,
  Trophy,
  Lightbulb,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Code,
  Search,
  X,
  Filter,
  Layers,
  Briefcase,
  BookOpen,
  ExternalLink,
  Globe,
  Video,
  MessageSquare,
  FileText,
  Bot,
  GitPullRequest,
  Maximize2,
  Minimize2,
  Palette,
  Check,
  Trash2,
  Puzzle,
  Activity,
  Gauge,
  Zap,
  Cpu,
  Swords
} from "lucide-react";
import { Challenge, ChallengeDifficulty, ChallengeCategory } from "@/types/challenge";
import { ReferenceType } from "@/types/project";
import { mockChallenges } from "@/lib/data/challenges";
import { useCodeRunner } from "@/hooks/useCodeRunner";
import { useCodeDraft } from "@/hooks/useCodeDraft";
import { sfx } from "@/lib/audio/sfx";
import { triggerNeonConfetti } from "@/lib/utils/confetti";
import { EDITOR_THEMES, EditorThemeId } from "@/lib/theme/editorThemes";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { DevBotMentor } from "@/components/ai/DevBotMentor";
import { SpeedrunDuelBar } from "./SpeedrunDuelBar";

const CodeEditor = dynamic(
  () => import("./CodeEditor").then((mod) => mod.CodeEditor),
  {
    ssr: false,
    loading: () => (
      <div className="flex-1 p-6 bg-[#070A10] text-slate-500 font-mono text-xs flex items-center justify-center">
        Carregando editor profissional...
      </div>
    ),
  }
);

export function ChallengeWorkspace({ initialChallengeSlug }: { initialChallengeSlug?: string }) {
  const [selectedChallengeIndex, setSelectedChallengeIndex] = useState(() => {
    if (initialChallengeSlug) {
      const idx = mockChallenges.findIndex((c) => c.slug === initialChallengeSlug);
      return idx !== -1 ? idx : 0;
    }
    return 0;
  });

  const currentChallenge = mockChallenges[selectedChallengeIndex];
  const [selectedLanguage, setSelectedLanguage] = useState<"javascript" | "typescript" | "python">("javascript");
  const { code, setCode, resetToStarter, isSaved: isDraftSaved } = useCodeDraft(
    currentChallenge.id,
    currentChallenge.starterCode,
    selectedLanguage
  );
  const [activeTab, setActiveTab] = useState<"instructions" | "hints" | "docs" | "mentor">("instructions");
  const [outputTab, setOutputTab] = useState<"tests" | "console" | "performance">("tests");
  const [solvedChallenges, setSolvedChallenges] = useState<string[]>([]);

  // Estados de Ergonomia (Modo Zen, Temas, Split Pane e Mobile)
  const [isZenMode, setIsZenMode] = useState(false);
  const [editorTheme, setEditorTheme] = useState<EditorThemeId>("tokyo-night");
  const [splitPercent, setSplitPercent] = useState(42);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);
  const [mobileTab, setMobileTab] = useState<"instructions" | "editor" | "output">("editor");
  const [isTerminalExpanded, setIsTerminalExpanded] = useState(false);
  const [isSpeedrunActive, setIsSpeedrunActive] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const updateSize = () => setIsDesktop(window.innerWidth >= 1024);
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Estados do Modal de Busca e Filtros
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDifficulty, setFilterDifficulty] = useState<ChallengeDifficulty | "all">("all");
  const [filterCategory, setFilterCategory] = useState<ChallengeCategory | "all">("all");
  const [filterCompany, setFilterCompany] = useState<string>("all");

  const { isRunning, results, consoleLogs, error, performanceMetrics, runChallenge, clearLogs, resetRunnerState } = useCodeRunner();
  const lastExecutedChallengeRef = useRef<string | null>(null);

  // Limpa estado de testes e saída ao trocar de desafio para evitar falso-positivo
  useEffect(() => {
    resetRunnerState();
    lastExecutedChallengeRef.current = null;
  }, [currentChallenge.id]);

  // Carrega preferências salvas do localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem("devquest_editor_theme") as EditorThemeId;
    if (savedTheme) setEditorTheme(savedTheme);

    const saved = localStorage.getItem("devquest_solved_challenges");
    if (saved) {
      try {
        setSolvedChallenges(JSON.parse(saved));
      } catch {}
    }
  }, []);

  // Redimensionamento interativo do Split Pane
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingSplit) return;
      const newPercent = (e.clientX / window.innerWidth) * 100;
      if (newPercent >= 25 && newPercent <= 65) {
        setSplitPercent(newPercent);
      }
    };

    const handleMouseUp = () => {
      setIsDraggingSplit(false);
    };

    if (isDraggingSplit) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDraggingSplit]);

  const handleRun = async () => {
    sfx.playClickSfx();
    if (mobileTab === "editor") {
      setMobileTab("output");
    }
    lastExecutedChallengeRef.current = currentChallenge.id;
    await runChallenge(currentChallenge, code);
  };

  // Feedback audiovisual (Confetes & Som) e salvamento de resolvidos
  useEffect(() => {
    if (results.length > 0 && lastExecutedChallengeRef.current === currentChallenge.id) {
      if (results.every((r) => r.passed) && !error) {
        sfx.playSuccessChime();
        triggerNeonConfetti();
        if (!solvedChallenges.includes(currentChallenge.id)) {
          const updated = [...solvedChallenges, currentChallenge.id];
          setSolvedChallenges(updated);
          localStorage.setItem("devquest_solved_challenges", JSON.stringify(updated));
        }
      } else {
        sfx.playErrorTone();
      }
      lastExecutedChallengeRef.current = null;
    }
  }, [results, error, currentChallenge.id, solvedChallenges]);


  const allPassed = results.length > 0 && results.every((r) => r.passed) && !error;
  const isSolved = solvedChallenges.includes(currentChallenge.id);

  // Lista filtrada para o Drawer de Busca
  const filteredChallenges = mockChallenges.filter((chal) => {
    const matchesQuery =
      chal.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      chal.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      chal.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (chal.company && chal.company.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesDifficulty =
      filterDifficulty === "all" || chal.difficulty === filterDifficulty;

    const matchesCategory =
      filterCategory === "all" || chal.category === filterCategory;

    const matchesCompany =
      filterCompany === "all" || chal.company === filterCompany;

    return matchesQuery && matchesDifficulty && matchesCategory && matchesCompany;
  });

  const getResourceBadge = (type: ReferenceType) => {
    switch (type) {
      case "w3schools":
        return { label: "W3Schools", icon: BookOpen, color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" };
      case "docs":
        return { label: "Docs / MDN", icon: Globe, color: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30" };
      case "stackoverflow":
        return { label: "Stack Overflow", icon: MessageSquare, color: "bg-amber-500/15 text-amber-400 border-amber-500/30" };
      case "video":
        return { label: "Vídeo / YouTube", icon: Video, color: "bg-rose-500/15 text-rose-400 border-rose-500/30" };
      case "cheatsheet":
        return { label: "DevQuest Labs", icon: Sparkles, color: "bg-primary-500/15 text-primary-400 border-primary-500/30" };
      default:
        return { label: "Artigo", icon: FileText, color: "bg-purple-500/15 text-purple-400 border-purple-500/30" };
    }
  };

  return (
    <div className={isZenMode ? "fixed inset-0 z-[999] bg-background flex flex-col h-screen overflow-hidden" : "flex flex-col h-[calc(100vh-5rem)] bg-background relative"}>
      {/* Top Header do Workspace */}
      <div className="min-h-14 py-2 border-b border-surface-border bg-surface px-4 flex flex-wrap items-center justify-between gap-2 shrink-0">
        {/* Seletor do Desafio & Botão de Busca */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setSelectedChallengeIndex((prev) => Math.max(0, prev - 1))}
              disabled={selectedChallengeIndex === 0}
              className="p-1.5 rounded-lg hover:bg-surface-hover text-slate-400 disabled:opacity-30 transition-colors"
              title="Desafio anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono text-slate-400 px-1">
              {selectedChallengeIndex + 1}/{mockChallenges.length}
            </span>
            <button
              onClick={() => setSelectedChallengeIndex((prev) => Math.min(mockChallenges.length - 1, prev + 1))}
              disabled={selectedChallengeIndex === mockChallenges.length - 1}
              className="p-1.5 rounded-lg hover:bg-surface-hover text-slate-400 disabled:opacity-30 transition-colors"
              title="Próximo desafio"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsSearchOpen(true)}
            className="text-xs font-mono gap-1.5 border-surface-border hover:border-primary-500/40 whitespace-nowrap shrink-0"
            title="Abrir catálogo e buscar desafios"
          >
            <Search className="w-3.5 h-3.5 text-primary-400" />
            <span className="hidden xl:inline">Buscar Desafios</span>
            <span className="text-[10px] bg-primary-500/20 text-primary-400 px-1.5 py-0.5 rounded-full">
              {mockChallenges.length}
            </span>
          </Button>

          <h2 className="text-sm font-bold text-white flex items-center gap-2 min-w-0">
            <span className="truncate max-w-[160px] sm:max-w-[220px] xl:max-w-xs">{currentChallenge.title}</span>
            {isSolved && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono flex items-center gap-1 whitespace-nowrap shrink-0">
                <CheckCircle2 className="w-3 h-3" />
                Resolvido
              </span>
            )}
            {currentChallenge.company && (
              <span className="hidden md:inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30 whitespace-nowrap shrink-0">
                <Briefcase className="w-2.5 h-2.5 text-violet-400" />
                {currentChallenge.company}
              </span>
            )}
          </h2>
        </div>

        {/* Dificuldade & Ações de Execução */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Badge
            className="whitespace-nowrap shrink-0"
            variant={
              currentChallenge.difficulty === "easy"
                ? "beginner"
                : currentChallenge.difficulty === "medium"
                ? "intermediate"
                : "advanced"
            }
          >
            {currentChallenge.difficulty === "easy" ? "Fácil" : currentChallenge.difficulty === "medium" ? "Médio" : "Difícil"}
          </Badge>

          <Badge variant="accent" className="font-mono hidden sm:inline-flex whitespace-nowrap shrink-0">
            <Trophy className="w-3 h-3 mr-1" />
            +{currentChallenge.xp} XP
          </Badge>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              sfx.playClickSfx();
              setIsSpeedrunActive((prev) => !prev);
            }}
            className={`font-mono text-xs gap-1 hidden md:flex whitespace-nowrap shrink-0 ${
              isSpeedrunActive
                ? "border-amber-400 bg-amber-500/20 text-amber-300"
                : "border-amber-500/30 text-amber-300 hover:text-white"
            }`}
            title="Ativar Modo Speedrun 1v1 (Shadow Duel contra Bot)"
          >
            <Swords className="w-3.5 h-3.5 text-amber-400" />
            <span>Speedrun 1v1</span>
          </Button>

          <Link href="/code-review">
            <Button
              variant="secondary"
              size="sm"
              className="font-mono text-xs gap-1 hidden md:flex border-cyan-500/30 text-cyan-300 hover:text-white whitespace-nowrap shrink-0"
              title="Solicitar Code Review estilo Pull Request"
            >
              <GitPullRequest className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden 2xl:inline">PR Review</span>
            </Button>
          </Link>

          <Link href="/code-blanks">
            <Button
              variant="secondary"
              size="sm"
              className="font-mono text-xs gap-1.5 hidden lg:flex border-emerald-500/30 text-emerald-300 hover:text-white hover:border-emerald-400 whitespace-nowrap shrink-0"
              title="Ir para o modo Preencher Lacunas (Code Cloze & Quizzes)"
            >
              <Puzzle className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden 2xl:inline">Preencher Lacunas</span>
            </Button>
          </Link>

          {/* Botão Modo Zen / Foco Total */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsZenMode(!isZenMode)}
            className="font-mono text-xs gap-1 hidden sm:flex text-slate-400 hover:text-cyan-400 whitespace-nowrap shrink-0"
            title={isZenMode ? "Sair da tela cheia (Modo Zen)" : "Modo Zen / Foco Total"}
          >
            {isZenMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden 2xl:inline">{isZenMode ? "Sair Zen" : "Modo Zen"}</span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={resetToStarter}
            className="whitespace-nowrap shrink-0"
            title="Restaurar código inicial"
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1" />
            <span className="hidden 2xl:inline">Resetar</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={handleRun}
            disabled={isRunning}
            className="font-mono text-xs shadow-glow whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{isRunning ? "Executando..." : "Executar e Testar"}</span>
          </Button>
        </div>
      </div>

      {isSpeedrunActive && (
        <SpeedrunDuelBar
          challengeId={currentChallenge.id}
          allPassed={allPassed}
          onClose={() => setIsSpeedrunActive(false)}
        />
      )}

      {/* Mobile Tab Switcher */}
      <div className="lg:hidden h-11 border-b border-surface-border bg-[#080D1A] flex items-center justify-around text-xs font-mono shrink-0">
        <button
          onClick={() => setMobileTab("instructions")}
          className={`flex-1 py-2 text-center transition-colors ${
            mobileTab === "instructions" ? "text-cyan-400 font-bold border-b-2 border-cyan-400" : "text-slate-400"
          }`}
        >
          Enunciado
        </button>
        <button
          onClick={() => setMobileTab("editor")}
          className={`flex-1 py-2 text-center transition-colors ${
            mobileTab === "editor" ? "text-cyan-400 font-bold border-b-2 border-cyan-400" : "text-slate-400"
          }`}
        >
          Editor de Código
        </button>
        <button
          onClick={() => setMobileTab("output")}
          className={`flex-1 py-2 text-center transition-colors flex items-center justify-center gap-1.5 ${
            mobileTab === "output" ? "text-cyan-400 font-bold border-b-2 border-cyan-400" : "text-slate-400"
          }`}
        >
          <span>Saída & Testes</span>
          {consoleLogs.length > 0 ? (
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-cyan-500/20 text-cyan-300 font-mono">
              {consoleLogs.length}
            </span>
          ) : results.length > 0 ? (
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
              results.every((r) => r.passed) ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"
            }`}>
              {results.filter((r) => r.passed).length}/{results.length}
            </span>
          ) : null}
        </button>
      </div>

      {/* Main Split Layout */}
      <div className="flex flex-col lg:flex-row flex-1 overflow-hidden relative">
        {/* Painel Esquerdo: Instruções & Dicas */}
        <div
          className={`border-r border-surface-border bg-surface/40 flex flex-col h-full overflow-hidden ${
            mobileTab !== "instructions" ? "hidden lg:flex" : "flex w-full"
          }`}
          style={{ width: isDesktop ? `${splitPercent}%` : "100%" }}
        >
          {/* Abas */}
          <div className="flex items-center border-b border-surface-border px-4 text-xs font-mono overflow-x-auto">
            <button
              onClick={() => setActiveTab("instructions")}
              className={`py-3 px-3.5 border-b-2 font-medium transition-colors shrink-0 ${
                activeTab === "instructions"
                  ? "border-primary-400 text-white"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              Enunciado & Instruções
            </button>
            <button
              onClick={() => setActiveTab("hints")}
              className={`py-3 px-3.5 border-b-2 font-medium transition-colors flex items-center gap-1.5 shrink-0 ${
                activeTab === "hints"
                  ? "border-primary-400 text-white"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
              Dicas ({currentChallenge.hints.length})
            </button>
            <button
              onClick={() => setActiveTab("docs")}
              className={`py-3 px-3.5 border-b-2 font-medium transition-colors flex items-center gap-1.5 shrink-0 ${
                activeTab === "docs"
                  ? "border-cyan-400 text-white"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
              Docs & Links ({currentChallenge.referenceLinks?.length || 0})
            </button>
            <button
              onClick={() => setActiveTab("mentor")}
              className={`py-3 px-3.5 border-b-2 font-medium transition-colors flex items-center gap-1.5 shrink-0 ${
                activeTab === "mentor"
                  ? "border-accent-400 text-accent-300"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <Bot className="w-3.5 h-3.5 text-accent-400 animate-pulse" />
              <span>DevBot AI</span>
            </button>
          </div>

          {/* Conteúdo do Painel */}
          <div className="p-6 overflow-y-auto flex-1 space-y-6">
            {activeTab === "instructions" && (
              <>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-white">Descrição do Problema</h3>
                    <span className="text-xs font-mono uppercase text-slate-400 bg-surface px-2.5 py-0.5 rounded border border-surface-border">
                      {currentChallenge.category}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {currentChallenge.description}
                  </p>
                </div>

                <div className="space-y-2 pt-4 border-t border-surface-border">
                  <h4 className="text-xs uppercase tracking-wider font-mono text-slate-400">
                    Regras e Instruções:
                  </h4>
                  <ul className="space-y-2">
                    {currentChallenge.instructions.map((inst, i) => (
                      <li key={i} className="text-xs text-slate-300 flex items-start gap-2 bg-surface/60 p-2.5 rounded-lg border border-surface-border/50">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary-400 shrink-0 mt-1.5" />
                        <span>{inst}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3 pt-4 border-t border-surface-border">
                  <h4 className="text-xs uppercase tracking-wider font-mono text-slate-400">
                    Exemplos de Teste:
                  </h4>
                  <div className="space-y-2">
                    {currentChallenge.testCases.filter(tc => !tc.isSecret).map((tc, idx) => (
                      <div key={tc.id} className="p-3 rounded-lg bg-[#070A10] border border-surface-border font-mono text-xs space-y-1">
                        <div className="text-slate-400 font-semibold">{tc.description}</div>
                        <div>
                          <span className="text-slate-400">Entrada: </span>
                          <span className="text-cyan-300">{JSON.stringify(tc.input)}</span>
                        </div>
                        <div>
                          <span className="text-slate-400">Retorno esperado: </span>
                          <span className="text-emerald-300">{JSON.stringify(tc.expected)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {currentChallenge.referenceLinks && currentChallenge.referenceLinks.length > 0 && (
                  <div className="pt-4 border-t border-surface-border">
                    <div className="p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs text-cyan-200">
                        <BookOpen className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span>Dúvidas de sintaxe? Consulte os materiais de apoio.</span>
                      </div>
                      <button
                        onClick={() => setActiveTab("docs")}
                        className="text-xs font-mono font-bold text-white hover:text-cyan-300 underline shrink-0"
                      >
                        Ver Docs ({currentChallenge.referenceLinks.length}) →
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {activeTab === "hints" && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-400" />
                  Dicas para Desbloquear a Resolução
                </h3>
                <p className="text-xs text-slate-400">
                  Tente solucionar por conta própria antes de conferir todas as dicas.
                </p>
                <div className="space-y-3">
                  {currentChallenge.hints.map((hint, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/20 text-xs text-slate-200 space-y-1"
                    >
                      <div className="font-mono text-amber-400 font-semibold">Dica #{idx + 1}:</div>
                      <p className="leading-relaxed">{hint}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "docs" && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-cyan-400" />
                    Documentação & Links Recomendados
                  </h3>
                  <p className="text-xs text-slate-400">
                    Artigos, tutoriais do W3Schools, MDN e discussões que ajudam a resolver este desafio.
                  </p>
                </div>

                <div className="space-y-3">
                  {currentChallenge.referenceLinks && currentChallenge.referenceLinks.length > 0 ? (
                    currentChallenge.referenceLinks.map((link, idx) => {
                      const badge = getResourceBadge(link.type);
                      const Icon = badge.icon;
                      const isInternal = link.url.startsWith("/");

                      const inner = (
                        <div className="group p-3.5 rounded-xl bg-[#070A10] border border-surface-border hover:border-cyan-500/50 hover:bg-surface-hover transition-all space-y-1.5 cursor-pointer">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-md border flex items-center gap-1.5 ${badge.color}`}>
                              <Icon className="w-3 h-3" />
                              <span>{badge.label}</span>
                            </span>
                            <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 transition-colors shrink-0" />
                          </div>
                          <div className="text-xs font-semibold text-white group-hover:text-cyan-300 transition-colors">
                            {link.title}
                          </div>
                          {link.description && (
                            <p className="text-[11px] text-slate-400 leading-relaxed">
                              {link.description}
                            </p>
                          )}
                        </div>
                      );

                      if (isInternal) {
                        return (
                          <Link key={idx} href={link.url} target="_blank" className="block">
                            {inner}
                          </Link>
                        );
                      }

                      return (
                        <a key={idx} href={link.url} target="_blank" rel="noopener noreferrer" className="block">
                          {inner}
                        </a>
                      );
                    })
                  ) : (
                    <div className="p-6 text-center text-xs text-slate-500 rounded-xl bg-surface/30 border border-surface-border">
                      Nenhum link adicional registrado para este desafio.
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "mentor" && (
              <div className="h-full">
                <DevBotMentor
                  currentCode={code}
                  challengeTitle={currentChallenge.title}
                  functionName={currentChallenge.functionName}
                />
              </div>
            )}
          </div>
        </div>

        {/* Barra divisória de redimensionamento do Split Pane */}
        <div
          onMouseDown={() => setIsDraggingSplit(true)}
          className="hidden lg:flex w-1.5 hover:w-2 bg-surface-border hover:bg-cyan-500/50 active:bg-cyan-500 cursor-col-resize transition-all items-center justify-center select-none shrink-0"
          title="Arraste para redimensionar os painéis"
        >
          <div className="h-8 w-0.5 bg-slate-600 rounded-full" />
        </div>

        {/* Painel Direito: Editor de Código e Saída */}
        <div
          className={`flex flex-col h-full overflow-hidden bg-[#070A10] ${
            mobileTab === "instructions" ? "hidden lg:flex" : "flex w-full"
          }`}
          style={{ width: isDesktop ? `${100 - splitPercent}%` : "100%" }}
        >
          {/* Editor Header com Seletor de Linguagens, Temas e Auto-Save */}
          <div className={`h-10 border-b border-surface-border bg-surface/80 px-4 items-center justify-between text-xs font-mono text-slate-400 shrink-0 ${
            mobileTab === "output" ? "hidden lg:flex" : "flex"
          }`}>
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex items-center gap-1.5">
                <Code className="w-3.5 h-3.5 text-primary-400" />
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value as any)}
                  className="bg-[#05070E] text-slate-200 border border-surface-border rounded-lg px-2 py-0.5 text-[11px] focus:outline-none focus:border-primary-400 font-mono cursor-pointer"
                >
                  <option value="javascript">JavaScript (ES2022)</option>
                  <option value="typescript">TypeScript (TS 5.x)</option>
                  <option value="python">Python 3</option>
                </select>
              </div>

              {/* Seletor de Temas */}
              <div className="hidden sm:flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-cyan-400" />
                <select
                  value={editorTheme}
                  onChange={(e) => {
                    const th = e.target.value as EditorThemeId;
                    setEditorTheme(th);
                    localStorage.setItem("devquest_editor_theme", th);
                  }}
                  className="bg-[#05070E] text-slate-200 border border-surface-border rounded-lg px-2 py-0.5 text-[11px] focus:outline-none focus:border-cyan-400 font-mono cursor-pointer"
                  title="Tema do editor"
                >
                  {EDITOR_THEMES.map((th) => (
                    <option key={th.id} value={th.id}>
                      {th.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status do Auto-save */}
              <span className="text-[10px] font-mono text-slate-500 hidden md:flex items-center gap-1">
                {isDraftSaved ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" /> Salvo
                  </>
                ) : (
                  "Salvando..."
                )}
              </span>
            </div>

            <span className="truncate max-w-[140px] sm:max-w-none">
              Função: <code className="text-cyan-400">{currentChallenge.functionName}</code>
            </span>
          </div>

          {/* Área do Editor com CodeMirror e Tema Selecionável */}
          <div className={`relative overflow-hidden flex-col ${
            mobileTab === "output" ? "hidden lg:flex flex-1" : "flex flex-1"
          }`}>
            <CodeEditor
              value={code}
              onChange={(val) => setCode(val)}
              onRun={handleRun}
              language={selectedLanguage}
              theme={editorTheme}
            />
          </div>

          {/* Painel Inferior: Console & Casos de Teste */}
          <div className={`border-t border-surface-border bg-surface/90 flex flex-col transition-all duration-200 ${
            isTerminalExpanded ? "lg:h-96" : "lg:h-56"
          } ${mobileTab === "editor" ? "hidden lg:flex" : "flex flex-1 lg:flex-none"}`}>
            {/* Header de Saída */}
            <div className="h-10 border-b border-surface-border px-4 flex items-center justify-between text-xs font-mono shrink-0">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setOutputTab("tests")}
                  className={`py-2 px-1 border-b-2 font-medium transition-colors flex items-center gap-1.5 ${
                    outputTab === "tests"
                      ? "border-primary-400 text-white"
                      : "border-transparent text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <span>Testes Unitários</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-surface-border text-slate-300">
                    {results.filter(r => r.passed).length}/{results.length || currentChallenge.testCases.length}
                  </span>
                </button>
                <button
                  onClick={() => setOutputTab("console")}
                  className={`py-2 px-1 border-b-2 font-medium transition-colors flex items-center gap-1.5 ${
                    outputTab === "console"
                      ? "border-primary-400 text-white"
                      : "border-transparent text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <span>Console</span>
                  {consoleLogs.length > 0 && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-cyan-500/20 text-cyan-300 font-mono">
                      {consoleLogs.length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setOutputTab("performance")}
                  className={`py-2 px-1 border-b-2 font-medium transition-colors flex items-center gap-1.5 ${
                    outputTab === "performance"
                      ? "border-primary-400 text-white"
                      : "border-transparent text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Activity className="w-3.5 h-3.5 text-amber-400" />
                  <span>Performance</span>
                  {performanceMetrics && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-300 font-mono">
                      {performanceMetrics.totalTimeMs}ms
                    </span>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-2">
                {allPassed && (
                  <div className="hidden sm:flex items-center gap-1.5 text-emerald-400 text-xs font-semibold animate-pulse">
                    <Sparkles className="w-4 h-4" />
                    Desafio Concluído!
                  </div>
                )}

                {outputTab === "console" && consoleLogs.length > 0 && (
                  <button
                    onClick={clearLogs}
                    className="flex items-center gap-1 px-2 py-1 text-[11px] text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-md transition-colors"
                    title="Limpar logs do console"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span className="hidden sm:inline">Limpar</span>
                  </button>
                )}

                <button
                  onClick={() => setIsTerminalExpanded(!isTerminalExpanded)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-hover transition-colors hidden lg:flex items-center justify-center"
                  title={isTerminalExpanded ? "Recolher terminal (Padrão: 224px)" : "Expandir terminal (384px)"}
                >
                  {isTerminalExpanded ? (
                    <Minimize2 className="w-3.5 h-3.5" />
                  ) : (
                    <Maximize2 className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Corpo de Saída */}
            <div className="flex-1 p-4 overflow-y-auto font-mono text-xs space-y-2">
              {error && (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-400 flex items-start gap-2">
                  <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {outputTab === "tests" ? (
                results.length === 0 && !error ? (
                  <div className="text-slate-400 flex items-center justify-center h-full gap-2">
                    <Terminal className="w-4 h-4" />
                    Pressione &quot;Executar e Testar&quot; ou aperte Ctrl+Enter para validar.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {results.map((res, i) => (
                      <div
                        key={res.testCaseId}
                        className={`p-2.5 rounded-lg border ${
                          res.passed
                            ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-300"
                            : "bg-rose-500/5 border-rose-500/20 text-rose-300"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2 font-semibold">
                            {res.passed ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-400" />
                            )}
                            <span>{res.description}</span>
                          </div>
                          <span className="text-[10px] uppercase font-bold">
                            {res.passed ? "Passou" : "Falhou"}
                          </span>
                        </div>

                        {!res.passed && (
                          <div className="text-[11px] text-slate-300 pl-6 space-y-0.5">
                            <div>Esperado: <span className="text-emerald-400">{JSON.stringify(res.expected)}</span></div>
                            <div>Recebido: <span className="text-rose-400">{JSON.stringify(res.received)}</span></div>
                            {res.error && <div className="text-rose-400">Erro: {res.error}</div>}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )
              ) : outputTab === "console" ? (
                /* Tab Console */
                consoleLogs.length === 0 ? (
                  <div className="text-slate-400 flex flex-col items-center justify-center h-full gap-2 text-center p-4">
                    <Terminal className="w-6 h-6 text-slate-600" />
                    <span>Nenhuma mensagem registrada no console.</span>
                    <span className="text-[11px] text-slate-500">Adicione chamadas <code className="text-cyan-400">console.log(...)</code> no seu código para depurar variáveis.</span>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {consoleLogs.map((log, index) => {
                      const isError = log.startsWith("[ERRO]") || log.toLowerCase().includes("error");
                      const isWarn = log.startsWith("[AVISO]") || log.toLowerCase().includes("warn");
                      return (
                        <div
                          key={index}
                          className="flex items-start gap-2 text-slate-300 border-b border-surface-border/30 pb-1 font-mono text-[11px] leading-relaxed break-all hover:bg-white/[0.02] px-1 rounded transition-colors"
                        >
                          <span className="text-cyan-500 select-none font-bold shrink-0">&gt;</span>
                          <span className={
                            isError ? "text-rose-400 font-semibold" : isWarn ? "text-amber-400 font-semibold" : "text-slate-200"
                          }>
                            {log}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )
              ) : (
                /* Tab Performance */
                !performanceMetrics ? (
                  <div className="text-slate-400 flex flex-col items-center justify-center h-full gap-2 text-center p-6">
                    <Activity className="w-7 h-7 text-slate-600 animate-pulse" />
                    <span className="font-semibold text-slate-300">Nenhuma métrica de performance registrada ainda</span>
                    <span className="text-[11px] text-slate-500 max-w-md">
                      Execute sua solução com sucesso para ver o tempo de execução milimétrico, percentil de velocidade em relação a envios em JavaScript e curva de distribuição normal.
                    </span>
                  </div>
                ) : (
                  <div className="space-y-4 p-1">
                    {/* 4 Cards de Métricas */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div className="p-3 rounded-xl bg-cyan-500/5 border border-cyan-500/20 flex flex-col justify-between">
                        <div className="flex items-center justify-between text-slate-400 text-[11px]">
                          <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-cyan-400" /> Tempo</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 font-bold">{performanceMetrics.timeRankLabel}</span>
                        </div>
                        <div className="text-lg font-bold text-white font-mono mt-1">
                          {performanceMetrics.totalTimeMs} <span className="text-xs text-slate-400 font-normal">ms</span>
                        </div>
                        <div className="text-[10px] text-cyan-400 font-mono mt-0.5">
                          Superou {performanceMetrics.timePercentile}% dos envios
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-purple-500/5 border border-purple-500/20 flex flex-col justify-between">
                        <div className="flex items-center justify-between text-slate-400 text-[11px]">
                          <span className="flex items-center gap-1"><Cpu className="w-3.5 h-3.5 text-purple-400" /> Memória</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 font-bold">V8 Heap</span>
                        </div>
                        <div className="text-lg font-bold text-white font-mono mt-1">
                          {performanceMetrics.memoryMb} <span className="text-xs text-slate-400 font-normal">MB</span>
                        </div>
                        <div className="text-[10px] text-purple-400 font-mono mt-0.5">
                          Superou {performanceMetrics.memoryPercentile}% dos envios
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20 flex flex-col justify-between">
                        <div className="text-slate-400 text-[11px] flex items-center gap-1">
                          <Gauge className="w-3.5 h-3.5 text-emerald-400" /> Complexidade Tempo
                        </div>
                        <div className="text-lg font-bold text-emerald-300 font-mono mt-1">
                          {performanceMetrics.timeComplexity}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Estimativa assintótica
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 flex flex-col justify-between">
                        <div className="text-slate-400 text-[11px] flex items-center gap-1">
                          <Layers className="w-3.5 h-3.5 text-amber-400" /> Complexidade Espaço
                        </div>
                        <div className="text-lg font-bold text-amber-300 font-mono mt-1">
                          {performanceMetrics.spaceComplexity}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Uso de estruturas auxiliares
                        </div>
                      </div>
                    </div>

                    {/* Gráfico SVG Curva de Gauss (Bell Curve) */}
                    <div className="p-4 rounded-xl bg-[#0a0f1d] border border-surface-border space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-white flex items-center gap-1.5">
                          <Activity className="w-3.5 h-3.5 text-cyan-400" />
                          Distribuição de Tempo de Execução da Comunidade
                        </span>
                        <span className="text-slate-400 font-mono">
                          Sua posição: <strong className="text-cyan-300">{performanceMetrics.totalTimeMs}ms</strong> (Top {Math.max(1, Math.round(100 - performanceMetrics.timePercentile))}%)
                        </span>
                      </div>

                      {/* SVG Bell Curve */}
                      <div className="relative w-full h-24 pt-2">
                        <svg className="w-full h-full overflow-visible" viewBox="0 0 400 80" preserveAspectRatio="none">
                          <defs>
                            <linearGradient id="bellGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.4" />
                              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
                            </linearGradient>
                          </defs>
                          <path
                            d="M 0 75 Q 100 75 140 50 T 200 15 T 260 50 Q 300 75 400 75 L 400 80 L 0 80 Z"
                            fill="url(#bellGradient)"
                          />
                          <path
                            d="M 0 75 Q 100 75 140 50 T 200 15 T 260 50 Q 300 75 400 75"
                            fill="none"
                            stroke="#06b6d4"
                            strokeWidth="2"
                          />
                          {(() => {
                            const userX = Math.round(380 - (performanceMetrics.timePercentile / 100) * 340);
                            return (
                              <g>
                                <line
                                  x1={userX}
                                  y1="5"
                                  x2={userX}
                                  y2="75"
                                  stroke="#22d3ee"
                                  strokeWidth="2"
                                  strokeDasharray="3 3"
                                />
                                <circle cx={userX} cy="15" r="4" fill="#22d3ee" className="animate-ping origin-center" opacity="0.7" />
                                <circle cx={userX} cy="15" r="4" fill="#22d3ee" />
                                <text x={userX} y="0" textAnchor="middle" fill="#22d3ee" fontSize="9" fontFamily="monospace" fontWeight="bold">
                                  VOCÊ ({performanceMetrics.totalTimeMs}ms)
                                </text>
                              </g>
                            );
                          })()}
                        </svg>
                        <div className="flex justify-between text-[10px] font-mono text-slate-500 pt-1">
                          <span>&lt; 0.1ms (Mais Rápido)</span>
                          <span>5.0ms (Média)</span>
                          <span>&gt; 50ms (Mais Lento)</span>
                        </div>
                      </div>
                    </div>

                    {/* Decomposição por Caso de Teste */}
                    <div className="space-y-1 pt-1">
                      <div className="text-[11px] font-semibold text-slate-300">Tempo por Caso de Teste:</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {performanceMetrics.breakdown.map((item, idx) => (
                          <div key={item.testCaseId} className="flex items-center justify-between p-2 rounded-lg bg-surface/80 border border-surface-border text-[11px]">
                            <span className="text-slate-300 font-mono">Caso #{idx + 1}</span>
                            <span className="text-emerald-400 font-mono font-semibold">{item.durationMs} ms</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal / Gaveta de Busca e Filtro de Desafios */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-surface border border-surface-border rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header da Busca */}
            <div className="p-6 border-b border-surface-border flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Search className="w-5 h-5 text-primary-400" />
                  <span>Explorar Desafios de Código</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Selecione qualquer algoritmo para resolver no editor interativo.
                </p>
              </div>
              <button
                onClick={() => setIsSearchOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-surface-hover transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Input e Filtros */}
            <div className="p-6 border-b border-surface-border space-y-4 bg-[#070A10]/50">
              {/* Input de Pesquisa */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Pesquisar por título, categoria ou conceito..."
                  className="w-full bg-surface text-slate-200 text-xs sm:text-sm pl-10 pr-4 py-2.5 rounded-xl border border-surface-border focus:outline-none focus:border-primary-500 font-mono placeholder:text-slate-500"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
                  >
                    Limpar
                  </button>
                )}
              </div>

              {/* Filtros de Dificuldade, Empresa e Categoria */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {/* Dificuldade */}
                  <div className="flex items-center gap-1">
                    {(["all", "easy", "medium", "hard"] as const).map((diff) => (
                      <button
                        key={diff}
                        onClick={() => setFilterDifficulty(diff)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                          filterDifficulty === diff
                            ? "bg-primary-500 text-white"
                            : "text-slate-400 hover:text-white bg-surface"
                        }`}
                      >
                        {diff === "all" ? "Todas Dificuldades" : diff === "easy" ? "Fácil" : diff === "medium" ? "Médio" : "Difícil"}
                      </button>
                    ))}
                  </div>

                  {/* Contagem */}
                  <span className="text-xs font-mono text-slate-400">
                    {filteredChallenges.length} {filteredChallenges.length === 1 ? "desafio" : "desafios"}
                  </span>
                </div>

                {/* Filtro por Empresa (Big Techs & Fintechs) */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                  <span className="text-slate-500 text-[11px] font-mono shrink-0 flex items-center gap-1 mr-1">
                    <Briefcase className="w-3 h-3 text-slate-400" />
                    Empresa:
                  </span>
                  {["all", "Google", "Nubank", "Mercado Livre", "Netflix", "Amazon", "Meta", "Spotify", "Uber"].map((comp) => (
                    <button
                      key={comp}
                      onClick={() => setFilterCompany(comp)}
                      className={`px-2 py-0.5 rounded-md text-[11px] font-mono shrink-0 transition-colors ${
                        filterCompany === comp
                          ? "bg-violet-500 text-white font-semibold"
                          : "bg-surface border border-surface-border text-slate-400 hover:text-white"
                      }`}
                    >
                      {comp === "all" ? "Todas" : comp}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Lista de Desafios */}
            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {filteredChallenges.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-xs space-y-2">
                  <Layers className="w-8 h-8 mx-auto text-slate-600" />
                  <p>Nenhum desafio encontrado para os filtros selecionados.</p>
                </div>
              ) : (
                filteredChallenges.map((chal) => {
                  const originalIndex = mockChallenges.findIndex((c) => c.id === chal.id);
                  const isCurrent = originalIndex === selectedChallengeIndex;
                  const isChalSolved = solvedChallenges.includes(chal.id);

                  return (
                    <div
                      key={chal.id}
                      onClick={() => {
                        setSelectedChallengeIndex(originalIndex);
                        setIsSearchOpen(false);
                      }}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between gap-4 ${
                        isCurrent
                          ? "bg-primary-500/10 border-primary-500/50 shadow-glow"
                          : "bg-surface/80 border-surface-border hover:border-slate-600 hover:bg-surface-hover"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-white">
                            {chal.title}
                          </h4>
                          {chal.company && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-300 border border-violet-500/20 font-mono flex items-center gap-1">
                              <Briefcase className="w-2.5 h-2.5" />
                              {chal.company}
                            </span>
                          )}
                          {isChalSolved && (
                            <span className="text-[10px] px-2 py-0.2 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
                              ✓ Resolvido
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 line-clamp-1">
                          {chal.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Badge
                          variant={
                            chal.difficulty === "easy"
                              ? "beginner"
                              : chal.difficulty === "medium"
                              ? "intermediate"
                              : "advanced"
                          }
                        >
                          {chal.difficulty === "easy" ? "Fácil" : chal.difficulty === "medium" ? "Médio" : "Difícil"}
                        </Badge>
                        <Badge variant="accent" className="font-mono text-xs">
                          +{chal.xp} XP
                        </Badge>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

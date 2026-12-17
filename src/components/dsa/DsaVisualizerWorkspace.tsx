"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Shuffle,
  GitFork,
  ArrowUpDown,
  Link2,
  Plus,
  Search,
  Trash2,
  Code2,
  Gauge,
  Sparkles,
} from "lucide-react";
import {
  DsaSortAlgorithm,
  DSA_SORT_CODE,
  generateDsaSortSteps,
  BstNode,
  insertBst,
  searchBstPath,
  traverseBst,
  layoutBstNodes,
} from "@/lib/algorithms/dsaEngine";
import { sfx } from "@/lib/audio/sfx";

type DsaTab = "sorting" | "bst" | "linked-list";

const INITIAL_SORT_ARRAY = [42, 18, 76, 29, 91, 14, 63, 37, 84, 51];
const INITIAL_BST_VALUES = [50, 30, 70, 20, 40, 60, 85];

export function DsaVisualizerWorkspace() {
  const [activeTab, setActiveTab] = useState<DsaTab>("sorting");

  // --- Estado: Ordenação com Code-Sync ---
  const [sortAlgo, setSortAlgo] = useState<DsaSortAlgorithm>("quick-sort");
  const [sortInput, setSortInput] = useState<number[]>(INITIAL_SORT_ARRAY);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(550);

  const sortSteps = useMemo(() => generateDsaSortSteps(sortAlgo, sortInput), [sortAlgo, sortInput]);
  const currentSortStep = sortSteps[Math.min(stepIdx, sortSteps.length - 1)] || sortSteps[0];

  useEffect(() => {
    setIsPlaying(false);
    setStepIdx(0);
  }, [sortAlgo, sortInput]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= sortSteps.length - 1) {
          setIsPlaying(false);
          try {
            sfx.playSuccessChime();
          } catch {}
          return prev;
        }
        return prev + 1;
      });
    }, speedMs);
    return () => clearInterval(timer);
  }, [isPlaying, speedMs, sortSteps.length]);

  const handleShuffleArray = () => {
    sfx.playClickSfx();
    const next = Array.from({ length: 10 }, () => Math.floor(Math.random() * 88) + 10);
    setSortInput(next);
  };

  // --- Estado: Árvore Binária (BST) ---
  const [bstRoot, setBstRoot] = useState<BstNode | null>(() => {
    let root: BstNode | null = null;
    for (const v of INITIAL_BST_VALUES) root = insertBst(root, v);
    return root;
  });
  const [bstInputValue, setBstInputValue] = useState("");
  const [bstHighlightPath, setBstHighlightPath] = useState<number[]>([]);
  const [bstStatus, setBstStatus] = useState<string>("Árvore BST pronta. Insira, busque ou execute uma travessia.");

  const positionedBstNodes = useMemo(() => layoutBstNodes(bstRoot), [bstRoot]);

  const handleInsertBst = () => {
    const num = Number(bstInputValue);
    if (!Number.isFinite(num) || bstInputValue.trim() === "") return;
    sfx.playClickSfx();
    setBstRoot((prev) => insertBst(prev, num));
    setBstHighlightPath([num]);
    setBstStatus(`Nó ${num} inserido na Árvore Binária de Busca.`);
    setBstInputValue("");
  };

  const handleSearchBst = () => {
    const num = Number(bstInputValue);
    if (!Number.isFinite(num) || bstInputValue.trim() === "") return;
    sfx.playClickSfx();
    const { found, path } = searchBstPath(bstRoot, num);
    setBstHighlightPath(path);
    setBstStatus(
      found
        ? `Valor ${num} encontrado! Caminho O(h): ${path.join(" → ")}`
        : `Valor ${num} não encontrado. Caminho percorrido: ${path.join(" → ")}`
    );
  };

  const handleTraverseBst = (order: "inorder" | "preorder" | "postorder") => {
    sfx.playClickSfx();
    const seq = traverseBst(bstRoot, order);
    setBstHighlightPath(seq);
    const labels = { inorder: "In-Order (Ordenado)", preorder: "Pre-Order", postorder: "Post-Order" };
    setBstStatus(`${labels[order]}: [ ${seq.join(", ")} ]`);
  };

  const handleResetBst = () => {
    let root: BstNode | null = null;
    for (const v of INITIAL_BST_VALUES) root = insertBst(root, v);
    setBstRoot(root);
    setBstHighlightPath([]);
    setBstStatus("Árvore BST restaurada ao estado inicial.");
  };

  // --- Estado: Lista Encadeada (Linked List) ---
  const [linkedList, setLinkedList] = useState<number[]>([10, 24, 38, 52]);
  const [listInput, setListInput] = useState("");
  const [listMessage, setListMessage] = useState("Lista Encadeada pronta (HEAD → NULL).");

  const handlePrepend = () => {
    const num = Number(listInput);
    if (!Number.isFinite(num) || listInput.trim() === "") return;
    sfx.playClickSfx();
    setLinkedList((prev) => [num, ...prev]);
    setListMessage(`Prepend O(1): ${num} agora é o novo HEAD.`);
    setListInput("");
  };

  const handleAppend = () => {
    const num = Number(listInput);
    if (!Number.isFinite(num) || listInput.trim() === "") return;
    sfx.playClickSfx();
    setLinkedList((prev) => [...prev, num]);
    setListMessage(`Append: ${num} adicionado ao final apontando para NULL.`);
    setListInput("");
  };

  const handleRemoveFromList = (idx: number) => {
    sfx.playClickSfx();
    const removed = linkedList[idx];
    setLinkedList((prev) => prev.filter((_, i) => i !== idx));
    setListMessage(`Nó ${removed} removido e ponteiro anterior religado.`);
  };

  const codeInfo = DSA_SORT_CODE[sortAlgo];
  const maxBarValue = Math.max(...currentSortStep.array, 100);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="bg-surface/50 border border-surface-border rounded-2xl p-5 backdrop-blur-md shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-500 to-accent-500 p-0.5 shadow-glow flex items-center justify-center">
            <div className="w-full h-full bg-background rounded-[10px] flex items-center justify-center">
              <GitFork className="w-5 h-5 text-primary-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                DSA Visualizer Lab
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-400 border border-primary-500/30 uppercase font-bold">
                Code-Sync
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Algoritmos de ordenação linha a linha, Árvore Binária (BST) e Lista Encadeada
            </p>
          </div>
        </div>

        {/* Seletor de Abas */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "sorting" as const, label: "Ordenação + Código", icon: ArrowUpDown },
            { id: "bst" as const, label: "Árvore Binária (BST)", icon: GitFork },
            { id: "linked-list" as const, label: "Lista Encadeada", icon: Link2 },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  sfx.playClickSfx();
                  setActiveTab(tab.id);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 border transition-all ${
                  active
                    ? "bg-primary-500/20 border-primary-400 text-white shadow-glow"
                    : "bg-surface/40 border-surface-border text-slate-400 hover:text-white hover:border-slate-500"
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-primary-400" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: ORDENAÇÃO COM CODE-SYNC */}
      {activeTab === "sorting" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Painel Visual (7 cols) */}
          <div className="lg:col-span-7 bg-surface/50 border border-surface-border rounded-2xl p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(DSA_SORT_CODE) as DsaSortAlgorithm[]).map((key) => (
                  <button
                    key={key}
                    onClick={() => setSortAlgo(key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-all ${
                      sortAlgo === key
                        ? "bg-cyan-500/20 border-cyan-400 text-cyan-200 font-bold"
                        : "bg-[#080B12] border-surface-border text-slate-400 hover:text-white"
                    }`}
                  >
                    {DSA_SORT_CODE[key].title}
                  </button>
                ))}
              </div>

              <button
                onClick={handleShuffleArray}
                className="px-3 py-1.5 rounded-lg border border-surface-border bg-[#080B12] text-xs font-mono text-slate-300 hover:text-white hover:border-cyan-400 flex items-center gap-1.5 transition-colors"
              >
                <Shuffle className="w-3.5 h-3.5 text-cyan-400" />
                <span>Embaralhar</span>
              </button>
            </div>

            {/* Gráfico de Barras */}
            <div className="h-64 sm:h-72 bg-[#060910] border border-surface-border rounded-xl p-4 flex items-end justify-center gap-2 sm:gap-3">
              {currentSortStep.array.map((val, idx) => {
                const isComparing = currentSortStep.comparing.includes(idx);
                const isSwapping = currentSortStep.swapping.includes(idx);
                const isSorted = currentSortStep.sorted.includes(idx);
                const isPivot = currentSortStep.pivot === idx;

                let barColor = "bg-cyan-500/70 border-cyan-400/50";
                if (isSwapping) barColor = "bg-rose-500 border-rose-300 shadow-[0_0_16px_rgba(244,63,94,0.6)]";
                else if (isComparing) barColor = "bg-amber-400 border-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.5)]";
                else if (isPivot) barColor = "bg-purple-500 border-purple-300 shadow-[0_0_14px_rgba(168,85,247,0.6)]";
                else if (isSorted) barColor = "bg-emerald-500 border-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.4)]";

                const heightPct = Math.max(14, Math.round((val / maxBarValue) * 100));

                return (
                  <div key={idx} className="flex-1 max-w-[44px] flex flex-col items-center justify-end h-full gap-1.5">
                    <span className="text-[11px] font-mono font-bold text-slate-300">{val}</span>
                    <div
                      className={`w-full rounded-t-lg border transition-all duration-300 ${barColor}`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-[10px] font-mono text-slate-500">[{idx}]</span>
                  </div>
                );
              })}
            </div>

            {/* Legenda & Descrição do Passo */}
            <div className="p-3 rounded-xl bg-[#080B12] border border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
              <span className="text-cyan-300">
                Passo {stepIdx + 1}/{sortSteps.length}: {currentSortStep.description}
              </span>
              <div className="flex items-center gap-3 text-[10px] text-slate-400 shrink-0">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" />Compara</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500" />Troca</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-purple-500" />Pivô</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" />Ordenado</span>
              </div>
            </div>

            {/* Controles de Mídia */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(0);
                  }}
                  className="p-2 rounded-xl border border-surface-border hover:border-slate-500 text-slate-300 hover:text-white transition-colors"
                  title="Reiniciar"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx((p) => Math.max(0, p - 1));
                  }}
                  disabled={stepIdx === 0}
                  className="p-2 rounded-xl border border-surface-border hover:border-slate-500 disabled:opacity-40 text-slate-300 hover:text-white transition-colors"
                  title="Passo Anterior"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    if (stepIdx >= sortSteps.length - 1) setStepIdx(0);
                    setIsPlaying((p) => !p);
                  }}
                  className="px-4 py-2 rounded-xl bg-primary-500 hover:bg-primary-400 text-black font-bold text-xs flex items-center gap-1.5 shadow-glow transition-all"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isPlaying ? "Pausar" : "Executar"}</span>
                </button>
                <button
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx((p) => Math.min(sortSteps.length - 1, p + 1));
                  }}
                  disabled={stepIdx >= sortSteps.length - 1}
                  className="p-2 rounded-xl border border-surface-border hover:border-slate-500 disabled:opacity-40 text-slate-300 hover:text-white transition-colors"
                  title="Próximo Passo"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                <Gauge className="w-4 h-4 text-cyan-400" />
                <span>Velocidade:</span>
                <input
                  type="range"
                  min={120}
                  max={1100}
                  step={50}
                  value={1220 - speedMs}
                  onChange={(e) => setSpeedMs(1220 - Number(e.target.value))}
                  className="accent-cyan-400 cursor-pointer"
                  aria-label="Velocidade da animação"
                />
              </div>
            </div>
          </div>

          {/* Painel Code-Sync (5 cols) */}
          <div className="lg:col-span-5 bg-[#070A11] border border-surface-border rounded-2xl overflow-hidden flex flex-col">
            <div className="p-4 border-b border-surface-border bg-surface/50 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-white">
                <Code2 className="w-4 h-4 text-cyan-400" />
                <span>{codeInfo.title}.js</span>
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                Complexidade: {codeInfo.complexity}
              </span>
            </div>

            <div className="p-4 font-mono text-xs space-y-1 flex-1 overflow-x-auto">
              {codeInfo.lines.map((line, i) => {
                const isActive = currentSortStep.activeLine === i;
                return (
                  <div
                    key={i}
                    className={`px-3 py-1.5 rounded-lg flex items-center gap-3 transition-colors ${
                      isActive
                        ? "bg-cyan-500/20 border-l-2 border-cyan-400 text-cyan-200 font-bold"
                        : "text-slate-400"
                    }`}
                  >
                    <span className="w-5 text-right text-[10px] text-slate-600 select-none">{i + 1}</span>
                    <pre className="whitespace-pre">{line}</pre>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ÁRVORE BINÁRIA DE BUSCA (BST) */}
      {activeTab === "bst" && (
        <div className="bg-surface/50 border border-surface-border rounded-2xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                value={bstInputValue}
                onChange={(e) => setBstInputValue(e.target.value)}
                placeholder="Ex: 45"
                className="w-28 px-3 py-2 rounded-xl bg-[#080B12] border border-surface-border text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
              />
              <button
                onClick={handleInsertBst}
                className="px-3 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/30 text-xs font-mono font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Inserir</span>
              </button>
              <button
                onClick={handleSearchBst}
                className="px-3 py-2 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/30 text-xs font-mono font-bold flex items-center gap-1"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Buscar</span>
              </button>
              <button
                onClick={handleResetBst}
                className="px-3 py-2 rounded-xl border border-surface-border text-slate-400 hover:text-white text-xs font-mono flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Resetar</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(["inorder", "preorder", "postorder"] as const).map((ord) => (
                <button
                  key={ord}
                  onClick={() => handleTraverseBst(ord)}
                  className="px-3 py-1.5 rounded-lg bg-[#080B12] border border-surface-border hover:border-purple-400 text-xs font-mono text-purple-300 transition-colors"
                >
                  {ord === "inorder" ? "In-Order" : ord === "preorder" ? "Pre-Order" : "Post-Order"}
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#080B12] border border-surface-border text-xs font-mono text-cyan-300 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{bstStatus}</span>
          </div>

          <div className="w-full overflow-x-auto bg-[#060910] border border-surface-border rounded-xl p-4 flex justify-center">
            <svg viewBox="0 0 640 320" className="w-full max-w-2xl h-72">
              {positionedBstNodes.map((node) =>
                node.parentX !== undefined && node.parentY !== undefined ? (
                  <line
                    key={`edge-${node.value}`}
                    x1={node.parentX}
                    y1={node.parentY}
                    x2={node.x}
                    y2={node.y}
                    stroke={bstHighlightPath.includes(node.value) ? "#22D3EE" : "#1E2C45"}
                    strokeWidth={bstHighlightPath.includes(node.value) ? 2.5 : 1.5}
                  />
                ) : null
              )}
              {positionedBstNodes.map((node) => {
                const isHighlighted = bstHighlightPath.includes(node.value);
                return (
                  <g key={`node-${node.value}`} transform={`translate(${node.x}, ${node.y})`}>
                    <circle
                      r={20}
                      fill={isHighlighted ? "#0891B2" : "#0F1623"}
                      stroke={isHighlighted ? "#22D3EE" : "#334155"}
                      strokeWidth={isHighlighted ? 3 : 2}
                    />
                    <text
                      textAnchor="middle"
                      dy="0.35em"
                      fill="#F8FAFC"
                      fontSize="12"
                      fontFamily="monospace"
                      fontWeight="bold"
                    >
                      {node.value}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}

      {/* TAB 3: LISTA ENCADEADA */}
      {activeTab === "linked-list" && (
        <div className="bg-surface/50 border border-surface-border rounded-2xl p-5 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="number"
              value={listInput}
              onChange={(e) => setListInput(e.target.value)}
              placeholder="Valor (ex: 99)"
              className="w-36 px-3 py-2 rounded-xl bg-[#080B12] border border-surface-border text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
            />
            <button
              onClick={handlePrepend}
              className="px-3 py-2 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-300 hover:bg-purple-500/30 text-xs font-mono font-bold"
            >
              + Início (Prepend)
            </button>
            <button
              onClick={handleAppend}
              className="px-3 py-2 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/30 text-xs font-mono font-bold"
            >
              + Fim (Append)
            </button>
          </div>

          <div className="p-3 rounded-xl bg-[#080B12] border border-surface-border text-xs font-mono text-emerald-300">
            {listMessage}
          </div>

          <div className="p-6 bg-[#060910] border border-surface-border rounded-xl overflow-x-auto flex items-center gap-3 min-h-[160px]">
            <span className="px-2.5 py-1 rounded-lg bg-purple-500/20 border border-purple-500/40 text-purple-300 text-xs font-mono font-bold shrink-0">
              HEAD
            </span>
            <span className="text-slate-500 font-mono">→</span>

            {linkedList.map((val, idx) => (
              <React.Fragment key={`${val}-${idx}`}>
                <div className="flex items-center rounded-xl border border-cyan-500/40 bg-surface overflow-hidden shrink-0 shadow-glow">
                  <div className="px-3.5 py-2.5 text-sm font-mono font-bold text-white border-r border-surface-border">
                    {val}
                  </div>
                  <div className="px-2.5 py-2.5 text-[10px] font-mono text-cyan-400 bg-[#080B12] flex items-center gap-1.5">
                    <span>next</span>
                    <button
                      onClick={() => handleRemoveFromList(idx)}
                      className="text-rose-400 hover:text-rose-300 p-0.5"
                      title="Remover nó"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <span className="text-cyan-400 font-mono shrink-0">→</span>
              </React.Fragment>
            ))}

            <span className="px-3 py-1.5 rounded-lg bg-surface border border-surface-border text-slate-400 text-xs font-mono shrink-0">
              NULL
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

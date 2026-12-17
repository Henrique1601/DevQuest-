"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Regex,
  CheckCircle2,
  XCircle,
  Lightbulb,
  RotateCcw,
  Eye,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Trophy,
  AlertTriangle,
} from "lucide-react";
import { REGEX_CHALLENGES } from "@/lib/data/regexChallenges";
import {
  evaluateRegexSafely,
  explainRegexTokens,
  testRegexAgainstCases,
} from "@/lib/regex/regexAnalyzer";
import { sfx } from "@/lib/audio/sfx";

const STORAGE_KEY = "devquest_regex_completed";

export function RegexLabWorkspace() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [pattern, setPattern] = useState("");
  const [flags, setFlags] = useState("g");
  const [customText, setCustomText] = useState("");
  const [showTip, setShowTip] = useState(false);
  const [completedIds, setCompletedIds] = useState<number[]>([]);
  const lastCelebratedRef = useRef<number | null>(null);

  const challenge = REGEX_CHALLENGES[currentIdx] || REGEX_CHALLENGES[0];

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCompletedIds(parsed);
      }
    } catch {}
  }, []);

  useEffect(() => {
    setPattern(challenge.starterPattern);
    setFlags(challenge.starterFlags);
    setCustomText(challenge.sampleText);
    setShowTip(false);
  }, [currentIdx, challenge]);

  const evaluation = useMemo(
    () => evaluateRegexSafely(pattern, flags, customText),
    [pattern, flags, customText]
  );

  const caseResults = useMemo(
    () => testRegexAgainstCases(pattern, flags, challenge.testCases),
    [pattern, flags, challenge.testCases]
  );

  const tokenExplanations = useMemo(() => explainRegexTokens(pattern), [pattern]);
  const allCasesPassed = caseResults.length > 0 && caseResults.every((r) => r.passed);

  useEffect(() => {
    if (allCasesPassed && evaluation.isValid && pattern !== challenge.starterPattern) {
      if (lastCelebratedRef.current !== challenge.id) {
        lastCelebratedRef.current = challenge.id;
        try {
          sfx.playSuccessChime();
        } catch {}
      }
      setCompletedIds((prev) => {
        if (prev.includes(challenge.id)) return prev;
        const next = [...prev, challenge.id];
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
    }
  }, [allCasesPassed, evaluation.isValid, pattern, challenge.id, challenge.starterPattern]);

  const toggleFlag = (f: string) => {
    sfx.playClickSfx();
    setFlags((prev) => (prev.includes(f) ? prev.replace(f, "") : prev + f));
  };

  // Renderiza o texto com destaque neon nos trechos capturados
  const highlightedSegments = useMemo(() => {
    if (!evaluation.isValid || evaluation.matches.length === 0) {
      return [{ text: customText, isMatch: false }];
    }
    const segments: { text: string; isMatch: boolean; groups?: string[] }[] = [];
    let cursor = 0;
    for (const m of evaluation.matches) {
      if (m.index > cursor) {
        segments.push({ text: customText.slice(cursor, m.index), isMatch: false });
      }
      if (m.match.length > 0) {
        segments.push({ text: m.match, isMatch: true, groups: m.groups });
        cursor = m.index + m.match.length;
      }
    }
    if (cursor < customText.length) {
      segments.push({ text: customText.slice(cursor), isMatch: false });
    }
    return segments;
  }, [customText, evaluation]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="bg-surface/50 border border-surface-border rounded-2xl p-5 backdrop-blur-md shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-500 to-accent-500 p-0.5 shadow-glow flex items-center justify-center">
            <div className="w-full h-full bg-background rounded-[10px] flex items-center justify-center">
              <Regex className="w-5 h-5 text-primary-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                Regex Master Lab
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-400 border border-primary-500/30 uppercase font-bold">
                {challenge.difficulty}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Missão {challenge.id} de {REGEX_CHALLENGES.length} • Domine Expressões Regulares ao vivo
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 min-w-0 w-full md:w-auto">
          <button
            onClick={() => setCurrentIdx((p) => Math.max(0, p - 1))}
            disabled={currentIdx === 0}
            className="p-2 rounded-xl border border-surface-border hover:border-slate-500 disabled:opacity-40 text-slate-300 hover:text-white transition-colors shrink-0"
            title="Missão anterior"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <select
            value={currentIdx}
            onChange={(e) => setCurrentIdx(Number(e.target.value))}
            className="flex-1 md:flex-initial min-w-0 max-w-full px-3 py-2 rounded-xl bg-surface border border-surface-border text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-400 cursor-pointer truncate"
          >
            {REGEX_CHALLENGES.map((c, idx) => (
              <option key={c.id} value={idx}>
                {completedIds.includes(c.id) ? "✓ " : ""}
                {c.title}
              </option>
            ))}
          </select>

          <button
            onClick={() => setCurrentIdx((p) => Math.min(REGEX_CHALLENGES.length - 1, p + 1))}
            disabled={currentIdx === REGEX_CHALLENGES.length - 1}
            className="p-2 rounded-xl border border-surface-border hover:border-slate-500 disabled:opacity-40 text-slate-300 hover:text-white transition-colors shrink-0"
            title="Próxima missão"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Grid Principal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Esquerda: Expressão, Sandbox & Tokens (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Input da Regex */}
          <div className="bg-surface/50 border border-surface-border rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
                Expressão Regular (JavaScript)
              </span>
              <div className="flex items-center gap-1.5">
                {["g", "i", "m"].map((f) => (
                  <button
                    key={f}
                    onClick={() => toggleFlag(f)}
                    className={`w-7 h-7 rounded-lg font-mono text-xs font-bold border transition-all ${
                      flags.includes(f)
                        ? "bg-cyan-500/20 border-cyan-400 text-cyan-300"
                        : "bg-[#080B12] border-surface-border text-slate-500 hover:text-white"
                    }`}
                    title={`Alternar flag /${f}`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#060910] border border-surface-border focus-within:border-cyan-400 font-mono text-sm min-w-0">
              <span className="text-slate-500 select-none shrink-0">/</span>
              <input
                type="text"
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                placeholder="Digite sua regex aqui..."
                spellCheck={false}
                className="flex-1 min-w-0 bg-transparent text-cyan-300 placeholder:text-slate-600 focus:outline-none"
              />
              <span className="text-slate-500 select-none shrink-0">/{flags}</span>
            </div>

            {!evaluation.isValid && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-mono text-rose-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{evaluation.error}</span>
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setPattern(challenge.starterPattern);
                    setFlags(challenge.starterFlags);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-surface-border text-xs font-mono text-slate-400 hover:text-white flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Resetar</span>
                </button>
                <button
                  onClick={() => {
                    setPattern(challenge.solutionPattern);
                    setFlags(challenge.solutionFlags);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-surface-border text-xs font-mono text-slate-400 hover:text-amber-300 flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Ver Solução</span>
                </button>
              </div>
              <span className="text-xs font-mono text-slate-400">
                <strong className="text-cyan-300">{evaluation.matches.length}</strong> captura(s) no texto
              </span>
            </div>
          </div>

          {/* Sandbox ao vivo com destaque */}
          <div className="bg-surface/50 border border-surface-border rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="font-bold text-white">Texto de Teste (Highlight em Tempo Real)</span>
              <span className="text-slate-400">Editável</span>
            </div>

            <div className="p-4 rounded-xl bg-[#060910] border border-surface-border font-mono text-sm leading-relaxed text-slate-200 min-h-[72px] break-words">
              {highlightedSegments.map((seg, i) =>
                seg.isMatch ? (
                  <mark
                    key={i}
                    className="bg-cyan-500/30 text-cyan-200 border border-cyan-400/60 rounded px-1 py-0.5 mx-0.5"
                  >
                    {seg.text}
                  </mark>
                ) : (
                  <span key={i}>{seg.text}</span>
                )
              )}
            </div>

            <textarea
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              rows={2}
              className="w-full p-3 rounded-xl bg-[#080B12] border border-surface-border text-xs font-mono text-slate-300 focus:outline-none focus:border-cyan-400"
              aria-label="Texto customizado de teste"
            />
          </div>

          {/* Decompositor de Tokens em Português */}
          <div className="bg-surface/50 border border-surface-border rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-purple-400">
              Anatomia da Expressão (Tokens)
            </h3>
            {tokenExplanations.length === 0 ? (
              <p className="text-xs text-slate-500 font-mono">
                Digite tokens como \d, ^, $, +, [A-Z] ou (?=...) para ver a explicação automática.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {tokenExplanations.map((t, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-xl bg-[#080B12] border border-surface-border flex items-center gap-2.5 text-xs font-mono"
                  >
                    <code className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 font-bold">
                      {t.token}
                    </code>
                    <span className="text-slate-300 text-[11px]">{t.explanation}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Direita: Missão + Casos de Teste (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-surface/60 border border-surface-border rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-white">{challenge.title}</span>
              <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                +50 XP
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{challenge.mission}</p>

            <button
              onClick={() => setShowTip((p) => !p)}
              className="text-xs font-mono text-amber-400 hover:text-amber-300 flex items-center gap-1.5"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>{showTip ? "Ocultar Dica" : "Ver Dica"}</span>
            </button>
            {showTip && (
              <div className="p-3 rounded-xl bg-[#080B12] border border-amber-500/30 text-xs font-mono text-amber-200">
                💡 {challenge.tip}
              </div>
            )}
          </div>

          <div className="bg-surface/60 border border-surface-border rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
                Casos de Validação
              </h3>
              {allCasesPassed && (
                <span className="text-xs font-mono text-emerald-400 flex items-center gap-1 font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  Aprovado!
                </span>
              )}
            </div>

            <div className="space-y-2">
              {caseResults.map((c, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border font-mono text-xs flex items-center justify-between gap-2 ${
                    c.passed
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-200"
                      : "bg-[#080B12] border-surface-border text-slate-300"
                  }`}
                >
                  <div>
                    <div className="font-bold">"{c.text}"</div>
                    <div className="text-[11px] text-slate-400">
                      {c.shouldMatch ? "Deve casar" : "Não deve casar"} • {c.description}
                    </div>
                  </div>
                  {c.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-slate-600 shrink-0" />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface/30 border border-surface-border flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-2 text-slate-300">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>
                Progresso: {completedIds.length}/{REGEX_CHALLENGES.length} missões concluídas
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import { Swords, Timer, Bot, Trophy, RotateCcw, X, Flame } from "lucide-react";
import { sfx } from "@/lib/audio/sfx";

export type BotDifficulty = "junior" | "pleno" | "senior";

const BOT_TIERS: Record<BotDifficulty, { label: string; seconds: number; color: string }> = {
  junior: { label: "Bot Júnior", seconds: 180, color: "text-emerald-400" },
  pleno: { label: "Bot Pleno", seconds: 120, color: "text-amber-400" },
  senior: { label: "Bot Sênior", seconds: 75, color: "text-rose-400" },
};

interface SpeedrunDuelBarProps {
  challengeId: string;
  allPassed: boolean;
  onClose: () => void;
}

export function SpeedrunDuelBar({ challengeId, allPassed, onClose }: SpeedrunDuelBarProps) {
  const [tier, setTier] = useState<BotDifficulty>("pleno");
  const [secondsLeft, setSecondsLeft] = useState(BOT_TIERS.pleno.seconds);
  const [status, setStatus] = useState<"running" | "won" | "lost">("running");
  const [wins, setWins] = useState(0);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem("devquest_speedrun_wins") || "0");
      if (Number.isFinite(saved)) setWins(saved);
    } catch {}
  }, []);

  // Reinicia o duelo se mudar de desafio ou de dificuldade
  useEffect(() => {
    setSecondsLeft(BOT_TIERS[tier].seconds);
    setStatus("running");
  }, [challengeId, tier]);

  // Cronômetro regressivo
  useEffect(() => {
    if (status !== "running") return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setStatus("lost");
          try {
            sfx.playErrorTone();
          } catch {}
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [status]);

  // Detecta vitória do jogador
  useEffect(() => {
    if (allPassed && status === "running") {
      setStatus("won");
      try {
        sfx.playStreakFlame();
      } catch {}
      setWins((prev) => {
        const next = prev + 1;
        try {
          localStorage.setItem("devquest_speedrun_wins", String(next));
        } catch {}
        return next;
      });
    }
  }, [allPassed, status]);

  const total = BOT_TIERS[tier].seconds;
  const botProgress = status === "lost" ? 100 : Math.min(98, Math.round(((total - secondsLeft) / total) * 100));
  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="px-4 py-2.5 bg-[#0A101F] border-b border-amber-500/30 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-amber-400 font-bold">
          <Swords className="w-4 h-4 animate-pulse" />
          <span>Shadow Duel 1v1</span>
        </div>

        <div className="flex items-center gap-1 bg-surface rounded-lg p-0.5 border border-surface-border">
          {(Object.keys(BOT_TIERS) as BotDifficulty[]).map((key) => (
            <button
              key={key}
              onClick={() => setTier(key)}
              className={`px-2 py-0.5 rounded text-[10px] transition-colors ${
                tier === key
                  ? "bg-amber-500/20 text-amber-300 font-bold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {BOT_TIERS[key].label}
            </button>
          ))}
        </div>
      </div>

      {/* Progresso do Bot vs Timer */}
      <div className="flex-1 max-w-md flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-slate-300 shrink-0">
          <Bot className={`w-3.5 h-3.5 ${BOT_TIERS[tier].color}`} />
          <span className="text-[11px]">{botProgress}%</span>
        </div>
        <div className="flex-1 h-2 rounded-full bg-surface border border-surface-border overflow-hidden">
          <div
            className={`h-full transition-all duration-1000 ${
              status === "won"
                ? "bg-emerald-500"
                : status === "lost"
                ? "bg-rose-500"
                : "bg-gradient-to-r from-amber-500 to-rose-500"
            }`}
            style={{ width: `${status === "won" ? 100 : botProgress}%` }}
          />
        </div>
        <div
          className={`flex items-center gap-1 font-bold shrink-0 ${
            secondsLeft <= 15 && status === "running" ? "text-rose-400 animate-pulse" : "text-cyan-300"
          }`}
        >
          <Timer className="w-3.5 h-3.5" />
          <span>
            {mins}:{secs}
          </span>
        </div>
      </div>

      {/* Status e Ações */}
      <div className="flex items-center gap-2">
        {status === "won" && (
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            Vitória 2x XP! ({wins}W)
          </span>
        )}
        {status === "lost" && (
          <span className="px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 font-bold">
            Bot venceu!
          </span>
        )}
        {status === "running" && (
          <span className="text-[11px] text-slate-400 flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            {wins} vitórias
          </span>
        )}

        <button
          onClick={() => {
            setSecondsLeft(BOT_TIERS[tier].seconds);
            setStatus("running");
          }}
          className="p-1.5 rounded-lg border border-surface-border text-slate-400 hover:text-white"
          title="Reiniciar duelo"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg border border-surface-border text-slate-400 hover:text-rose-300"
          title="Sair do Speedrun"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

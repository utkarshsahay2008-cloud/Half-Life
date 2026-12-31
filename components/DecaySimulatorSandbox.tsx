"use client";

import React, { useState, useMemo } from "react";
import { Sliders, Calculator, Zap, Clock, ShieldAlert, ShieldCheck, Sparkles } from "lucide-react";

export function DecaySimulatorSandbox() {
  const [halfLifeDays, setHalfLifeDays] = useState(90); // default 90 days (API standard)
  const [initialConfidence, setInitialConfidence] = useState(100); // 100%
  const [elapsedDays, setElapsedDays] = useState(120); // 120 days elapsed

  // Formula: N(t) = N0 * (0.5)^(t / t_half)
  const currentFreshness = useMemo(() => {
    if (halfLifeDays >= 9999) return initialConfidence;
    const ratio = elapsedDays / halfLifeDays;
    const score = initialConfidence * Math.pow(0.5, ratio);
    return Math.max(1, Math.round(score));
  }, [halfLifeDays, initialConfidence, elapsedDays]);

  // Decay Constant: lambda = ln(2) / halfLife
  const decayConstant = useMemo(() => {
    if (halfLifeDays >= 9999) return 0;
    return (Math.LN2 / halfLifeDays).toFixed(4);
  }, [halfLifeDays]);

  // Recommended grounding check interval (at 80% threshold: t = -t_half * log2(0.8) ~= 0.322 * t_half)
  const recommendedInterval = useMemo(() => {
    if (halfLifeDays >= 9999) return "Never (Static Law)";
    const days = Math.max(7, Math.round(halfLifeDays * 0.32));
    return `Every ${days} days`;
  }, [halfLifeDays]);

  // SVG Curve generation for 0 to 365 days
  const SVG_W = 500;
  const SVG_H = 160;
  const PAD = { top: 15, right: 25, bottom: 25, left: 35 };
  const W = SVG_W - PAD.left - PAD.right;
  const H = SVG_H - PAD.top - PAD.bottom;

  const { pathD, areaD, currentX, currentY } = useMemo(() => {
    const maxT = 365;
    const steps = 50;
    const pts: Array<{ x: number; y: number }> = [];

    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * maxT;
      const x = PAD.left + (t / maxT) * W;
      const s = halfLifeDays >= 9999 ? initialConfidence : initialConfidence * Math.pow(0.5, t / halfLifeDays);
      const y = PAD.top + H - (Math.min(100, Math.max(0, s)) / 100) * H;
      pts.push({ x, y });
    }

    const path = pts.reduce((acc, p, idx) => (idx === 0 ? `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}` : `${acc} L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`), "");
    const area = `${path} L ${(PAD.left + W).toFixed(1)} ${(PAD.top + H).toFixed(1)} L ${PAD.left.toFixed(1)} ${(PAD.top + H).toFixed(1)} Z`;

    // Coordinates for the current elapsed days needle
    const curX = PAD.left + (Math.min(maxT, elapsedDays) / maxT) * W;
    const curY = PAD.top + H - (currentFreshness / 100) * H;

    return { pathD: path, areaD: area, currentX: curX, currentY: curY };
  }, [halfLifeDays, initialConfidence, elapsedDays, currentFreshness, W, H, PAD]);

  const setPreset = (hl: number, init: number, el: number) => {
    setHalfLifeDays(hl);
    setInitialConfidence(init);
    setElapsedDays(el);
  };

  const activeColor =
    currentFreshness >= 80
      ? { stroke: "#10B981", label: "emerald" }
      : currentFreshness >= 45
      ? { stroke: "#F59E0B", label: "amber" }
      : { stroke: "#F43F5E", label: "rose" };

  const isPreset = (hl: number, init: number, el: number) =>
    halfLifeDays === hl && initialConfidence === init && elapsedDays === el;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-gradient-to-b from-white/95 via-white/85 to-slate-50/70 dark:from-[#0B1120]/90 dark:via-[#0D1527]/80 dark:to-[#070A13]/90 p-5 sm:p-6 shadow-sm shadow-slate-200/50 dark:shadow-black/50 backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800/80 pb-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/60 dark:to-orange-950/60 text-amber-700 dark:text-amber-400 border border-amber-200/80 dark:border-amber-800/60 shadow-2xs">
            <Calculator className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Interactive Decay Parameter Sandbox
              </h3>
              <span className="font-mono text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50/80 dark:bg-amber-950/60 border border-amber-200/70 dark:border-amber-800/60 rounded-full px-2.5 py-0.5 shadow-2xs">
                Live Formula Simulator
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Simulate entropy decay parameters and model custom factual lifecycles with real-time recalculation.
            </p>
          </div>
        </div>

        {/* Live Calculation Output Badge */}
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="text-slate-400 dark:text-slate-500 font-medium">Result Freshness:</span>
          <span
            className={`rounded-xl px-3 py-1 font-black shadow-xs border tabular-nums transition-colors ${
              currentFreshness >= 80
                ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60"
                : currentFreshness >= 45
                ? "bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/60"
                : "bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800/60"
            }`}
          >
            {currentFreshness}% Fresh
          </span>
        </div>
      </div>

      {/* Preset Buttons */}
      <div className="flex flex-wrap items-center gap-2 pt-3">
        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Real-World Benchmarks:</span>
        {[
          { hl: 90, init: 100, el: 140, label: "API v1 Sunset (t½ = 90d)", cls: "border-blue-200 dark:border-blue-800/60 bg-blue-50/80 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900" },
          { hl: 60, init: 100, el: 95, label: "Token Rate Cards (t½ = 60d)", cls: "border-amber-200 dark:border-amber-800/60 bg-amber-50/80 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900" },
          { hl: 180, init: 100, el: 210, label: "Leadership Shift (t½ = 180d)", cls: "border-purple-200 dark:border-purple-800/60 bg-purple-50/80 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900" },
          { hl: 9999, init: 100, el: 300, label: "Static Law (t½ = ∞)", cls: "border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/80 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900" },
        ].map((p) => {
          const active = isPreset(p.hl, p.init, p.el);
          return (
            <button
              key={p.label}
              type="button"
              onClick={() => setPreset(p.hl, p.init, p.el)}
              className={`rounded-xl border px-2.5 py-1 font-mono text-[10px] font-bold transition shadow-2xs ${p.cls} ${
                active ? "ring-2 ring-indigo-500/40 scale-[1.02]" : ""
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* Main Grid: Controls + Interactive Curve + Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pt-4">
        {/* Sliders Controls */}
        <div className="lg:col-span-5 flex flex-col gap-4 bg-white/70 dark:bg-slate-900/80 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-2xs">
          {/* Slider 1: Half-Life Days */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-bold text-slate-700 dark:text-slate-300">Half-Life (t½):</span>
              <span className="font-mono font-bold text-indigo-700 dark:text-indigo-400 tabular-nums">
                {halfLifeDays >= 9999 ? "∞ (Static)" : `${halfLifeDays} days`}
              </span>
            </div>
            <input
              type="range"
              min="15"
              max="365"
              step="5"
              value={halfLifeDays >= 9999 ? 365 : halfLifeDays}
              onChange={(e) => setHalfLifeDays(Number(e.target.value))}
              className="sandbox-slider w-full bg-slate-200/90 dark:bg-slate-800 cursor-pointer"
            />
            <div className="flex justify-between text-[9px] font-mono text-slate-400 dark:text-slate-500 mt-1">
              <span>15d (Hyper Decay)</span>
              <span>180d</span>
              <span>365d (Gradual)</span>
            </div>
          </div>

          {/* Slider 2: Elapsed Days */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-bold text-slate-700 dark:text-slate-300">Time Elapsed (t):</span>
              <span className="font-mono font-bold text-amber-700 dark:text-amber-400 tabular-nums">{elapsedDays} days</span>
            </div>
            <input
              type="range"
              min="0"
              max="365"
              step="5"
              value={elapsedDays}
              onChange={(e) => setElapsedDays(Number(e.target.value))}
              className="sandbox-slider w-full bg-slate-200/90 dark:bg-slate-800 cursor-pointer"
            />
            <div className="flex justify-between text-[9px] font-mono text-slate-400 dark:text-slate-500 mt-1">
              <span>Day 0 (Initial)</span>
              <span>180d</span>
              <span>365d (1 Year)</span>
            </div>
          </div>

          {/* Slider 3: Initial Confidence N0 */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-bold text-slate-700 dark:text-slate-300">Initial Confidence (N₀):</span>
              <span className="font-mono font-bold text-slate-800 dark:text-slate-200 tabular-nums">{initialConfidence}%</span>
            </div>
            <input
              type="range"
              min="50"
              max="100"
              step="5"
              value={initialConfidence}
              onChange={(e) => setInitialConfidence(Number(e.target.value))}
              className="sandbox-slider w-full bg-slate-200/90 dark:bg-slate-800 cursor-pointer"
            />
          </div>
        </div>

        {/* Visual Simulated SVG Curve */}
        <div className="lg:col-span-7 flex flex-col gap-2">
          <div className="relative w-full overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 shadow-inner">
            <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} className="w-full h-auto select-none overflow-visible">
              <defs>
                <linearGradient id="sandboxGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor={activeColor.stroke} stopOpacity="0.32" />
                  <stop offset="100%" stopColor={activeColor.stroke} stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {/* Grid ticks */}
              {[0, 50, 100].map((sc) => {
                const y = PAD.top + H - (sc / 100) * H;
                return (
                  <g key={sc}>
                    <line x1={PAD.left} y1={y} x2={PAD.left + W} y2={y} strokeWidth="1" className="stroke-slate-100 dark:stroke-slate-850" />
                    <text x={PAD.left - 6} y={y + 3} textAnchor="end" className="fill-slate-400 dark:fill-slate-500 font-mono text-[8px] tabular-nums">
                      {sc}%
                    </text>
                  </g>
                );
              })}

              {/* 80% Fresh Threshold */}
              <line
                x1={PAD.left}
                y1={PAD.top + H - 0.8 * H}
                x2={PAD.left + W}
                y2={PAD.top + H - 0.8 * H}
                strokeWidth="1"
                strokeDasharray="3 3"
                className="stroke-emerald-400/60 dark:stroke-emerald-700"
              />
              <text
                x={PAD.left + W - 2}
                y={PAD.top + H - 0.8 * H - 3}
                textAnchor="end"
                className="fill-emerald-600/80 dark:fill-emerald-400/80 font-mono text-[7px] font-bold"
              >
                80% FRESH
              </text>

              {/* 45% Critical threshold */}
              <line
                x1={PAD.left}
                y1={PAD.top + H - 0.45 * H}
                x2={PAD.left + W}
                y2={PAD.top + H - 0.45 * H}
                strokeWidth="1"
                strokeDasharray="3 3"
                className="stroke-rose-300 dark:stroke-rose-800"
              />
              <text
                x={PAD.left + W - 2}
                y={PAD.top + H - 0.45 * H - 3}
                textAnchor="end"
                className="fill-rose-500/80 dark:fill-rose-400/80 font-mono text-[7px] font-bold"
              >
                45% STALE
              </text>

              {/* Curve area & path */}
              <path d={areaD} fill="url(#sandboxGrad)" className="transition-all duration-150" />
              <path d={pathD} fill="none" stroke={activeColor.stroke} strokeWidth="3" strokeLinecap="round" className="transition-colors duration-150" />

              {/* Needle for elapsed time */}
              <line
                x1={currentX}
                y1={PAD.top}
                x2={currentX}
                y2={PAD.top + H}
                stroke="#4F46E5"
                strokeWidth="2"
                strokeDasharray="3 2"
              />
              <circle cx={currentX} cy={currentY} r="8" fill={activeColor.stroke} fillOpacity="0.22" />
              <circle cx={currentX} cy={currentY} r="5" fill={activeColor.stroke} className="stroke-white dark:stroke-slate-900" strokeWidth="2" />
              <text
                x={Math.min(currentX + 10, SVG_W - 76)}
                y={Math.max(currentY - 10, PAD.top + 10)}
                className="fill-slate-800 dark:fill-indigo-200 font-mono text-[10px] font-bold tabular-nums"
              >
                {currentFreshness}% @ {elapsedDays}d
              </text>
            </svg>
          </div>

          {/* Metrics Row */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 p-2 shadow-2xs">
              <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">Decay Constant (λ)</span>
              <span className="font-mono font-bold text-slate-800 dark:text-slate-200 tabular-nums">{decayConstant} / day</span>
            </div>
            <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 p-2 shadow-2xs">
              <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">Status Class</span>
              <span className={`font-mono font-bold ${currentFreshness >= 80 ? "text-emerald-700 dark:text-emerald-400" : currentFreshness >= 45 ? "text-amber-700 dark:text-amber-400" : "text-rose-700 dark:text-rose-400"}`}>
                {currentFreshness >= 80 ? "PRODUCTION FRESH" : currentFreshness >= 45 ? "DECAY WARNING" : "CRITICAL STALE"}
              </span>
            </div>
            <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 p-2 shadow-2xs">
              <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">Grounding Cadence</span>
              <span className="font-mono font-bold text-teal-700 dark:text-teal-400 tabular-nums">{recommendedInterval}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

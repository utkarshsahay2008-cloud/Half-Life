import React from "react";
import { formatScoreBadge } from "@/lib/utils";
import { ShieldCheck, AlertTriangle, AlertCircle, Clock, Zap, Gauge } from "lucide-react";

interface FreshnessGaugeProps {
  score: number; // 0 - 100
  freshCount: number;
  decayingCount: number;
  staleCount: number;
  searchSkipSavingsMs?: number;
  simulatedDate?: string;
}

export function FreshnessGauge({
  score,
  freshCount,
  decayingCount,
  staleCount,
  searchSkipSavingsMs = 420,
  simulatedDate = "2026-11-20",
}: FreshnessGaugeProps) {
  const badge = formatScoreBadge(score);

  // SVG Radial Gauge Geometry
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let strokeColor = "#10B981"; // Emerald
  if (score < 45) {
    strokeColor = "#F43F5E"; // Coral Rose
  } else if (score < 80) {
    strokeColor = "#F59E0B"; // Amber
  }

  const totalClaims = Math.max(1, freshCount + decayingCount + staleCount);
  const freshPct = (freshCount / totalClaims) * 100;
  const decayingPct = (decayingCount / totalClaims) * 100;
  const stalePct = (staleCount / totalClaims) * 100;

  // Dial tick geometry
  const dialTicks = Array.from({ length: 24 }, (_, i) => {
    const angle = (i / 24) * 2 * Math.PI - Math.PI / 2;
    const isMajor = i % 6 === 0;
    const innerR = isMajor ? 73 : 75;
    const outerR = 78.5;
    return {
      x1: 80 + innerR * Math.cos(angle),
      y1: 80 + innerR * Math.sin(angle),
      x2: 80 + outerR * Math.cos(angle),
      y2: 80 + outerR * Math.sin(angle),
      isMajor,
    };
  });

  return (
    <div className="flex flex-col items-center justify-between rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-gradient-to-b from-white/95 to-slate-50/70 dark:from-[#0B1120]/90 dark:to-[#070A13]/90 p-5 sm:p-6 shadow-sm shadow-slate-200/50 dark:shadow-black/50 backdrop-blur-xl">
      <div className="w-full flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-3.5">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60">
            <Gauge className="h-3.5 w-3.5" />
          </div>
          <span className="text-xs font-bold tracking-wider uppercase text-slate-800 dark:text-slate-200">
            Factual Freshness Index
          </span>
        </div>
        <div className="flex items-center gap-1 font-mono text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 px-2 py-0.5 rounded-lg border border-slate-200/60 dark:border-slate-800 tabular-nums">
          <Clock className="h-3 w-3 text-slate-400" />
          <span>{simulatedDate}</span>
        </div>
      </div>

      {/* Circular Radial Gauge */}
      <div className="relative my-4 flex items-center justify-center">
        {score < 45 && (
          <div className="pointer-events-none absolute h-36 w-36 rounded-full bg-rose-500/10 blur-2xl animate-pulse" />
        )}
        <svg className="h-44 w-44 select-none" viewBox="0 0 160 160">
          <defs>
            <linearGradient id="gaugeGradientEmerald" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
            <linearGradient id="gaugeGradientAmber" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#EF4444" />
            </linearGradient>
            <linearGradient id="gaugeGradientRose" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F43F5E" />
              <stop offset="100%" stopColor="#9333EA" />
            </linearGradient>
            <filter id="arcGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer precision dial ticks */}
          {dialTicks.map((t, idx) => (
            <line
              key={idx}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              strokeWidth={t.isMajor ? "1.6" : "1"}
              className={
                t.isMajor
                  ? "stroke-slate-300 dark:stroke-slate-600"
                  : "stroke-slate-200 dark:stroke-slate-800"
              }
            />
          ))}

          <g className="-rotate-90 origin-center" style={{ transformOrigin: "80px 80px" }}>
            {/* Background track */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              strokeWidth="12"
              fill="transparent"
              className="stroke-slate-100 dark:stroke-slate-800/80"
            />
            {/* Active progress track */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              stroke={score >= 80 ? "url(#gaugeGradientEmerald)" : score >= 45 ? "url(#gaugeGradientAmber)" : "url(#gaugeGradientRose)"}
              strokeWidth="12"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              filter="url(#arcGlow)"
              className="transition-all duration-300 ease-out"
            />
          </g>
        </svg>

        {/* Center score readout */}
        <div className="absolute flex flex-col items-center justify-center text-center">
          <div className="flex items-baseline gap-0.5">
            <span className="font-mono text-4xl font-black tracking-tight text-slate-900 dark:text-white tabular-nums">
              {score}
            </span>
            <span className="text-xl font-bold text-slate-400">%</span>
          </div>
          <span
            className={`mt-1 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wide uppercase shadow-2xs ${badge.badgeClass}`}
          >
            {score >= 80 && <ShieldCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />}
            {score >= 45 && score < 80 && <AlertTriangle className="h-3 w-3 text-amber-600 dark:text-amber-400" />}
            {score < 45 && <AlertCircle className="h-3 w-3 text-rose-600 dark:text-rose-400" />}
            {badge.label}
          </span>
        </div>
      </div>

      {/* Stacked Proportional Distribution Bar */}
      <div className="w-full space-y-3 border-t border-slate-100 dark:border-slate-800/80 pt-3.5">
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 p-[1px] gap-[1px]">
          {freshPct > 0 && (
            <div
              className="h-full rounded-l-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
              style={{ width: `${freshPct}%` }}
              title={`Fresh: ${freshCount}`}
            />
          )}
          {decayingPct > 0 && (
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-orange-400 transition-all duration-300"
              style={{ width: `${decayingPct}%` }}
              title={`Decaying: ${decayingCount}`}
            />
          )}
          {stalePct > 0 && (
            <div
              className="h-full rounded-r-full bg-gradient-to-r from-rose-500 to-pink-500 transition-all duration-300"
              style={{ width: `${stalePct}%` }}
              title={`Stale: ${staleCount}`}
            />
          )}
        </div>

        {/* Claim Breakdown Stats */}
        <div className="grid w-full grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-gradient-to-b from-emerald-50/70 to-white dark:from-emerald-950/30 dark:to-slate-900 p-2.5 border border-emerald-100/90 dark:border-emerald-900/40 shadow-2xs">
            <span className="block font-mono text-base font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">{freshCount}</span>
            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Fresh</span>
          </div>
          <div className="rounded-2xl bg-gradient-to-b from-amber-50/70 to-white dark:from-amber-950/30 dark:to-slate-900 p-2.5 border border-amber-100/90 dark:border-amber-900/40 shadow-2xs">
            <span className="block font-mono text-base font-bold text-amber-700 dark:text-amber-400 tabular-nums">{decayingCount}</span>
            <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">Decaying</span>
          </div>
          <div className="rounded-2xl bg-gradient-to-b from-rose-50/70 to-white dark:from-rose-950/30 dark:to-slate-900 p-2.5 border border-rose-100/90 dark:border-rose-900/40 shadow-2xs">
            <span className="block font-mono text-base font-bold text-rose-700 dark:text-rose-400 tabular-nums">{staleCount}</span>
            <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">Stale</span>
          </div>
        </div>
      </div>

      {/* Search-Skip Optimization Badge */}
      {searchSkipSavingsMs > 0 && (
        <div className="mt-3.5 flex w-full items-center justify-between rounded-2xl border border-teal-200/80 dark:border-teal-900/50 bg-gradient-to-r from-teal-50/70 via-emerald-50/40 to-white dark:from-teal-950/40 dark:via-emerald-950/20 dark:to-slate-900 px-3 py-2 shadow-2xs">
          <div className="flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
            <span className="text-[11px] font-bold text-teal-950 dark:text-teal-200">Search-Skip Optimizer:</span>
          </div>
          <span className="rounded-md bg-teal-100/80 dark:bg-teal-900/50 px-2 py-0.5 font-mono text-[10px] font-bold text-teal-900 dark:text-teal-200 border border-teal-200/70 dark:border-teal-800/60 tabular-nums">
            +{searchSkipSavingsMs}ms Saved
          </span>
        </div>
      )}
    </div>
  );
}

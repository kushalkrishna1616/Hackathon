"use client";

import React from "react";
import { Database, BarChart2, RefreshCw, Flame, ShieldAlert, Cpu, Zap, Activity } from "lucide-react";
import { Incident } from "@/types";

interface MemoryBankProps {
  incidents: Incident[];
  activeOutage: string | null;
  onInjectChaos: (outageType: "redis_timeout" | "db_exhaustion" | "ddos_spike" | "auth_failure") => void;
  selfHealing: boolean;
  setSelfHealing: (val: boolean) => void;
  isResolving: boolean;
}

export default function MemoryBank({
  incidents,
  activeOutage,
  onInjectChaos,
  selfHealing,
  setSelfHealing,
  isResolving
}: MemoryBankProps) {
  return (
    <div className="w-80 border-r border-white/5 bg-brand-surface/40 backdrop-blur-md flex flex-col hidden lg:flex relative z-10 shrink-0">
      
      {/* Top Header: Hindsight Storage */}
      <div className="p-5 border-b border-white/5 flex items-center space-x-3 bg-white/5">
        <div className="p-2 rounded-lg bg-brand-accent/20 text-brand-accent">
          <Database size={16} />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-white tracking-wide">Hindsight Storage</h2>
          <p className="text-[10px] text-brand-muted font-mono mt-0.5">Vector Memory Bank</p>
        </div>
      </div>

      {/* Center Section: Past Memory Vault */}
      <div className="flex-1 overflow-y-auto p-5 scrollbar-hide space-y-4">
        <div className="space-y-4">
          <h3 className="text-xs text-brand-muted font-bold uppercase tracking-widest mb-3 flex items-center">
            <BarChart2 size={12} className="mr-2 text-brand-primary" /> Retained Incidents
          </h3>
          
          {incidents.map((inc, i) => {
            const isMatch = activeOutage && (
              (activeOutage === "redis_timeout" && inc.id === "INC-204") ||
              (activeOutage === "db_exhaustion" && inc.id === "INC-112") ||
              (activeOutage === "ddos_spike" && inc.id === "INC-097") ||
              (activeOutage === "auth_failure" && inc.id === "INC-055")
            );

            return (
              <div
                key={inc.id}
                className={`glass-card p-4 relative overflow-hidden transition-all duration-500 border ${
                  isMatch 
                    ? "border-brand-primary bg-brand-primary/10 shadow-[0_0_20px_rgba(59,130,246,0.2)] scale-[1.02]" 
                    : "border-white/5"
                }`}
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                {isMatch && <div className="absolute top-0 right-0 w-16 h-16 bg-brand-primary/20 blur-xl rounded-full"></div>}

                <div className="flex justify-between items-center mb-3 relative z-10">
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${isMatch ? "bg-brand-primary text-white font-bold" : "bg-white/10 text-brand-muted"}`}>
                    {inc.id}
                  </span>
                  <span className="text-[9px] text-brand-muted font-mono">{inc.date}</span>
                </div>
                <p className={`text-xs mb-3 leading-relaxed relative z-10 ${isMatch ? "text-white font-semibold" : "text-brand-text"}`}>{inc.issue}</p>
                <div className="text-[11px] text-brand-success bg-brand-success/10 border border-brand-success/20 p-2.5 rounded-lg flex items-start space-x-2 relative z-10 font-mono">
                  <RefreshCw size={11} className="mt-0.5 shrink-0 animate-spin-slow" />
                  <span className="leading-normal">{inc.resolution}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Section: Chaos Control & Automation Lab */}
      <div className="p-5 border-t border-white/5 bg-brand-surface/80 relative">
        <h3 className="text-xs text-brand-muted font-bold uppercase tracking-widest mb-3.5 flex items-center">
          <Flame size={12} className="mr-2 text-brand-danger animate-pulse" /> Chaos Control Lab
        </h3>

        {/* Outage selector grid */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <button
            onClick={() => onInjectChaos("redis_timeout")}
            disabled={isResolving}
            className={`py-2 px-1 text-[10px] font-mono border rounded-lg transition-all ${
              activeOutage === "redis_timeout"
                ? "bg-brand-danger/20 border-brand-danger text-white font-bold"
                : "bg-white/5 border-white/10 text-brand-muted hover:bg-white/10 hover:text-white"
            } disabled:opacity-50`}
          >
            Redis OOM
          </button>
          <button
            onClick={() => onInjectChaos("db_exhaustion")}
            disabled={isResolving}
            className={`py-2 px-1 text-[10px] font-mono border rounded-lg transition-all ${
              activeOutage === "db_exhaustion"
                ? "bg-brand-danger/20 border-brand-danger text-white font-bold"
                : "bg-white/5 border-white/10 text-brand-muted hover:bg-white/10 hover:text-white"
            } disabled:opacity-50`}
          >
            PG Starve
          </button>
          <button
            onClick={() => onInjectChaos("ddos_spike")}
            disabled={isResolving}
            className={`py-2 px-1 text-[10px] font-mono border rounded-lg transition-all ${
              activeOutage === "ddos_spike"
                ? "bg-brand-danger/20 border-brand-danger text-white font-bold"
                : "bg-white/5 border-white/10 text-brand-muted hover:bg-white/10 hover:text-white"
            } disabled:opacity-50`}
          >
            DDoS Flood
          </button>
          <button
            onClick={() => onInjectChaos("auth_failure")}
            disabled={isResolving}
            className={`py-2 px-1 text-[10px] font-mono border rounded-lg transition-all ${
              activeOutage === "auth_failure"
                ? "bg-brand-danger/20 border-brand-danger text-white font-bold"
                : "bg-white/5 border-white/10 text-brand-muted hover:bg-white/10 hover:text-white"
            } disabled:opacity-50`}
          >
            JWKS Failure
          </button>
        </div>

        {/* Automation toggle card */}
        <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex flex-col space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Cpu size={14} className={selfHealing ? "text-brand-success animate-pulse" : "text-brand-muted"} />
              <span className="text-[10px] font-mono font-bold text-white uppercase tracking-wide">AI Self-Healing</span>
            </div>
            
            {/* Custom glowing switch */}
            <button
              onClick={() => setSelfHealing(!selfHealing)}
              className={`w-9 h-5 rounded-full p-0.5 transition-all duration-300 relative ${
                selfHealing 
                  ? "bg-brand-success/30 border border-brand-success shadow-[0_0_10px_rgba(16,185,129,0.3)]" 
                  : "bg-white/10 border border-white/20"
              }`}
            >
              <div
                className={`w-3.5 h-3.5 rounded-full transition-all duration-300 ${
                  selfHealing 
                    ? "bg-brand-success translate-x-4 shadow-[0_0_5px_rgba(16,185,129,0.8)]" 
                    : "bg-brand-muted translate-x-0"
                }`}
              />
            </button>
          </div>
          <p className="text-[9px] text-brand-muted font-sans leading-normal">
            When ON, Aura SRE Agent will automatically detect log anomalies and execute recovery scripts without user intervention.
          </p>
        </div>
      </div>
    </div>
  );
}

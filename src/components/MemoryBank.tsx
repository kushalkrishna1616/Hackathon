"use client";

import React from "react";
import { Database, BarChart2, RefreshCw } from "lucide-react";
import { Incident } from "@/types";

interface MemoryBankProps {
  incidents: Incident[];
}

export default function MemoryBank({ incidents }: MemoryBankProps) {
  return (
    <div className="w-80 border-r border-white/5 bg-brand-surface/40 backdrop-blur-md flex-col hidden lg:flex relative z-10">
      <div className="p-5 border-b border-white/5 flex items-center space-x-3 bg-white/5">
        <div className="p-2 rounded-lg bg-brand-accent/20 text-brand-accent">
          <Database size={16} />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-white tracking-wide">Hindsight Storage</h2>
          <p className="text-[10px] text-brand-muted font-mono mt-0.5">Vector Memory Bank</p>
        </div>
      </div>
      <div className="p-5 flex-1 overflow-y-auto scrollbar-hide">
        <div className="space-y-4">
          <h3 className="text-xs text-brand-muted font-bold uppercase tracking-widest mb-3 flex items-center">
            <BarChart2 size={12} className="mr-2" /> Retained Incidents
          </h3>
          {incidents.map((inc, i) => (
            <div
              key={inc.id}
              className={`glass-card p-4 relative overflow-hidden ${
                inc.active ? "border-brand-primary bg-brand-primary/10 shadow-[0_0_20px_rgba(59,130,246,0.2)] transform scale-[1.02]" : ""
              }`}
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              {inc.active && <div className="absolute top-0 right-0 w-16 h-16 bg-brand-primary/20 blur-xl rounded-full"></div>}

              <div className="flex justify-between items-center mb-3 relative z-10">
                <span className={`text-xs font-mono px-2 py-0.5 rounded ${inc.active ? "bg-brand-primary text-white" : "bg-white/10 text-brand-muted"}`}>
                  {inc.id}
                </span>
                <span className="text-[10px] text-brand-muted">{inc.date}</span>
              </div>
              <p className={`text-sm mb-3 relative z-10 ${inc.active ? "text-white" : "text-brand-text"}`}>{inc.issue}</p>
              <div className="text-xs text-brand-success bg-brand-success/10 border border-brand-success/20 p-2.5 rounded-lg flex items-start space-x-2 relative z-10">
                <RefreshCw size={12} className="mt-0.5 shrink-0" />
                <span className="leading-relaxed">{inc.resolution}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

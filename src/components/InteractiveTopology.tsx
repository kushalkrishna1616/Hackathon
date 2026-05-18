"use client";

import React from "react";
import { Network, Key, Database, ShoppingCart, Server, AlertCircle } from "lucide-react";

export type NodeStatus = "healthy" | "error" | "resolving";

interface InteractiveTopologyProps {
  networkStatus: {
    gateway: NodeStatus;
    auth: NodeStatus;
    redis: NodeStatus;
    checkout: NodeStatus;
    db: NodeStatus;
  };
  activeOutage: string | null;
}

export default function InteractiveTopology({ networkStatus, activeOutage }: InteractiveTopologyProps) {
  
  const getNodeColor = (status: NodeStatus) => {
    switch (status) {
      case "healthy":
        return {
          bg: "bg-brand-success/10 border-brand-success/30 text-brand-success shadow-[0_0_15px_rgba(16,185,129,0.15)]",
          glow: "bg-brand-success/20",
          text: "text-brand-success",
          ring: "ring-brand-success/20"
        };
      case "error":
        return {
          bg: "bg-brand-danger/10 border-brand-danger/40 text-brand-danger shadow-[0_0_20px_rgba(239,68,68,0.3)] animate-pulse",
          glow: "bg-brand-danger/30",
          text: "text-brand-danger font-bold",
          ring: "ring-brand-danger/40 animate-ping"
        };
      case "resolving":
        return {
          bg: "bg-brand-warning/10 border-brand-warning/40 text-brand-warning shadow-[0_0_15px_rgba(245,158,11,0.2)]",
          glow: "bg-brand-warning/20",
          text: "text-brand-warning",
          ring: "ring-brand-warning/20 animate-pulse"
        };
    }
  };

  const getLineColor = (status1: NodeStatus, status2: NodeStatus) => {
    if (status1 === "error" || status2 === "error") {
      return "stroke-brand-danger stroke-[2px] [stroke-dasharray:5,5] animate-[dash_1s_linear_infinite]";
    }
    if (status1 === "resolving" || status2 === "resolving") {
      return "stroke-brand-warning stroke-[1.5px] [stroke-dasharray:8,4] animate-[dash_2s_linear_infinite]";
    }
    return "stroke-brand-accent/30 stroke-[1.5px] [stroke-dasharray:none]";
  };

  return (
    <div className="w-full bg-[#0a0a0f]/80 border-b border-white/5 p-4 relative overflow-hidden backdrop-blur-md shrink-0">
      {/* Dynamic scan line effect */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/[0.01] to-transparent pointer-events-none h-[400%] -translate-y-full animate-[scan_8s_linear_infinite]"></div>
      
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2 text-xs font-mono">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-accent opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-accent"></span>
          </span>
          <span className="text-white font-bold tracking-widest uppercase">Live Cluster Architecture</span>
        </div>
        
        {activeOutage && (
          <div className="px-3 py-1 rounded bg-brand-danger/10 border border-brand-danger/30 text-brand-danger text-[10px] font-mono flex items-center space-x-1.5 animate-pulse">
            <AlertCircle size={10} />
            <span className="font-bold uppercase tracking-wider">Outage Detected: {activeOutage.replace('_', ' ')}</span>
          </div>
        )}
      </div>

      {/* Responsive unified architecture container */}
      <div className="relative w-full max-w-3xl mx-auto h-56 md:h-64">
        
        {/* SVG connection lines overlay using 100% responsive viewBox coordinate matching */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <style>{`
              @keyframes dash {
                to {
                  stroke-dashoffset: -20;
                }
              }
              @keyframes scan {
                0% { transform: translateY(-100%); }
                100% { transform: translateY(100%); }
              }
            `}</style>
          </defs>
          {/* Gateway -> Auth */}
          <path d="M 50 12 L 25 45" className={getLineColor(networkStatus.gateway, networkStatus.auth)} fill="none" />
          {/* Gateway -> Checkout */}
          <path d="M 50 12 L 75 45" className={getLineColor(networkStatus.gateway, networkStatus.checkout)} fill="none" />
          {/* Auth -> Redis */}
          <path d="M 25 45 L 25 78" className={getLineColor(networkStatus.auth, networkStatus.redis)} fill="none" />
          {/* Checkout -> DB */}
          <path d="M 75 45 L 75 78" className={getLineColor(networkStatus.checkout, networkStatus.db)} fill="none" />
        </svg>

        {/* Nodes placed on the exact same percentage markers, ensuring pixel-perfect alignments */}
        
        {/* API Gateway (x=50%, y=8%) */}
        <div 
          className="absolute -translate-x-1/2 flex flex-col items-center z-10 transition-all duration-300"
          style={{ left: "50%", top: "4%" }}
        >
          <div className={`p-2 rounded-xl border flex items-center justify-center transition-all duration-500 relative ${getNodeColor(networkStatus.gateway).bg}`}>
            <span className={`absolute -inset-1 rounded-xl ring-2 ${getNodeColor(networkStatus.gateway).ring} opacity-20`}></span>
            <Network size={16} />
          </div>
          <span className="text-[9px] font-mono mt-1 text-white uppercase tracking-wider">API Gateway</span>
          <span className={`text-[8px] font-mono ${getNodeColor(networkStatus.gateway).text} uppercase font-semibold leading-none`}>
            {networkStatus.gateway}
          </span>
        </div>

        {/* Auth Service (x=25%, y=45%) */}
        <div 
          className="absolute -translate-x-1/2 flex flex-col items-center z-10 transition-all duration-300"
          style={{ left: "25%", top: "40%" }}
        >
          <div className={`p-2 rounded-xl border flex items-center justify-center transition-all duration-500 relative ${getNodeColor(networkStatus.auth).bg}`}>
            <span className={`absolute -inset-1 rounded-xl ring-2 ${getNodeColor(networkStatus.auth).ring} opacity-20`}></span>
            <Key size={16} />
          </div>
          <span className="text-[9px] font-mono mt-1 text-white uppercase tracking-wider">Auth Service</span>
          <span className={`text-[8px] font-mono ${getNodeColor(networkStatus.auth).text} uppercase font-semibold leading-none`}>
            {networkStatus.auth}
          </span>
        </div>

        {/* Checkout API (x=75%, y=45%) */}
        <div 
          className="absolute -translate-x-1/2 flex flex-col items-center z-10 transition-all duration-300"
          style={{ left: "75%", top: "40%" }}
        >
          <div className={`p-2 rounded-xl border flex items-center justify-center transition-all duration-500 relative ${getNodeColor(networkStatus.checkout).bg}`}>
            <span className={`absolute -inset-1 rounded-xl ring-2 ${getNodeColor(networkStatus.checkout).ring} opacity-20`}></span>
            <ShoppingCart size={16} />
          </div>
          <span className="text-[9px] font-mono mt-1 text-white uppercase tracking-wider">Checkout API</span>
          <span className={`text-[8px] font-mono ${getNodeColor(networkStatus.checkout).text} uppercase font-semibold leading-none`}>
            {networkStatus.checkout}
          </span>
        </div>

        {/* Redis Cache (x=25%, y=80%) */}
        <div 
          className="absolute -translate-x-1/2 flex flex-col items-center z-10 transition-all duration-300"
          style={{ left: "25%", top: "74%" }}
        >
          <div className={`p-2 rounded-xl border flex items-center justify-center transition-all duration-500 relative ${getNodeColor(networkStatus.redis).bg}`}>
            <span className={`absolute -inset-1 rounded-xl ring-2 ${getNodeColor(networkStatus.redis).ring} opacity-20`}></span>
            <Database size={16} />
          </div>
          <span className="text-[9px] font-mono mt-1 text-white uppercase tracking-wider">Redis Cache</span>
          <span className={`text-[8px] font-mono ${getNodeColor(networkStatus.redis).text} uppercase font-semibold leading-none`}>
            {networkStatus.redis}
          </span>
        </div>

        {/* Postgres DB (x=75%, y=80%) */}
        <div 
          className="absolute -translate-x-1/2 flex flex-col items-center z-10 transition-all duration-300"
          style={{ left: "75%", top: "74%" }}
        >
          <div className={`p-2 rounded-xl border flex items-center justify-center transition-all duration-500 relative ${getNodeColor(networkStatus.db).bg}`}>
            <span className={`absolute -inset-1 rounded-xl ring-2 ${getNodeColor(networkStatus.db).ring} opacity-20`}></span>
            <Server size={16} />
          </div>
          <span className="text-[9px] font-mono mt-1 text-white uppercase tracking-wider">Postgres DB</span>
          <span className={`text-[8px] font-mono ${getNodeColor(networkStatus.db).text} uppercase font-semibold leading-none`}>
            {networkStatus.db}
          </span>
        </div>
      </div>
    </div>
  );
}

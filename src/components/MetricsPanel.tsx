"use client";

import React, { useEffect, useState } from "react";

interface MetricsPanelProps {
  isResolving: boolean;
}

export default function MetricsPanel({ isResolving }: MetricsPanelProps) {
  const [latency, setLatency] = useState(45);
  const [cpu, setCpu] = useState(12);
  const [memory, setMemory] = useState(45);

  useEffect(() => {
    const interval = setInterval(() => {
      if (isResolving) {
        // Spike metrics during "incident active / resolving" state
        setLatency((prev) => Math.min(prev + Math.random() * 50, 800));
        setCpu((prev) => Math.min(prev + Math.random() * 10, 98));
        setMemory((prev) => Math.min(prev + Math.random() * 5, 95));
      } else {
        // Normalize metrics when healthy
        setLatency((prev) => Math.max(prev - Math.random() * 20, 30));
        setCpu((prev) => Math.max(prev - Math.random() * 5, 10));
        setMemory((prev) => Math.max(prev - Math.random() * 2, 40));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isResolving]);

  return (
    <div className="flex space-x-6 text-[10px] font-mono">
      <div className="flex flex-col items-end">
        <span className="text-brand-muted uppercase">Latency</span>
        <span className={`font-bold ${latency > 300 ? 'text-brand-danger' : latency > 100 ? 'text-brand-warning' : 'text-brand-success'}`}>
          {Math.round(latency)}ms
        </span>
      </div>
      <div className="flex flex-col items-end hidden sm:flex">
        <span className="text-brand-muted uppercase">CPU Load</span>
        <span className={`font-bold ${cpu > 80 ? 'text-brand-danger' : cpu > 50 ? 'text-brand-warning' : 'text-brand-success'}`}>
          {Math.round(cpu)}%
        </span>
      </div>
      <div className="flex flex-col items-end hidden sm:flex">
        <span className="text-brand-muted uppercase">Mem Usage</span>
        <span className={`font-bold ${memory > 85 ? 'text-brand-danger' : memory > 70 ? 'text-brand-warning' : 'text-brand-success'}`}>
          {Math.round(memory)}%
        </span>
      </div>
    </div>
  );
}

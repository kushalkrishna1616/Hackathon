"use client";

import React, { useEffect, useRef, useState } from "react";
import { Activity, Flame, ShieldAlert } from "lucide-react";

interface SREChartsProps {
  latency: number;
  cpu: number;
  errorRate: number;
  isResolving: boolean;
}

export default function SRECharts({ latency, cpu, errorRate, isResolving }: SREChartsProps) {
  const latencyCanvasRef = useRef<HTMLCanvasElement>(null);
  const cpuCanvasRef = useRef<HTMLCanvasElement>(null);
  const errorCanvasRef = useRef<HTMLCanvasElement>(null);

  const [latencyHistory, setLatencyHistory] = useState<number[]>(Array(30).fill(35));
  const [cpuHistory, setCpuHistory] = useState<number[]>(Array(30).fill(12));
  const [errorHistory, setErrorHistory] = useState<number[]>(Array(30).fill(0.1));

  // Update history arrays when new prop values arrive
  useEffect(() => {
    setLatencyHistory((prev) => [...prev.slice(1), latency]);
  }, [latency]);

  useEffect(() => {
    setCpuHistory((prev) => [...prev.slice(1), cpu]);
  }, [cpu]);

  useEffect(() => {
    setErrorHistory((prev) => [...prev.slice(1), errorRate]);
  }, [errorRate]);

  // Render chart helper function
  const drawChart = (
    canvas: HTMLCanvasElement,
    history: number[],
    color: string,
    glowColor: string,
    maxVal: number,
    label: string,
    unit: string,
    currVal: number
  ) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Handle high DPI displays
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;

    ctx.clearRect(0, 0, width, height);

    // Draw grid lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
    ctx.lineWidth = 1;
    for (let i = 0; i < width; i += 20) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, height);
      ctx.stroke();
    }
    for (let i = 0; i < height; i += 15) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(width, i);
      ctx.stroke();
    }

    if (history.length === 0) return;

    // Draw the chart path
    ctx.beginPath();
    const getX = (index: number) => (index / (history.length - 1)) * width;
    const getY = (val: number) => {
      // Keep it within bounds
      const ratio = Math.min(val / maxVal, 1);
      return height - ratio * (height - 15) - 5;
    };

    ctx.moveTo(getX(0), getY(history[0]));
    for (let i = 1; i < history.length; i++) {
      ctx.lineTo(getX(i), getY(history[i]));
    }

    // Capture path for filling gradient before adding lines
    const linePath = new Path2D();
    linePath.moveTo(getX(0), getY(history[0]));
    for (let i = 1; i < history.length; i++) {
      linePath.lineTo(getX(i), getY(history[i]));
    }

    // Draw glowing drop shadow for the neon line
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 8;
    ctx.stroke(linePath);

    // Reset shadow for details and filling
    ctx.shadowBlur = 0;

    // Fill underneath the line with gradient
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, glowColor);
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(getX(0), height);
    ctx.lineTo(getX(0), getY(history[0]));
    for (let i = 1; i < history.length; i++) {
      ctx.lineTo(getX(i), getY(history[i]));
    }
    ctx.lineTo(getX(history.length - 1), height);
    ctx.closePath();
    ctx.fill();

    // Draw active ping circle at the current point
    const lastIdx = history.length - 1;
    const lastX = getX(lastIdx);
    const lastY = getY(history[lastIdx]);
    
    ctx.fillStyle = color;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(lastX, lastY, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  };

  useEffect(() => {
    const lCanvas = latencyCanvasRef.current;
    if (lCanvas) {
      const isHigh = latency > 200;
      const color = isHigh ? "#ef4444" : "#06b6d4";
      const glow = isHigh ? "rgba(239, 68, 68, 0.25)" : "rgba(6, 182, 212, 0.2)";
      drawChart(lCanvas, latencyHistory, color, glow, 850, "Latency", "ms", latency, currVal => `${currVal}ms`);
    }
  }, [latencyHistory, latency]);

  useEffect(() => {
    const cCanvas = cpuCanvasRef.current;
    if (cCanvas) {
      const isHigh = cpu > 80;
      const color = isHigh ? "#ef4444" : "#8b5cf6";
      const glow = isHigh ? "rgba(239, 68, 68, 0.25)" : "rgba(139, 92, 246, 0.2)";
      drawChart(cCanvas, cpuHistory, color, glow, 100, "CPU", "%", cpu, currVal => `${currVal}%`);
    }
  }, [cpuHistory, cpu]);

  useEffect(() => {
    const eCanvas = errorCanvasRef.current;
    if (eCanvas) {
      const isHigh = errorRate > 5;
      const color = isHigh ? "#ef4444" : "#10b981";
      const glow = isHigh ? "rgba(239, 68, 68, 0.25)" : "rgba(16, 185, 129, 0.2)";
      drawChart(eCanvas, errorHistory, color, glow, 50, "Error Rate", "%", errorRate, currVal => `${currVal}%`);
    }
  }, [errorHistory, errorRate]);

  return (
    <div className="grid grid-cols-3 gap-3 p-4 bg-[#08080c]/50 border-b border-white/5 relative">
      {/* Latency Chart */}
      <div className="glass-card p-3 flex flex-col h-24 relative overflow-hidden">
        <div className="flex justify-between items-center mb-1">
          <span className="text-[10px] text-brand-muted uppercase font-mono tracking-widest flex items-center">
            <Activity size={10} className="mr-1 text-brand-accent animate-pulse" /> System Latency
          </span>
          <span className={`text-xs font-mono font-bold ${latency > 200 ? "text-brand-danger animate-pulse" : "text-brand-accent"}`}>
            {Math.round(latency)}ms
          </span>
        </div>
        <div className="flex-1 w-full relative">
          <canvas ref={latencyCanvasRef} className="absolute inset-0 w-full h-full" />
        </div>
      </div>

      {/* CPU Load Chart */}
      <div className="glass-card p-3 flex flex-col h-24 relative overflow-hidden">
        <div className="flex justify-between items-center mb-1">
          <span className="text-[10px] text-brand-muted uppercase font-mono tracking-widest flex items-center">
            <Flame size={10} className="mr-1 text-brand-secondary animate-pulse" /> CPU Utilization
          </span>
          <span className={`text-xs font-mono font-bold ${cpu > 80 ? "text-brand-danger animate-pulse" : "text-brand-secondary"}`}>
            {Math.round(cpu)}%
          </span>
        </div>
        <div className="flex-1 w-full relative">
          <canvas ref={cpuCanvasRef} className="absolute inset-0 w-full h-full" />
        </div>
      </div>

      {/* Error Rate Chart */}
      <div className="glass-card p-3 flex flex-col h-24 relative overflow-hidden">
        <div className="flex justify-between items-center mb-1">
          <span className="text-[10px] text-brand-muted uppercase font-mono tracking-widest flex items-center">
            <ShieldAlert size={10} className="mr-1 text-brand-success" /> Error Rate
          </span>
          <span className={`text-xs font-mono font-bold ${errorRate > 5 ? "text-brand-danger animate-pulse" : "text-brand-success"}`}>
            {errorRate.toFixed(1)}%
          </span>
        </div>
        <div className="flex-1 w-full relative">
          <canvas ref={errorCanvasRef} className="absolute inset-0 w-full h-full" />
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState, useEffect, useRef } from "react";
import { Terminal, AlertTriangle, ShieldCheck, Pause, Play, ShieldCheck as CheckIcon } from "lucide-react";

interface LogStreamerProps {
  onAnomalyDetected: (log: string) => void;
  isResolving: boolean;
  activeOutage: string | null;
  onInjectChaos: (outageType: "redis_timeout" | "db_exhaustion" | "ddos_spike" | "auth_failure") => void;
}

const NORMAL_LOGS = [
  "[INFO] GET /api/v1/healthcheck 200 OK - 12ms",
  "[INFO] User authentication successful: user_id=8923",
  "[DEBUG] Cache hit for key: user_profile_8923",
  "[INFO] POST /api/v1/payments/process 201 Created - 145ms",
  "[INFO] Background worker 'email_job' completed successfully",
  "[DEBUG] Database query executed: SELECT * FROM users limit 1",
  "[INFO] Metric status: CPU Load 12%, Mem Usage 45%",
  "[INFO] Metric flush completed. 45 data points sent to cloud monitor.",
  "[DEBUG] Queue worker: pulling next job from 'default' - 0 pending",
  "[INFO] Static page generation succeeded for path: /products/412"
];

const OUTAGE_LOGS: Record<string, string[]> = {
  redis_timeout: [
    "[WARN] Redis Cache Client: ping timeout to prod-redis-eu-west-1.elasticache.amazonaws.com",
    "[ERROR] Redis read failure: Socket connection closed prematurely",
    "[CRITICAL] Redis OOM: Failed to write session data. Out of Memory error thrown by engine.",
    "[WARN] Session storage middleware fallback triggered: writing to local cookie jar",
    "[FATAL] [REDIS_OOM] Redis Cache cluster in eu-west-1 is out of memory. Key eviction failed. Latency spiking."
  ],
  db_exhaustion: [
    "[WARN] Postgres Connection Pool: queue size exceeding threshold (size=125/100)",
    "[ERROR] PostgreSQL client error: FATAL: remaining connection slots are reserved for non-replication superuser connections",
    "[WARN] Checkout API latency spiked to 4,200ms on database fetch",
    "[CRITICAL] [PGSQL_POOL_EXHAUSTED] Postgres DB connections reached max_connections=500. Connection pool queue timeout exceeded. API response latency spiking."
  ],
  ddos_spike: [
    "[INFO] Incoming traffic spike detected: 12,500 RPS",
    "[WARN] Rate limiting triggered for multiple IP ranges on endpoint /api/v1/checkout",
    "[ERROR] Gateway timeout 504 on routing checkouts",
    "[ALERT] [DDOS_ATTACK] Traffic anomaly detected from IP range 198.51.100.0/24. 45,000 req/sec flooding /api/v1/checkout. CPU load spiking to 99%."
  ],
  auth_failure: [
    "[WARN] Auth verify: failing signature check for token issuer https://auth.production.internal",
    "[ERROR] JWT keystore download failed: connection refused to jwks endpoint",
    "[WARN] Retrying keystore fetch in 500ms (attempt 3/5)...",
    "[ERROR] [JWT_SIG_FAIL] Cryptographic signature verification failed for incoming requests. Keystore sync error: unable to reach JWKS endpoint."
  ]
};

export default function LogStreamer({
  onAnomalyDetected,
  isResolving,
  activeOutage,
  onInjectChaos
}: LogStreamerProps) {
  const [logs, setLogs] = useState<{ id: number; text: string; type: "info" | "warn" | "error" }[]>([]);
  const [isPaused, setIsPaused] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const logCounter = useRef(0);

  // Auto scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  // Inject initial logs
  useEffect(() => {
    const initialLogs = Array.from({ length: 15 }).map((_, idx) => {
      logCounter.current += 1;
      const text = NORMAL_LOGS[Math.floor(Math.random() * NORMAL_LOGS.length)];
      return { id: logCounter.current, text, type: "info" as const };
    });
    setLogs(initialLogs);
  }, []);

  // Main logging loop
  useEffect(() => {
    const interval = setInterval(() => {
      if (isPaused) return;

      logCounter.current += 1;

      if (activeOutage) {
        // If an outage is active and we haven't triggered the critical log yet, or to simulate active outage logs
        const outagePool = OUTAGE_LOGS[activeOutage] || [];
        const randomOutageLog = outagePool[Math.floor(Math.random() * outagePool.length)];
        
        let type: "info" | "warn" | "error" = "info";
        if (randomOutageLog.includes("[WARN]")) type = "warn";
        else if (randomOutageLog.includes("[ERROR]") || randomOutageLog.includes("[FATAL]") || randomOutageLog.includes("[CRITICAL]") || randomOutageLog.includes("[ALERT]")) type = "error";

        setLogs(prev => [...prev.slice(-50), { id: logCounter.current, text: randomOutageLog, type }]);
      } else {
        const randomLog = NORMAL_LOGS[Math.floor(Math.random() * NORMAL_LOGS.length)];
        setLogs(prev => [...prev.slice(-50), { id: logCounter.current, text: randomLog, type: "info" }]);
      }
    }, 600);

    return () => clearInterval(interval);
  }, [activeOutage, isPaused]);

  return (
    <div className="w-80 border-l border-white/5 bg-[#0a0a0f] flex flex-col hidden xl:flex relative z-10 shadow-2xl shrink-0">
      
      {/* Header Panel */}
      <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/5 backdrop-blur-md">
        <div className="flex items-center space-x-2">
          <Terminal size={14} className="text-brand-accent animate-pulse" />
          <h2 className="text-[10px] font-bold text-white tracking-widest uppercase">Live Log Stream</h2>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => setIsPaused(!isPaused)}
            className="text-brand-muted hover:text-white transition-colors flex items-center justify-center cursor-pointer"
            title={isPaused ? "Resume logging" : "Pause logging"}
          >
            {isPaused ? <Play size={12} /> : <Pause size={12} />}
          </button>
          <div className="flex items-center space-x-1.5">
            <span className="relative flex h-2 w-2">
              {!isPaused && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-success opacity-75"></span>}
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isPaused ? 'bg-brand-muted' : 'bg-brand-success'}`}></span>
            </span>
            <span className="text-[9px] text-brand-muted font-mono uppercase">{isPaused ? 'Paused' : 'Tailing'}</span>
          </div>
        </div>
      </div>

      {/* Log Console Container */}
      <div ref={scrollRef} className="flex-1 p-4 font-mono text-[10px] overflow-y-auto scrollbar-hide space-y-1.5 bg-[#030305]">
        {logs.map((log) => {
          let textClass = "text-brand-muted/70";
          if (log.type === "warn") {
            textClass = "text-brand-warning/90 bg-brand-warning/5 px-1 py-0.5 rounded";
          } else if (log.type === "error") {
            textClass = "text-brand-danger font-bold bg-brand-danger/10 px-1.5 py-0.5 rounded border border-brand-danger/10 shadow-[0_0_10px_rgba(239,68,68,0.1)]";
          }
          return (
            <div key={log.id} className={`${textClass} break-words leading-relaxed`}>
              {log.text}
            </div>
          );
        })}
      </div>

      {/* Chaos Ingestion Controller */}
      <div className="p-4 border-t border-white/5 bg-brand-surface/80 backdrop-blur-md relative overflow-hidden">
        {activeOutage && (
          <div className="absolute inset-0 bg-gradient-to-r from-brand-danger/0 via-brand-danger/10 to-brand-danger/0 opacity-50 animate-pulse pointer-events-none"></div>
        )}
        
        <button
          onClick={() => onInjectChaos("redis_timeout")}
          disabled={isResolving || activeOutage !== null}
          className="w-full relative group py-2.5 px-4 bg-brand-danger/10 hover:bg-brand-danger/20 border border-brand-danger/30 rounded-lg flex items-center justify-center space-x-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isResolving ? (
            <>
              <ShieldCheck size={14} className="text-brand-success animate-spin" />
              <span className="text-xs font-bold text-brand-success uppercase tracking-widest">Self-Healing Active...</span>
            </>
          ) : activeOutage ? (
            <>
              <AlertTriangle size={14} className="text-brand-danger animate-bounce" />
              <span className="text-xs font-bold text-brand-danger uppercase tracking-widest">Outage Running...</span>
            </>
          ) : (
            <>
              <AlertTriangle size={14} className="text-brand-danger group-hover:animate-ping" />
              <span className="text-xs font-bold text-brand-danger uppercase tracking-widest">Inject Outage Chaos</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import { Activity, ShieldAlert, Sparkles, Terminal } from "lucide-react";
import { Message, Incident } from "@/types";
import MemoryBank from "./MemoryBank";
import ChatArea from "./ChatArea";
import InputArea from "./InputArea";
import LogStreamer from "./LogStreamer";
import InteractiveTopology, { NodeStatus } from "./InteractiveTopology";
import SRECharts from "./SRECharts";

export default function SREDashboard() {
  // State for logs/conversations
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "agent",
      content: "Aura SRE Agent initialized.\nConnected to Hindsight Vector Memory Bank and Cascadeflow Runtime.\nSelf-healing system monitoring active. Paste logs or select an outage from the Chaos Lab to begin.",
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isResolving, setIsResolving] = useState(false);

  // Advanced Chaos States
  const [activeOutage, setActiveOutage] = useState<string | null>(null);
  const [selfHealing, setSelfHealing] = useState<boolean>(true); // Default to ON for max wow factor

  // Real-time live metrics
  const [latency, setLatency] = useState(32);
  const [cpu, setCpu] = useState(12);
  const [errorRate, setErrorRate] = useState(0.1);

  // Network Topology Statuses
  const [networkStatus, setNetworkStatus] = useState({
    gateway: "healthy" as NodeStatus,
    auth: "healthy" as NodeStatus,
    redis: "healthy" as NodeStatus,
    checkout: "healthy" as NodeStatus,
    db: "healthy" as NodeStatus,
  });

  // Hindsight Database stored incidents
  const [incidents] = useState<Incident[]>([
    { 
      id: "INC-204", 
      date: "Last Month", 
      issue: "Redis Cache out of memory timeout in eu-west-1", 
      resolution: "aws elasticache reboot-cache-cluster --cache-cluster-id prod-redis-eu-west-1", 
      active: false 
    },
    { 
      id: "INC-112", 
      date: "2 Weeks Ago", 
      issue: "Postgres database pool exhaustion under heavy load", 
      resolution: "pg_ctl restart -D /var/lib/postgresql/data -m fast && psql -c \"ALTER SYSTEM SET max_connections = 1000; SELECT pg_reload_conf();\"", 
      active: false 
    },
    { 
      id: "INC-097", 
      date: "3 Weeks Ago", 
      issue: "DDoS traffic flood targeting checkout routes causing crash", 
      resolution: "aws waf update-ip-set --name BlocklistIPs --scope REGIONAL --id ddos-blocklist --updates \"[{\\\"Action\\\":\\\"INSERT\\\",\\\"IPSetDescriptor\\\":{\\\"Type\\\":\\\"IPV4\\\",\\\"Value\\\":\\\"198.51.100.0/24\\\"}}]\"", 
      active: false 
    },
    { 
      id: "INC-055", 
      date: "1 Month Ago", 
      issue: "JWKS public key signature verification failures blocking requests", 
      resolution: "curl -X POST http://jwks-sync-service/reload -H \"Authorization: Bearer $(aws secretsmanager get-secret-value --secret-id jwt-keystore --query SecretString --output text)\"", 
      active: false 
    },
  ]);

  // Metrics simulation loop
  useEffect(() => {
    const interval = setInterval(() => {
      if (activeOutage === "redis_timeout") {
        setLatency((prev) => Math.min(prev + (Math.random() * 30 - 10), 480));
        setCpu((prev) => Math.min(prev + (Math.random() * 6 - 2), 79));
        setErrorRate((prev) => Math.min(prev + (Math.random() * 2 - 0.5), 18));
      } else if (activeOutage === "db_exhaustion") {
        setLatency((prev) => Math.min(prev + (Math.random() * 40 - 10), 840));
        setCpu((prev) => Math.min(prev + (Math.random() * 8 - 3), 96));
        setErrorRate((prev) => Math.min(prev + (Math.random() * 3 - 0.8), 28));
      } else if (activeOutage === "ddos_spike") {
        setLatency((prev) => Math.min(prev + (Math.random() * 25 - 8), 390));
        setCpu((prev) => Math.min(prev + (Math.random() * 10 - 4), 99));
        setErrorRate((prev) => Math.min(prev + (Math.random() * 4 - 1), 49));
      } else if (activeOutage === "auth_failure") {
        setLatency((prev) => Math.min(prev + (Math.random() * 8 - 3), 92));
        setCpu((prev) => Math.min(prev + (Math.random() * 4 - 1.5), 28));
        setErrorRate((prev) => Math.min(prev + (Math.random() * 5 - 1.2), 34));
      } else {
        // Normal state fluctuations
        setLatency((prev) => Math.max(prev + (Math.random() * 4 - 2), 28));
        setCpu((prev) => Math.max(prev + (Math.random() * 2 - 1), 10));
        setErrorRate((prev) => Math.max(prev + (Math.random() * 0.05 - 0.025), 0.05));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [activeOutage]);

  // Main incident processor
  const processIncident = async (logText: string, outageType?: string) => {
    const userMsg: Message = { id: Date.now().toString(), role: "user", content: logText };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);
    setIsResolving(true);

    try {
      const response = await fetch("/api/incident", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: logText })
      });

      const data = await response.json();
      
      const agentMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "agent",
        content: data.content,
        metadata: data.metadata
      };

      setMessages(prev => [...prev, agentMsg]);

      // If self-healing is active, trigger auto-execution of recommended script
      if (selfHealing && data.metadata?.actionableScript) {
        setMessages(prev => [...prev, {
          id: (Date.now() + 2).toString(),
          role: "agent",
          content: "🤖 [SELF-HEALING TRIGGERED] Aura AI Agent is executing the recommended recovery script in the background..."
        }]);

        setTimeout(() => {
          handleExecuteScript(data.metadata.actionableScript, true);
        }, 2200);
      }

    } catch (error) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: "agent",
        content: "Error connecting to SRE diagnostic API. Please verify the next dev server is healthy."
      }]);
      setIsResolving(false);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    processIncident(input);
  };

  // Chaos Lab Ingestion Trigger
  const handleInjectChaos = (outageType: "redis_timeout" | "db_exhaustion" | "ddos_spike" | "auth_failure") => {
    setActiveOutage(outageType);
    setIsResolving(true);

    // Update specific topology node states based on outage
    const updatedStatus = {
      gateway: "healthy" as NodeStatus,
      auth: "healthy" as NodeStatus,
      redis: "healthy" as NodeStatus,
      checkout: "healthy" as NodeStatus,
      db: "healthy" as NodeStatus,
    };

    let logText = "";
    if (outageType === "redis_timeout") {
      updatedStatus.redis = "error";
      updatedStatus.auth = "error";
      logText = "[FATAL] [REDIS_OOM] Redis Cache cluster in eu-west-1 is out of memory. Key eviction failed. Latency spiking.";
    } else if (outageType === "db_exhaustion") {
      updatedStatus.db = "error";
      updatedStatus.checkout = "error";
      logText = "[CRITICAL] [PGSQL_POOL_EXHAUSTED] Postgres DB connections reached max_connections=500. Connection pool queue timeout exceeded. API response latency spiking.";
    } else if (outageType === "ddos_spike") {
      updatedStatus.gateway = "error";
      logText = "[ALERT] [DDOS_ATTACK] Traffic anomaly detected from IP range 198.51.100.0/24. 45,000 req/sec flooding /api/v1/checkout. CPU load spiking to 99%.";
    } else if (outageType === "auth_failure") {
      updatedStatus.auth = "error";
      logText = "[ERROR] [JWT_SIG_FAIL] Cryptographic signature verification failed for incoming requests. Keystore sync error: unable to reach JWKS endpoint.";
    }

    setNetworkStatus(updatedStatus);
    processIncident(logText, outageType);
  };

  // Script Executor (Manual or Self-Healed)
  const handleExecuteScript = (script: string, wasSelfHealed = false) => {
    // Set node statuses to 'resolving' first to show transitioning colors
    setNetworkStatus(prev => {
      const resolvingStatus = { ...prev };
      Object.keys(resolvingStatus).forEach((key) => {
        const k = key as keyof typeof resolvingStatus;
        if (resolvingStatus[k] === "error") {
          resolvingStatus[k] = "resolving";
        }
      });
      return resolvingStatus;
    });

    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: "agent",
      content: `${wasSelfHealed ? "🤖 [SELF-HEALING PROGRESS]" : ""} Executed recovery console command:\n\`\`\`bash\n${script}\n\`\`\`\n\n✅ Command exited with status 0. Real-time checks confirm resolution. Nodes returning online. Incident closed.`,
    }]);

    // Animate returning to normal healthy state
    setTimeout(() => {
      setNetworkStatus({
        gateway: "healthy",
        auth: "healthy",
        redis: "healthy",
        checkout: "healthy",
        db: "healthy",
      });
      setActiveOutage(null);
      setIsResolving(false);
    }, 1500);
  };

  return (
    <div className="flex h-full w-full overflow-hidden relative">
      
      {/* Left Sidebar: Memories & Chaos Lab */}
      <MemoryBank 
        incidents={incidents} 
        activeOutage={activeOutage}
        onInjectChaos={handleInjectChaos}
        selfHealing={selfHealing}
        setSelfHealing={setSelfHealing}
        isResolving={isResolving}
      />

      {/* Center SRE Panel */}
      <div className="flex-1 flex flex-col relative z-10 border-r border-white/5 min-w-0 h-full overflow-hidden">
        
        {/* Top Navigation Bar */}
        <div className="h-14 border-b border-white/5 bg-brand-surface/60 backdrop-blur-md flex items-center px-6 justify-between shrink-0">
          <div className="flex items-center space-x-3 text-xs font-mono">
            <div className="p-1.5 rounded bg-brand-primary/20 text-brand-primary">
              <Activity size={14} className="animate-pulse" />
            </div>
            <div>
              <span className="text-white block font-sans font-bold tracking-wide">Cascadeflow AI Router</span>
              <span className="text-[9px] text-brand-muted font-mono leading-none">High-Frequency SRE Control</span>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono text-brand-muted">
              <ShieldAlert size={11} className="text-brand-warning"/> 
              <span>Auto Guard: {selfHealing ? "ON" : "OFF"}</span>
            </div>
            <div className="flex items-center space-x-1 px-2.5 py-1 rounded bg-brand-primary/10 border border-brand-primary/20 text-[9px] font-mono text-brand-primary animate-pulse">
              <Sparkles size={10} />
              <span>AURA v1.2</span>
            </div>
          </div>
        </div>

        {/* Real-time SVG Network Topology Map */}
        <InteractiveTopology 
          networkStatus={networkStatus} 
          activeOutage={activeOutage} 
        />

        {/* Real-time Glowing Canvas Charts */}
        <SRECharts 
          latency={latency} 
          cpu={cpu} 
          errorRate={errorRate} 
          isResolving={isResolving} 
        />

        {/* Diagnostic AI Chat Terminal */}
        <ChatArea 
          messages={messages} 
          isTyping={isTyping} 
          onExecuteScript={(script) => handleExecuteScript(script, false)} 
        />
        
        {/* Input Control Block */}
        <InputArea 
          input={input} 
          setInput={setInput} 
          onSubmit={handleSubmit} 
          isTyping={isTyping} 
        />
      </div>

      {/* Right Sidebar: Ingestion Logs */}
      <LogStreamer 
        onAnomalyDetected={(log) => processIncident(log)} 
        isResolving={isResolving} 
        activeOutage={activeOutage}
        onInjectChaos={handleInjectChaos}
      />
    </div>
  );
}

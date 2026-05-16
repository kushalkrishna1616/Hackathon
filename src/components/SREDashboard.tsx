"use client";

import React, { useState } from "react";
import { Activity, ShieldAlert } from "lucide-react";
import { Message, Incident } from "@/types";
import MemoryBank from "./MemoryBank";
import ChatArea from "./ChatArea";
import InputArea from "./InputArea";
import MetricsPanel from "./MetricsPanel";

export default function SREDashboard() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "agent",
      content: "Aura SRE Agent initialized.\nConnected to Hindsight Memory Bank and Cascadeflow Runtime.\nReady for log ingestion. Paste logs or describe the incident to begin diagnostics.",
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isResolving, setIsResolving] = useState(false);

  // Mock initial incidents for the UI
  const [incidents, setIncidents] = useState<Incident[]>([
    { id: "INC-204", date: "Last Month", issue: "Database connection timeout in eu-west-1", resolution: "Restarted Redis cluster and scaled up instances.", active: false },
    { id: "INC-188", date: "2 Months Ago", issue: "High API latency on checkout service", resolution: "Reverted PR #442 which introduced unindexed query.", active: false },
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: "user", content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);
    setIsResolving(true); // Spike metrics

    try {
      const response = await fetch("/api/incident", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg.content })
      });

      const data = await response.json();
      
      const agentMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "agent",
        content: data.content,
        metadata: data.metadata
      };

      setMessages(prev => [...prev, agentMsg]);
      
      if (data.metadata?.memoriesRetrieved > 0 || userMsg.content.toLowerCase().includes("database") || userMsg.content.toLowerCase().includes("timeout")) {
        setIncidents(prev => prev.map(inc => inc.id === "INC-204" ? { ...inc, active: true } : { ...inc, active: false }));
      } else {
        setIncidents(prev => prev.map(inc => ({ ...inc, active: false })));
      }

    } catch (error) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: "agent",
        content: "Error connecting to the backend. Please ensure the server is running and /api/incident is reachable."
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleExecuteScript = (script: string) => {
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: "agent",
      content: `Executing script: \`${script}\`\n\n✅ Execution successful. System metrics returning to normal. Incident closed.`,
    }]);
    setIsResolving(false); // Drop metrics
    setIncidents(prev => prev.map(inc => ({ ...inc, active: false }))); // Remove active highlight
  };

  return (
    <div className="flex h-full w-full overflow-hidden relative">
      <MemoryBank incidents={incidents} />

      {/* Center Panel */}
      <div className="flex-1 flex flex-col relative z-10">
        
        {/* Top Bar */}
        <div className="h-14 border-b border-white/5 bg-brand-surface/60 backdrop-blur-md flex items-center px-6 justify-between">
          <div className="flex items-center space-x-3 text-xs font-mono">
            <div className="p-1.5 rounded bg-brand-success/20 text-brand-success">
              <Activity size={14} />
            </div>
            <div>
              <span className="text-white block font-sans font-semibold">Cascadeflow Router</span>
              <span className="text-[10px] text-brand-muted">Dynamic Execution Layer</span>
            </div>
          </div>
          <div className="flex items-center space-x-6 text-xs font-mono">
            <MetricsPanel isResolving={isResolving} />
            <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-brand-muted">
              <ShieldAlert size={12} className="text-brand-warning"/> 
              <span>Budget Guard: ON</span>
            </div>
          </div>
        </div>

        <ChatArea messages={messages} isTyping={isTyping} onExecuteScript={handleExecuteScript} />
        <InputArea input={input} setInput={setInput} onSubmit={handleSubmit} isTyping={isTyping} />
      </div>
    </div>
  );
}

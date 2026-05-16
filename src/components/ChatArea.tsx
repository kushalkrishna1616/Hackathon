"use client";

import React, { useRef, useEffect } from "react";
import { Terminal, Cpu, Zap, Lock, BrainCircuit, Play } from "lucide-react";
import { Message } from "@/types";

interface ChatAreaProps {
  messages: Message[];
  isTyping: boolean;
  onExecuteScript: (script: string) => void;
}

export default function ChatArea({ messages, isTyping, onExecuteScript }: ChatAreaProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 scrollbar-hide relative">
      {messages.map((msg, idx) => (
        <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-slide-in`} style={{ animationDelay: `${idx * 0.05}s` }}>
          <div className={`max-w-[85%] ${msg.role === "user" ? "" : "w-full"}`}>
            
            {msg.role === "agent" && msg.metadata && (
              <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px] font-mono">
                <div className={`px-2.5 py-1.5 rounded-md flex items-center space-x-1.5 ${msg.metadata.route === 'complex' ? 'bg-gradient-to-r from-brand-secondary/20 to-brand-primary/20 text-brand-secondary border border-brand-secondary/30' : 'bg-brand-success/10 text-brand-success border border-brand-success/20'}`}>
                  <Cpu size={12} />
                  <span className="font-semibold">{msg.metadata.modelUsed}</span>
                </div>
                <div className="px-2.5 py-1.5 rounded-md bg-white/5 border border-white/10 flex items-center space-x-1.5 text-brand-text">
                  <Zap size={12} className="text-brand-warning" />
                  <span>{msg.metadata.latency}</span>
                </div>
                <div className="px-2.5 py-1.5 rounded-md bg-white/5 border border-white/10 flex items-center space-x-1.5 text-brand-text">
                  <Lock size={12} className="text-brand-muted" />
                  <span>{msg.metadata.cost}</span>
                </div>
                {msg.metadata.memoryAccessed && (
                  <div className="px-2.5 py-1.5 rounded-md bg-brand-primary/10 border border-brand-primary/30 flex items-center space-x-1.5 text-brand-primary shadow-[0_0_10px_rgba(59,130,246,0.2)]">
                    <BrainCircuit size={12} />
                    <span className="font-bold">Hindsight: {msg.metadata.memoriesRetrieved} memories retrieved</span>
                  </div>
                )}
              </div>
            )}

            <div className={`p-5 rounded-2xl text-sm leading-relaxed ${
              msg.role === "user" 
                ? "bg-white/10 border border-white/20 text-white shadow-lg backdrop-blur-md" 
                : "glass-panel"
            }`}>
              {msg.role === "agent" ? (
                <div className="flex flex-col space-y-4">
                  <div className="flex items-start space-x-4">
                    <div className="mt-0.5 p-1.5 rounded-lg bg-gradient-to-br from-brand-primary to-brand-secondary text-white shadow-lg">
                      <Terminal size={14} />
                    </div>
                    <div className="whitespace-pre-wrap font-mono text-[13px] text-brand-text/90 tracking-tight leading-[1.6]">
                      {msg.content}
                    </div>
                  </div>
                  
                  {/* Actionable Script Button */}
                  {msg.metadata?.actionableScript && (
                    <div className="ml-10 p-3 rounded-lg bg-[#0d1117] border border-white/10 flex items-center justify-between mt-2">
                      <code className="text-brand-success font-mono text-xs">{msg.metadata.actionableScript}</code>
                      <button 
                        onClick={() => onExecuteScript(msg.metadata!.actionableScript!)}
                        className="flex items-center space-x-1 px-3 py-1.5 bg-brand-primary/20 hover:bg-brand-primary/40 text-brand-primary rounded text-xs transition-colors"
                      >
                        <Play size={12} />
                        <span>Execute Fix</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="whitespace-pre-wrap font-mono text-[13px]">{msg.content}</div>
              )}
            </div>
          </div>
        </div>
      ))}
      
      {isTyping && (
        <div className="flex justify-start animate-slide-in">
          <div className="glass-panel p-4 rounded-2xl flex items-center space-x-3">
             <div className="p-1.5 rounded-lg bg-gradient-to-br from-brand-primary to-brand-secondary text-white">
              <Terminal size={14} />
            </div>
            <div className="flex space-x-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-bounce"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-brand-accent animate-bounce" style={{ animationDelay: '0.15s'}}></div>
              <div className="w-1.5 h-1.5 rounded-full bg-brand-secondary animate-bounce" style={{ animationDelay: '0.3s'}}></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

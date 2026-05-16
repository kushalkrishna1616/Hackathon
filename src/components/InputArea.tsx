"use client";

import React, { useState, useRef } from "react";
import { Send, ChevronRight, UploadCloud, FileJson } from "lucide-react";

interface InputAreaProps {
  input: string;
  setInput: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  isTyping: boolean;
}

export default function InputArea({ input, setInput, onSubmit, isTyping }: InputAreaProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      // Append the uploaded log content to the input box or just set it
      setInput((prev) => prev + (prev ? "\n\n" : "") + `[Uploaded Log: ${file.name}]\n${text.substring(0, 500)}${text.length > 500 ? '...' : ''}`);
    };
    reader.readAsText(file);
  };

  return (
    <div className="p-6 bg-brand-surface/80 backdrop-blur-xl border-t border-white/10 z-20 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
      <form 
        onSubmit={onSubmit} 
        className={`relative max-w-5xl mx-auto rounded-xl transition-all duration-300 ${isDragging ? 'ring-2 ring-brand-primary bg-brand-primary/10' : 'glow-border'}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="absolute left-4 top-4 text-brand-primary">
          <ChevronRight size={22} />
        </div>
        
        {isDragging && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-brand-bg/90 backdrop-blur-sm rounded-xl border-2 border-dashed border-brand-primary">
            <div className="flex flex-col items-center text-brand-primary animate-pulse">
              <UploadCloud size={32} className="mb-2" />
              <span className="font-mono text-sm">Drop log files here</span>
            </div>
          </div>
        )}

        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste error logs, traces, or describe the incident... (Or drag & drop .log files)"
          className="w-full bg-brand-bg/80 backdrop-blur-md border border-white/10 rounded-xl py-4 pl-12 pr-14 text-white font-mono text-[13px] focus:outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary transition-all resize-none scrollbar-hide shadow-inner"
          rows={3}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              onSubmit(e);
            }
          }}
        />
        
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={(e) => e.target.files && handleFile(e.target.files[0])} 
          className="hidden" 
          accept=".log,.txt,.json" 
        />
        
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="absolute right-14 bottom-3 p-2 text-brand-muted hover:text-white transition-colors"
          title="Upload Log File"
        >
          <FileJson size={18} />
        </button>

        <button
          type="submit"
          disabled={!input.trim() || isTyping}
          className="absolute right-3 bottom-3 p-2.5 bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-brand-accent hover:to-brand-primary text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-brand-primary/50"
        >
          <Send size={16} />
        </button>
      </form>
      <div className="text-center mt-3 text-[10px] text-brand-muted font-mono flex items-center justify-center space-x-2">
        <span>Powered by Cascadeflow & Hindsight</span>
        <span className="text-white/20">•</span>
        <span>Drag & Drop enabled for raw logs</span>
      </div>
    </div>
  );
}

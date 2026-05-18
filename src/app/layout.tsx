import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Aura AI | Next-Gen Incident Response",
  description: "Enterprise AI Incident Response powered by Hindsight & Cascadeflow",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${jetbrainsMono.variable} antialiased h-screen overflow-hidden text-brand-text flex flex-col`}>
        <div className="fixed inset-0 z-[-1] bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02]"></div>
        <header className="border-b border-white/5 bg-brand-surface/50 backdrop-blur-xl px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.3)] animate-float">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-white"><path d="m12 14 9-5-9-5-9 5 9 5z"/><path d="m12 14 9-5-9-5-9 5 9 5z"/><path d="m12 14 9-5-9-5-9 5 9 5z"/><path d="m12 21 9-5-9-5-9 5 9 5z"/></svg>
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-white">Aura <span className="text-gradient">AI</span></h1>
              <p className="text-[10px] text-brand-muted uppercase tracking-widest font-mono font-semibold">Incident Response</p>
            </div>
          </div>
          <div className="flex items-center space-x-6 text-sm font-mono">
            <div className="flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-success/10 border border-brand-success/20">
              <span className="w-2 h-2 rounded-full bg-brand-success animate-pulse"></span>
              <span className="text-brand-success font-medium text-xs">System Online</span>
            </div>
            <div className="hidden md:flex items-center space-x-2 px-3 py-1 rounded-full bg-white/5 border border-white/10">
              <span className="text-brand-muted text-xs">v2.0.1</span>
            </div>
          </div>
        </header>
        <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {children}
        </main>
      </body>
    </html>
  );
}

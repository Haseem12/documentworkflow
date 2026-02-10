'use client';

import { useState } from "react";
import { ImageScribeApp } from "@/components/ImageScribeApp";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, ShieldCheck, Zap } from "lucide-react";

export default function Home() {
  const [showApp, setShowApp] = useState(false);

  if (showApp) {
    return (
      <div className="flex min-h-screen flex-col bg-black text-white dark">
        <Header onReset={() => setShowApp(false)} />
        <div className="flex-grow w-full max-w-7xl mx-auto flex flex-col h-[calc(100vh-64px)] overflow-hidden">
          <ImageScribeApp />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-black font-body">
      <Header />
      
      <main className="flex-grow flex flex-col items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-4xl space-y-8 text-center fade-in">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/5 border border-black/10 text-[11px] font-bold uppercase tracking-widest text-black/60">
            <Zap className="w-3.5 h-3.5 fill-black" />
            Next-Gen Document Intelligence
          </div>
          
          <h1 className="text-5xl md:text-8xl font-black tracking-tighter leading-[0.9] text-black italic uppercase">
            Accelerate your <br />
            <span className="not-italic text-black/20">Document Workflow.</span>
          </h1>
          
          <p className="text-lg md:text-xl text-black/60 font-medium max-w-2xl mx-auto">
            Precision OCR meets professional AI formatting. Turn complex documents into actionable structured text in seconds.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Button 
              size="lg" 
              onClick={() => setShowApp(true)}
              className="h-16 px-10 rounded-2xl bg-black text-white hover:bg-black/90 text-lg font-bold uppercase tracking-tighter group transition-all"
            >
              Get Started
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <div className="flex items-center gap-6 px-4">
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest opacity-40">
                <ShieldCheck className="w-4 h-4" />
                Enterprise Secure
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest opacity-40">
                <Sparkles className="w-4 h-4" />
                AI Powered
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full py-8 px-12 border-t flex flex-col md:flex-row items-center justify-between gap-4 text-black/40">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em]">
          © {new Date().getFullYear()} ImageScribe Enterprise
        </p>
        <div className="flex gap-8 text-[11px] font-black uppercase tracking-widest">
          <span className="hover:text-black cursor-pointer transition-colors">Documentation</span>
          <span className="hover:text-black cursor-pointer transition-colors">Privacy</span>
          <span className="hover:text-black cursor-pointer transition-colors">Support</span>
        </div>
      </footer>
    </div>
  );
}
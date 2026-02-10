'use client';

import { FileText, Shield, User, HelpCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  onReset?: () => void;
}

export function Header({ onReset }: HeaderProps) {
  return (
    <header className="w-full h-16 border-b border-border bg-background/50 backdrop-blur-xl sticky top-0 z-50 px-6 flex items-center justify-between transition-colors">
      <div className="flex items-center gap-4">
        {onReset && (
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onReset}
            className="h-9 w-9 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
        )}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-foreground flex items-center justify-center rounded-lg">
            <FileText className="w-5 h-5 text-background" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-black uppercase tracking-tighter leading-none">
              ImageScribe
            </span>
            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-1">
              Enterprise Extraction
            </span>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-secondary rounded-full">
          <Shield className="w-3 h-3 text-foreground" />
          <span className="text-[10px] font-black uppercase tracking-widest">Pro Workspace</span>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <HelpCircle className="w-5 h-5" />
          </Button>
          <Button variant="outline" size="sm" className="hidden sm:flex gap-2 font-bold uppercase tracking-tighter rounded-xl border-border">
            <User className="w-4 h-4" />
            My Account
          </Button>
        </div>
      </div>
    </header>
  );
}
import { FileText, Shield, HelpCircle, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function Header() {
  return (
    <header className="w-full h-16 border-b bg-white/95 backdrop-blur-sm sticky top-0 z-50 px-4 md:px-8 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-primary rounded-xl text-primary-foreground shadow-sm">
          <FileText className="w-5 h-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-lg font-bold tracking-tight text-primary font-headline leading-none">
            ImageScribe
          </span>
          <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider mt-0.5">
            Enterprise Extraction
          </span>
        </div>
      </div>
      
      <div className="flex items-center gap-2 md:gap-4">
        <div className="hidden md:flex items-center gap-1 px-3 py-1 bg-secondary rounded-full mr-4">
          <Shield className="w-3 h-3 text-primary" />
          <span className="text-[11px] font-semibold text-primary">Pro Workspace</span>
        </div>
        
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary">
          <HelpCircle className="w-5 h-5" />
        </Button>
        <Button variant="outline" size="sm" className="hidden sm:flex gap-2 border-primary/20 hover:bg-primary/5">
          <User className="w-4 h-4" />
          <span>My Account</span>
        </Button>
      </div>
    </header>
  );
}
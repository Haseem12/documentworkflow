
import { FileText, Github } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header() {
  return (
    <header className="w-full h-16 border-b bg-white/80 backdrop-blur-md sticky top-0 z-50 px-6 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="p-1.5 bg-primary rounded-lg text-primary-foreground">
          <FileText className="w-6 h-6" />
        </div>
        <span className="text-xl font-bold tracking-tight text-primary font-headline">
          ImageScribe
        </span>
      </div>
      
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" className="hidden sm:flex">
          How it works
        </Button>
        <Button variant="outline" size="sm" className="gap-2">
          <Github className="w-4 h-4" />
          <span className="hidden sm:inline">Support</span>
        </Button>
      </div>
    </header>
  );
}

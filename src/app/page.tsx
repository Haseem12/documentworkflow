import { ImageScribeApp } from "@/components/ImageScribeApp";
import { Header } from "@/components/Header";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background selection:bg-primary/10 selection:text-primary">
      <Header />
      
      <div className="flex-grow w-full max-w-[1600px] mx-auto p-4 md:p-8 flex flex-col">
        <div className="mb-8 md:mb-10 fade-in">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider mb-4">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Next-Gen Document Intelligence
          </div>
          <h1 className="text-3xl md:text-5xl font-bold font-headline text-foreground tracking-tight mb-3">
            Accelerate your <span className="text-primary italic">Document Workflow.</span>
          </h1>
          <p className="text-sm md:text-base text-muted-foreground max-w-xl">
            Precision OCR meet professional AI formatting. Turn complex documents into actionable structured text in seconds.
          </p>
        </div>
        
        <ImageScribeApp />
      </div>

      <footer className="w-full py-6 px-8 border-t bg-white/50 backdrop-blur-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <p className="text-[11px] font-semibold text-muted-foreground/60 uppercase tracking-widest">
            © {new Date().getFullYear()} ImageScribe Enterprise
          </p>
          <div className="flex items-center gap-4 text-[11px] font-bold text-muted-foreground hover:text-primary cursor-pointer transition-colors">
            <span>Status</span>
            <span>API</span>
            <span>Privacy</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
          <span className="text-[10px] font-bold text-muted-foreground uppercase">All Systems Operational</span>
        </div>
      </footer>
    </div>
  );
}
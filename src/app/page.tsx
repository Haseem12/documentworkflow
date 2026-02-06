import { ImageScribeApp } from "@/components/ImageScribeApp";
import { Header } from "@/components/Header";
import { AccessCodeGenerator } from "@/components/AccessCodeGenerator";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center">
      <Header />
      <div className="w-full max-w-5xl px-4 py-12 md:py-20 flex flex-col items-center">
        <div className="text-center mb-12 space-y-4 fade-in">
          <h1 className="text-4xl md:text-6xl font-bold font-headline text-primary tracking-tight">
            Transcribe with <span className="text-accent">Precision</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            ImageScribe uses powerful OCR and AI formatting to turn your images, documents, and snapshots into clean, actionable text.
          </p>
        </div>
        
        {/* Helper for development/demo purposes to generate codes */}
        <AccessCodeGenerator />
        
        <ImageScribeApp />
      </div>

      <footer className="w-full mt-auto py-8 border-t bg-white/50 text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} ImageScribe. All rights reserved.</p>
      </footer>
    </main>
  );
}

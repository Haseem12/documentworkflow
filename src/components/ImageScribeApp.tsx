'use client';

import { useState, useRef, useEffect } from "react";
import { createWorker } from "tesseract.js";
import { useToast } from "@/hooks/use-toast";
import { formatExtractedText } from "@/ai/flows/format-extracted-text";
import { 
  Plus, 
  Send, 
  Sparkles, 
  Copy, 
  Check, 
  Download, 
  FileText, 
  Loader2, 
  Camera,
  Search,
  History,
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import * as pdfjsLib from 'pdfjs-dist';
import { useFirestore, errorEmitter, FirestorePermissionError } from "@/firebase";
import { collection, addDoc, serverTimestamp, query, orderBy, limit, onSnapshot } from "firebase/firestore";

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  imageUrl?: string;
  isPdf?: boolean;
}

export function ImageScribeApp() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isFormatting, setIsFormatting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const firestore = useFirestore();
  const { toast } = useToast();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isProcessing, isFormatting]);

  const addMessage = (msg: Omit<Message, 'id' | 'timestamp'>) => {
    const newMsg = {
      ...msg,
      id: Math.random().toString(36).substring(7),
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newMsg]);
    return newMsg;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isPdf = file.type === "application/pdf";
    const reader = new FileReader();
    reader.onload = async (event) => {
      const dataUrl = event.target?.result as string;
      addMessage({
        type: 'user',
        content: `Uploaded ${file.name}`,
        imageUrl: dataUrl,
        isPdf
      });
      
      setIsProcessing(true);
      if (isPdf) {
        await processPdf(dataUrl);
      } else {
        await processImage(dataUrl);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const processPdf = async (pdfDataUrl: string) => {
    try {
      const loadingTask = pdfjsLib.getDocument(pdfDataUrl);
      const pdf = await loadingTask.promise;
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 2.0 });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;
      if (!context) throw new Error("Canvas fail");
      await page.render({ canvasContext: context, viewport: viewport }).promise;
      await processImage(canvas.toDataURL('image/jpeg'));
    } catch (err) {
      toast({ variant: "destructive", title: "PDF Error", description: "Failed to render PDF." });
      setIsProcessing(false);
    }
  };

  const processImage = async (imageSrc: string) => {
    try {
      const worker = await createWorker('eng');
      const ret = await worker.recognize(imageSrc);
      const text = ret.data.text;
      await worker.terminate();

      addMessage({
        type: 'assistant',
        content: text
      });

      // Persist to history
      const scanData = {
        imageUrl: imageSrc,
        extractedText: text,
        createdAt: serverTimestamp()
      };
      addDoc(collection(firestore, "scans"), scanData).catch(() => {});

    } catch (err) {
      toast({ variant: "destructive", title: "OCR Error", description: "Failed to read text." });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRefine = async (id: string, currentText: string) => {
    setIsFormatting(true);
    try {
      const result = await formatExtractedText({ text: currentText });
      setMessages(prev => prev.map(m => m.id === id ? { ...m, content: result.formattedText } : m));
      toast({ title: "Refined", description: "Document polished by AI." });
    } catch (err) {
      toast({ variant: "destructive", title: "AI Error", description: "Failed to refine." });
    } finally {
      setIsFormatting(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-black text-white selection:bg-white selection:text-black">
      {/* Sidebar - Desktop Only */}
      <div className="flex-grow flex overflow-hidden">
        <aside className="hidden lg:flex w-72 flex-col border-r border-white/10 bg-black p-4 space-y-4">
          <div className="flex items-center gap-2 px-2 text-xs font-bold uppercase tracking-widest text-white/40">
            <History className="w-3.5 h-3.5" />
            Recent extractions
          </div>
          <ScrollArea className="flex-grow">
            <div className="space-y-2">
              <div className="p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors cursor-pointer">
                <p className="text-[11px] font-bold text-white/80 line-clamp-1">Financial Report 2024</p>
                <p className="text-[9px] text-white/40 mt-1 uppercase">2 hours ago</p>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors cursor-pointer">
                <p className="text-[11px] font-bold text-white/80 line-clamp-1">Passport Scan</p>
                <p className="text-[9px] text-white/40 mt-1 uppercase">5 hours ago</p>
              </div>
            </div>
          </ScrollArea>
          <Button variant="ghost" className="justify-start gap-2 text-white/40 hover:text-white hover:bg-white/5 text-xs font-bold uppercase">
            <Trash2 className="w-4 h-4" />
            Clear Session
          </Button>
        </aside>

        {/* Chat Main Area */}
        <main className="flex-grow flex flex-col relative overflow-hidden">
          <div 
            ref={scrollRef}
            className="flex-grow overflow-y-auto p-6 space-y-8 max-w-4xl mx-auto w-full"
          >
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-0 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                <div className="w-16 h-16 rounded-3xl bg-white flex items-center justify-center mb-4">
                  <Sparkles className="w-8 h-8 text-black" />
                </div>
                <h2 className="text-3xl font-black uppercase tracking-tighter">Ready for extraction.</h2>
                <p className="text-sm text-white/40 max-w-sm">Upload a document to begin. I'll automatically extract the text and recommend professional formatting.</p>
              </div>
            )}

            {messages.map((msg) => (
              <div 
                key={msg.id} 
                className={cn(
                  "flex flex-col space-y-2 fade-in",
                  msg.type === 'user' ? "items-end" : "items-start"
                )}
              >
                <div className={cn(
                  "max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed",
                  msg.type === 'user' ? "bg-white/10 border border-white/10" : "bg-black border border-white/10 shadow-xl"
                )}>
                  {msg.imageUrl && (
                    <div className="mb-4 rounded-xl overflow-hidden border border-white/10 bg-white/5 flex items-center justify-center p-4">
                      {msg.isPdf ? (
                        <div className="flex items-center gap-3">
                          <FileText className="w-8 h-8 opacity-50" />
                          <span className="text-[10px] font-bold uppercase tracking-widest opacity-40">Document Reference</span>
                        </div>
                      ) : (
                        <img src={msg.imageUrl} className="max-h-64 rounded-lg" alt="upload" />
                      )}
                    </div>
                  )}
                  <div className={cn("font-mono whitespace-pre-wrap", msg.type === 'assistant' && "text-white/90")}>
                    {msg.content}
                  </div>
                  
                  {msg.type === 'assistant' && (
                    <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center gap-2">
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-8 gap-2 text-[10px] font-black uppercase bg-white/5 hover:bg-white/20"
                        onClick={() => copyToClipboard(msg.content, msg.id)}
                      >
                        {copiedId === msg.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedId === msg.id ? "Copied" : "Copy"}
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-8 gap-2 text-[10px] font-black uppercase bg-white/5 hover:bg-white/20"
                        onClick={() => handleRefine(msg.id, msg.content)}
                      >
                        <Sparkles className="w-3 h-3" />
                        Refine
                      </Button>
                      <Badge variant="outline" className="text-[9px] font-black border-white/20 px-2 py-0">
                        {msg.content.split(/\s+/).length} WORDS
                      </Badge>
                    </div>
                  )}
                </div>
                <span className="text-[9px] font-bold text-white/20 uppercase tracking-widest px-2">
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}

            {(isProcessing || isFormatting) && (
              <div className="flex items-start gap-4 fade-in">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center animate-pulse">
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                </div>
                <div className="flex-grow space-y-2">
                  <div className="h-4 bg-white/10 rounded w-1/2 animate-pulse" />
                  <div className="h-4 bg-white/10 rounded w-1/3 animate-pulse" />
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-6 pt-0 bg-gradient-to-t from-black via-black to-transparent">
            <div className="max-w-4xl mx-auto relative group">
              <div className="absolute -inset-0.5 bg-white/10 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition duration-1000"></div>
              <div className="relative flex items-center gap-2 p-2 bg-black border border-white/20 rounded-2xl focus-within:border-white/40 transition-colors shadow-2xl">
                <Button 
                  size="icon" 
                  variant="ghost" 
                  className="h-10 w-10 text-white/40 hover:text-white hover:bg-white/10 transition-all rounded-xl"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessing || isFormatting}
                >
                  <Plus className="w-5 h-5" />
                </Button>
                <div className="flex-grow px-2 text-sm text-white/40 font-medium">
                  {isProcessing ? "Analyzing document..." : isFormatting ? "Applying AI polish..." : "Send a document or image to transcribe..."}
                </div>
                <div className="flex items-center gap-2 pr-1">
                  <Button 
                    size="sm" 
                    className="h-9 px-4 rounded-xl bg-white text-black font-black uppercase text-[11px] tracking-widest hover:bg-white/90"
                    disabled={isProcessing || isFormatting}
                  >
                    Send
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        className="hidden" 
        accept="image/*,application/pdf" 
      />
    </div>
  );
}
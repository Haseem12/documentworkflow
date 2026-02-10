"use client";

import { useState } from "react";
import { Copy, Wand2, Check, RefreshCcw, Type, Download, Share2, MoreHorizontal, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface TextOutputProps {
  text: string;
  setText: (t: string) => void;
  isProcessing: boolean;
  isFormatting: boolean;
  onFormat: (constraints?: string) => void;
}

export function TextOutput({ text, setText, isProcessing, isFormatting, onFormat }: TextOutputProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast({
      title: "Text Copied",
      description: "Transcription has been copied to your clipboard.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([text], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `scribe-export-${new Date().getTime()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast({
      title: "Export Successful",
      description: "Document saved as plain text file.",
    });
  };

  const wordCount = text.split(/\s+/).filter(w => w.length > 0).length;

  return (
    <Card className="h-full flex flex-col border border-border overflow-hidden bg-white editor-shadow rounded-2xl">
      <CardHeader className="flex-row items-center justify-between space-y-0 px-6 py-4 border-b bg-muted/5">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-accent/10 rounded-lg">
            <Type className="w-4 h-4 text-accent-foreground" />
          </div>
          <div>
            <CardTitle className="text-sm font-bold tracking-tight">Transcription Editor</CardTitle>
            <CardDescription className="text-[10px] font-medium uppercase tracking-wider">
              {text ? 'Editing Extraction' : 'Awaiting Source'}
            </CardDescription>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {text && (
            <div className="flex items-center gap-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={handleDownload} className="h-8 w-8 hover:bg-primary/5">
                      <Download className="w-4 h-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent><p className="text-[10px]">Download TXT</p></TooltipContent>
                </Tooltip>
                
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={handleCopy}
                      className={cn("h-8 w-8", copied ? "text-green-600" : "hover:bg-primary/5")}
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent><p className="text-[10px]">Copy Text</p></TooltipContent>
                </Tooltip>

                <Separator orientation="vertical" className="h-4 mx-1" />

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/5">
                      <Share2 className="w-4 h-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent><p className="text-[10px]">Share Result</p></TooltipContent>
                </Tooltip>

                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </TooltipProvider>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex-grow p-0 relative min-h-[500px] md:min-h-[700px]">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Transcription will appear here automatically once a source is provided..."
          className="h-full w-full rounded-none border-0 resize-none p-8 font-mono text-sm leading-relaxed focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent placeholder:text-muted-foreground/40 placeholder:font-sans placeholder:text-base"
          disabled={isProcessing || isFormatting}
        />
        
        {isFormatting && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-[4px] flex items-center justify-center z-20">
            <div className="flex flex-col items-center gap-4 animate-in zoom-in-95 duration-300">
              <div className="relative">
                <RefreshCcw className="w-12 h-12 animate-spin text-primary opacity-20" />
                <Wand2 className="w-6 h-6 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
              <p className="text-xs font-bold text-primary uppercase tracking-widest">Applying AI Polish...</p>
            </div>
          </div>
        )}

        {isProcessing && !isFormatting && (
          <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] flex items-center justify-center z-10">
            <div className="bg-white/90 p-4 rounded-xl shadow-xl border border-primary/10 flex items-center gap-3">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary">Live Transcribing...</span>
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="px-6 py-4 border-t bg-muted/5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="border-border/50 text-muted-foreground font-mono text-[10px] py-0.5">
            {wordCount} WORDS
          </Badge>
          {text && (
             <Badge variant="secondary" className="bg-green-500/10 text-green-600 border-green-200 text-[10px] py-0.5">
                VERIFIED
             </Badge>
          )}
        </div>
        
        <Button 
          onClick={() => onFormat()} 
          disabled={!text || isProcessing || isFormatting}
          className="bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20 font-bold px-6 h-10 gap-2 transition-all active:scale-95 rounded-xl"
        >
          <Wand2 className="w-4 h-4" />
          Refine with AI
        </Button>
      </CardFooter>
    </Card>
  );
}

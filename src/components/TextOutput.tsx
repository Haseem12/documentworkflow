
"use client";

import { useState } from "react";
import { Copy, Wand2, Check, RefreshCcw, Type, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";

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
      title: "Copied to clipboard",
      description: "Transcription text has been copied.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([text], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `transcription-${new Date().getTime()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast({
      title: "Download Started",
      description: "Your transcription is being saved as a .txt file.",
    });
  };

  return (
    <Card className="h-full flex flex-col border-2 overflow-hidden bg-white shadow-sm">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-4">
        <div className="space-y-1">
          <CardTitle className="font-headline text-primary flex items-center gap-2">
            <Type className="w-5 h-5 text-accent" />
            Extracted Text
          </CardTitle>
          <CardDescription>
            Edit or polish your results.
          </CardDescription>
        </div>
        <div className="flex gap-2">
          {text && (
            <TooltipProvider>
              <div className="flex gap-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="icon" 
                      onClick={handleDownload}
                      className="hover:bg-primary/5"
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Download TXT</p>
                  </TooltipContent>
                </Tooltip>
                
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="icon" 
                      onClick={handleCopy}
                      className={copied ? "text-green-600 border-green-200 bg-green-50" : "hover:bg-primary/5"}
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Copy to Clipboard</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </TooltipProvider>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-grow p-0 overflow-hidden min-h-[600px] lg:min-h-[800px]">
        <div className="relative h-full flex flex-col">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Text will appear here after extraction..."
            className="flex-grow rounded-none border-0 border-t border-b resize-none p-6 font-mono text-sm leading-relaxed focus-visible:ring-0 focus-visible:ring-offset-0 bg-white"
            style={{ height: '100%' }}
            disabled={isProcessing || isFormatting}
          />
          {isFormatting && (
            <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px] flex items-center justify-center z-10">
              <div className="flex flex-col items-center gap-4 bg-white p-8 rounded-2xl shadow-2xl border border-accent/30 animate-in zoom-in-95">
                <RefreshCcw className="w-12 h-12 animate-spin text-accent" />
                <p className="font-semibold text-primary">AI is polishing your text...</p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="p-4 bg-muted/20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {text ? (
            <Badge variant="secondary" className="bg-primary/10 text-primary font-medium">
              {text.split(/\s+/).filter(w => w.length > 0).length} words
            </Badge>
          ) : (
             <span className="text-xs text-muted-foreground italic">Ready for extraction</span>
          )}
        </div>
        
        <Button 
          onClick={() => onFormat()} 
          disabled={!text || isProcessing || isFormatting}
          className="bg-accent text-accent-foreground hover:bg-accent/90 glow-amber border-0 font-bold gap-2 transition-all active:scale-95 shadow-lg"
        >
          <Wand2 className="w-4 h-4 fill-current" />
          AI Format
        </Button>
      </CardFooter>
    </Card>
  );
}

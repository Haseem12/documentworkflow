"use client";

import { useState } from "react";
import { UploadSection } from "./UploadSection";
import { TextOutput } from "./TextOutput";
import { ScanHistory } from "./ScanHistory";
import { createWorker } from "tesseract.js";
import { useToast } from "@/hooks/use-toast";
import { formatExtractedText } from "@/ai/flows/format-extracted-text";
import { Loader2, LayoutDashboard, History, FileUp, Sparkles } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  collection, 
  addDoc, 
  serverTimestamp 
} from "firebase/firestore";
import { useFirestore, errorEmitter, FirestorePermissionError } from "@/firebase";

// Import PDF.js
import * as pdfjsLib from 'pdfjs-dist';

// We need to set the worker source for PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

export function ImageScribeApp() {
  const [image, setImage] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isFormatting, setIsFormatting] = useState(false);
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleFileSelect = async (fileData: string, isPdf: boolean) => {
    setImage(fileData);
    setExtractedText("");
    
    if (isPdf) {
      await performPdfOCR(fileData);
    } else if (fileData) {
      await performOCR(fileData);
    }
  };

  const handleHistorySelection = (text: string, imageSrc: string | null) => {
    setExtractedText(text);
    setImage(imageSrc);
    toast({
      title: "Document Restored",
      description: "Previous transcription has been loaded into your workspace.",
    });
  };

  const performPdfOCR = async (pdfDataUrl: string) => {
    setIsProcessing(true);
    try {
      const loadingTask = pdfjsLib.getDocument(pdfDataUrl);
      const pdf = await loadingTask.promise;
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 2.0 });
      
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      if (!context) throw new Error("Could not create canvas context");

      await page.render({ canvasContext: context, viewport: viewport }).promise;
      await performOCR(canvas.toDataURL('image/jpeg'));
      
    } catch (error) {
      console.error("PDF Processing Error:", error);
      toast({
        variant: "destructive",
        title: "PDF Render Error",
        description: "An error occurred while preparing the PDF for transcription.",
      });
      setIsProcessing(false);
    }
  };

  const performOCR = async (imageSrc: string) => {
    setIsProcessing(true);
    try {
      const worker = await createWorker('eng');
      const ret = await worker.recognize(imageSrc);
      const text = ret.data.text;
      setExtractedText(text);
      await worker.terminate();
      
      const scanData = {
        imageUrl: imageSrc,
        extractedText: text,
        createdAt: serverTimestamp()
      };

      addDoc(collection(firestore, "scans"), scanData).catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'scans',
          operation: 'create',
          requestResourceData: scanData
        }));
      });

      toast({
        title: "Extraction Complete",
        description: "Text has been successfully captured from the source document.",
      });
    } catch (error) {
      console.error("OCR Error:", error);
      toast({
        variant: "destructive",
        title: "Transcription Failed",
        description: "We couldn't read the text. Please try a clearer image.",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFormat = async (constraints?: string) => {
    if (!extractedText) return;
    setIsFormatting(true);
    try {
      const result = await formatExtractedText({ 
        text: extractedText,
        formattingConstraints: constraints 
      });
      setExtractedText(result.formattedText);
      toast({
        title: "AI Optimization Applied",
        description: "Document typography and structure have been polished.",
      });
    } catch (error) {
      console.error("Format Error:", error);
      toast({
        variant: "destructive",
        title: "AI Processing Error",
        description: "Failed to optimize text formatting. Please try again.",
      });
    } finally {
      setIsFormatting(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col md:flex-row gap-6 md:gap-8 items-stretch fade-in">
      {/* Sidebar: Control Panel */}
      <aside className="w-full md:w-80 lg:w-96 flex flex-col gap-6">
        <Tabs defaultValue="source" className="w-full flex flex-col h-full">
          <TabsList className="grid w-full grid-cols-2 p-1 bg-muted/50 rounded-lg">
            <TabsTrigger value="source" className="flex items-center gap-2 text-xs font-semibold py-2">
              <FileUp className="w-3.5 h-3.5" />
              Upload
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2 text-xs font-semibold py-2">
              <History className="w-3.5 h-3.5" />
              History
            </TabsTrigger>
          </TabsList>

          <div className="mt-4 flex-grow">
            <TabsContent value="source" className="m-0 space-y-6">
              <UploadSection 
                onImageSelect={handleFileSelect} 
                isProcessing={isProcessing} 
                currentImage={image}
              />
              
              {isProcessing && (
                <div className="flex flex-col items-center justify-center p-8 border border-primary/20 rounded-2xl bg-primary/5 space-y-3 animate-pulse">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  <p className="text-xs font-semibold text-primary uppercase tracking-wider">Analyzing Document...</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="history" className="m-0 h-full">
              <ScanHistory onSelectScan={handleHistorySelection} />
            </TabsContent>
          </div>
        </Tabs>

        {/* Quick Tips or Stats */}
        <div className="hidden md:block p-4 rounded-2xl bg-accent/10 border border-accent/20">
          <div className="flex items-center gap-2 text-accent-foreground mb-2">
            <Sparkles className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-tight">AI Advantage</span>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Use AI Format after extraction to automatically clean up tables, headers, and inconsistent spacing from your scans.
          </p>
        </div>
      </aside>

      {/* Main Workspace: Editor */}
      <main className="flex-grow min-w-0">
        <TextOutput 
          text={extractedText} 
          setText={setExtractedText}
          isProcessing={isProcessing}
          isFormatting={isFormatting}
          onFormat={handleFormat}
        />
      </main>
    </div>
  );
}
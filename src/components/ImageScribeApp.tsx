
"use client";

import { useState } from "react";
import { UploadSection } from "./UploadSection";
import { TextOutput } from "./TextOutput";
import { ScanHistory } from "./ScanHistory";
import { createWorker } from "tesseract.js";
import { useToast } from "@/hooks/use-toast";
import { formatExtractedText } from "@/ai/flows/format-extracted-text";
import { Loader2, History } from "lucide-react";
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
      title: "Scan Loaded",
      description: "Previous scan has been loaded from history.",
    });
  };

  const performPdfOCR = async (pdfDataUrl: string) => {
    setIsProcessing(true);
    try {
      // Load PDF
      const loadingTask = pdfjsLib.getDocument(pdfDataUrl);
      const pdf = await loadingTask.promise;
      
      // Get the first page
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 2.0 });
      
      // Prepare canvas
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      if (!context) throw new Error("Could not create canvas context");

      // Render PDF page to canvas
      await page.render({ canvasContext: context, viewport: viewport }).promise;
      
      // Use canvas for OCR
      await performOCR(canvas.toDataURL('image/jpeg'));
      
    } catch (error) {
      console.error("PDF Processing Error:", error);
      toast({
        variant: "destructive",
        title: "PDF Processing Failed",
        description: "Could not read the PDF document.",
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

      // Save scan to history
      addDoc(collection(firestore, "scans"), scanData).catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'scans',
          operation: 'create',
          requestResourceData: scanData
        }));
      });

      toast({
        title: "Text Extracted",
        description: "Transcription completed successfully.",
      });
    } catch (error) {
      console.error("OCR Error:", error);
      toast({
        variant: "destructive",
        title: "Extraction Failed",
        description: "Could not read text from the file.",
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
        title: "Text Reformatted",
        description: "AI has polished the text for better readability.",
      });
    } catch (error) {
      console.error("Format Error:", error);
      toast({
        variant: "destructive",
        title: "Formatting Failed",
        description: "Something went wrong while formatting the text.",
      });
    } finally {
      setIsFormatting(false);
    }
  };

  return (
    <div className="w-full space-y-8 fade-in">
      <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-1 space-y-6">
          <Tabs defaultValue="new" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="new">New Transcription</TabsTrigger>
              <TabsTrigger value="history" className="flex items-center gap-2">
                <History className="w-4 h-4" />
                History
              </TabsTrigger>
            </TabsList>
            <TabsContent value="new" className="space-y-6">
              <UploadSection 
                onImageSelect={handleFileSelect} 
                isProcessing={isProcessing} 
                currentImage={image}
              />
              
              {isProcessing && (
                <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-xl bg-white/50 space-y-4">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p className="text-muted-foreground animate-pulse">Running OCR extraction...</p>
                </div>
              )}
            </TabsContent>
            <TabsContent value="history">
              <ScanHistory onSelectScan={handleHistorySelection} />
            </TabsContent>
          </Tabs>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <TextOutput 
            text={extractedText} 
            setText={setExtractedText}
            isProcessing={isProcessing}
            isFormatting={isFormatting}
            onFormat={handleFormat}
          />
        </div>
      </div>
    </div>
  );
}

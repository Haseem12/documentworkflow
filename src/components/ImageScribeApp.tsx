"use client";

import { useState } from "react";
import { UploadSection } from "./UploadSection";
import { TextOutput } from "./TextOutput";
import { ScanHistory } from "./ScanHistory";
import { createWorker } from "tesseract.js";
import { useToast } from "@/hooks/use-toast";
import { formatExtractedText } from "@/ai/flows/format-extracted-text";
import { Loader2, Zap, History } from "lucide-react";
import { AccessCodeGate } from "./AccessCodeGate";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  doc, 
  updateDoc, 
  increment, 
  collection, 
  addDoc, 
  serverTimestamp 
} from "firebase/firestore";
import { useFirestore, errorEmitter, FirestorePermissionError } from "@/firebase";
import { Button } from "@/components/ui/button";

export function ImageScribeApp() {
  const [image, setImage] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isFormatting, setIsFormatting] = useState(false);
  const [verifiedCode, setVerifiedCode] = useState<string | null>(null);
  const [usage, setUsage] = useState<{ maxUses: number; usageCount: number } | null>(null);
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleVerified = (code: string, usageInfo: { maxUses: number; usageCount: number }) => {
    setVerifiedCode(code);
    setUsage(usageInfo);
  };

  const handleImageSelect = async (imageData: string) => {
    setImage(imageData);
    setExtractedText("");
    if (imageData) {
      await performOCR(imageData);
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

  const performOCR = async (imageSrc: string) => {
    if (!verifiedCode || !usage) return;

    if (usage.maxUses !== -1 && usage.usageCount >= usage.maxUses) {
      toast({
        variant: "destructive",
        title: "Limit Reached",
        description: "Your code has no more uses remaining.",
      });
      setVerifiedCode(null);
      return;
    }
    
    setIsProcessing(true);
    try {
      const worker = await createWorker('eng');
      const ret = await worker.recognize(imageSrc);
      const text = ret.data.text;
      setExtractedText(text);
      await worker.terminate();
      
      const codeRef = doc(firestore, "accessCodes", verifiedCode);
      const scanData = {
        codeId: verifiedCode,
        imageUrl: imageSrc,
        extractedText: text,
        createdAt: serverTimestamp()
      };

      // Background update without blocking the UI
      updateDoc(codeRef, {
        usageCount: increment(1)
      }).catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: codeRef.path,
          operation: 'update',
          requestResourceData: { usageCount: 'increment' }
        }));
      });

      addDoc(collection(firestore, "scans"), scanData).catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'scans',
          operation: 'create',
          requestResourceData: scanData
        }));
      });

      setUsage(prev => prev ? { ...prev, usageCount: prev.usageCount + 1 } : null);

      toast({
        title: "Text Extracted",
        description: "Transcription completed successfully.",
      });
    } catch (error) {
      console.error("OCR Error:", error);
      toast({
        variant: "destructive",
        title: "Extraction Failed",
        description: "Could not read text from the image.",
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

  if (!verifiedCode) {
    return <AccessCodeGate onVerified={handleVerified} />;
  }

  const remaining = usage && usage.maxUses !== -1 ? usage.maxUses - usage.usageCount : "Unlimited";

  return (
    <div className="w-full space-y-8 fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white/50 p-4 rounded-xl border border-primary/10 gap-4">
        <div className="flex flex-wrap items-center gap-4">
           <Badge variant="outline" className="px-3 py-1 gap-2 border-green-200 bg-green-50 text-green-700">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Active: {verifiedCode}
          </Badge>
          <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
            <Zap className="w-4 h-4 text-accent" />
            <span>
              Remaining: <span className="text-primary font-bold">{remaining}</span>
            </span>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setVerifiedCode(null)}>
          Switch Code
        </Button>
      </div>

      <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-6">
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
                onImageSelect={handleImageSelect} 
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
              <ScanHistory code={verifiedCode} onSelectScan={handleHistorySelection} />
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-6">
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

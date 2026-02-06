"use client";

import { useState } from "react";
import { UploadSection } from "./UploadSection";
import { TextOutput } from "./TextOutput";
import { createWorker } from "tesseract.js";
import { useToast } from "@/hooks/use-toast";
import { formatExtractedText } from "@/ai/flows/format-extracted-text";
import { Loader2, Lock, Zap } from "lucide-react";
import { AccessCodeGate } from "./AccessCodeGate";
import { Badge } from "@/components/ui/badge";
import { getFirestore, doc, updateDoc, increment, getDoc } from "firebase/firestore";

export function ImageScribeApp() {
  const [image, setImage] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isFormatting, setIsFormatting] = useState(false);
  const [verifiedCode, setVerifiedCode] = useState<string | null>(null);
  const [usage, setUsage] = useState<{ maxUses: number; usageCount: number } | null>(null);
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

  const performOCR = async (imageSrc: string) => {
    if (!verifiedCode || !usage) return;

    // Check usage locally first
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
      setExtractedText(ret.data.text);
      await worker.terminate();
      
      // Update usage in Firestore
      const db = getFirestore();
      const codeRef = doc(db, "accessCodes", verifiedCode);
      await updateDoc(codeRef, {
        usageCount: increment(1)
      });

      // Update local state
      setUsage(prev => prev ? { ...prev, usageCount: prev.usageCount + 1 } : null);

      toast({
        title: "Text Extracted",
        description: "Successfully retrieved text from the image.",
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
      <div className="flex justify-between items-center bg-white/50 p-4 rounded-xl border border-primary/10">
        <div className="flex items-center gap-4">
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

      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div className="space-y-6">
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
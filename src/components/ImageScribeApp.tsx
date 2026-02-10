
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

export function ImageScribeApp() {
  const [image, setImage] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isFormatting, setIsFormatting] = useState(false);
  const firestore = useFirestore();
  const { toast } = useToast();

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

  return (
    <div className="w-full space-y-8 fade-in">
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
              <ScanHistory onSelectScan={handleHistorySelection} />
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

"use client";

import { useState, useRef, useEffect } from "react";
import { Upload, Link as LinkIcon, ImageIcon, X, Camera, Zap, FileText, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface UploadSectionProps {
  onImageSelect: (data: string, isPdf: boolean) => void;
  isProcessing: boolean;
  currentImage: string | null;
}

export function UploadSection({ onImageSelect, isProcessing, currentImage }: UploadSectionProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [url, setUrl] = useState("");
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState("upload");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (activeTab === "camera") {
      const getCameraPermission = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
          setHasCameraPermission(true);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (error) {
          console.error('Error accessing camera:', error);
          setHasCameraPermission(false);
          toast({
            variant: 'destructive',
            title: 'Camera Access Denied',
            description: 'Please enable camera permissions in your browser settings to use this feature.',
          });
        }
      };
      getCameraPermission();
    } else {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
    }
  }, [activeTab, toast]);

  const handleFile = (file: File) => {
    if (file) {
      const isPdf = file.type === "application/pdf";
      const isImage = file.type.startsWith("image/");
      
      if (!isPdf && !isImage) {
        toast({
          variant: "destructive",
          title: "Invalid File Type",
          description: "Please upload an image or a PDF document.",
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          onImageSelect(e.target.result as string, isPdf);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onImageSelect(url.trim(), url.toLowerCase().endsWith(".pdf"));
      setShowUrlInput(false);
      setUrl("");
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        onImageSelect(dataUrl, false);
        setActiveTab("upload");
      }
    }
  };

  return (
    <Card className="overflow-hidden border border-border bg-white shadow-sm rounded-2xl">
      <CardHeader className="pb-3 px-4 pt-4">
        <CardTitle className="text-sm font-bold flex items-center gap-2 uppercase tracking-wider text-muted-foreground">
          <ImageIcon className="w-4 h-4" />
          Source Document
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 px-4 pb-4">
        {currentImage ? (
          <div className="relative group rounded-xl overflow-hidden border-2 border-primary/10 bg-muted/30 aspect-[4/3] flex items-center justify-center">
            {currentImage.startsWith("data:application/pdf") ? (
              <div className="flex flex-col items-center gap-3 text-primary">
                <FileText className="w-12 h-12" />
                <p className="text-xs font-bold uppercase tracking-widest">PDF Ready</p>
              </div>
            ) : (
              <img 
                src={currentImage} 
                alt="Source preview" 
                className="max-h-full max-w-full object-contain"
              />
            )}
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-4">
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full gap-2 border-primary/20 hover:bg-primary/5"
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessing}
              >
                <Upload className="w-4 h-4" />
                New Document
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="w-full text-destructive hover:bg-destructive/5"
                onClick={() => onImageSelect("", false)}
                disabled={isProcessing}
              >
                <X className="w-4 h-4 mr-2" />
                Discard
              </Button>
            </div>
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4 h-8">
              <TabsTrigger value="upload" className="text-[10px] uppercase font-bold">Files</TabsTrigger>
              <TabsTrigger value="camera" className="text-[10px] uppercase font-bold">Camera</TabsTrigger>
            </TabsList>

            <TabsContent value="upload">
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={cn(
                  "border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center transition-all cursor-pointer",
                  isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/10 hover:border-primary/30 hover:bg-muted/30"
                )}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-8 h-8 text-muted-foreground/40 mb-3" />
                <h3 className="font-semibold text-sm mb-1">Click to Upload</h3>
                <p className="text-[10px] text-muted-foreground uppercase font-medium">JPG, PNG, PDF up to 10MB</p>
              </div>
            </TabsContent>

            <TabsContent value="camera" className="space-y-4">
              <div className="relative rounded-xl overflow-hidden bg-black aspect-[4/3] flex items-center justify-center group">
                <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                {hasCameraPermission === false && (
                  <div className="absolute inset-0 flex items-center justify-center p-6 bg-black/90 text-center">
                    <p className="text-[11px] text-white/70 font-medium">Camera access required for live capture.</p>
                  </div>
                )}
                <div className="absolute bottom-4 inset-x-4">
                  <Button 
                    size="sm"
                    className="w-full gap-2 bg-white text-black hover:bg-white/90 shadow-xl font-bold" 
                    onClick={capturePhoto}
                    disabled={!hasCameraPermission || isProcessing}
                  >
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    Snap Document
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        )}

        {!currentImage && (
          <div className="flex flex-col gap-2 pt-2">
            {!showUrlInput ? (
              <Button 
                variant="ghost" 
                className="w-full gap-2 text-[10px] uppercase font-bold text-muted-foreground hover:text-primary" 
                onClick={() => setShowUrlInput(true)}
                disabled={isProcessing}
              >
                <Globe className="w-3 h-3" />
                Or Import via URL
              </Button>
            ) : (
              <form onSubmit={handleUrlSubmit} className="flex gap-2 animate-in slide-in-from-top-2">
                <Input
                  placeholder="https://..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  autoFocus
                  className="flex-grow h-8 text-xs bg-muted/50 border-0"
                />
                <Button type="submit" size="sm" className="h-8 px-3">
                  <LinkIcon className="w-3 h-3" />
                </Button>
                <Button type="button" variant="ghost" size="sm" className="h-8 px-2" onClick={() => setShowUrlInput(false)}>
                  <X className="w-3 h-3" />
                </Button>
              </form>
            )}
          </div>
        )}

        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept="image/*,application/pdf"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
      </CardContent>
    </Card>
  );
}
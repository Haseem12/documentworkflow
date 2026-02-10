
"use client";

import { useState, useRef, useEffect } from "react";
import { Upload, Link as LinkIcon, Image as ImageIcon, X, Camera, Zap, FileText } from "lucide-react";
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
    <Card className="overflow-hidden border-2 transition-all bg-white shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="font-headline text-primary flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-accent" />
          Source Document
        </CardTitle>
        <CardDescription>
          Upload a file (Image or PDF), capture from camera, or use a URL.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {currentImage ? (
          <div className="relative group rounded-lg overflow-hidden border bg-muted aspect-video flex items-center justify-center">
            {currentImage.startsWith("data:application/pdf") ? (
              <div className="flex flex-col items-center gap-4 text-muted-foreground">
                <FileText className="w-16 h-16" />
                <p className="text-sm font-medium">PDF Document Ready</p>
              </div>
            ) : (
              <img 
                src={currentImage} 
                alt="Uploaded source" 
                className="max-h-full max-w-full object-contain"
              />
            )}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <Button 
                variant="destructive" 
                size="sm" 
                onClick={() => onImageSelect("", false)}
                disabled={isProcessing}
              >
                <X className="w-4 h-4 mr-2" />
                Remove
              </Button>
              <Button 
                variant="secondary" 
                size="sm" 
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessing}
              >
                <Upload className="w-4 h-4 mr-2" />
                Replace
              </Button>
            </div>
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4">
              <TabsTrigger value="upload" className="gap-2">
                <Upload className="w-4 h-4" />
                Upload
              </TabsTrigger>
              <TabsTrigger value="camera" className="gap-2">
                <Camera className="w-4 h-4" />
                Camera
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upload">
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={cn(
                  "border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center text-center transition-all cursor-pointer",
                  isDragging ? "border-accent bg-accent/5" : "border-muted-foreground/20 hover:border-primary/50 hover:bg-primary/5"
                )}
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 text-primary">
                  <Upload className="w-8 h-8" />
                </div>
                <h3 className="font-medium text-lg mb-1">Click or drag files here</h3>
                <p className="text-sm text-muted-foreground mb-4">PNG, JPG, PDF up to 10MB</p>
              </div>
            </TabsContent>

            <TabsContent value="camera" className="space-y-4">
              <div className="relative rounded-xl overflow-hidden bg-black aspect-video flex items-center justify-center">
                <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                {hasCameraPermission === false && (
                  <div className="absolute inset-0 flex items-center justify-center p-6 bg-black/80">
                    <Alert variant="destructive">
                      <AlertTitle>Camera Access Required</AlertTitle>
                      <AlertDescription>
                        Please allow camera access in your browser to use this feature.
                      </AlertDescription>
                    </Alert>
                  </div>
                )}
              </div>
              <Button 
                className="w-full gap-2 bg-accent text-accent-foreground hover:bg-accent/90" 
                onClick={capturePhoto}
                disabled={!hasCameraPermission || isProcessing}
              >
                <Zap className="w-4 h-4 fill-current" />
                Snap Photo
              </Button>
            </TabsContent>
          </Tabs>
        )}

        {!currentImage && (
          <div className="flex flex-col gap-2">
            {!showUrlInput ? (
              <Button 
                variant="outline" 
                className="w-full gap-2 text-muted-foreground hover:text-primary" 
                onClick={() => setShowUrlInput(true)}
                disabled={isProcessing}
              >
                <LinkIcon className="w-4 h-4" />
                Use Document URL
              </Button>
            ) : (
              <form onSubmit={handleUrlSubmit} className="flex gap-2 animate-in slide-in-from-top-1">
                <Input
                  placeholder="https://example.com/file.pdf"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  autoFocus
                  className="flex-grow"
                />
                <Button type="submit" size="sm" className="bg-primary text-white">
                  Go
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setShowUrlInput(false)}>
                  <X className="w-4 h-4" />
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

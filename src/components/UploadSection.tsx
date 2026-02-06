
"use client";

import { useState, useRef } from "react";
import { Upload, Link as LinkIcon, Image as ImageIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface UploadSectionProps {
  onImageSelect: (data: string) => void;
  isProcessing: boolean;
  currentImage: string | null;
}

export function UploadSection({ onImageSelect, isProcessing, currentImage }: UploadSectionProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [url, setUrl] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          onImageSelect(e.target.result as string);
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
      onImageSelect(url.trim());
      setShowUrlInput(false);
      setUrl("");
    }
  };

  return (
    <Card className="overflow-hidden border-2 transition-all">
      <CardHeader>
        <CardTitle className="font-headline text-primary flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-accent" />
          Image Upload
        </CardTitle>
        <CardDescription>
          Select a file or enter a link to extract text.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {currentImage ? (
          <div className="relative group rounded-lg overflow-hidden border bg-muted aspect-video flex items-center justify-center">
            <img 
              src={currentImage} 
              alt="Uploaded source" 
              className="max-h-full max-w-full object-contain"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <Button 
                variant="destructive" 
                size="sm" 
                onClick={() => onImageSelect("")}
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
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              "border-2 border-dashed rounded-xl p-12 flex flex-col items-center justify-center text-center transition-all cursor-pointer",
              isDragging ? "border-accent bg-accent/5" : "border-muted-foreground/20 hover:border-primary/50 hover:bg-primary/5"
            )}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 text-primary">
              <Upload className="w-8 h-8" />
            </div>
            <h3 className="font-medium text-lg mb-1">Click or drag image here</h3>
            <p className="text-sm text-muted-foreground mb-4">PNG, JPG, WEBP up to 10MB</p>
          </div>
        )}

        <div className="flex flex-col gap-2">
          {!showUrlInput ? (
            <Button 
              variant="outline" 
              className="w-full gap-2" 
              onClick={() => setShowUrlInput(true)}
              disabled={isProcessing}
            >
              <LinkIcon className="w-4 h-4" />
              Upload from URL
            </Button>
          ) : (
            <form onSubmit={handleUrlSubmit} className="flex gap-2">
              <Input
                placeholder="https://example.com/image.jpg"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                autoFocus
              />
              <Button type="submit" size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90">
                Go
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowUrlInput(false)}>
                <X className="w-4 h-4" />
              </Button>
            </form>
          )}
        </div>

        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
      </CardContent>
    </Card>
  );
}

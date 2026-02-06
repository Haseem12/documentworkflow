"use client";

import { useState } from "react";
import { Plus, Copy, Check, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { getFirestore, doc, setDoc, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

export function AccessCodeGenerator() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [lastCode, setLastCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const generateCode = async () => {
    setIsGenerating(true);
    const db = getFirestore();
    
    // Generate a random code format: SCRIBE-XXXX-XXXX
    const segment1 = Math.random().toString(36).substring(2, 6).toUpperCase();
    const segment2 = Math.random().toString(36).substring(2, 6).toUpperCase();
    const newCode = `SCRIBE-${segment1}-${segment2}`;

    try {
      await setDoc(doc(db, "accessCodes", newCode), {
        code: newCode,
        isActive: true,
        createdAt: serverTimestamp(),
        description: "Standard Access Pass"
      });

      setLastCode(newCode);
      toast({
        title: "Code Generated",
        description: "New access code has been added to the database.",
      });
    } catch (error) {
      console.error("Generation Error:", error);
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: "Failed to create the code in the database.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    if (!lastCode) return;
    navigator.clipboard.writeText(lastCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({
      title: "Copied!",
      description: "Code copied to clipboard.",
    });
  };

  return (
    <Card className="w-full max-w-md mx-auto mb-12 border-dashed bg-muted/30">
      <CardHeader className="pb-4">
        <CardTitle className="text-sm font-semibold flex items-center gap-2 text-muted-foreground">
          <ShieldCheck className="w-4 h-4" />
          Admin Console
        </CardTitle>
        <CardDescription>
          Generate a valid tracking code for testing or user onboarding.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {lastCode ? (
          <div className="flex items-center gap-2 p-3 bg-white border rounded-lg font-mono text-sm justify-between fade-in">
            <span className="font-bold text-primary">{lastCode}</span>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={copyToClipboard}>
              {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            </Button>
          </div>
        ) : null}
        
        <Button 
          variant="outline" 
          className="w-full gap-2 border-primary/20 hover:border-primary/50 hover:bg-primary/5"
          onClick={generateCode}
          disabled={isGenerating}
        >
          {isGenerating ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          {lastCode ? "Generate Another Code" : "Create Initial Access Code"}
        </Button>
      </CardContent>
    </Card>
  );
}


"use client";

import { useState } from "react";
import { Plus, Copy, Check, Loader2, ShieldCheck, Zap, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { useFirestore, errorEmitter, FirestorePermissionError } from "@/firebase";
import { useToast } from "@/hooks/use-toast";

const USAGE_TIERS = [
  { label: "10 Uses", value: "10" },
  { label: "12 Uses", value: "12" },
  { label: "20 Uses", value: "20" },
  { label: "100 Uses", value: "100" },
  { label: "200 Uses", value: "200" },
  { label: "1000 Uses", value: "1000" },
  { label: "Unlimited", value: "-1" },
];

export function AccessCodeGenerator() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [lastCode, setLastCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [selectedLimit, setSelectedLimit] = useState("10");
  const [error, setError] = useState<string | null>(null);
  const firestore = useFirestore();
  const { toast } = useToast();

  const generateCode = async () => {
    setIsGenerating(true);
    setError(null);
    
    // 1. Generate the key string locally (No Firebase required for this part)
    const segment1 = Math.random().toString(36).substring(2, 6).toUpperCase();
    const segment2 = Math.random().toString(36).substring(2, 6).toUpperCase();
    const newCode = `SCRIBE-${segment1}-${segment2}`;
    const maxUses = parseInt(selectedLimit);
    
    const codeData = {
      code: newCode,
      isActive: true,
      createdAt: serverTimestamp(),
      description: `${selectedLimit === "-1" ? "Unlimited" : selectedLimit} Usage Pass`,
      maxUses: maxUses,
      usageCount: 0
    };

    // 2. Persist to Firestore so the app can verify it later
    if (!firestore || !firestore.type) {
      setError("Firebase not initialized. Check your API key.");
      setIsGenerating(false);
      return;
    }

    const docRef = doc(firestore, "accessCodes", newCode);
    
    try {
      await setDoc(docRef, codeData);
      setLastCode(newCode);
      toast({
        title: "Code Generated",
        description: `New ${maxUses === -1 ? "unlimited" : maxUses + "-use"} code added to database.`,
      });
    } catch (err: any) {
      console.error("Firestore Error:", err);
      const errorMessage = err.message || "Failed to save code to database.";
      setError(errorMessage);
      
      if (err.code === 'permission-denied') {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'create',
          requestResourceData: codeData
        }));
      }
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
    <Card className="w-full max-w-md mx-auto mb-12 border-dashed bg-muted/30 shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-sm font-semibold flex items-center gap-2 text-muted-foreground">
          <ShieldCheck className="w-4 h-4" />
          Admin Console
        </CardTitle>
        <CardDescription>
          Generate a subscription code with a usage limit.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">Usage Limit (Paid Tier)</label>
          <Select value={selectedLimit} onValueChange={setSelectedLimit}>
            <SelectTrigger className="bg-white">
              <SelectValue placeholder="Select usage limit" />
            </SelectTrigger>
            <SelectContent>
              {USAGE_TIERS.map((tier) => (
                <SelectItem key={tier.value} value={tier.value}>
                  <div className="flex items-center gap-2">
                    <Zap className="w-3 h-3 text-accent" />
                    {tier.label}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {error && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-2 text-xs text-destructive animate-in fade-in slide-in-from-top-1">
            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <p className="line-clamp-2">{error}</p>
          </div>
        )}

        {lastCode ? (
          <div className="flex items-center gap-2 p-3 bg-white border rounded-lg font-mono text-sm justify-between animate-in zoom-in-95">
            <span className="font-bold text-primary">{lastCode}</span>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={copyToClipboard}>
              {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            </Button>
          </div>
        ) : null}
        
        <Button 
          className="w-full gap-2 border-primary/20 hover:border-primary/50 hover:bg-primary/5"
          onClick={generateCode}
          disabled={isGenerating}
          variant="outline"
        >
          {isGenerating ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          {lastCode ? "Generate Another" : "Create Access Code"}
        </Button>
      </CardContent>
    </Card>
  );
}

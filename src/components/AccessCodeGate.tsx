"use client";

import { useState } from "react";
import { KeyRound, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { doc, getDoc } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { useToast } from "@/hooks/use-toast";

interface AccessCodeGateProps {
  onVerified: (code: string, usageInfo: { maxUses: number; usageCount: number }) => void;
}

export function AccessCodeGate({ onVerified }: AccessCodeGateProps) {
  const [code, setCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    setIsVerifying(true);
    try {
      const codeRef = doc(firestore, "accessCodes", code.trim());
      const codeSnap = await getDoc(codeRef);

      if (codeSnap.exists()) {
        const data = codeSnap.data();
        const { isActive, maxUses, usageCount } = data;

        const isStillValid = maxUses === -1 || usageCount < maxUses;

        if (isActive && isStillValid) {
          toast({
            title: "Access Granted",
            description: "Your tracking code has been verified.",
          });
          onVerified(code.trim(), { maxUses, usageCount });
        } else {
          toast({
            variant: "destructive",
            title: "Access Denied",
            description: !isActive ? "This code is inactive." : "Usage limit reached for this code.",
          });
        }
      } else {
        toast({
          variant: "destructive",
          title: "Invalid Code",
          description: "This tracking code could not be found.",
        });
      }
    } catch (error) {
      console.error("Verification Error:", error);
      toast({
        variant: "destructive",
        title: "Verification Error",
        description: "Unable to verify the code right now.",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto border-2 border-accent/20 shadow-xl fade-in">
      <CardHeader>
        <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mb-4 text-accent">
          <KeyRound className="w-6 h-6" />
        </div>
        <CardTitle className="font-headline text-2xl">Access Required</CardTitle>
        <CardDescription>
          Enter your tracking or subscription code to unlock the transcription engine.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleVerify} className="space-y-4">
          <div className="space-y-2">
            <Input
              placeholder="e.g. SCRIBE-XXXX-XXXX"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="text-center font-mono text-lg tracking-widest h-12"
              disabled={isVerifying}
            />
          </div>
          <Button 
            type="submit" 
            className="w-full bg-primary hover:bg-primary/90 h-12 font-semibold"
            disabled={isVerifying || !code.trim()}
          >
            {isVerifying ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Verifying...
              </>
            ) : (
              "Unlock Transcription"
            )}
          </Button>
          <div className="pt-2 flex items-center gap-2 text-xs text-muted-foreground justify-center">
            <CheckCircle2 className="w-3 h-3 text-green-500" />
            <span>Secure Verification</span>
            <span className="mx-1">•</span>
            <AlertCircle className="w-3 h-3 text-amber-500" />
            <span>Case Sensitive</span>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

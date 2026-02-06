
"use client";

import { useEffect, useState, useMemo } from "react";
import { 
  getFirestore, 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  limit
} from "firebase/firestore";
import { 
  History, 
  Clock, 
  FileText, 
  ChevronRight,
  Search,
  Loader2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface Scan {
  id: string;
  extractedText: string;
  createdAt: any;
  imageUrl?: string;
}

interface ScanHistoryProps {
  code: string;
  onSelectScan: (text: string, image: string | null) => void;
}

export function ScanHistory({ code, onSelectScan }: ScanHistoryProps) {
  const [scans, setScans] = useState<Scan[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const db = useMemo(() => getFirestore(), []);

  useEffect(() => {
    if (!code) return;

    const scansRef = collection(db, "scans");
    const q = query(
      scansRef,
      where("codeId", "==", code),
      orderBy("createdAt", "desc"),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const scanData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Scan[];
      setScans(scanData);
      setLoading(false);
    }, (error) => {
      console.error("History Listener Error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [code, db]);

  const filteredScans = scans.filter(scan => 
    scan.extractedText.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Card className="h-full flex flex-col border-2 bg-white">
      <CardHeader className="pb-4">
        <CardTitle className="font-headline text-primary flex items-center gap-2">
          <History className="w-5 h-5 text-accent" />
          Recent Scans
        </CardTitle>
        <CardDescription>
          Access your last 20 transcriptions.
        </CardDescription>
        <div className="relative mt-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search scans..." 
            className="pl-9 h-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </CardHeader>
      <CardContent className="flex-grow p-0 overflow-hidden">
        <ScrollArea className="h-[400px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center p-8 space-y-2">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Loading history...</p>
            </div>
          ) : filteredScans.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center space-y-2">
              <FileText className="w-8 h-8 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">
                {searchTerm ? "No scans match your search." : "No scans yet. Start by uploading an image!"}
              </p>
            </div>
          ) : (
            <div className="divide-y border-t">
              {filteredScans.map((scan) => (
                <button
                  key={scan.id}
                  onClick={() => onSelectScan(scan.extractedText, scan.imageUrl || null)}
                  className="w-full text-left p-4 hover:bg-muted/50 transition-colors flex items-start gap-3 group"
                >
                  <div className="w-10 h-10 rounded bg-muted flex items-center justify-center flex-shrink-0 overflow-hidden border">
                    {scan.imageUrl ? (
                      <img src={scan.imageUrl} alt="preview" className="w-full h-full object-cover" />
                    ) : (
                      <FileText className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-grow overflow-hidden">
                    <p className="text-sm font-medium line-clamp-1 group-hover:text-primary transition-colors">
                      {scan.extractedText || "Empty scan"}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1 text-[10px] text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {scan.createdAt?.toDate ? format(scan.createdAt.toDate(), "MMM d, h:mm a") : "Just now"}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground/40 self-center" />
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

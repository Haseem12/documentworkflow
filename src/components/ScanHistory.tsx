"use client";

import { useEffect, useState } from "react";
import { 
  collection, 
  query, 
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
  Loader2,
  Calendar
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";
import { useFirestore } from "@/firebase";

interface Scan {
  id: string;
  extractedText: string;
  createdAt: any;
  imageUrl?: string;
}

interface ScanHistoryProps {
  onSelectScan: (text: string, image: string | null) => void;
}

export function ScanHistory({ onSelectScan }: ScanHistoryProps) {
  const [scans, setScans] = useState<Scan[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const firestore = useFirestore();

  useEffect(() => {
    const scansRef = collection(firestore, "scans");
    const q = query(
      scansRef,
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
  }, [firestore]);

  const filteredScans = scans.filter(scan => 
    (scan.extractedText || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Card className="h-full flex flex-col border border-border bg-white shadow-sm rounded-2xl overflow-hidden">
      <CardHeader className="pb-4 pt-4 px-4 bg-muted/5">
        <div className="flex items-center justify-between mb-4">
          <CardTitle className="text-sm font-bold flex items-center gap-2 uppercase tracking-wider text-muted-foreground">
            <History className="w-4 h-4 text-primary" />
            Workspace History
          </CardTitle>
          <Badge variant="outline" className="text-[9px] px-1.5 py-0">LAST 20</Badge>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/50" />
          <Input 
            placeholder="Search transcriptions..." 
            className="pl-9 h-9 text-xs bg-muted/30 border-0 focus-visible:ring-1"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </CardHeader>
      <CardContent className="flex-grow p-0 overflow-hidden">
        <ScrollArea className="h-[450px] md:h-[600px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center p-12 space-y-3">
              <Loader2 className="w-5 h-5 animate-spin text-primary/40" />
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">Fetching Archives...</p>
            </div>
          ) : filteredScans.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center space-y-4">
              <div className="p-4 bg-muted/30 rounded-full">
                <FileText className="w-8 h-8 text-muted-foreground/20" />
              </div>
              <p className="text-xs font-medium text-muted-foreground px-4">
                {searchTerm ? "No matches found for your search." : "Your transcription history is currently empty."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {filteredScans.map((scan) => (
                <button
                  key={scan.id}
                  onClick={() => onSelectScan(scan.extractedText, scan.imageUrl || null)}
                  className="w-full text-left p-4 hover:bg-primary/5 transition-all flex items-start gap-4 group border-l-2 border-l-transparent hover:border-l-primary"
                >
                  <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 overflow-hidden border border-border/50 shadow-sm group-hover:scale-105 transition-transform">
                    {scan.imageUrl ? (
                      <img src={scan.imageUrl} alt="doc preview" className="w-full h-full object-cover" />
                    ) : (
                      <FileText className="w-6 h-6 text-muted-foreground/40" />
                    )}
                  </div>
                  <div className="flex-grow min-w-0">
                    <p className="text-xs font-bold truncate group-hover:text-primary transition-colors pr-4 mb-1">
                      {scan.extractedText || "Blank Document"}
                    </p>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 text-[9px] font-bold text-muted-foreground/60 uppercase">
                        <Calendar className="w-2.5 h-2.5" />
                        {scan.createdAt?.toDate ? format(scan.createdAt.toDate(), "MMM dd") : "Today"}
                      </div>
                      <div className="flex items-center gap-1 text-[9px] font-bold text-muted-foreground/60 uppercase">
                        <Clock className="w-2.5 h-2.5" />
                        {scan.createdAt?.toDate ? format(scan.createdAt.toDate(), "HH:mm") : "Recent"}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground/20 group-hover:text-primary group-hover:translate-x-1 transition-all self-center" />
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function Badge({ children, className, variant }: { children: React.ReactNode, className?: string, variant?: string }) {
  return (
    <span className={cn(
      "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
      variant === "outline" ? "bg-muted/50 text-muted-foreground ring-border/50" : "bg-primary/10 text-primary ring-primary/20",
      className
    )}>
      {children}
    </span>
  );
}
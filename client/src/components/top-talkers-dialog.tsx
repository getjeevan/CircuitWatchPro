import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart3, Loader2, Globe, ArrowUpDown } from "lucide-react";
import * as api from "@/lib/api";

interface TopTalkersDialogProps {
  circuitId: string;
  circuitName: string;
  deviceType: string;
}

function formatTraffic(kb: number): string {
  if (kb >= 1048576) return (kb / 1048576).toFixed(2) + " GB";
  if (kb >= 1024) return (kb / 1024).toFixed(1) + " MB";
  return kb + " KB";
}

export default function TopTalkersDialog({ circuitId, circuitName, deviceType }: TopTalkersDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timespan, setTimespan] = useState("86400");
  const [data, setData] = useState<Awaited<ReturnType<typeof api.fetchTopTalkers>> | null>(null);

  const isMeraki = deviceType === "Meraki MX";

  const fetchData = async (ts: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.fetchTopTalkers(circuitId, parseInt(ts));
      setData(result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = (open: boolean) => {
    setIsOpen(open);
    if (open && !data) {
      fetchData(timespan);
    }
  };

  const handleTimespanChange = (val: string) => {
    setTimespan(val);
    fetchData(val);
  };

  if (!isMeraki) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5" data-testid={`btn-top-talkers-${circuitId}`}>
          <BarChart3 className="h-3.5 w-3.5" />
          Top Talkers
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            Top Talkers — {circuitName}
          </DialogTitle>
        </DialogHeader>

        <div className="flex items-center justify-between mb-3">
          <p className="text-sm text-muted-foreground">
            Traffic analysis from Meraki Dashboard API
          </p>
          <Select value={timespan} onValueChange={handleTimespanChange}>
            <SelectTrigger className="w-[140px] h-8 text-xs" data-testid="select-timespan">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3600">Last 1 Hour</SelectItem>
              <SelectItem value="14400">Last 4 Hours</SelectItem>
              <SelectItem value="86400">Last 24 Hours</SelectItem>
              <SelectItem value="604800">Last 7 Days</SelectItem>
              <SelectItem value="2592000">Last 30 Days</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-primary mr-2" />
              <span className="text-sm text-muted-foreground">Fetching traffic data from Meraki...</span>
            </div>
          )}

          {error && (
            <div className="bg-destructive/10 text-destructive border border-destructive/30 rounded-lg p-4 text-sm">
              {error}
            </div>
          )}

          {!loading && !error && data && data.topTalkers.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Globe className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No traffic data available for this time period.</p>
              <p className="text-xs mt-1">Ensure traffic analysis is enabled on this network in the Meraki Dashboard.</p>
            </div>
          )}

          {!loading && !error && data && data.topTalkers.length > 0 && (
            <div>
              <div className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-x-4 px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider border-b">
                <span>Application / Destination</span>
                <span className="text-right">Sent</span>
                <span className="text-right">Received</span>
                <span className="text-right">Total</span>
                <span className="text-right">Clients</span>
              </div>
              <div className="divide-y">
                {data.topTalkers.map((talker, idx) => {
                  const maxTraffic = data.topTalkers[0]?.totalTraffic || 1;
                  const barWidth = (talker.totalTraffic / maxTraffic) * 100;

                  return (
                    <div
                      key={idx}
                      className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-x-4 px-3 py-2.5 text-sm hover:bg-muted/30 transition-colors relative"
                      data-testid={`top-talker-row-${idx}`}
                    >
                      <div
                        className="absolute inset-0 bg-primary/5 rounded"
                        style={{ width: `${barWidth}%` }}
                      />
                      <div className="relative z-10 min-w-0">
                        <div className="font-medium truncate">{talker.application}</div>
                        <div className="text-xs text-muted-foreground truncate">
                          {talker.destination} &middot; {talker.protocol}:{talker.port}
                        </div>
                      </div>
                      <div className="relative z-10 text-right text-xs tabular-nums whitespace-nowrap self-center text-muted-foreground">
                        {formatTraffic(talker.sent)}
                      </div>
                      <div className="relative z-10 text-right text-xs tabular-nums whitespace-nowrap self-center text-muted-foreground">
                        {formatTraffic(talker.recv)}
                      </div>
                      <div className="relative z-10 text-right text-xs tabular-nums whitespace-nowrap self-center font-medium">
                        {formatTraffic(talker.totalTraffic)}
                      </div>
                      <div className="relative z-10 text-right text-xs tabular-nums whitespace-nowrap self-center text-muted-foreground">
                        {talker.numClients}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 px-3 py-2 text-xs text-muted-foreground border-t">
                Showing {data.topTalkers.length} of {data.totalEntries} entries &middot; Data from Meraki Traffic Analysis API
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Zap, 
  Clock, 
  BarChart3,
  MapPin,
  Cpu,
  ShieldCheck,
  Server
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import TopTalkersDialog from "./top-talkers-dialog";

interface CircuitDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  circuit: any;
}

export default function CircuitDetailsDialog({ open, onOpenChange, circuit }: CircuitDetailsDialogProps) {
  if (!circuit) return null;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Healthy": return <CheckCircle className="h-5 w-5 text-[#5CB85C]" />;
      case "Warning": return <AlertTriangle className="h-5 w-5 text-[#F0AD4E]" />;
      case "Critical": return <Activity className="h-5 w-5 text-[#D9534F]" />;
      case "Down": return <XCircle className="h-5 w-5 text-[#D9534F]" />;
      default: return null;
    }
  };

  const getHealthColor = (score: number) => {
    if (score >= 90) return "text-[#5CB85C]";
    if (score >= 70) return "text-[#F0AD4E]";
    return "text-[#D9534F]";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            {getStatusIcon(circuit.status)}
            <DialogTitle className="text-xl font-mono">{circuit.name}</DialogTitle>
          </div>
          <div className="flex gap-2 mt-2">
            <Badge variant="secondary" className="font-normal">{circuit.deviceType}</Badge>
            <Badge variant="outline" className="font-normal">{circuit.location}</Badge>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
          <div className="space-y-4">
            <div className="bg-muted/30 p-4 rounded-lg border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" /> Overall Health
                </span>
                <span className={cn("text-2xl font-bold", getHealthColor(circuit.healthScore))}>
                  {circuit.healthScore}%
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className={cn("h-full rounded-full transition-all duration-500", 
                    circuit.healthScore >= 90 ? "bg-[#5CB85C]" : 
                    circuit.healthScore >= 70 ? "bg-[#F0AD4E]" : "bg-[#D9534F]"
                  )}
                  style={{ width: `${circuit.healthScore}%` }}
                />
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Performance Metrics</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-muted/20 rounded border">
                  <span className="text-xs text-muted-foreground block mb-1">Utilization</span>
                  <span className="text-lg font-bold tabular-nums">{circuit.utilization}%</span>
                </div>
                <div className="p-3 bg-muted/20 rounded border">
                  <span className="text-xs text-muted-foreground block mb-1">Latency</span>
                  <span className="text-lg font-bold tabular-nums">{circuit.latency}ms</span>
                </div>
                <div className="p-3 bg-muted/20 rounded border">
                  <span className="text-xs text-muted-foreground block mb-1">Packet Loss</span>
                  <span className="text-lg font-bold tabular-nums text-destructive">{circuit.packetLoss}%</span>
                </div>
                <div className="p-3 bg-muted/20 rounded border">
                  <span className="text-xs text-muted-foreground block mb-1">Uplink</span>
                  <span className="text-lg font-bold uppercase">{circuit.uplink}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-3">
              <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Why is this {circuit.status}?</h4>
              <div className="space-y-2">
                {circuit.status === "Healthy" ? (
                  <div className="p-3 bg-[#5CB85C]/10 text-[#5CB85C] border border-[#5CB85C]/20 rounded-md text-sm">
                    All metrics are currently within optimal operating thresholds.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {circuit.utilization > 70 && (
                      <div className="flex items-start gap-2 p-2 bg-warning/10 text-warning border border-warning/20 rounded text-xs">
                        <Zap className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>High bandwidth utilization ({circuit.utilization}%). Traffic exceeds 70% threshold.</span>
                      </div>
                    )}
                    {circuit.latency > 50 && (
                      <div className="flex items-start gap-2 p-2 bg-destructive/10 text-destructive border border-destructive/20 rounded text-xs">
                        <Clock className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>Increased latency detected ({circuit.latency}ms). Normal range is below 50ms.</span>
                      </div>
                    )}
                    {circuit.packetLoss > 0.5 && (
                      <div className="flex items-start gap-2 p-2 bg-destructive/10 text-destructive border border-destructive/20 rounded text-xs">
                        <BarChart3 className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>Packet loss observed ({circuit.packetLoss}%). Possible congestion or line issues.</span>
                      </div>
                    )}
                    {circuit.status === "Down" && (
                      <div className="flex items-start gap-2 p-2 bg-destructive text-white rounded text-xs">
                        <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>Device is currently unreachable. Check power and ISP connectivity.</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <Separator />

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground flex items-center gap-1.5"><MapPin className="h-3 w-3" /> IP Address</span>
                <span className="font-mono">{circuit.ipAddress}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground flex items-center gap-1.5"><Server className="h-3 w-3" /> Serial Number</span>
                <span className="font-mono">{circuit.merakiSerial || circuit.snmpCommunity || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground flex items-center gap-1.5"><Cpu className="h-3 w-3" /> Bandwidth Cap</span>
                <span>{circuit.bandwidth} Mbps</span>
              </div>
            </div>

            {circuit.deviceType === "Meraki MX" && (
              <>
                <Separator />
                <div>
                  <TopTalkersDialog
                    circuitId={circuit.id}
                    circuitName={circuit.name}
                    deviceType={circuit.deviceType}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

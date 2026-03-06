import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, ArrowUpRight } from "lucide-react";

interface CircuitWithMetrics {
  id: string;
  name: string;
  location: string;
  utilization: number;
  bandwidth: number;
  status: string;
  deviceType: string;
}

interface TopUtilizedCircuitsProps {
  circuits: CircuitWithMetrics[];
}

function getUtilizationColor(util: number): string {
  if (util >= 90) return "bg-[#D9534F]";
  if (util >= 75) return "bg-[#F0AD4E]";
  return "bg-[#5CB85C]";
}

function getUtilizationTextColor(util: number): string {
  if (util >= 90) return "text-[#D9534F]";
  if (util >= 75) return "text-[#F0AD4E]";
  return "text-[#5CB85C]";
}

function getStatusBadge(status: string) {
  const colors: Record<string, string> = {
    Healthy: "bg-[#5CB85C]/10 text-[#5CB85C] border-[#5CB85C]/30",
    Warning: "bg-[#F0AD4E]/10 text-[#F0AD4E] border-[#F0AD4E]/30",
    Critical: "bg-[#D9534F]/10 text-[#D9534F] border-[#D9534F]/30",
    Down: "bg-[#D9534F]/10 text-[#D9534F] border-[#D9534F]/30",
  };
  return colors[status] || colors.Healthy;
}

export default function TopUtilizedCircuits({ circuits }: TopUtilizedCircuitsProps) {
  const top10 = [...circuits]
    .sort((a, b) => b.utilization - a.utilization)
    .slice(0, 10);

  return (
    <Card className="shadow-sm h-full border-none" data-testid="top-utilized-circuits">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Top 10 High Utilized Circuits
          </CardTitle>
          <span className="text-xs text-muted-foreground font-mono">LIVE</span>
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-3">
        {top10.length === 0 ? (
          <div className="flex items-center justify-center h-[280px] text-muted-foreground text-sm">
            No circuit data available
          </div>
        ) : (
          <div className="space-y-2 max-h-[310px] overflow-y-auto pr-1">
            {top10.map((circuit, index) => (
              <div
                key={circuit.id}
                className="flex items-center gap-3 p-2 rounded-md hover:bg-muted/50 transition-colors group"
                data-testid={`top-circuit-${circuit.id}`}
              >
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                  <span className="text-xs font-bold text-muted-foreground">{index + 1}</span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-medium truncate" data-testid={`text-circuit-name-${circuit.id}`}>
                        {circuit.name}
                      </span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${getStatusBadge(circuit.status)}`}>
                        {circuit.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <span className={`text-sm font-bold tabular-nums ${getUtilizationTextColor(circuit.utilization)}`}>
                        {circuit.utilization.toFixed(1)}%
                      </span>
                      {circuit.utilization >= 75 && (
                        <ArrowUpRight className="h-3 w-3 text-[#D9534F]" />
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${getUtilizationColor(circuit.utilization)}`}
                          style={{ width: `${Math.min(circuit.utilization, 100)}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                      {circuit.location} &middot; {circuit.bandwidth} Mbps
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

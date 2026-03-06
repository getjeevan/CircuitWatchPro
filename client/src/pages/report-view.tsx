import { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Server,
  Wifi,
  Clock,
  ShieldCheck,
  Printer,
  ArrowLeft,
} from "lucide-react";
import * as api from "@/lib/api";

function getStatusColor(status: string) {
  switch (status) {
    case "Healthy": return "#5CB85C";
    case "Warning": return "#F0AD4E";
    case "Critical": return "#D9534F";
    case "Down": return "#D9534F";
    default: return "#888";
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case "Healthy": return <CheckCircle className="h-4 w-4" style={{ color: "#5CB85C" }} />;
    case "Warning": return <AlertTriangle className="h-4 w-4" style={{ color: "#F0AD4E" }} />;
    case "Critical": return <Activity className="h-4 w-4" style={{ color: "#D9534F" }} />;
    case "Down": return <XCircle className="h-4 w-4" style={{ color: "#D9534F" }} />;
    default: return null;
  }
}

function getHealthColor(score: number) {
  if (score >= 90) return "#5CB85C";
  if (score >= 70) return "#F0AD4E";
  return "#D9534F";
}

export default function ReportView() {
  const [, params] = useRoute("/report/:token");
  const token = params?.token;
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    api.fetchReportByToken(token)
      .then(setReport)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground" data-testid="text-loading">Loading report...</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md">
          <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h1 className="text-xl font-bold mb-2">Report Not Available</h1>
          <p className="text-muted-foreground mb-4" data-testid="text-error">{error || "This report could not be found."}</p>
          <Button variant="outline" onClick={() => window.location.href = "/"}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const snapshot = report.snapshotData;
  const summary = snapshot.summary;
  const circuits = snapshot.circuits || [];
  const alerts = snapshot.alerts || [];

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-[#1BA1E2] text-white">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <ShieldCheck className="h-5 w-5" />
                <span className="text-sm font-medium opacity-80">CircuitWatchPro Report</span>
              </div>
              <h1 className="text-2xl font-bold" data-testid="text-report-title">{report.title}</h1>
              {report.description && (
                <p className="text-sm opacity-80 mt-1">{report.description}</p>
              )}
            </div>
            <div className="text-right text-sm hidden sm:block">
              <div className="opacity-80">Generated</div>
              <div className="font-medium">{new Date(snapshot.generatedAt).toLocaleString()}</div>
              {report.createdBy && (
                <div className="opacity-80 mt-1">by {report.createdBy}</div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-6 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 print:grid-cols-4">
          <div className="bg-card border rounded-lg p-4 text-center">
            <Server className="h-5 w-5 mx-auto mb-2 text-muted-foreground" />
            <div className="text-2xl font-bold" data-testid="text-total-circuits">{summary.totalCircuits}</div>
            <div className="text-xs text-muted-foreground">Total Circuits</div>
          </div>
          <div className="bg-card border rounded-lg p-4 text-center">
            <Activity className="h-5 w-5 mx-auto mb-2 text-muted-foreground" />
            <div className="text-2xl font-bold" data-testid="text-availability">{summary.availability}%</div>
            <div className="text-xs text-muted-foreground">Availability</div>
          </div>
          <div className="bg-card border rounded-lg p-4 text-center">
            <Wifi className="h-5 w-5 mx-auto mb-2 text-muted-foreground" />
            <div className="text-2xl font-bold" data-testid="text-avg-util">{summary.avgUtilization}%</div>
            <div className="text-xs text-muted-foreground">Avg Utilization</div>
          </div>
          <div className="bg-card border rounded-lg p-4 text-center">
            <AlertTriangle className="h-5 w-5 mx-auto mb-2 text-muted-foreground" />
            <div className="text-2xl font-bold" data-testid="text-alert-count">{alerts.length}</div>
            <div className="text-xs text-muted-foreground">Active Alerts</div>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-card border rounded-lg px-4 py-3">
          <span className="text-sm font-medium text-muted-foreground">Status:</span>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#5CB85C]" />
            <span className="text-sm">{summary.healthyCount} Healthy</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#F0AD4E]" />
            <span className="text-sm">{summary.warningCount} Warning</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#D9534F]" />
            <span className="text-sm">{summary.criticalCount} Critical</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#D9534F]" />
            <span className="text-sm">{summary.downCount} Down</span>
          </div>
          <div className="ml-auto print:hidden">
            <Button variant="outline" size="sm" onClick={() => window.print()} data-testid="btn-print-report">
              <Printer className="h-3.5 w-3.5 mr-1.5" />
              Print
            </Button>
          </div>
        </div>

        <div className="bg-card border rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b bg-muted/20">
            <h2 className="font-semibold text-lg">Circuit Performance Details</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/10">
                  <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Status</th>
                  <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Circuit Name</th>
                  <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Location</th>
                  <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Type</th>
                  <th className="text-center px-4 py-2.5 font-medium text-muted-foreground">Health</th>
                  <th className="text-right px-4 py-2.5 font-medium text-muted-foreground">Utilization</th>
                  <th className="text-right px-4 py-2.5 font-medium text-muted-foreground">Latency</th>
                  <th className="text-right px-4 py-2.5 font-medium text-muted-foreground">Packet Loss</th>
                  <th className="text-right px-4 py-2.5 font-medium text-muted-foreground">Bandwidth</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {circuits.map((circuit: any, idx: number) => (
                  <tr key={circuit.id || idx} className="hover:bg-muted/5" data-testid={`report-circuit-row-${idx}`}>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-1.5">
                        {getStatusIcon(circuit.status)}
                        <span className="text-xs font-medium" style={{ color: getStatusColor(circuit.status) }}>
                          {circuit.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs font-medium">{circuit.name}</td>
                    <td className="px-4 py-2.5 text-muted-foreground text-xs">{circuit.location}</td>
                    <td className="px-4 py-2.5">
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                        {circuit.deviceType}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <span className="font-bold text-sm" style={{ color: getHealthColor(circuit.healthScore) }}>
                        {circuit.healthScore}%
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <span className="font-medium tabular-nums text-xs">{circuit.utilization?.toFixed(1)}%</span>
                        <div className="w-12 h-1.5 bg-secondary/20 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(circuit.utilization || 0, 100)}%`,
                              backgroundColor: circuit.utilization > 90 ? "#D9534F" : circuit.utilization > 75 ? "#F0AD4E" : "#5CB85C",
                            }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-xs tabular-nums text-muted-foreground">
                      {circuit.latency}ms
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-xs tabular-nums text-muted-foreground">
                      {circuit.packetLoss?.toFixed(2)}%
                    </td>
                    <td className="px-4 py-2.5 text-right text-xs text-muted-foreground">
                      {circuit.bandwidth} Mbps
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {alerts.length > 0 && (
          <div className="bg-card border rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b bg-muted/20">
              <h2 className="font-semibold text-lg flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-[#F0AD4E]" />
                Active Alerts ({alerts.length})
              </h2>
            </div>
            <div className="divide-y">
              {alerts.map((alert: any, idx: number) => (
                <div key={idx} className="px-4 py-3 flex items-start gap-3" data-testid={`report-alert-row-${idx}`}>
                  <div className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${
                    alert.severity === "Critical" ? "bg-[#D9534F]" :
                    alert.severity === "Warning" ? "bg-[#F0AD4E]" : "bg-[#1BA1E2]"
                  }`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">{alert.severity}</Badge>
                      <span className="text-sm font-medium">{alert.circuitName}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{alert.message}</p>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(alert.timestamp).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="text-center text-xs text-muted-foreground py-4 border-t print:border-t">
          <p>Report generated by CircuitWatchPro on {new Date(snapshot.generatedAt).toLocaleString()}</p>
          <p className="mt-1 opacity-60">This is a point-in-time snapshot. Data may have changed since generation.</p>
        </div>
      </div>
    </div>
  );
}

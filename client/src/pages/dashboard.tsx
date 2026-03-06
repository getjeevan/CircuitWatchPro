import Layout from "@/components/layout";
import MetricCard from "@/components/metric-card";
import CircuitTable from "@/components/circuit-table";
import TopUtilizedCircuits from "@/components/top-utilized-circuits";
import AlertFeed from "@/components/alert-feed";
import AddCircuitDialog from "@/components/add-circuit-dialog";
import ShareReportDialog from "@/components/share-report-dialog";
import { Activity, Server, AlertTriangle, Wifi, Link2, Link2Off } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useCircuits, useLatestMetrics, useAlerts, useDeleteCircuit, useWebSocket } from "@/hooks/use-api";
import type { Circuit } from "@shared/schema";
import * as api from "@/lib/api";

export default function Dashboard() {
  const { toast } = useToast();
  const { connectWebSocket } = useWebSocket();
  const [merakiStatus, setMerakiStatus] = useState<{ status: string; message: string }>({ status: "checking", message: "Checking..." });
  
  // Fetch data from API
  const { data: circuits = [], isLoading: circuitsLoading } = useCircuits();
  const { data: latestMetrics = [] } = useLatestMetrics();
  const { data: alerts = [] } = useAlerts();
  const deleteCircuitMutation = useDeleteCircuit();

  useEffect(() => {
    const checkMeraki = async () => {
      try {
        const status = await api.fetchMerakiStatus();
        setMerakiStatus(status);
      } catch (error) {
        setMerakiStatus({ status: "error", message: "Status Check Failed" });
      }
    };
    checkMeraki();
  }, []);

  // Connect WebSocket for real-time updates
  useEffect(() => {
    const ws = connectWebSocket();
    return () => ws?.close();
  }, []);

  const handleDeleteCircuit = (id: string) => {
    deleteCircuitMutation.mutate(id, {
      onSuccess: () => {
        toast({
          title: "Circuit Removed",
          description: "The circuit has been removed from monitoring.",
          variant: "destructive",
        });
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Failed to remove circuit. Please try again.",
          variant: "destructive",
        });
      }
    });
  };

  // Merge circuits with their latest metrics
  const circuitsWithMetrics = useMemo(() => {
    return circuits.map(circuit => {
      const metric = latestMetrics.find(m => m.circuitId === circuit.id);
      const utilization = metric ? parseFloat(metric.utilization) : 0;
      const latency = metric?.latency || 0;
      const packetLoss = metric ? parseFloat(metric.packetLoss) : 0;
      
      // Calculate Health Score (0-100)
      let healthScore = 100;
      
      // Deduct for utilization over 70%
      if (utilization > 70) {
        healthScore -= (utilization - 70) * 1.5;
      }
      
      // Deduct for latency over 50ms
      if (latency > 50) {
        healthScore -= (latency - 50) / 2;
      }
      
      // Deduct for packet loss
      healthScore -= packetLoss * 20;
      
      // Ensure score is within 0-100
      healthScore = Math.max(0, Math.min(100, Math.round(healthScore)));

      return {
        ...circuit,
        utilization,
        latency,
        packetLoss,
        healthScore,
        status: (metric?.status as any) || "Down",
        lastUpdated: metric?.timestamp ? new Date(metric.timestamp).toISOString() : circuit.updatedAt,
      };
    });
  }, [circuits, latestMetrics]);

  // Calculate aggregate stats
  const totalCircuits = circuits.length;
  const metricsMap = new Map(latestMetrics.map(m => [m.circuitId, m]));
  const downCircuits = circuits.filter(c => {
    const metric = metricsMap.get(c.id);
    return !metric || metric.status === "Down";
  }).length;
  
  const criticalCircuits = latestMetrics.filter(m => m.status === "Critical").length;
  const warningCircuits = latestMetrics.filter(m => m.status === "Warning").length;
  
  const availability = totalCircuits > 0 
    ? ((totalCircuits - downCircuits) / totalCircuits * 100).toFixed(2)
    : "0.00";

  const avgUtilization = latestMetrics.length > 0
    ? (latestMetrics.reduce((sum, m) => sum + parseFloat(m.utilization), 0) / latestMetrics.length).toFixed(0)
    : "0";

  return (
    <Layout>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Network Overview</h1>
            <p className="text-muted-foreground mt-1">
              Real-time monitoring of {totalCircuits} WAN circuits across global infrastructure
            </p>
          </div>
          <div className="flex items-center space-x-2">
             <div className={`flex items-center px-3 py-1.5 rounded-md border text-xs font-medium ${
               merakiStatus.status === "connected" ? "bg-success/10 border-success/30 text-success" : 
               merakiStatus.status === "error" ? "bg-destructive/10 border-destructive/30 text-destructive" :
               "bg-muted border-border text-muted-foreground"
             }`}>
               {merakiStatus.status === "connected" ? <Link2 className="h-3 w-3 mr-1.5" /> : <Link2Off className="h-3 w-3 mr-1.5" />}
               Meraki: {merakiStatus.message}
             </div>
             <span className="text-xs font-medium bg-muted px-3 py-1.5 rounded-md border border-border">
               Auto-refresh: 30s
             </span>
             <ShareReportDialog circuits={circuitsWithMetrics.map(c => ({ id: c.id, name: c.name, location: c.location, status: c.status }))} />
             <AddCircuitDialog />
          </div>
        </div>

        <div className="flex items-center justify-between bg-card p-4 rounded-lg border shadow-sm">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#5CB85C]" />
              <span className="text-sm font-medium">Healthy</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#F0AD4E]" />
              <span className="text-sm font-medium">Warning</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#D9534F]" />
              <span className="text-sm font-medium">Critical / Down</span>
            </div>
          </div>
          <div className="text-xs text-muted-foreground font-mono">
            REAL-TIME STATUS MONITOR
          </div>
        </div>

        {/* Metric Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard 
            title="Network Availability" 
            value={`${availability}%`} 
            icon={Activity} 
            trend="+0.05% vs last hour" 
            trendDirection="up"
            status={Number(availability) > 99.5 ? "success" : "warning"}
          />
          <MetricCard 
            title="Total Devices" 
            value={totalCircuits} 
            icon={Server} 
            trend="All devices polling"
            status="default"
          />
          <MetricCard 
            title="Active Alerts" 
            value={alerts.length} 
            icon={AlertTriangle} 
            trend={`${criticalCircuits} Critical, ${warningCircuits} Warning`}
            trendDirection={alerts.length > 0 ? "down" : "neutral"}
            status={alerts.length > 5 ? "critical" : (alerts.length > 0 ? "warning" : "success")}
          />
          <MetricCard 
            title="Avg Utilization" 
            value={`${avgUtilization}%`} 
            icon={Wifi} 
            trend={latestMetrics.length > 0 ? "Across all circuits" : "No data"}
            trendDirection="neutral"
            status="default"
          />
        </div>

        {/* Charts and Alerts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[400px]">
          <div className="lg:col-span-2 h-full bg-card rounded-lg border shadow-sm">
            <TopUtilizedCircuits circuits={circuitsWithMetrics} />
          </div>
          <div className="h-full bg-card rounded-lg border shadow-sm overflow-hidden">
            <AlertFeed alerts={alerts} />
          </div>
        </div>

        {/* Circuit Table */}
        <div className="mt-6">
          {circuitsLoading ? (
            <div className="text-center py-12 text-muted-foreground">
              Loading circuits...
            </div>
          ) : circuitsWithMetrics.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">No circuits configured yet. Add your first circuit to start monitoring.</p>
            </div>
          ) : (
            <>
              <CircuitTable 
                circuits={circuitsWithMetrics.slice(0, 50)}
                onDeleteCircuit={handleDeleteCircuit}
              />
              <div className="mt-4 flex justify-center">
                <button className="text-sm text-primary font-medium hover:underline">
                  {circuits.length > 50 ? `View All ${totalCircuits} Circuits` : "End of List"} &rarr;
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}


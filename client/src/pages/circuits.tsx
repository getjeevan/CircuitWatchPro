import Layout from "@/components/layout";
import CircuitTable from "@/components/circuit-table";
import AddCircuitDialog from "@/components/add-circuit-dialog";
import MerakiImportDialog from "@/components/meraki-import-dialog";
import ShareReportDialog from "@/components/share-report-dialog";
import { useCircuits, useLatestMetrics, useDeleteCircuit } from "@/hooks/use-api";
import { useToast } from "@/hooks/use-toast";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Download, Trash2, Filter, Share2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api";

export default function Circuits() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: circuits = [], isLoading } = useCircuits();
  const { data: latestMetrics = [] } = useLatestMetrics();
  const deleteCircuitMutation = useDeleteCircuit();
  const [searchQuery, setSearchQuery] = useState("");
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [shareReportOpen, setShareReportOpen] = useState(false);
  const [selectedCircuitIds, setSelectedCircuitIds] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [locationFilter, setLocationFilter] = useState<string>("all");

  const handleDeleteCircuit = (id: string) => {
    if (confirm("Are you sure you want to delete this circuit from monitoring?")) {
      deleteCircuitMutation.mutate(id, {
        onSuccess: () => {
          toast({
            title: "Circuit Removed",
            description: "The circuit has been removed from monitoring.",
          });
        },
      });
    }
  };

  const handleBulkDelete = async () => {
    if (selectedCircuitIds.length === 0) return;
    
    if (confirm(`Are you sure you want to delete ${selectedCircuitIds.length} circuits from monitoring?`)) {
      try {
        await api.bulkDeleteCircuits(selectedCircuitIds);
        toast({
          title: "Circuits Deleted",
          description: `Successfully deleted ${selectedCircuitIds.length} circuits.`,
        });
        queryClient.invalidateQueries({ queryKey: ["circuits"] });
        setSelectedCircuitIds([]);
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Failed to delete circuits",
          variant: "destructive",
        });
      }
    }
  };

  const filteredCircuits = useMemo(() => {
    return circuits.filter((circuit) => {
      const matchesSearch = 
        circuit.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        circuit.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        circuit.ipAddress.includes(searchQuery);
      
      const matchesType = typeFilter === "all" || circuit.deviceType === typeFilter;
      const matchesLocation = locationFilter === "all" || circuit.location === locationFilter;
      
      return matchesSearch && matchesType && matchesLocation;
    });
  }, [circuits, searchQuery, typeFilter, locationFilter]);

  const circuitsWithMetrics = useMemo(() => {
    const data = filteredCircuits.map((circuit) => {
      const metric = latestMetrics.find((m) => m.circuitId === circuit.id);
      
      // Calculate health score (0-100)
      let healthScore = 100;
      if (metric) {
        // Utilization deduction: -1.5% for every % over 70%
        const util = parseFloat(metric.utilization);
        if (util > 70) {
          healthScore -= (util - 70) * 1.5;
        }
        
        // Latency deduction: -0.5% for every ms over 50ms
        if (metric.latency > 50) {
          healthScore -= (metric.latency - 50) * 0.5;
        }
        
        // Packet loss deduction: -20% for every 1% loss
        const loss = parseFloat(metric.packetLoss);
        if (loss > 0) {
          healthScore -= loss * 20;
        }
      } else {
        healthScore = 0;
      }
      
      return {
        ...circuit,
        utilization: metric ? parseFloat(metric.utilization) : 0,
        latency: metric ? metric.latency : 0,
        packetLoss: metric ? parseFloat(metric.packetLoss) : 0,
        status: metric ? (metric.status as any) : "Down",
        lastUpdated: metric ? metric.timestamp : new Date(),
        healthScore: Math.max(0, Math.min(100, Math.round(healthScore))),
      };
    });

    if (statusFilter === "all") return data;
    return data.filter(c => c.status === statusFilter);
  }, [filteredCircuits, latestMetrics, statusFilter]);

  const locations = useMemo(() => {
    const locs = new Set(circuits.map(c => c.location));
    return Array.from(locs).sort();
  }, [circuits]);

  const toggleSelect = (id: string) => {
    setSelectedCircuitIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedCircuitIds.length === circuitsWithMetrics.length) {
      setSelectedCircuitIds([]);
    } else {
      setSelectedCircuitIds(circuitsWithMetrics.map(c => c.id));
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Circuits</h1>
            <p className="text-muted-foreground mt-1">
              Manage and monitor all WAN circuits ({circuits.length} total)
            </p>
          </div>
          <div className="flex gap-2">
            {selectedCircuitIds.length > 0 && (
              <Button 
                variant="destructive" 
                onClick={handleBulkDelete}
                className="gap-2 animate-in fade-in zoom-in duration-200"
              >
                <Trash2 className="h-4 w-4" />
                Delete Selected ({selectedCircuitIds.length})
              </Button>
            )}
            <Button 
              variant="outline" 
              onClick={() => setShareReportOpen(true)}
              data-testid="button-share-report"
            >
              <Share2 className="h-4 w-4 mr-2" />
              Share Report
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setImportDialogOpen(true)}
              data-testid="button-import-meraki"
            >
              <Download className="h-4 w-4 mr-2" />
              Import from Meraki
            </Button>
            <AddCircuitDialog />
          </div>
        </div>

        <MerakiImportDialog 
          open={importDialogOpen} 
          onOpenChange={setImportDialogOpen} 
        />

        <ShareReportDialog
          open={shareReportOpen}
          onOpenChange={setShareReportOpen}
          circuits={circuitsWithMetrics}
        />

        <div className="flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[300px]">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search circuits by name, location, or IP..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search-circuits"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 bg-muted/50 p-1 rounded-md border">
              <Filter className="h-4 w-4 ml-2 text-muted-foreground" />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[130px] h-8 border-0 bg-transparent focus:ring-0">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="Healthy">Healthy</SelectItem>
                  <SelectItem value="Warning">Warning</SelectItem>
                  <SelectItem value="Critical">Critical</SelectItem>
                  <SelectItem value="Down">Down</SelectItem>
                </SelectContent>
              </Select>
              
              <div className="w-[1px] h-4 bg-border mx-1" />
              
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[130px] h-8 border-0 bg-transparent focus:ring-0">
                  <SelectValue placeholder="Device Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="Meraki MX">Meraki MX</SelectItem>
                  <SelectItem value="Cisco Router">Cisco Router</SelectItem>
                </SelectContent>
              </Select>

              <div className="w-[1px] h-4 bg-border mx-1" />

              <Select value={locationFilter} onValueChange={setLocationFilter}>
                <SelectTrigger className="w-[150px] h-8 border-0 bg-transparent focus:ring-0">
                  <SelectValue placeholder="Location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  {locations.map(loc => (
                    <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              {(statusFilter !== "all" || typeFilter !== "all" || locationFilter !== "all") && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => {
                    setStatusFilter("all");
                    setTypeFilter("all");
                    setLocationFilter("all");
                  }}
                  className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
                >
                  Reset
                </Button>
              )}
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 w-full bg-muted animate-pulse rounded-md" />
            ))}
          </div>
        ) : (
          <CircuitTable 
            circuits={circuitsWithMetrics} 
            onDeleteCircuit={handleDeleteCircuit}
            selectedIds={selectedCircuitIds}
            onToggleSelect={toggleSelect}
            onToggleSelectAll={toggleSelectAll}
          />
        )}
      </div>
    </Layout>
  );
}

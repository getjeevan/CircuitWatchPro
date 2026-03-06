import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { Circuit } from "@shared/schema";
import { cn } from "@/lib/utils";
import { Activity, AlertTriangle, CheckCircle, Trash2, XCircle, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { useState, useMemo } from "react";
import CircuitDetailsDialog from "./circuit-details-dialog";

type CircuitWithMetrics = Circuit & {
  utilization: number;
  latency: number;
  packetLoss: number;
  healthScore?: number;
  status: "Healthy" | "Warning" | "Critical" | "Down";
  lastUpdated: string | Date;
};

interface CircuitTableProps {
  circuits: CircuitWithMetrics[];
  onDeleteCircuit?: (id: string) => void;
  selectedIds?: string[];
  onToggleSelect?: (id: string) => void;
  onToggleSelectAll?: () => void;
}

type SortConfig = {
  key: keyof CircuitWithMetrics;
  direction: 'asc' | 'desc';
} | null;

export default function CircuitTable({ 
  circuits, 
  onDeleteCircuit,
  selectedIds = [],
  onToggleSelect,
  onToggleSelectAll
}: CircuitTableProps) {
  const [selectedCircuit, setSelectedCircuit] = useState<CircuitWithMetrics | null>(null);
  const [sortConfig, setSortConfig] = useState<SortConfig>(null);

  const sortedCircuits = useMemo(() => {
    let sortableItems = [...circuits];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        const aValue = a[sortConfig.key] ?? "";
        const bValue = b[sortConfig.key] ?? "";

        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [circuits, sortConfig]);

  const requestSort = (key: keyof CircuitWithMetrics) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key: keyof CircuitWithMetrics) => {
    if (!sortConfig || sortConfig.key !== key) {
      return <ArrowUpDown className="ml-2 h-4 w-4" />;
    }
    return sortConfig.direction === 'asc' ? <ArrowUp className="ml-2 h-4 w-4" /> : <ArrowDown className="ml-2 h-4 w-4" />;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Healthy":
      return <Badge variant="outline" className="bg-[#5CB85C]/10 text-[#5CB85C] hover:bg-[#5CB85C]/20 border-[#5CB85C]/20"><CheckCircle className="w-3 h-3 mr-1" /> Healthy</Badge>;
    case "Warning":
      return <Badge variant="outline" className="bg-[#F0AD4E]/10 text-[#F0AD4E] hover:bg-[#F0AD4E]/20 border-[#F0AD4E]/20"><AlertTriangle className="w-3 h-3 mr-1" /> Warning</Badge>;
    case "Critical":
      return <Badge variant="outline" className="bg-[#D9534F]/10 text-[#D9534F] hover:bg-[#D9534F]/20 border-[#D9534F]/20"><Activity className="w-3 h-3 mr-1" /> Critical</Badge>;
    case "Down":
      return <Badge variant="outline" className="bg-[#D9534F] text-white hover:bg-[#D9534F]/90 border-[#D9534F]"><XCircle className="w-3 h-3 mr-1" /> Down</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getHealthColor = (score: number) => {
    if (score >= 90) return "text-success";
    if (score >= 70) return "text-warning";
    return "text-destructive";
  };

  const isAllSelected = circuits.length > 0 && selectedIds.length === circuits.length;

  return (
    <div className="rounded-md border bg-card shadow-sm overflow-hidden">
      <div className="p-4 border-b bg-muted/10 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <h3 className="font-semibold text-lg">Circuit Status Overview</h3>
          {selectedIds.length > 0 && (
            <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
              {selectedIds.length} Selected
            </Badge>
          )}
        </div>
        <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">{circuits.length} Devices</span>
      </div>
      <Table>
        <TableHeader className="bg-muted/30">
          <TableRow>
            {onToggleSelectAll && (
              <TableHead className="w-[40px]">
                <Checkbox 
                  checked={isAllSelected}
                  onCheckedChange={onToggleSelectAll}
                />
              </TableHead>
            )}
            <TableHead className="w-[120px] cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => requestSort('status')}>
              <div className="flex items-center">
                Status {getSortIcon('status')}
              </div>
            </TableHead>
            <TableHead className="cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => requestSort('name')}>
              <div className="flex items-center">
                Device Name {getSortIcon('name')}
              </div>
            </TableHead>
            <TableHead className="cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => requestSort('healthScore' as any)}>
              <div className="flex items-center">
                Health {getSortIcon('healthScore' as any)}
              </div>
            </TableHead>
            <TableHead className="cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => requestSort('location')}>
              <div className="flex items-center">
                Location {getSortIcon('location')}
              </div>
            </TableHead>
            <TableHead className="cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => requestSort('deviceType')}>
              <div className="flex items-center">
                Type {getSortIcon('deviceType')}
              </div>
            </TableHead>
            <TableHead className="cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => requestSort('uplink' as any)}>
              <div className="flex items-center">
                Uplink {getSortIcon('uplink' as any)}
              </div>
            </TableHead>
            <TableHead className="text-right cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => requestSort('utilization')}>
              <div className="flex items-center justify-end">
                Utilization {getSortIcon('utilization')}
              </div>
            </TableHead>
            <TableHead className="text-right cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => requestSort('latency')}>
              <div className="flex items-center justify-end">
                Latency {getSortIcon('latency')}
              </div>
            </TableHead>
            <TableHead className="w-[80px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedCircuits.map((circuit) => (
            <TableRow 
              key={circuit.id} 
              onClick={() => setSelectedCircuit(circuit)}
              className={cn(
                "hover:bg-muted/5 transition-colors group cursor-pointer",
                selectedIds.includes(circuit.id) && "bg-primary/5"
              )}
            >
              {onToggleSelect && (
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <Checkbox 
                    checked={selectedIds.includes(circuit.id)}
                    onCheckedChange={() => onToggleSelect(circuit.id)}
                    aria-label={`Select ${circuit.name}`}
                  />
                </TableCell>
              )}
              <TableCell>{getStatusBadge(circuit.status)}</TableCell>
              <TableCell className="font-medium font-mono text-xs">{circuit.name}</TableCell>
              <TableCell>
                <div className={cn("flex items-center font-bold text-sm", getHealthColor(circuit.healthScore || 0))}>
                  {circuit.healthScore}%
                </div>
              </TableCell>
              <TableCell className="max-w-[150px] truncate">{circuit.location}</TableCell>
              <TableCell className="text-muted-foreground text-xs whitespace-nowrap">{circuit.deviceType}</TableCell>
              <TableCell>
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 font-normal bg-secondary/10 text-secondary-foreground hover:bg-secondary/20 uppercase tracking-wider">
                  {circuit.uplink}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end space-x-2">
                  <span className={cn("font-medium tabular-nums", 
                    circuit.utilization > 90 ? "text-destructive" : 
                    circuit.utilization > 75 ? "text-warning" : "text-foreground"
                  )}>
                    {circuit.utilization}%
                  </span>
                  <div className="w-12 h-1 bg-secondary/20 rounded-full overflow-hidden hidden sm:block">
                    <div 
                      className={cn("h-full rounded-full", 
                        circuit.utilization > 90 ? "bg-destructive" : 
                        circuit.utilization > 75 ? "bg-warning" : "bg-success"
                      )}
                      style={{ width: `${circuit.utilization}%` }}
                    />
                  </div>
                </div>
              </TableCell>
              <TableCell className="text-right text-muted-foreground font-mono text-xs tabular-nums">
                {circuit.latency}ms
              </TableCell>
              <TableCell className="text-right">
                {onDeleteCircuit && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-destructive hover:bg-destructive/10 transition-all"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteCircuit(circuit.id);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      
      <CircuitDetailsDialog 
        open={!!selectedCircuit} 
        onOpenChange={(open) => !open && setSelectedCircuit(null)}
        circuit={selectedCircuit}
      />
    </div>
  );
}

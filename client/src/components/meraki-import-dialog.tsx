import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { useState, useEffect, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api";
import { Loader2, Server, Filter } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface MerakiImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function MerakiImportDialog({ open, onOpenChange }: MerakiImportDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [networks, setNetworks] = useState<{ id: string; name: string; orgName: string }[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<string>("all");

  const organizations = useMemo(() => {
    const orgs = new Set(networks.map(n => n.orgName));
    return Array.from(orgs).sort();
  }, [networks]);

  const filteredNetworks = useMemo(() => {
    if (selectedOrg === "all") return networks;
    return networks.filter(n => n.orgName === selectedOrg);
  }, [networks, selectedOrg]);

  useEffect(() => {
    if (open) {
      loadNetworks();
    }
  }, [open]);

  const loadNetworks = async () => {
    setLoading(true);
    try {
      const data = await api.fetchMerakiNetworks();
      setNetworks(data);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to load Meraki networks",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    const filteredIds = filteredNetworks.map(n => n.id);
    const allSelected = filteredIds.every(id => selectedIds.includes(id));
    
    if (allSelected) {
      setSelectedIds(prev => prev.filter(id => !filteredIds.includes(id)));
    } else {
      setSelectedIds(prev => Array.from(new Set([...prev, ...filteredIds])));
    }
  };

  const handleImport = async () => {
    if (selectedIds.length === 0) return;
    
    setImporting(true);
    try {
      const result = await api.importCircuitsFromSelectedMeraki(selectedIds);
      toast({
        title: "Import Successful",
        description: `Successfully imported ${result.imported} circuits.`,
      });
      queryClient.invalidateQueries({ queryKey: ["circuits"] });
      onOpenChange(false);
    } catch (error: any) {
      toast({
        title: "Import Failed",
        description: error.message || "Failed to import circuits",
        variant: "destructive",
      });
    } finally {
      setImporting(false);
    }
  };

  const isAllFilteredSelected = filteredNetworks.length > 0 && 
    filteredNetworks.every(n => selectedIds.includes(n.id));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Import from Meraki</DialogTitle>
          <DialogDescription>
            Select the networks you want to import security appliances from.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-4">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={selectedOrg} onValueChange={setSelectedOrg}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All Organizations" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Organizations</SelectItem>
                {organizations.map(org => (
                  <SelectItem key={org} value={org}>{org}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between px-1">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="select-all" 
                checked={isAllFilteredSelected}
                onCheckedChange={handleSelectAll}
                disabled={loading || filteredNetworks.length === 0}
              />
              <label htmlFor="select-all" className="text-sm font-medium cursor-pointer">
                Select All {selectedOrg !== "all" ? `in ${selectedOrg}` : "Networks"}
              </label>
            </div>
            <span className="text-xs text-muted-foreground">
              {selectedIds.length} selected
            </span>
          </div>

          <div className="max-h-[300px] overflow-y-auto space-y-2 pr-1">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredNetworks.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No accessible networks found.
              </div>
            ) : (
              filteredNetworks.map((nw) => (
                <div key={nw.id} className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                  <Checkbox 
                    id={nw.id} 
                    checked={selectedIds.includes(nw.id)}
                    onCheckedChange={() => handleToggle(nw.id)}
                  />
                  <div className="flex-1 grid gap-1.5 leading-none">
                    <label
                      htmlFor={nw.id}
                      className="text-sm font-medium leading-none cursor-pointer"
                    >
                      {nw.name}
                    </label>
                    <p className="text-xs text-muted-foreground">
                      Org: {nw.orgName}
                    </p>
                  </div>
                  <Server className="h-4 w-4 text-muted-foreground" />
                </div>
              ))
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button 
            onClick={handleImport} 
            disabled={selectedIds.length === 0 || importing}
          >
            {importing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Importing...
              </>
            ) : (
              `Import ${selectedIds.length} Network${selectedIds.length === 1 ? '' : 's'}`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

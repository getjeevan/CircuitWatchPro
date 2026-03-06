import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Share2, Copy, Check, Loader2, FileText, Link, Trash2, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import * as api from "@/lib/api";

interface CircuitOption {
  id: string;
  name: string;
  location: string;
  status: string;
}

interface ShareReportDialogProps {
  circuits: CircuitOption[];
}

export default function ShareReportDialog({ circuits }: ShareReportDialogProps) {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<"create" | "success" | "history">("create");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [createdBy, setCreatedBy] = useState("");
  const [selectedCircuitIds, setSelectedCircuitIds] = useState<string[]>([]);
  const [expiresIn, setExpiresIn] = useState("never");
  const [selectAll, setSelectAll] = useState(false);

  const [reports, setReports] = useState<any[]>([]);
  const [loadingReports, setLoadingReports] = useState(false);

  const handleOpen = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      setStep("create");
      setTitle("");
      setDescription("");
      setCreatedBy("");
      setSelectedCircuitIds([]);
      setExpiresIn("never");
      setSelectAll(false);
      setCopied(false);
      setShareUrl("");
    }
  };

  const toggleCircuit = (id: string) => {
    setSelectedCircuitIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (checked: boolean) => {
    setSelectAll(checked);
    setSelectedCircuitIds(checked ? circuits.map(c => c.id) : []);
  };

  const loadReports = async () => {
    setLoadingReports(true);
    try {
      const data = await api.fetchReports();
      setReports(data);
    } catch {
      toast({ title: "Error", description: "Failed to load reports", variant: "destructive" });
    } finally {
      setLoadingReports(false);
    }
  };

  const handleCreate = async () => {
    if (!title.trim()) {
      toast({ title: "Title Required", description: "Please enter a report title.", variant: "destructive" });
      return;
    }
    if (selectedCircuitIds.length === 0) {
      toast({ title: "No Circuits Selected", description: "Please select at least one circuit.", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const report = await api.createReport({
        title: title.trim(),
        description: description.trim() || undefined,
        createdBy: createdBy.trim() || undefined,
        circuitIds: selectedCircuitIds,
        expiresInDays: expiresIn === "never" ? undefined : parseInt(expiresIn),
      });
      const url = `${window.location.origin}/report/${report.token}`;
      setShareUrl(url);
      setStep("success");
      toast({ title: "Report Created", description: "Your shareable report link is ready." });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDeleteReport = async (id: string) => {
    try {
      await api.deleteReport(id);
      setReports(prev => prev.filter(r => r.id !== id));
      toast({ title: "Report Deleted", description: "The report link has been removed." });
    } catch {
      toast({ title: "Error", description: "Failed to delete report", variant: "destructive" });
    }
  };

  const showHistory = () => {
    setStep("history");
    loadReports();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5" data-testid="btn-share-report">
          <Share2 className="h-3.5 w-3.5" />
          Share Report
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-hidden flex flex-col" aria-describedby={undefined}>
        {step === "create" && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Generate Performance Report
              </DialogTitle>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="report-title">Report Title</Label>
                <Input
                  id="report-title"
                  placeholder="e.g., Weekly Network Status Report"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  data-testid="input-report-title"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="report-desc">Description (optional)</Label>
                <Textarea
                  id="report-desc"
                  placeholder="Add notes or context for stakeholders..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  data-testid="input-report-desc"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="report-author">Your Name (optional)</Label>
                  <Input
                    id="report-author"
                    placeholder="e.g., Network Admin"
                    value={createdBy}
                    onChange={(e) => setCreatedBy(e.target.value)}
                    data-testid="input-report-author"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Link Expires</Label>
                  <Select value={expiresIn} onValueChange={setExpiresIn}>
                    <SelectTrigger data-testid="select-expires">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="never">Never</SelectItem>
                      <SelectItem value="1">1 Day</SelectItem>
                      <SelectItem value="7">7 Days</SelectItem>
                      <SelectItem value="30">30 Days</SelectItem>
                      <SelectItem value="90">90 Days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Select Circuits to Include</Label>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={selectAll}
                      onCheckedChange={(checked) => handleSelectAll(!!checked)}
                    />
                    <span className="text-xs text-muted-foreground">Select All ({circuits.length})</span>
                  </div>
                </div>
                <div className="max-h-40 overflow-y-auto border rounded-md divide-y">
                  {circuits.map((circuit) => (
                    <label
                      key={circuit.id}
                      className="flex items-center gap-3 px-3 py-2 hover:bg-muted/30 cursor-pointer text-sm"
                    >
                      <Checkbox
                        checked={selectedCircuitIds.includes(circuit.id)}
                        onCheckedChange={() => toggleCircuit(circuit.id)}
                      />
                      <span className="font-mono text-xs flex-1 truncate">{circuit.name}</span>
                      <span className="text-xs text-muted-foreground truncate">{circuit.location}</span>
                    </label>
                  ))}
                  {circuits.length === 0 && (
                    <div className="p-4 text-center text-sm text-muted-foreground">No circuits available</div>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {selectedCircuitIds.length} of {circuits.length} circuits selected
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t">
              <Button variant="ghost" size="sm" onClick={showHistory} data-testid="btn-report-history">
                <FileText className="h-3.5 w-3.5 mr-1.5" />
                View Past Reports
              </Button>
              <Button onClick={handleCreate} disabled={loading} data-testid="btn-generate-report">
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4 mr-2" />
                    Generate Report
                  </>
                )}
              </Button>
            </div>
          </>
        )}

        {step === "success" && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Check className="h-5 w-5 text-[#5CB85C]" />
                Report Ready to Share
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="bg-muted/30 border rounded-lg p-4 text-center">
                <p className="text-sm text-muted-foreground mb-3">
                  Share this link with stakeholders. They can view the report without logging in.
                </p>
                <div className="flex items-center gap-2">
                  <Input
                    value={shareUrl}
                    readOnly
                    className="font-mono text-xs"
                    data-testid="input-share-url"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleCopy}
                    data-testid="btn-copy-link"
                  >
                    {copied ? <Check className="h-4 w-4 text-[#5CB85C]" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{selectedCircuitIds.length} circuits included</span>
                <span>{expiresIn === "never" ? "No expiration" : `Expires in ${expiresIn} days`}</span>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => window.open(shareUrl, "_blank")} data-testid="btn-preview-report">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Preview Report
                </Button>
                <Button className="flex-1" onClick={handleCopy} data-testid="btn-copy-link-2">
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Link className="h-4 w-4 mr-2" />
                      Copy Link
                    </>
                  )}
                </Button>
              </div>
            </div>
          </>
        )}

        {step === "history" && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Report History
              </DialogTitle>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto">
              {loadingReports ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                </div>
              ) : reports.length === 0 ? (
                <div className="text-center py-8 text-sm text-muted-foreground">
                  No reports generated yet.
                </div>
              ) : (
                <div className="divide-y">
                  {reports.map((report) => (
                    <div key={report.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">{report.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(report.createdAt).toLocaleDateString()} · {report.circuitIds?.length || 0} circuits
                          {report.expiresAt && ` · Expires ${new Date(report.expiresAt).toLocaleDateString()}`}
                        </p>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => {
                            navigator.clipboard.writeText(`${window.location.origin}/report/${report.token}`);
                            toast({ title: "Link Copied" });
                          }}
                          data-testid={`btn-copy-report-${report.id}`}
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => window.open(`/report/${report.token}`, "_blank")}
                          data-testid={`btn-view-report-${report.id}`}
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={() => handleDeleteReport(report.id)}
                          data-testid={`btn-delete-report-${report.id}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t">
              <Button variant="outline" size="sm" onClick={() => setStep("create")} data-testid="btn-back-create">
                Create New Report
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

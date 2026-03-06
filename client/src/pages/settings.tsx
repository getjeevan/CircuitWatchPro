import Layout from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Settings as SettingsIcon, Bell, Database, Zap } from "lucide-react";

export default function Settings() {
  const { toast } = useToast();

  const handleSaveSettings = () => {
    toast({
      title: "Settings Saved",
      description: "Your settings have been updated successfully.",
    });
  };

  return (
    <Layout>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-1">
            Configure your network monitoring preferences
          </p>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                <CardTitle>Polling Configuration</CardTitle>
              </div>
              <CardDescription>
                Configure how often the system polls network devices for metrics
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="polling-interval">Polling Interval (seconds)</Label>
                <Input
                  id="polling-interval"
                  type="number"
                  defaultValue="30"
                  placeholder="30"
                  data-testid="input-polling-interval"
                />
                <p className="text-sm text-muted-foreground">
                  Current interval: 30 seconds
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="timeout">SNMP Timeout (seconds)</Label>
                <Input
                  id="timeout"
                  type="number"
                  defaultValue="5"
                  placeholder="5"
                  data-testid="input-snmp-timeout"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                <CardTitle>Alert Thresholds</CardTitle>
              </div>
              <CardDescription>
                Set thresholds for generating alerts based on circuit metrics
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="utilization-warning">Utilization Warning Threshold (%)</Label>
                <Input
                  id="utilization-warning"
                  type="number"
                  defaultValue="70"
                  placeholder="70"
                  data-testid="input-utilization-warning"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="utilization-critical">Utilization Critical Threshold (%)</Label>
                <Input
                  id="utilization-critical"
                  type="number"
                  defaultValue="85"
                  placeholder="85"
                  data-testid="input-utilization-critical"
                />
              </div>
              <Separator />
              <div className="space-y-2">
                <Label htmlFor="latency-warning">Latency Warning Threshold (ms)</Label>
                <Input
                  id="latency-warning"
                  type="number"
                  defaultValue="100"
                  placeholder="100"
                  data-testid="input-latency-warning"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="latency-critical">Latency Critical Threshold (ms)</Label>
                <Input
                  id="latency-critical"
                  type="number"
                  defaultValue="200"
                  placeholder="200"
                  data-testid="input-latency-critical"
                />
              </div>
              <Separator />
              <div className="space-y-2">
                <Label htmlFor="packet-loss-warning">Packet Loss Warning Threshold (%)</Label>
                <Input
                  id="packet-loss-warning"
                  type="number"
                  defaultValue="1"
                  placeholder="1"
                  data-testid="input-packet-loss-warning"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="packet-loss-critical">Packet Loss Critical Threshold (%)</Label>
                <Input
                  id="packet-loss-critical"
                  type="number"
                  defaultValue="5"
                  placeholder="5"
                  data-testid="input-packet-loss-critical"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                <CardTitle>Data Retention</CardTitle>
              </div>
              <CardDescription>
                Configure how long historical metric data is retained
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="retention-days">Metric Retention Period (days)</Label>
                <Input
                  id="retention-days"
                  type="number"
                  defaultValue="30"
                  placeholder="30"
                  data-testid="input-retention-days"
                />
                <p className="text-sm text-muted-foreground">
                  Metrics older than this will be automatically deleted
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={handleSaveSettings} data-testid="button-save-settings">
              <SettingsIcon className="h-4 w-4 mr-2" />
              Save Settings
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}

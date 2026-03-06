import type { Alert } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertCircle, AlertTriangle, Info } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

interface AlertFeedProps {
  alerts: Alert[];
}

export default function AlertFeed({ alerts }: AlertFeedProps) {
  return (
    <Card className="shadow-sm h-full border-none bg-card">
      <CardHeader className="pb-2 border-b">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Active Alerts</CardTitle>
          <span className="bg-destructive/10 text-destructive text-xs font-bold px-2 py-0.5 rounded-full">
            {alerts.length} Active
          </span>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[300px]">
          <div className="divide-y divide-border">
            {alerts.map((alert) => (
              <div key={alert.id} className="p-4 hover:bg-muted/50 transition-colors flex items-start space-x-3">
                <div className={cn("mt-0.5 rounded-full p-1", 
                  alert.severity === "Critical" ? "bg-destructive/10 text-destructive" :
                  alert.severity === "Warning" ? "bg-warning/10 text-warning" :
                  "bg-primary/10 text-primary"
                )}>
                  {alert.severity === "Critical" && <AlertCircle className="w-4 h-4" />}
                  {alert.severity === "Warning" && <AlertTriangle className="w-4 h-4" />}
                  {alert.severity === "Info" && <Info className="w-4 h-4" />}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium leading-none text-foreground">{alert.circuitName}</p>
                    <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                      {formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-snug">
                    {alert.message}
                  </p>
                </div>
              </div>
            ))}
            {alerts.length === 0 && (
              <div className="p-8 text-center text-muted-foreground text-sm">
                No active alerts. System healthy.
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendDirection?: "up" | "down" | "neutral";
  className?: string;
  status?: "default" | "success" | "warning" | "critical";
}

export default function MetricCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendDirection = "neutral",
  className,
  status = "default"
}: MetricCardProps) {
  return (
    <Card className={cn("overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 border-l-4", 
      status === "success" && "border-l-success",
      status === "warning" && "border-l-warning",
      status === "critical" && "border-l-destructive",
      status === "default" && "border-l-primary",
      className
    )}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          {title}
        </CardTitle>
        <Icon className={cn("h-5 w-5 opacity-70", 
          status === "success" && "text-success",
          status === "warning" && "text-warning",
          status === "critical" && "text-destructive",
          status === "default" && "text-primary"
        )} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-foreground">{value}</div>
        {trend && (
          <p className={cn("text-xs mt-1 font-medium", 
            trendDirection === "up" && "text-success",
            trendDirection === "down" && "text-destructive",
            trendDirection === "neutral" && "text-muted-foreground"
          )}>
            {trend}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

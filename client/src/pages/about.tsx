import Layout from "@/components/layout";
import { Badge } from "@/components/ui/badge";
import {
  Activity,
  BarChart3,
  Bell,
  Brain,
  Globe,
  LayoutDashboard,
  Link2,
  Monitor,
  Printer,
  Search,
  Server,
  Share2,
  Shield,
  ShieldCheck,
  Wifi,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: LayoutDashboard,
    title: "Real-Time Dashboard",
    description:
      "Get a bird's-eye view of your entire network at a glance. The dashboard shows live status, availability, utilization, and active alerts across all your WAN circuits with automatic 30-second refresh.",
    color: "#1BA1E2",
  },
  {
    icon: Server,
    title: "Multi-Vendor Device Support",
    description:
      "Monitor both Cisco routers (via SNMP) and Meraki MX appliances (via Dashboard API) from a single pane of glass. Add devices manually or import them directly from your Meraki organization.",
    color: "#1BA1E2",
  },
  {
    icon: Link2,
    title: "Meraki Integration",
    description:
      "Connect your Meraki Dashboard API key and selectively import networks and devices from any organization. Filter by network to import only the circuits you need to monitor.",
    color: "#5CB85C",
  },
  {
    icon: ShieldCheck,
    title: "Circuit Health Scoring",
    description:
      "Every circuit receives a health score from 0 to 100 based on utilization, latency, and packet loss. Quickly identify circuits that need attention with color-coded indicators: green for healthy, orange for warning, and red for critical.",
    color: "#5CB85C",
  },
  {
    icon: Activity,
    title: "Performance Metrics Tracking",
    description:
      "Track key metrics for every circuit including bandwidth utilization percentage, latency in milliseconds, packet loss, inbound and outbound traffic. Historical data is stored for trend analysis.",
    color: "#F0AD4E",
  },
  {
    icon: Bell,
    title: "Alert Management",
    description:
      "Automatic alerts are generated when circuits exceed performance thresholds. View active alerts by severity (Critical, Warning, Info), see which circuit triggered them, and resolve them when issues are addressed.",
    color: "#D9534F",
  },
  {
    icon: BarChart3,
    title: "Top 10 Utilized Circuits",
    description:
      "A dedicated dashboard widget ranks your top 10 most utilized circuits with color-coded progress bars, so you can instantly spot bandwidth bottlenecks before they impact users.",
    color: "#F0AD4E",
  },
  {
    icon: Search,
    title: "Top Talkers Analysis",
    description:
      "For Meraki MX devices, drill into traffic analysis to see which applications and destinations are consuming the most bandwidth. View top talkers across different time ranges from 1 hour to 30 days.",
    color: "#1BA1E2",
  },
  {
    icon: Brain,
    title: "AI Network Assistant",
    description:
      "Ask questions about your network in plain language. The AI assistant analyzes live circuit data, health scores, alerts, and top talkers to provide insights, recommendations, and capacity planning advice. Fully read-only for safety.",
    color: "#9B59B6",
  },
  {
    icon: Share2,
    title: "Shareable Performance Reports",
    description:
      "Generate point-in-time performance reports and share them with stakeholders via a unique link. Recipients can view the report without logging in. Reports include summary statistics, per-circuit performance tables, and active alerts. Set optional expiration dates for security.",
    color: "#5CB85C",
  },
  {
    icon: Monitor,
    title: "Detailed Circuit Drill-Down",
    description:
      "Click any circuit to see a detailed view with health score breakdown, performance metrics, status explanation, device info, and for Meraki devices a Top Talkers button for traffic analysis.",
    color: "#1BA1E2",
  },
  {
    icon: Globe,
    title: "Bulk Management & Filtering",
    description:
      "Select multiple circuits for bulk operations. Sort the circuit table by any column including status, name, health score, location, utilization, or latency. Manage large deployments efficiently.",
    color: "#F0AD4E",
  },
  {
    icon: Printer,
    title: "Print-Ready Reports",
    description:
      "Shared reports are designed with print support built in. Use the print button on any report page to generate a clean, professional printout for meetings or documentation.",
    color: "#888",
  },
  {
    icon: Zap,
    title: "Real-Time WebSocket Updates",
    description:
      "New metrics are pushed to your browser the moment they arrive via WebSocket connections. No need to manually refresh. The dashboard stays current automatically.",
    color: "#D9534F",
  },
];

export default function About() {
  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="text-center max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Shield className="h-10 w-10 text-primary" />
            <h1 className="text-4xl font-bold tracking-tight" data-testid="text-about-title">
              CircuitWatch<span className="text-primary">Pro</span>
            </h1>
          </div>
          <p className="text-lg text-muted-foreground leading-relaxed" data-testid="text-about-desc">
            A comprehensive network monitoring dashboard built for network operations teams.
            Monitor hundreds of WAN circuits across Cisco routers and Meraki appliances,
            track performance in real time, and share reports with stakeholders — all from one place.
          </p>
          <div className="flex items-center justify-center gap-2 mt-4">
            <Badge variant="secondary" className="text-xs">Cisco Router Support</Badge>
            <Badge variant="secondary" className="text-xs">Meraki MX Support</Badge>
            <Badge variant="secondary" className="text-xs">Real-Time Monitoring</Badge>
            <Badge variant="secondary" className="text-xs">AI-Powered</Badge>
          </div>
        </div>

        <div className="bg-card border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-1">What is CircuitWatchPro?</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            CircuitWatchPro is a web-based network monitoring tool designed for IT and network operations teams
            who manage wide-area networks (WANs). It provides a centralized dashboard to view the health,
            performance, and availability of all your network circuits. Whether you have 10 circuits or 500+,
            CircuitWatchPro helps you stay ahead of issues with proactive alerting, AI-powered analysis,
            and easy-to-share performance reports.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-6 text-center">Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className="bg-card border rounded-lg p-5 hover:shadow-md transition-shadow group"
                data-testid={`feature-card-${idx}`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className="shrink-0 h-10 w-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: feature.color + "15" }}
                  >
                    <feature.icon className="h-5 w-5" style={{ color: feature.color }} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm mb-1">{feature.title}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{feature.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-muted/30 border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Color-Coded Status Guide</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="flex items-center gap-3 p-3 bg-card rounded-lg border">
              <div className="w-4 h-4 rounded-full bg-[#5CB85C]" />
              <div>
                <div className="text-sm font-medium">Healthy</div>
                <div className="text-xs text-muted-foreground">All metrics normal</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-card rounded-lg border">
              <div className="w-4 h-4 rounded-full bg-[#F0AD4E]" />
              <div>
                <div className="text-sm font-medium">Warning</div>
                <div className="text-xs text-muted-foreground">Approaching thresholds</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-card rounded-lg border">
              <div className="w-4 h-4 rounded-full bg-[#D9534F]" />
              <div>
                <div className="text-sm font-medium">Critical</div>
                <div className="text-xs text-muted-foreground">Thresholds exceeded</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-card rounded-lg border">
              <div className="w-4 h-4 rounded-full bg-[#888]" />
              <div>
                <div className="text-sm font-medium">Down</div>
                <div className="text-xs text-muted-foreground">Device unreachable</div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-card border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">How Health Scores Work</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Each circuit gets a health score from 0 to 100 based on three key metrics. The score starts at 100 and is reduced based on:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-muted/20 rounded-lg border">
              <div className="flex items-center gap-2 mb-2">
                <Wifi className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Bandwidth Utilization</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Points deducted when utilization exceeds 70%. The higher the utilization, the larger the deduction.
              </p>
            </div>
            <div className="p-4 bg-muted/20 rounded-lg border">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="h-4 w-4 text-[#F0AD4E]" />
                <span className="text-sm font-medium">Latency</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Points deducted when latency rises above 50ms. Higher latency means a bigger impact on the health score.
              </p>
            </div>
            <div className="p-4 bg-muted/20 rounded-lg border">
              <div className="flex items-center gap-2 mb-2">
                <Activity className="h-4 w-4 text-[#D9534F]" />
                <span className="text-sm font-medium">Packet Loss</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Even small amounts of packet loss significantly reduce the health score. This is the most impactful metric.
              </p>
            </div>
          </div>
        </div>

        <div className="text-center text-xs text-muted-foreground py-4 border-t">
          <p>CircuitWatchPro — Built for network teams who need visibility.</p>
        </div>
      </div>
    </Layout>
  );
}

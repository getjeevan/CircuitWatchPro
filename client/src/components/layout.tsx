import { Link, useLocation } from "wouter";
import { LayoutDashboard, Server, Bell, Settings, Activity, Globe, ShieldCheck, Sparkles, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/circuits", icon: Server, label: "Circuits" },
    { href: "/alerts", icon: Bell, label: "Alerts" },
    { href: "/ai-assistant", icon: Sparkles, label: "AI Assistant" },
    { href: "/settings", icon: Settings, label: "Settings" },
    { href: "/about", icon: Info, label: "About" },
  ];

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 bg-sidebar text-sidebar-foreground flex flex-col border-r border-sidebar-border shadow-xl z-10">
        <div className="h-16 flex items-center px-6 border-b border-sidebar-border bg-sidebar-accent/10">
          <Activity className="h-6 w-6 text-primary mr-2" />
          <span className="font-bold text-lg tracking-tight">NetMonitor Pro</span>
        </div>

        <div className="p-4">
          <div className="text-xs font-semibold text-sidebar-foreground/60 uppercase tracking-wider mb-4 px-2">
            Main Menu
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = location === item.href;
              return (
                <Link key={item.href} href={item.href}>
                  <div
                    className={cn(
                      "flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200 group cursor-pointer",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-md"
                        : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                    )}
                  >
                    <item.icon
                      className={cn(
                        "h-5 w-5 mr-3 transition-colors",
                        isActive ? "text-primary-foreground" : "text-sidebar-foreground/60 group-hover:text-sidebar-foreground"
                      )}
                    />
                    {item.label}
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-4 border-t border-sidebar-border bg-sidebar-accent/5">
          <div className="flex items-center space-x-3 px-2 py-2">
            <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary border border-primary/30">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-medium">Admin User</div>
              <div className="text-xs text-sidebar-foreground/60">Network Ops</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-background/50">
        {/* Topbar */}
        <header className="h-16 bg-card border-b flex items-center justify-between px-8 shadow-sm z-0">
          <div className="flex items-center text-muted-foreground text-sm">
            <Globe className="h-4 w-4 mr-2" />
            <span>Global Network Status: </span>
            <span className="ml-2 flex items-center text-success font-medium">
              <span className="h-2 w-2 rounded-full bg-success mr-2 animate-pulse"></span>
              Operational
            </span>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-sm text-muted-foreground">Last updated: Just now</div>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

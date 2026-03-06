import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Circuits from "@/pages/circuits";
import Alerts from "@/pages/alerts";
import Settings from "@/pages/settings";
import AiAssistant from "@/pages/ai-assistant";
import ReportView from "@/pages/report-view";
import About from "@/pages/about";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/circuits" component={Circuits} />
      <Route path="/alerts" component={Alerts} />
      <Route path="/ai-assistant" component={AiAssistant} />
      <Route path="/settings" component={Settings} />
      <Route path="/report/:token" component={ReportView} />
      <Route path="/about" component={About} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

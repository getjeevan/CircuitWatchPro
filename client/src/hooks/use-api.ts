import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api";
import type { Circuit } from "@shared/schema";

export function useCircuits() {
  return useQuery({
    queryKey: ["circuits"],
    queryFn: api.fetchCircuits,
    refetchInterval: 30000,
  });
}

export function useLatestMetrics() {
  return useQuery({
    queryKey: ["metrics", "latest"],
    queryFn: api.fetchLatestMetrics,
    refetchInterval: 30000,
  });
}

export function useMetricHistory(hours: number = 1) {
  return useQuery({
    queryKey: ["metrics", "history", hours],
    queryFn: () => api.fetchMetricHistory(hours),
    refetchInterval: 60000,
  });
}

export function useAlerts() {
  return useQuery({
    queryKey: ["alerts"],
    queryFn: api.fetchAlerts,
    refetchInterval: 30000,
  });
}

export function useCreateCircuit() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: api.createCircuit,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["circuits"] });
    },
  });
}

export function useDeleteCircuit() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: api.deleteCircuit,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["circuits"] });
      queryClient.invalidateQueries({ queryKey: ["metrics"] });
      queryClient.invalidateQueries({ queryKey: ["alerts"] });
    },
  });
}

export function useResolveAlert() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: api.resolveAlert,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alerts"] });
    },
  });
}

// WebSocket hook for real-time updates
export function useWebSocket() {
  const queryClient = useQueryClient();

  const connectWebSocket = () => {
    // WebSocket is disabled in development to avoid conflicts with Vite HMR
    if (import.meta.env.DEV) {
      console.log("WebSocket disabled in development mode");
      return null;
    }

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${protocol}//${window.location.host}`);

    ws.onopen = () => {
      console.log("WebSocket connected");
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === "metrics_updated") {
        queryClient.invalidateQueries({ queryKey: ["metrics"] });
        queryClient.invalidateQueries({ queryKey: ["alerts"] });
      }
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected, reconnecting in 5s...");
      setTimeout(connectWebSocket, 5000);
    };

    return ws;
  };

  return { connectWebSocket };
}

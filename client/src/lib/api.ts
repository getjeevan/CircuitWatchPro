import type { Circuit, Metric, Alert } from "@shared/schema";

const API_BASE = "/api";

export async function fetchCircuits(): Promise<Circuit[]> {
  const res = await fetch(`${API_BASE}/circuits`);
  if (!res.ok) throw new Error("Failed to fetch circuits");
  return res.json();
}

export async function fetchCircuit(id: string): Promise<Circuit> {
  const res = await fetch(`${API_BASE}/circuits/${id}`);
  if (!res.ok) throw new Error("Failed to fetch circuit");
  return res.json();
}

export async function createCircuit(circuit: Omit<Circuit, "id" | "createdAt" | "updatedAt">): Promise<Circuit> {
  const res = await fetch(`${API_BASE}/circuits`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(circuit),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Failed to create circuit");
  }
  return res.json();
}

export async function deleteCircuit(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/circuits/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete circuit");
}

export async function bulkDeleteCircuits(ids: string[]): Promise<void> {
  const res = await fetch(`${API_BASE}/circuits/bulk-delete`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids }),
  });
  if (!res.ok) throw new Error("Failed to delete circuits");
}

export async function fetchLatestMetrics(): Promise<Metric[]> {
  const res = await fetch(`${API_BASE}/metrics/latest`);
  if (!res.ok) throw new Error("Failed to fetch latest metrics");
  return res.json();
}

export async function fetchMetricHistory(hours: number = 1): Promise<Metric[]> {
  const res = await fetch(`${API_BASE}/metrics/history?hours=${hours}`);
  if (!res.ok) throw new Error("Failed to fetch metric history");
  return res.json();
}

export async function fetchCircuitMetrics(circuitId: string, limit: number = 100): Promise<Metric[]> {
  const res = await fetch(`${API_BASE}/circuits/${circuitId}/metrics?limit=${limit}`);
  if (!res.ok) throw new Error("Failed to fetch circuit metrics");
  return res.json();
}

export async function fetchAlerts(): Promise<Alert[]> {
  const res = await fetch(`${API_BASE}/alerts`);
  if (!res.ok) throw new Error("Failed to fetch alerts");
  return res.json();
}

export async function resolveAlert(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/alerts/${id}/resolve`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed to resolve alert");
}

export async function importCircuitsFromSelectedMeraki(networkIds: string[]): Promise<{ imported: number; circuits: Circuit[] }> {
  const res = await fetch(`${API_BASE}/circuits/import/meraki/selected`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ networkIds }),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Failed to import circuits from Meraki");
  }
  return res.json();
}

export async function fetchMerakiNetworks(): Promise<{ id: string; name: string; orgName: string }[]> {
  const res = await fetch(`${API_BASE}/meraki/networks`);
  if (!res.ok) throw new Error("Failed to fetch Meraki networks");
  return res.json();
}

export async function fetchMerakiStatus(): Promise<{ status: "connected" | "disconnected" | "error"; message: string }> {
  const res = await fetch(`${API_BASE}/meraki/status`);
  if (!res.ok) throw new Error("Failed to fetch Meraki status");
  return res.json();
}

export async function fetchTopTalkers(circuitId: string, timespan: number = 86400): Promise<{
  circuitId: string;
  circuitName: string;
  networkId: string;
  timespan: number;
  topTalkers: {
    application: string;
    destination: string;
    protocol: string;
    port: number;
    sent: number;
    recv: number;
    numClients: number;
    activeTime: number;
    flows: number;
    totalTraffic: number;
  }[];
  totalEntries: number;
}> {
  const res = await fetch(`${API_BASE}/circuits/${circuitId}/top-talkers?timespan=${timespan}`);
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Failed to fetch top talkers");
  }
  return res.json();
}

export async function fetchReports(): Promise<any[]> {
  const res = await fetch(`${API_BASE}/reports`);
  if (!res.ok) throw new Error("Failed to fetch reports");
  return res.json();
}

export async function fetchReportByToken(token: string): Promise<any> {
  const res = await fetch(`${API_BASE}/reports/${token}`);
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Failed to fetch report");
  }
  return res.json();
}

export async function createReport(data: {
  title: string;
  description?: string;
  createdBy?: string;
  circuitIds: string[];
  expiresInDays?: number;
}): Promise<any> {
  const res = await fetch(`${API_BASE}/reports`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Failed to create report");
  }
  return res.json();
}

export async function deleteReport(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/reports/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete report");
}

export async function sendAiChat(message: string, history: { role: string; content: string }[] = []): Promise<{ response: string }> {
  const res = await fetch(`${API_BASE}/ai/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history }),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Failed to get AI response");
  }
  return res.json();
}

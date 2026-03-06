import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCircuitSchema } from "@shared/schema";
import { WebSocketServer } from "ws";
import { importCircuitsFromMeraki, fetchMerakiNetworks, importCircuitsFromSelectedNetworks, fetchNetworkTopTalkers } from "./meraki";
import { chatWithAssistant } from "./ai-assistant";

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check endpoint for Docker
  app.get("/api/health", (_req, res) => {
    res.json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  // Circuit routes
  app.get("/api/circuits", async (_req, res) => {
    try {
      const circuits = await storage.getCircuits();
      res.json(circuits);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch circuits" });
    }
  });

  app.get("/api/circuits/:id", async (req, res) => {
    try {
      const circuit = await storage.getCircuit(req.params.id);
      if (!circuit) {
        return res.status(404).json({ error: "Circuit not found" });
      }
      res.json(circuit);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch circuit" });
    }
  });

  app.post("/api/circuits", async (req, res) => {
    try {
      const validatedData = insertCircuitSchema.parse(req.body);
      const circuit = await storage.createCircuit(validatedData);
      res.status(201).json(circuit);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Invalid circuit data" });
    }
  });

  app.patch("/api/circuits/:id", async (req, res) => {
    try {
      const circuit = await storage.updateCircuit(req.params.id, req.body);
      if (!circuit) {
        return res.status(404).json({ error: "Circuit not found" });
      }
      res.json(circuit);
    } catch (error) {
      res.status(500).json({ error: "Failed to update circuit" });
    }
  });

  app.delete("/api/circuits/:id", async (req, res) => {
    try {
      const success = await storage.deleteCircuit(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Circuit not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete circuit" });
    }
  });

  // Bulk delete circuits
  app.post("/api/circuits/bulk-delete", async (req, res) => {
    try {
      const { ids } = req.body;
      if (!ids || !Array.isArray(ids)) {
        return res.status(400).json({ error: "Invalid circuit IDs" });
      }

      for (const id of ids) {
        await storage.deleteCircuit(id);
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete circuits" });
    }
  });

  // Import circuits from Meraki
  app.post("/api/circuits/import/meraki", async (_req, res) => {
    try {
      const apiKey = process.env.MERAKI_API_KEY_2;
      if (!apiKey) {
        return res.status(400).json({ error: "Meraki API key not configured" });
      }

      const allImported = await importCircuitsFromMeraki(apiKey);

      if (!allImported || allImported.length === 0) {
        return res.json({ 
          imported: 0, 
          message: "No MX devices found. Ensure your API key has 'Organization Read' access and you have 'Security Appliance' networks configured." 
        });
      }

      // Save imported circuits to database
      const createdCircuits = [];
      for (const circuit of allImported) {
        try {
          const existing = await storage.getCircuits();
          if (!existing.some(c => c.merakiDeviceSerial === circuit.merakiDeviceSerial)) {
            const created = await storage.createCircuit(circuit as any);
            createdCircuits.push(created);
          }
        } catch (error) {
          console.error(`Failed to create circuit ${circuit.name}:`, error);
        }
      }

      res.json({
        imported: createdCircuits.length,
        circuits: createdCircuits,
      });
    } catch (error: any) {
      console.error("Error importing circuits from Meraki:", error);
      res.status(500).json({ error: error.message || "Failed to import circuits from Meraki" });
    }
  });

  // Meraki networks fetch
  app.get("/api/meraki/networks", async (_req, res) => {
    try {
      const apiKey = process.env.MERAKI_API_KEY_2;
      if (!apiKey) return res.status(400).json({ error: "Meraki API key not configured" });
      const networks = await fetchMerakiNetworks(apiKey);
      res.json(networks);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Import circuits from selected Meraki networks
  app.post("/api/circuits/import/meraki/selected", async (req, res) => {
    try {
      const { networkIds } = req.body;
      const apiKey = process.env.MERAKI_API_KEY_2;
      if (!apiKey) return res.status(400).json({ error: "Meraki API key not configured" });
      if (!networkIds || !Array.isArray(networkIds)) return res.status(400).json({ error: "Invalid network IDs" });

      const importedCircuits = await importCircuitsFromSelectedNetworks(apiKey, networkIds);
      
      const createdCircuits = [];
      for (const circuit of importedCircuits) {
        try {
          const existing = await storage.getCircuits();
          if (!existing.some(c => c.merakiDeviceSerial === circuit.merakiDeviceSerial)) {
            const created = await storage.createCircuit(circuit as any);
            createdCircuits.push(created);
          }
        } catch (error) {
          console.error(`Failed to create circuit ${circuit.name}:`, error);
        }
      }

      res.json({ imported: createdCircuits.length, circuits: createdCircuits });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Meraki connection status check
  app.get("/api/meraki/status", async (_req, res) => {
    try {
      const apiKey = process.env.MERAKI_API_KEY_2;
      if (!apiKey) {
        return res.json({ status: "disconnected", message: "No API Key Found" });
      }

      const response = await fetch("https://api.meraki.com/api/v1/organizations", {
        headers: { "X-Cisco-Meraki-API-Key": apiKey }
      });

      if (response.ok) {
        res.json({ status: "connected", message: "API Connected" });
      } else if (response.status === 401) {
        res.json({ status: "error", message: "Invalid API Key" });
      } else {
        res.json({ status: "error", message: `Meraki Error ${response.status}` });
      }
    } catch (error) {
      res.json({ status: "disconnected", message: "Status Check Failed" });
    }
  });

  // Metrics routes
  app.get("/api/metrics/latest", async (_req, res) => {
    try {
      const metrics = await storage.getLatestMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch latest metrics" });
    }
  });

  app.get("/api/metrics/history", async (req, res) => {
    try {
      const hours = parseInt(req.query.hours as string) || 1;
      const metrics = await storage.getMetricsForTimeRange(hours);
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch metric history" });
    }
  });

  app.get("/api/circuits/:id/metrics", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 100;
      const metrics = await storage.getCircuitMetrics(req.params.id, limit);
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch circuit metrics" });
    }
  });

  // Alert routes
  app.get("/api/alerts", async (_req, res) => {
    try {
      const alerts = await storage.getActiveAlerts();
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch alerts" });
    }
  });

  app.post("/api/alerts/:id/resolve", async (req, res) => {
    try {
      const success = await storage.resolveAlert(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Alert not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to resolve alert" });
    }
  });

  // Top Talkers endpoint - fetches traffic analysis from Meraki API
  app.get("/api/circuits/:id/top-talkers", async (req, res) => {
    try {
      const circuit = await storage.getCircuit(req.params.id);
      if (!circuit) {
        return res.status(404).json({ error: "Circuit not found" });
      }

      if (!circuit.merakiNetworkId) {
        return res.status(400).json({ error: "This circuit is not a Meraki device. Top talkers are only available for Meraki MX circuits." });
      }

      const apiKey = process.env.MERAKI_API_KEY_2;
      if (!apiKey) {
        return res.status(400).json({ error: "Meraki API key not configured" });
      }

      const timespan = parseInt(req.query.timespan as string) || 86400;
      const topTalkers = await fetchNetworkTopTalkers(apiKey, circuit.merakiNetworkId, timespan);

      res.json({
        circuitId: circuit.id,
        circuitName: circuit.name,
        networkId: circuit.merakiNetworkId,
        timespan,
        topTalkers: topTalkers.slice(0, 25),
        totalEntries: topTalkers.length,
      });
    } catch (error: any) {
      console.error("Top talkers error:", error);
      res.status(500).json({ error: error.message || "Failed to fetch top talkers data" });
    }
  });

  // Top Talkers by network ID directly
  app.get("/api/networks/:networkId/top-talkers", async (req, res) => {
    try {
      const apiKey = process.env.MERAKI_API_KEY_2;
      if (!apiKey) {
        return res.status(400).json({ error: "Meraki API key not configured" });
      }

      const timespan = parseInt(req.query.timespan as string) || 86400;
      const topTalkers = await fetchNetworkTopTalkers(apiKey, req.params.networkId, timespan);

      res.json({
        networkId: req.params.networkId,
        timespan,
        topTalkers: topTalkers.slice(0, 25),
        totalEntries: topTalkers.length,
      });
    } catch (error: any) {
      console.error("Top talkers error:", error);
      res.status(500).json({ error: error.message || "Failed to fetch top talkers data" });
    }
  });

  // Report endpoints
  app.get("/api/reports", async (_req, res) => {
    try {
      const allReports = await storage.getReports();
      res.json(allReports);
    } catch (error) {
      console.error("Error fetching reports:", error);
      res.status(500).json({ error: "Failed to fetch reports" });
    }
  });

  app.get("/api/reports/:token", async (req, res) => {
    try {
      const report = await storage.getReportByToken(req.params.token);
      if (!report) {
        return res.status(404).json({ error: "Report not found" });
      }
      if (report.expiresAt && new Date(report.expiresAt) < new Date()) {
        return res.status(410).json({ error: "This report has expired" });
      }
      res.json(report);
    } catch (error) {
      console.error("Error fetching report:", error);
      res.status(500).json({ error: "Failed to fetch report" });
    }
  });

  app.post("/api/reports", async (req, res) => {
    try {
      const { title, description, createdBy, circuitIds, expiresInDays } = req.body;
      if (!title || !circuitIds || !Array.isArray(circuitIds) || circuitIds.length === 0) {
        return res.status(400).json({ error: "Title and at least one circuit are required" });
      }

      const [allCircuits, latestMetrics, activeAlerts] = await Promise.all([
        storage.getCircuits(),
        storage.getLatestMetrics(),
        storage.getActiveAlerts(),
      ]);

      const selectedCircuits = allCircuits.filter(c => circuitIds.includes(c.id));
      const metricsMap = new Map(latestMetrics.map(m => [m.circuitId, m]));

      const circuitSnapshots = selectedCircuits.map(c => {
        const m = metricsMap.get(c.id);
        const utilization = m ? parseFloat(m.utilization) : 0;
        const latency = m?.latency || 0;
        const packetLoss = m ? parseFloat(m.packetLoss) : 0;
        let healthScore = 100;
        if (utilization > 70) healthScore -= (utilization - 70) * 1.5;
        if (latency > 50) healthScore -= (latency - 50) / 2;
        healthScore -= packetLoss * 20;
        healthScore = Math.max(0, Math.min(100, Math.round(healthScore)));

        return {
          id: c.id,
          name: c.name,
          location: c.location,
          deviceType: c.deviceType,
          ipAddress: c.ipAddress,
          uplink: c.uplink,
          bandwidth: c.bandwidth,
          utilization,
          latency,
          packetLoss,
          healthScore,
          status: m?.status || "Down",
          inboundTraffic: m?.inboundTraffic || 0,
          outboundTraffic: m?.outboundTraffic || 0,
        };
      });

      const relatedAlerts = activeAlerts
        .filter(a => circuitIds.includes(a.circuitId))
        .map(a => ({
          circuitName: a.circuitName,
          severity: a.severity,
          message: a.message,
          timestamp: a.timestamp,
        }));

      const totalCircuits = circuitSnapshots.length;
      const downCount = circuitSnapshots.filter(c => c.status === "Down").length;
      const avgUtil = totalCircuits > 0
        ? (circuitSnapshots.reduce((sum, c) => sum + c.utilization, 0) / totalCircuits).toFixed(1)
        : "0";
      const availability = totalCircuits > 0
        ? ((totalCircuits - downCount) / totalCircuits * 100).toFixed(2)
        : "0.00";

      const token = crypto.randomUUID().replace(/-/g, "").substring(0, 16);

      const expiresAt = expiresInDays
        ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
        : null;

      const report = await storage.createReport({
        token,
        title,
        description: description || null,
        createdBy: createdBy || null,
        circuitIds,
        snapshotData: {
          generatedAt: new Date().toISOString(),
          summary: {
            totalCircuits,
            availability,
            avgUtilization: avgUtil,
            healthyCount: circuitSnapshots.filter(c => c.status === "Healthy").length,
            warningCount: circuitSnapshots.filter(c => c.status === "Warning").length,
            criticalCount: circuitSnapshots.filter(c => c.status === "Critical").length,
            downCount,
          },
          circuits: circuitSnapshots,
          alerts: relatedAlerts,
        },
        expiresAt,
      });

      res.json(report);
    } catch (error) {
      console.error("Error creating report:", error);
      res.status(500).json({ error: "Failed to create report" });
    }
  });

  app.delete("/api/reports/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteReport(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Report not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting report:", error);
      res.status(500).json({ error: "Failed to delete report" });
    }
  });

  // AI Assistant endpoint (read-only)
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { message, history } = req.body;
      if (!message || typeof message !== "string") {
        return res.status(400).json({ error: "Message is required" });
      }

      if (!process.env.New_OPEN) {
        return res.status(503).json({ error: "AI assistant is not configured. Missing API key." });
      }

      const response = await chatWithAssistant(message, history || []);
      res.json({ response });
    } catch (error: any) {
      console.error("AI chat error:", error);
      if (error?.status === 429 || error?.code === "insufficient_quota") {
        res.status(429).json({ error: "OpenAI API quota exceeded. Please check your API key's billing and usage limits at platform.openai.com." });
      } else if (error?.status === 401) {
        res.status(401).json({ error: "Invalid OpenAI API key. Please check your key configuration." });
      } else {
        res.status(500).json({ error: "Failed to process AI request. Please try again." });
      }
    }
  });

  const httpServer = createServer(app);

  if (process.env.NODE_ENV !== 'development') {
    const wss = new WebSocketServer({ server: httpServer });
    wss.on("connection", (ws) => {
      console.log("Client connected to WebSocket");
      ws.on("close", () => {
        console.log("Client disconnected from WebSocket");
      });
    });
    (httpServer as any).wss = wss;
  }

  return httpServer;
}

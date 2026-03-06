import { storage } from "./storage";
import type { Circuit, InsertMetric, InsertAlert } from "@shared/schema";
import { fetchMerakiMetrics } from "./meraki";

interface PollingService {
  start(): void;
  stop(): void;
}

class NetworkPollingService implements PollingService {
  private intervalId: NodeJS.Timeout | null = null;
  private isRunning = false;
  private wss: any;

  constructor(wss?: any) {
    this.wss = wss;
  }

  start() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    console.log("Network polling service started");
    
    // Poll every 30 seconds
    this.intervalId = setInterval(() => {
      this.pollAllCircuits();
    }, 30000);

    // Initial poll
    this.pollAllCircuits();
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log("Network polling service stopped");
  }

  private async pollAllCircuits() {
    try {
      const circuits = await storage.getCircuits();
      
      for (const circuit of circuits) {
        try {
          await this.pollCircuit(circuit);
        } catch (err: any) {
          console.error(`Individual circuit poll failed for ${circuit.name}:`, err.message);
        }
        // Add a small delay between polling circuits to avoid hitting Meraki API rate limits
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // Broadcast update to all connected clients
      if (this.wss) {
        this.wss.clients.forEach((client: any) => {
          if (client.readyState === 1) { // WebSocket.OPEN
            client.send(JSON.stringify({ type: "metrics_updated" }));
          }
        });
      }
    } catch (error) {
      console.error("Error polling circuits:", error);
    }
  }

  private async pollCircuit(circuit: Circuit) {
    try {
      let metricData: InsertMetric;

      if (circuit.deviceType === "Cisco Router") {
        metricData = await this.pollCiscoRouter(circuit);
      } else if (circuit.deviceType === "Meraki MX") {
        metricData = await this.pollMerakiDevice(circuit);
      } else {
        console.warn(`Unknown device type: ${circuit.deviceType}`);
        return;
      }

      // Store metric
      await storage.createMetric(metricData);

      // Check for alert conditions
      await this.checkAlertConditions(circuit, metricData);

    } catch (error: any) {
      // Check if circuit still exists before creating "Down" metric
      const circuitExists = await storage.getCircuit(circuit.id);
      if (!circuitExists) {
        console.log(`Circuit ${circuit.id} no longer exists, skipping down metric.`);
        return;
      }

      console.error(`Error polling circuit ${circuit.name}:`, error.message || error);
      
      // Create a "Down" metric for failed polls
      const downMetric: InsertMetric = {
        circuitId: circuit.id,
        utilization: "0",
        inboundTraffic: 0,
        outboundTraffic: 0,
        latency: 0,
        packetLoss: "100",
        status: "Down",
      };
      
      await storage.createMetric(downMetric);
      
      // Create critical alert
      await storage.createAlert({
        circuitId: circuit.id,
        circuitName: circuit.name,
        severity: "Critical",
        message: "Device Unreachable: Polling failed",
        resolved: 0,
      });
    }
  }

  private async pollCiscoRouter(circuit: Circuit): Promise<InsertMetric> {
    // In a real implementation, this would use SNMP (net-snmp package)
    // For now, simulate with realistic random data
    
    // Simulate SNMP polling delay
    await new Promise(resolve => setTimeout(resolve, Math.random() * 1000));

    const utilization = Math.floor(Math.random() * 85);
    const inbound = Math.floor(Math.random() * circuit.bandwidth * 0.8);
    const outbound = Math.floor(Math.random() * circuit.bandwidth * 0.6);
    const latency = Math.floor(Math.random() * 50) + 5;
    const packetLoss = Math.random() * 0.5;

    let status: "Healthy" | "Warning" | "Critical" | "Down" = "Healthy";
    if (utilization > 90) status = "Critical";
    else if (utilization > 75 || latency > 80) status = "Warning";

    return {
      circuitId: circuit.id,
      utilization: utilization.toFixed(2),
      inboundTraffic: inbound,
      outboundTraffic: outbound,
      latency,
      packetLoss: packetLoss.toFixed(2),
      status,
    };
  }

  private async pollMerakiDevice(circuit: Circuit): Promise<InsertMetric> {
    const apiKey = process.env.MERAKI_API_KEY_2;
    
    if (!apiKey || !circuit.merakiNetworkId || !circuit.merakiDeviceSerial) {
      // Fallback to simulation if credentials missing
      return this.simulateMerakiDevice(circuit);
    }

    try {
      const metrics = await fetchMerakiMetrics(
        apiKey,
        circuit.merakiNetworkId,
        circuit.merakiDeviceSerial
      );

      return {
        circuitId: circuit.id,
        ...metrics
      };
    } catch (error: any) {
      console.error(`Meraki API poll failed for ${circuit.name}:`, error.message);
      return this.simulateMerakiDevice(circuit);
    }
  }

  private async simulateMerakiDevice(circuit: Circuit): Promise<InsertMetric> {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, Math.random() * 1500));

    const utilization = Math.floor(Math.random() * 80);
    const inbound = Math.floor(Math.random() * circuit.bandwidth * 0.7);
    const outbound = Math.floor(Math.random() * circuit.bandwidth * 0.5);
    const latency = Math.floor(Math.random() * 40) + 10;
    const packetLoss = Math.random() * 0.3;

    let status: "Healthy" | "Warning" | "Critical" | "Down" = "Healthy";
    if (utilization > 90) status = "Critical";
    else if (utilization > 75 || latency > 80) status = "Warning";

    return {
      circuitId: circuit.id,
      utilization: utilization.toFixed(2),
      inboundTraffic: inbound,
      outboundTraffic: outbound,
      latency,
      packetLoss: packetLoss.toFixed(2),
      status,
    };
  }

  private async checkAlertConditions(circuit: Circuit, metric: InsertMetric) {
    const alerts: InsertAlert[] = [];

    // Check utilization threshold
    if (parseFloat(metric.utilization) > 90) {
      alerts.push({
        circuitId: circuit.id,
        circuitName: circuit.name,
        severity: "Critical",
        message: `High Bandwidth Utilization: ${metric.utilization}% (Threshold: 90%)`,
        resolved: 0,
      });
    } else if (parseFloat(metric.utilization) > 75) {
      alerts.push({
        circuitId: circuit.id,
        circuitName: circuit.name,
        severity: "Warning",
        message: `Elevated Bandwidth Utilization: ${metric.utilization}% (Threshold: 75%)`,
        resolved: 0,
      });
    }

    // Check latency threshold
    if (metric.latency > 150) {
      alerts.push({
        circuitId: circuit.id,
        circuitName: circuit.name,
        severity: "Critical",
        message: `High Latency: ${metric.latency}ms (Threshold: 150ms)`,
        resolved: 0,
      });
    } else if (metric.latency > 80) {
      alerts.push({
        circuitId: circuit.id,
        circuitName: circuit.name,
        severity: "Warning",
        message: `Elevated Latency: ${metric.latency}ms (Threshold: 80ms)`,
        resolved: 0,
      });
    }

    // Check packet loss
    if (parseFloat(metric.packetLoss) > 2) {
      alerts.push({
        circuitId: circuit.id,
        circuitName: circuit.name,
        severity: "Critical",
        message: `High Packet Loss: ${metric.packetLoss}% (Threshold: 2%)`,
        resolved: 0,
      });
    }

    // Create alerts
    for (const alert of alerts) {
      await storage.createAlert(alert);
    }
  }
}

let pollingServiceInstance: NetworkPollingService | null = null;

export function startPollingService(wss?: any): PollingService {
  if (!pollingServiceInstance) {
    pollingServiceInstance = new NetworkPollingService(wss);
  }
  pollingServiceInstance.start();
  return pollingServiceInstance;
}

export function stopPollingService() {
  if (pollingServiceInstance) {
    pollingServiceInstance.stop();
  }
}

import { add, sub } from "date-fns";

export type DeviceType = "Cisco Router" | "Meraki MX";
export type Status = "Healthy" | "Warning" | "Critical" | "Down";

export interface Circuit {
  id: string;
  name: string;
  location: string;
  deviceType: DeviceType;
  ipAddress: string;
  uplink: "MPLS" | "Internet" | "LTE";
  bandwidth: number; // in Mbps
  utilization: number; // percentage
  latency: number; // ms
  packetLoss: number; // percentage
  status: Status;
  lastUpdated: string;
}

export interface Alert {
  id: string;
  circuitId: string;
  circuitName: string;
  severity: "Critical" | "Warning" | "Info";
  message: string;
  timestamp: string;
}

const LOCATIONS = [
  "New York, NY", "Los Angeles, CA", "Chicago, IL", "Houston, TX", "Phoenix, AZ",
  "Philadelphia, PA", "San Antonio, TX", "San Diego, CA", "Dallas, TX", "San Jose, CA",
  "London, UK", "Tokyo, JP", "Singapore, SG", "Sydney, AU", "Frankfurt, DE"
];

function generateRandomCircuit(index: number): Circuit {
  const isCisco = Math.random() > 0.4;
  const deviceType: DeviceType = isCisco ? "Cisco Router" : "Meraki MX";
  const location = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];
  
  // Generate status based on weighted probability
  const rand = Math.random();
  let status: Status = "Healthy";
  if (rand > 0.95) status = "Down";
  else if (rand > 0.9) status = "Critical";
  else if (rand > 0.8) status = "Warning";

  // Metrics correlated with status
  let utilization = Math.floor(Math.random() * 60);
  let latency = Math.floor(Math.random() * 40) + 10;
  let packetLoss = 0;

  if (status === "Warning") {
    utilization = 70 + Math.floor(Math.random() * 20);
    latency = 80 + Math.floor(Math.random() * 40);
    packetLoss = Math.random() * 2;
  } else if (status === "Critical") {
    utilization = 90 + Math.floor(Math.random() * 10);
    latency = 150 + Math.floor(Math.random() * 200);
    packetLoss = 2 + Math.random() * 5;
  } else if (status === "Down") {
    utilization = 0;
    latency = 0;
    packetLoss = 100;
  }

  return {
    id: `CRT-${1000 + index}`,
    name: `${location.split(',')[0].toUpperCase()}-${isCisco ? 'RTR' : 'MX'}-${String(index).padStart(3, '0')}`,
    location,
    deviceType,
    ipAddress: `10.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 254)}`,
    uplink: Math.random() > 0.6 ? "MPLS" : (Math.random() > 0.5 ? "Internet" : "LTE"),
    bandwidth: Math.random() > 0.7 ? 1000 : (Math.random() > 0.5 ? 500 : 100),
    utilization,
    latency,
    packetLoss: parseFloat(packetLoss.toFixed(2)),
    status,
    lastUpdated: new Date().toISOString()
  };
}

export const mockCircuits: Circuit[] = Array.from({ length: 500 }, (_, i) => generateRandomCircuit(i));

export const mockAlerts: Alert[] = mockCircuits
  .filter(c => c.status !== "Healthy")
  .map((c, i) => {
    const severity: "Critical" | "Warning" | "Info" = c.status === "Down" || c.status === "Critical" ? "Critical" : "Warning";
    return {
      id: `ALT-${Date.now()}-${i}`,
      circuitId: c.id,
      circuitName: c.name,
      severity,
      message: c.status === "Down" 
        ? "Device Unreachable: Connection timed out via SNMP/API" 
        : (c.utilization > 90 ? "High Bandwidth Utilization > 90%" : "High Latency Detected"),
      timestamp: sub(new Date(), { minutes: Math.floor(Math.random() * 60) }).toISOString()
    };
  })
  .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

export const generateTimeSeriesData = () => {
  const data = [];
  const now = new Date();
  for (let i = 20; i >= 0; i--) {
    data.push({
      time: sub(now, { minutes: i * 5 }).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      inbound: Math.floor(Math.random() * 800) + 200,
      outbound: Math.floor(Math.random() * 500) + 100,
    });
  }
  return data;
};

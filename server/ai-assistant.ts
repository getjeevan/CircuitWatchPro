import OpenAI from "openai";
import { storage } from "./storage";
import { fetchNetworkTopTalkers } from "./meraki";

const openai = new OpenAI({
  apiKey: process.env.New_OPEN,
  baseURL: "https://openrouter.ai/api/v1",
});

const SYSTEM_PROMPT = `You are CircuitWatch AI, an intelligent read-only network monitoring assistant embedded in the CircuitWatchPro dashboard. You help network administrators analyze circuit health, identify issues, and provide actionable insights.

CAPABILITIES (READ-ONLY):
- Analyze circuit utilization, latency, packet loss, and health scores
- Identify top talkers and high-utilization circuits
- Detect patterns and anomalies in network performance
- Provide capacity planning recommendations
- Generate summary reports of network health
- Explain alert conditions and suggest remediation steps
- Compare circuit performance across locations and device types

RESTRICTIONS:
- You are strictly read-only. You CANNOT modify, create, delete, or change any circuits, alerts, or settings.
- If asked to make changes, politely explain that you can only provide analysis and recommendations.
- Never fabricate data. Only reference actual circuit data provided in context.

RESPONSE STYLE:
- Be concise and technical but approachable
- Use bullet points for clarity
- Include specific numbers and percentages when available
- Flag critical issues prominently
- Provide actionable recommendations where appropriate
- Use network engineering terminology appropriately`;

function formatTrafficKB(kb: number): string {
  if (kb >= 1048576) return (kb / 1048576).toFixed(1) + " GB";
  if (kb >= 1024) return (kb / 1024).toFixed(1) + " MB";
  return kb + " KB";
}

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

async function gatherNetworkContext(): Promise<string> {
  try {
    const [allCircuits, latestMetrics, activeAlerts] = await Promise.all([
      storage.getCircuits(),
      storage.getLatestMetrics(),
      storage.getActiveAlerts(),
    ]);

    const metricsMap = new Map(latestMetrics.map(m => [m.circuitId, m]));

    const circuitSummaries = allCircuits.map(c => {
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
        name: c.name,
        location: c.location,
        deviceType: c.deviceType,
        bandwidth: c.bandwidth,
        uplink: c.uplink,
        utilization: utilization.toFixed(1) + "%",
        latency: latency + "ms",
        packetLoss: packetLoss.toFixed(2) + "%",
        status: m?.status || "Down",
        healthScore,
      };
    });

    const totalCircuits = allCircuits.length;
    const downCount = circuitSummaries.filter(c => c.status === "Down").length;
    const criticalCount = circuitSummaries.filter(c => c.status === "Critical").length;
    const warningCount = circuitSummaries.filter(c => c.status === "Warning").length;
    const healthyCount = circuitSummaries.filter(c => c.status === "Healthy").length;
    const avgUtil = circuitSummaries.length > 0
      ? (circuitSummaries.reduce((sum, c) => sum + parseFloat(c.utilization), 0) / circuitSummaries.length).toFixed(1)
      : "0";
    const availability = totalCircuits > 0
      ? ((totalCircuits - downCount) / totalCircuits * 100).toFixed(2)
      : "0.00";

    const top10Utilized = [...circuitSummaries]
      .sort((a, b) => parseFloat(b.utilization) - parseFloat(a.utilization))
      .slice(0, 10);

    const alertsSummary = activeAlerts.map(a => ({
      circuit: a.circuitName,
      severity: a.severity,
      message: a.message,
      since: a.timestamp,
    }));

    let topTalkersSection = "";
    const apiKey = process.env.MERAKI_API_KEY_2;
    if (apiKey) {
      const merakiCircuits = allCircuits.filter(c => c.merakiNetworkId);
      const topUtilized = merakiCircuits.slice(0, 3);
      const topTalkersResults: string[] = [];

      for (const circuit of topUtilized) {
        try {
          const talkers = await fetchNetworkTopTalkers(apiKey, circuit.merakiNetworkId!, 86400);
          if (talkers.length > 0) {
            const top5 = talkers.slice(0, 5);
            topTalkersResults.push(
              `\n${circuit.name} (${circuit.location}) - Top Talkers (24h):\n` +
              top5.map((t, i) => `  ${i + 1}. ${t.application} → ${t.destination} | ${formatTrafficKB(t.totalTraffic)} total (${formatTrafficKB(t.sent)} sent, ${formatTrafficKB(t.recv)} recv) | ${t.numClients} clients | ${t.flows} flows`).join("\n")
            );
          }
        } catch (e) {
          // Skip if top talkers unavailable for this circuit
        }
      }

      if (topTalkersResults.length > 0) {
        topTalkersSection = `\nTOP TALKERS DATA (from Meraki Traffic Analysis):\n${topTalkersResults.join("\n")}`;
      }
    }

    return `
CURRENT NETWORK STATE (Live Data):
==================================
Total Circuits: ${totalCircuits}
Network Availability: ${availability}%
Average Utilization: ${avgUtil}%
Status Breakdown: ${healthyCount} Healthy, ${warningCount} Warning, ${criticalCount} Critical, ${downCount} Down
Active Alerts: ${activeAlerts.length}

TOP 10 HIGHEST UTILIZED CIRCUITS:
${top10Utilized.map((c, i) => `${i + 1}. ${c.name} (${c.location}) - ${c.utilization} util, ${c.latency} latency, ${c.packetLoss} loss, Status: ${c.status}, Health: ${c.healthScore}/100, BW: ${c.bandwidth}Mbps`).join("\n")}
${topTalkersSection}

ALL CIRCUITS (${totalCircuits} total):
${circuitSummaries.map(c => `- ${c.name} | ${c.location} | ${c.deviceType} | ${c.uplink} | BW: ${c.bandwidth}Mbps | Util: ${c.utilization} | Latency: ${c.latency} | Loss: ${c.packetLoss} | Status: ${c.status} | Health: ${c.healthScore}/100`).join("\n")}

ACTIVE ALERTS (${activeAlerts.length}):
${alertsSummary.length > 0 ? alertsSummary.map(a => `- [${a.severity}] ${a.circuit}: ${a.message} (since ${new Date(a.since).toLocaleString()})`).join("\n") : "No active alerts."}
`;
  } catch (error) {
    console.error("Error gathering network context:", error);
    return "Unable to fetch current network data. Please try again.";
  }
}

export async function chatWithAssistant(
  userMessage: string,
  conversationHistory: ChatMessage[] = []
): Promise<string> {
  const networkContext = await gatherNetworkContext();

  const messages: ChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    {
      role: "system",
      content: `Here is the current network monitoring data for context:\n${networkContext}`,
    },
    ...conversationHistory.slice(-10),
    { role: "user", content: userMessage },
  ];

  const response = await openai.chat.completions.create({
    model: "openai/gpt-4o",
    messages: messages as any,
    temperature: 0.3,
    max_tokens: 1500,
  });

  return response.choices[0]?.message?.content || "I'm unable to generate a response at this time.";
}

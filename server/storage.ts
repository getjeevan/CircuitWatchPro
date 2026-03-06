import { 
  type Circuit, type InsertCircuit,
  type Metric, type InsertMetric,
  type Alert, type InsertAlert,
  type Report, type InsertReport,
  circuits, metrics, alerts, reports
} from "@shared/schema";
import { drizzle } from "drizzle-orm/neon-serverless";
import { eq, desc, and, sql } from "drizzle-orm";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";

// Configure WebSocket for Neon in Node.js environment
neonConfig.webSocketConstructor = ws;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

export interface IStorage {
  // Circuit operations
  getCircuits(): Promise<Circuit[]>;
  getCircuit(id: string): Promise<Circuit | undefined>;
  createCircuit(circuit: InsertCircuit): Promise<Circuit>;
  updateCircuit(id: string, circuit: Partial<InsertCircuit>): Promise<Circuit | undefined>;
  deleteCircuit(id: string): Promise<boolean>;

  // Metric operations
  createMetric(metric: InsertMetric): Promise<Metric>;
  getLatestMetrics(): Promise<Metric[]>;
  getCircuitMetrics(circuitId: string, limit?: number): Promise<Metric[]>;
  getMetricsForTimeRange(hours: number): Promise<Metric[]>;

  // Alert operations
  getActiveAlerts(): Promise<Alert[]>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  resolveAlert(id: string): Promise<boolean>;

  // Report operations
  getReports(): Promise<Report[]>;
  getReportByToken(token: string): Promise<Report | undefined>;
  createReport(report: InsertReport): Promise<Report>;
  deleteReport(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // Circuit operations
  async getCircuits(): Promise<Circuit[]> {
    return db.select().from(circuits).orderBy(desc(circuits.createdAt));
  }

  async getCircuit(id: string): Promise<Circuit | undefined> {
    const result = await db.select().from(circuits).where(eq(circuits.id, id));
    return result[0];
  }

  async createCircuit(circuit: InsertCircuit): Promise<Circuit> {
    const result = await db.insert(circuits).values(circuit).returning();
    return result[0];
  }

  async updateCircuit(id: string, circuit: Partial<InsertCircuit>): Promise<Circuit | undefined> {
    const result = await db
      .update(circuits)
      .set({ ...circuit, updatedAt: new Date() })
      .where(eq(circuits.id, id))
      .returning();
    return result[0];
  }

  async deleteCircuit(id: string): Promise<boolean> {
    const result = await db.delete(circuits).where(eq(circuits.id, id)).returning();
    return result.length > 0;
  }

  // Metric operations
  async createMetric(metric: InsertMetric): Promise<Metric> {
    const result = await db.insert(metrics).values(metric).returning();
    return result[0];
  }

  async getLatestMetrics(): Promise<Metric[]> {
    // Get the latest metric for each circuit
    const latestMetrics = await db
      .select()
      .from(metrics)
      .where(
        sql`(circuit_id, timestamp) IN (
          SELECT circuit_id, MAX(timestamp) 
          FROM ${metrics} 
          GROUP BY circuit_id
        )`
      );
    return latestMetrics;
  }

  async getCircuitMetrics(circuitId: string, limit: number = 100): Promise<Metric[]> {
    return db
      .select()
      .from(metrics)
      .where(eq(metrics.circuitId, circuitId))
      .orderBy(desc(metrics.timestamp))
      .limit(limit);
  }

  async getMetricsForTimeRange(hours: number): Promise<Metric[]> {
    const cutoffTime = new Date(Date.now() - hours * 60 * 60 * 1000);
    return db
      .select()
      .from(metrics)
      .where(sql`${metrics.timestamp} >= ${cutoffTime}`)
      .orderBy(metrics.timestamp);
  }

  // Alert operations
  async getActiveAlerts(): Promise<Alert[]> {
    return db
      .select()
      .from(alerts)
      .where(eq(alerts.resolved, 0))
      .orderBy(desc(alerts.timestamp));
  }

  async createAlert(alert: InsertAlert): Promise<Alert> {
    const result = await db.insert(alerts).values(alert).returning();
    return result[0];
  }

  async resolveAlert(id: string): Promise<boolean> {
    const result = await db
      .update(alerts)
      .set({ resolved: 1, resolvedAt: new Date() })
      .where(eq(alerts.id, id))
      .returning();
    return result.length > 0;
  }

  async getReports(): Promise<Report[]> {
    return db.select().from(reports).orderBy(desc(reports.createdAt));
  }

  async getReportByToken(token: string): Promise<Report | undefined> {
    const result = await db.select().from(reports).where(eq(reports.token, token));
    return result[0];
  }

  async createReport(report: InsertReport): Promise<Report> {
    const result = await db.insert(reports).values(report).returning();
    return result[0];
  }

  async deleteReport(id: string): Promise<boolean> {
    const result = await db.delete(reports).where(eq(reports.id, id)).returning();
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();

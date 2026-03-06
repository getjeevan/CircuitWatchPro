import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, decimal, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const circuits = pgTable("circuits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  location: text("location").notNull(),
  deviceType: text("device_type").notNull(),
  ipAddress: text("ip_address").notNull(),
  uplink: text("uplink").notNull(),
  bandwidth: integer("bandwidth").notNull(),
  
  snmpCommunity: text("snmp_community"),
  snmpVersion: text("snmp_version"),
  
  merakiNetworkId: text("meraki_network_id"),
  merakiDeviceSerial: text("meraki_device_serial"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const metrics = pgTable("metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  circuitId: varchar("circuit_id").notNull().references(() => circuits.id, { onDelete: "cascade" }),
  
  utilization: decimal("utilization", { precision: 5, scale: 2 }).notNull(),
  inboundTraffic: integer("inbound_traffic").notNull(),
  outboundTraffic: integer("outbound_traffic").notNull(),
  latency: integer("latency").notNull(),
  packetLoss: decimal("packet_loss", { precision: 5, scale: 2 }).notNull(),
  status: text("status").notNull(),
  
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const alerts = pgTable("alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  circuitId: varchar("circuit_id").notNull().references(() => circuits.id, { onDelete: "cascade" }),
  circuitName: text("circuit_name").notNull(),
  
  severity: text("severity").notNull(),
  message: text("message").notNull(),
  
  resolved: integer("resolved").default(0).notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  resolvedAt: timestamp("resolved_at"),
});

export const reports = pgTable("reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  token: varchar("token").notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  createdBy: text("created_by"),
  snapshotData: jsonb("snapshot_data").notNull(),
  circuitIds: text("circuit_ids").array().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at"),
});

export const insertCircuitSchema = createInsertSchema(circuits).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMetricSchema = createInsertSchema(metrics).omit({
  id: true,
  timestamp: true,
});

export const insertAlertSchema = createInsertSchema(alerts).omit({
  id: true,
  timestamp: true,
  resolvedAt: true,
});

export type Circuit = typeof circuits.$inferSelect;
export type InsertCircuit = z.infer<typeof insertCircuitSchema>;

export type Metric = typeof metrics.$inferSelect;
export type InsertMetric = z.infer<typeof insertMetricSchema>;

export type Alert = typeof alerts.$inferSelect;
export type InsertAlert = z.infer<typeof insertAlertSchema>;

export const insertReportSchema = createInsertSchema(reports).omit({
  id: true,
  createdAt: true,
});

export type Report = typeof reports.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;

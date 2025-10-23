import {
  users,
  services,
  serviceChecks,
  alerts,
  webhookConfigs,
  type User,
  type UpsertUser,
  type Service,
  type InsertService,
  type ServiceCheck,
  type Alert,
  type InsertAlert,
  type WebhookConfig,
  type InsertWebhookConfig,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, gte, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser2FA(userId: string, secret: string, enabled: boolean): Promise<void>;

  // Service operations
  getUserServices(userId: string): Promise<Service[]>;
  getService(id: string): Promise<Service | undefined>;
  createService(service: InsertService & { userId: string }): Promise<Service>;
  updateService(id: string, data: Partial<InsertService>): Promise<Service>;
  deleteService(id: string): Promise<void>;
  updateServiceStatus(
    id: string,
    status: string,
    responseTime?: number
  ): Promise<void>;

  // Service check operations
  createServiceCheck(check: Omit<ServiceCheck, "id" | "checkedAt">): Promise<void>;
  getServiceChecks(serviceId: string, since: Date): Promise<ServiceCheck[]>;
  getServiceUptime(serviceId: string, since: Date): Promise<number>;

  // Alert operations
  getUserAlerts(userId: string): Promise<Array<Alert & { serviceName: string }>>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  dismissAlert(id: string): Promise<void>;
  dismissAllUserAlerts(userId: string): Promise<void>;

  // Webhook config operations
  getUserWebhookConfigs(userId: string): Promise<WebhookConfig[]>;
  upsertWebhookConfig(config: InsertWebhookConfig): Promise<WebhookConfig>;
  getEnabledWebhooks(userId: string): Promise<WebhookConfig[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUser2FA(
    userId: string,
    secret: string,
    enabled: boolean
  ): Promise<void> {
    await db
      .update(users)
      .set({
        twoFactorSecret: secret,
        twoFactorEnabled: enabled,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }

  // Service operations
  async getUserServices(userId: string): Promise<Service[]> {
    return await db
      .select()
      .from(services)
      .where(eq(services.userId, userId))
      .orderBy(desc(services.createdAt));
  }

  async getService(id: string): Promise<Service | undefined> {
    const [service] = await db.select().from(services).where(eq(services.id, id));
    return service;
  }

  async createService(service: InsertService & { userId: string }): Promise<Service> {
    const [newService] = await db.insert(services).values(service).returning();
    return newService;
  }

  async updateService(id: string, data: Partial<InsertService>): Promise<Service> {
    const [updated] = await db
      .update(services)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(services.id, id))
      .returning();
    return updated;
  }

  async deleteService(id: string): Promise<void> {
    await db.delete(services).where(eq(services.id, id));
  }

  async updateServiceStatus(
    id: string,
    status: string,
    responseTime?: number
  ): Promise<void> {
    await db
      .update(services)
      .set({
        status,
        responseTime,
        lastChecked: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(services.id, id));
  }

  // Service check operations
  async createServiceCheck(
    check: Omit<ServiceCheck, "id" | "checkedAt">
  ): Promise<void> {
    await db.insert(serviceChecks).values(check);
  }

  async getServiceChecks(serviceId: string, since: Date): Promise<ServiceCheck[]> {
    return await db
      .select()
      .from(serviceChecks)
      .where(
        and(eq(serviceChecks.serviceId, serviceId), gte(serviceChecks.checkedAt, since))
      )
      .orderBy(desc(serviceChecks.checkedAt));
  }

  async getServiceUptime(serviceId: string, since: Date): Promise<number> {
    const checks = await this.getServiceChecks(serviceId, since);
    if (checks.length === 0) return 100;

    const upChecks = checks.filter((c) => c.status === "up").length;
    return (upChecks / checks.length) * 100;
  }

  // Alert operations
  async getUserAlerts(userId: string): Promise<Array<Alert & { serviceName: string }>> {
    const result = await db
      .select({
        id: alerts.id,
        serviceId: alerts.serviceId,
        severity: alerts.severity,
        title: alerts.title,
        message: alerts.message,
        dismissed: alerts.dismissed,
        createdAt: alerts.createdAt,
        serviceName: services.name,
      })
      .from(alerts)
      .innerJoin(services, eq(alerts.serviceId, services.id))
      .where(and(eq(services.userId, userId), eq(alerts.dismissed, false)))
      .orderBy(desc(alerts.createdAt));

    return result;
  }

  async createAlert(alert: InsertAlert): Promise<Alert> {
    const [newAlert] = await db.insert(alerts).values(alert).returning();
    return newAlert;
  }

  async dismissAlert(id: string): Promise<void> {
    await db.update(alerts).set({ dismissed: true }).where(eq(alerts.id, id));
  }

  async dismissAllUserAlerts(userId: string): Promise<void> {
    await db
      .update(alerts)
      .set({ dismissed: true })
      .where(
        sql`${alerts.serviceId} IN (SELECT id FROM ${services} WHERE user_id = ${userId})`
      );
  }

  // Webhook config operations
  async getUserWebhookConfigs(userId: string): Promise<WebhookConfig[]> {
    return await db
      .select()
      .from(webhookConfigs)
      .where(eq(webhookConfigs.userId, userId));
  }

  async upsertWebhookConfig(config: InsertWebhookConfig): Promise<WebhookConfig> {
    const [webhookConfig] = await db
      .insert(webhookConfigs)
      .values(config)
      .onConflictDoUpdate({
        target: [webhookConfigs.userId, webhookConfigs.platform],
        set: {
          ...config,
          updatedAt: new Date(),
        },
      })
      .returning();
    return webhookConfig;
  }

  async getEnabledWebhooks(userId: string): Promise<WebhookConfig[]> {
    return await db
      .select()
      .from(webhookConfigs)
      .where(and(eq(webhookConfigs.userId, userId), eq(webhookConfigs.enabled, true)));
  }
}

export const storage = new DatabaseStorage();

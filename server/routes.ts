import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer } from "ws";
import { storage } from "./storage";
import speakeasy from "speakeasy";
import QRCode from "qrcode";
import {
  insertServiceSchema,
  insertAlertSchema,
  insertWebhookConfigSchema,
} from "@shared/schema";
import { fromZodError } from "zod-validation-error";

// Determine authentication mode
const isStandaloneMode = !process.env.REPLIT_DOMAINS;

// Conditional authentication setup
async function loadAuthModule() {
  if (isStandaloneMode) {
    console.log("Running in STANDALONE mode - using local authentication");
    const localAuth = await import("./localAuth");
    return {
      setupAuth: localAuth.setupLocalAuth,
      isAuthenticated: localAuth.isAuthenticated,
    };
  } else {
    console.log("Running in REPLIT mode - using Replit Auth");
    const replitAuth = await import("./replitAuth");
    return {
      setupAuth: replitAuth.setupAuth,
      isAuthenticated: replitAuth.isAuthenticated,
    };
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Load authentication module based on mode
  const { setupAuth, isAuthenticated } = await loadAuthModule();

  // Auth middleware - uses either Replit Auth or Local Auth
  await setupAuth(app);

  // Auth mode detection endpoint (public)
  app.get("/api/auth/mode", (req, res) => {
    res.json({ mode: isStandaloneMode ? "standalone" : "replit" });
  });

  // Auth routes
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      // Don't expose 2FA secret to frontend
      const { twoFactorSecret, ...userWithout2FASecret } = user;
      res.json(userWithout2FASecret);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // 2FA routes
  app.post("/api/auth/2fa/setup", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const secret = speakeasy.generateSecret({
        name: `HomeLab Monitor (${user.email})`,
      });

      // Generate QR code
      const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url!);

      res.json({
        secret: secret.base32,
        qrCode: qrCodeUrl,
      });
    } catch (error) {
      console.error("Error setting up 2FA:", error);
      res.status(500).json({ message: "Failed to setup 2FA" });
    }
  });

  app.post("/api/auth/2fa/verify", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { secret, token } = req.body;

      const verified = speakeasy.totp.verify({
        secret,
        encoding: "base32",
        token,
      });

      if (!verified) {
        return res.status(400).json({ message: "Invalid verification code" });
      }

      // Enable 2FA for user
      await storage.updateUser2FA(userId, secret, true);

      res.json({ success: true });
    } catch (error) {
      console.error("Error verifying 2FA:", error);
      res.status(500).json({ message: "Failed to verify 2FA" });
    }
  });

  app.post("/api/auth/2fa/disable", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.updateUser2FA(userId, "", false);
      res.json({ success: true });
    } catch (error) {
      console.error("Error disabling 2FA:", error);
      res.status(500).json({ message: "Failed to disable 2FA" });
    }
  });

  // Service routes
  app.get("/api/services", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const services = await storage.getUserServices(userId);
      res.json(services);
    } catch (error) {
      console.error("Error fetching services:", error);
      res.status(500).json({ message: "Failed to fetch services" });
    }
  });

  app.get("/api/services/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const service = await storage.getService(req.params.id);

      if (!service || service.userId !== userId) {
        return res.status(404).json({ message: "Service not found" });
      }

      res.json(service);
    } catch (error) {
      console.error("Error fetching service:", error);
      res.status(500).json({ message: "Failed to fetch service" });
    }
  });

  app.post("/api/services", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const result = insertServiceSchema.safeParse(req.body);

      if (!result.success) {
        return res.status(400).json({
          message: fromZodError(result.error).message,
        });
      }

      const service = await storage.createService({ ...result.data, userId });
      res.json(service);
    } catch (error) {
      console.error("Error creating service:", error);
      res.status(500).json({ message: "Failed to create service" });
    }
  });

  app.patch("/api/services/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const service = await storage.getService(req.params.id);

      if (!service || service.userId !== userId) {
        return res.status(404).json({ message: "Service not found" });
      }

      const updated = await storage.updateService(req.params.id, req.body);
      res.json(updated);
    } catch (error) {
      console.error("Error updating service:", error);
      res.status(500).json({ message: "Failed to update service" });
    }
  });

  app.delete("/api/services/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const service = await storage.getService(req.params.id);

      if (!service || service.userId !== userId) {
        return res.status(404).json({ message: "Service not found" });
      }

      await storage.deleteService(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting service:", error);
      res.status(500).json({ message: "Failed to delete service" });
    }
  });

  app.get(
    "/api/services/:id/uptime",
    isAuthenticated,
    async (req: any, res) => {
      try {
        const userId = req.user.claims.sub;
        const service = await storage.getService(req.params.id);

        if (!service || service.userId !== userId) {
          return res.status(404).json({ message: "Service not found" });
        }

        const since = new Date(Date.now() - 24 * 60 * 60 * 1000); // Last 24 hours
        const uptime = await storage.getServiceUptime(req.params.id, since);

        res.json({ uptime });
      } catch (error) {
        console.error("Error fetching uptime:", error);
        res.status(500).json({ message: "Failed to fetch uptime" });
      }
    },
  );

  // Alert routes
  app.get("/api/alerts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const alerts = await storage.getUserAlerts(userId);
      res.json(alerts);
    } catch (error) {
      console.error("Error fetching alerts:", error);
      res.status(500).json({ message: "Failed to fetch alerts" });
    }
  });

  app.post(
    "/api/alerts/:id/dismiss",
    isAuthenticated,
    async (req: any, res) => {
      try {
        await storage.dismissAlert(req.params.id);
        res.json({ success: true });
      } catch (error) {
        console.error("Error dismissing alert:", error);
        res.status(500).json({ message: "Failed to dismiss alert" });
      }
    },
  );

  app.post(
    "/api/alerts/dismiss-all",
    isAuthenticated,
    async (req: any, res) => {
      try {
        const userId = req.user.claims.sub;
        await storage.dismissAllUserAlerts(userId);
        res.json({ success: true });
      } catch (error) {
        console.error("Error dismissing all alerts:", error);
        res.status(500).json({ message: "Failed to dismiss all alerts" });
      }
    },
  );

  // Webhook config routes
  app.get("/api/webhooks", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const webhooks = await storage.getUserWebhookConfigs(userId);
      res.json(webhooks);
    } catch (error) {
      console.error("Error fetching webhooks:", error);
      res.status(500).json({ message: "Failed to fetch webhooks" });
    }
  });

  app.post("/api/webhooks", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const result = insertWebhookConfigSchema.safeParse({
        ...req.body,
        userId,
      });

      if (!result.success) {
        return res.status(400).json({
          message: fromZodError(result.error).message,
        });
      }

      const webhook = await storage.upsertWebhookConfig(result.data);
      res.json(webhook);
    } catch (error) {
      console.error("Error saving webhook:", error);
      res.status(500).json({ message: "Failed to save webhook" });
    }
  });

  // Create HTTP server
  const httpServer = createServer(app);

  // Set up WebSocket for real-time updates on a specific path
  const wss = new WebSocketServer({ noServer: true });

  httpServer.on("upgrade", (request, socket, head) => {
    // Only handle /ws path for monitoring websocket
    if (request.url === "/ws") {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request);
      });
    }
    // Let Vite handle other WebSocket connections (HMR)
  });

  wss.on("connection", (ws) => {
    console.log("Monitoring WebSocket client connected");

    ws.on("close", () => {
      console.log("Monitoring WebSocket client disconnected");
    });
  });

  // Store wss for use in monitoring service
  (httpServer as any).wss = wss;

  return httpServer;
}

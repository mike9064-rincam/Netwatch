import { storage } from "./storage";
import type { Service } from "@shared/schema";

interface MonitoringResult {
  status: "up" | "down" | "degraded";
  responseTime?: number;
  errorMessage?: string;
}

async function checkService(service: Service): Promise<MonitoringResult> {
  const startTime = Date.now();

  try {
    const url = service.url.startsWith("http") 
      ? service.url 
      : `http://${service.url}`;

    const response = await fetch(url, {
      method: "HEAD",
      signal: AbortSignal.timeout(10000), // 10 second timeout
    });

    const responseTime = Date.now() - startTime;

    if (response.ok) {
      // Consider responses over 500ms as degraded
      const status = responseTime > 500 ? "degraded" : "up";
      return { status, responseTime };
    } else {
      return {
        status: "down",
        responseTime,
        errorMessage: `HTTP ${response.status} ${response.statusText}`,
      };
    }
  } catch (error: any) {
    const responseTime = Date.now() - startTime;
    return {
      status: "down",
      responseTime,
      errorMessage: error.message || "Connection failed",
    };
  }
}

async function checkAllServices(wss?: any) {
  try {
    // Get all services from database
    const allUsers = await storage.getAllUsers();
    
    for (const user of allUsers) {
      const services = await storage.getUserServices(user.id);

      for (const service of services) {
        // Check if it's time to check this service
        const now = Date.now();
        const lastChecked = service.lastChecked?.getTime() || 0;
        const checkInterval = (service.checkInterval || 60) * 1000;

        if (now - lastChecked < checkInterval) {
          continue;
        }

        // Perform health check
        const result = await checkService(service);

        // Update service status
        await storage.updateServiceStatus(
          service.id,
          result.status,
          result.responseTime
        );

        // Record check in history
        await storage.createServiceCheck({
          serviceId: service.id,
          status: result.status,
          responseTime: result.responseTime ?? null,
          errorMessage: result.errorMessage ?? null,
        });

        // Create alert if service went down
        if (result.status === "down" && service.status !== "down") {
          await storage.createAlert({
            serviceId: service.id,
            severity: "critical",
            title: "Service Down",
            message: `${service.name} is not responding. ${result.errorMessage || ""}`,
          });

          // Send webhook notifications
          await sendWebhookNotifications(user.id, {
            serviceName: service.name,
            status: "down",
            message: result.errorMessage || "Service is not responding",
          });
        } else if (result.status === "up" && service.status === "down") {
          // Service recovered
          await storage.createAlert({
            serviceId: service.id,
            severity: "info",
            title: "Service Restored",
            message: `${service.name} has been restored successfully.`,
          });

          await sendWebhookNotifications(user.id, {
            serviceName: service.name,
            status: "up",
            message: "Service has been restored",
          });
        } else if (result.status === "degraded" && service.status === "up") {
          await storage.createAlert({
            serviceId: service.id,
            severity: "warning",
            title: "High Response Time",
            message: `${service.name} response time is above 500ms threshold.`,
          });
        }

        // Broadcast status update via WebSocket
        if (wss) {
          wss.clients.forEach((client: any) => {
            if (client.readyState === 1) { // OPEN
              client.send(JSON.stringify({
                type: "service_update",
                service: {
                  id: service.id,
                  status: result.status,
                  responseTime: result.responseTime,
                  lastChecked: new Date(),
                },
              }));
            }
          });
        }
      }
    }
  } catch (error) {
    console.error("Error in monitoring service:", error);
  }
}

async function sendWebhookNotifications(
  userId: string,
  data: { serviceName: string; status: string; message: string }
) {
  try {
    const webhooks = await storage.getEnabledWebhooks(userId);

    for (const webhook of webhooks) {
      try {
        if (webhook.platform === "discord" && webhook.webhookUrl) {
          await fetch(webhook.webhookUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              embeds: [{
                title: `🔴 ${data.serviceName} - ${data.status.toUpperCase()}`,
                description: data.message,
                color: data.status === "down" ? 15158332 : 3066993, // Red or green
                timestamp: new Date().toISOString(),
              }],
            }),
          });
        } else if (webhook.platform === "slack" && webhook.webhookUrl) {
          await fetch(webhook.webhookUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              text: `*${data.serviceName}* - ${data.status.toUpperCase()}`,
              attachments: [{
                text: data.message,
                color: data.status === "down" ? "danger" : "good",
              }],
            }),
          });
        } else if (webhook.platform === "telegram" && webhook.botToken && webhook.chatId) {
          await fetch(`https://api.telegram.org/bot${webhook.botToken}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: webhook.chatId,
              text: `🔔 *${data.serviceName}*\n\nStatus: ${data.status.toUpperCase()}\n${data.message}`,
              parse_mode: "Markdown",
            }),
          });
        } else if (webhook.platform === "mattermost" && webhook.webhookUrl) {
          await fetch(webhook.webhookUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              text: `**${data.serviceName}** - ${data.status.toUpperCase()}\n\n${data.message}`,
            }),
          });
        } else if (webhook.platform === "teams" && webhook.webhookUrl) {
          await fetch(webhook.webhookUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              "@type": "MessageCard",
              "@context": "https://schema.org/extensions",
              summary: `${data.serviceName} - ${data.status}`,
              themeColor: data.status === "down" ? "FF0000" : "00FF00",
              sections: [{
                activityTitle: data.serviceName,
                activitySubtitle: data.status.toUpperCase(),
                text: data.message,
              }],
            }),
          });
        }
      } catch (error) {
        console.error(`Error sending ${webhook.platform} webhook:`, error);
      }
    }
  } catch (error) {
    console.error("Error sending webhook notifications:", error);
  }
}

export function startMonitoring(httpServer: any) {
  const wss = httpServer.wss;

  // Run monitoring every 30 seconds
  setInterval(() => {
    checkAllServices(wss);
  }, 30000);

  // Run initial check
  checkAllServices(wss);

  console.log("Monitoring service started");
}

import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Shield, Bell, User, Mail, LogOut } from "lucide-react";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const { data: webhooks = [] } = useQuery<any[]>({
    queryKey: ["/api/webhooks"],
  });

  // Detect auth mode
  const { data: authMode } = useQuery<{ mode: "standalone" | "replit" }>({
    queryKey: ["/api/auth/mode"],
  });
  const isStandalone = authMode?.mode === "standalone";

  const [discordUrl, setDiscordUrl] = useState("");
  const [slackUrl, setSlackUrl] = useState("");
  const [telegramToken, setTelegramToken] = useState("");
  const [telegramChat, setTelegramChat] = useState("");
  const [mattermostUrl, setMattermostUrl] = useState("");
  const [teamsUrl, setTeamsUrl] = useState("");

  const [discordEnabled, setDiscordEnabled] = useState(false);
  const [slackEnabled, setSlackEnabled] = useState(false);
  const [telegramEnabled, setTelegramEnabled] = useState(false);
  const [mattermostEnabled, setMattermostEnabled] = useState(false);
  const [teamsEnabled, setTeamsEnabled] = useState(false);

  useEffect(() => {
    if (webhooks.length > 0) {
      webhooks.forEach((webhook: any) => {
        if (webhook.platform === "discord") {
          setDiscordUrl(webhook.webhookUrl || "");
          setDiscordEnabled(webhook.enabled);
        } else if (webhook.platform === "slack") {
          setSlackUrl(webhook.webhookUrl || "");
          setSlackEnabled(webhook.enabled);
        } else if (webhook.platform === "telegram") {
          setTelegramToken(webhook.botToken || "");
          setTelegramChat(webhook.chatId || "");
          setTelegramEnabled(webhook.enabled);
        } else if (webhook.platform === "mattermost") {
          setMattermostUrl(webhook.webhookUrl || "");
          setMattermostEnabled(webhook.enabled);
        } else if (webhook.platform === "teams") {
          setTeamsUrl(webhook.webhookUrl || "");
          setTeamsEnabled(webhook.enabled);
        }
      });
    }
  }, [webhooks]);

  const saveWebhookMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("/api/webhooks", "POST", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/webhooks"] });
      toast({
        title: "Success",
        description: "Webhook settings saved successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save webhook settings",
        variant: "destructive",
      });
    },
  });

  const disable2FAMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("/api/auth/2fa/disable", "POST");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Success",
        description: "2FA disabled successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to disable 2FA",
        variant: "destructive",
      });
    },
  });

  const handleSaveWebhooks = () => {
    const webhooksToSave = [
      { platform: "discord", enabled: discordEnabled, webhookUrl: discordUrl },
      { platform: "slack", enabled: slackEnabled, webhookUrl: slackUrl },
      {
        platform: "telegram",
        enabled: telegramEnabled,
        botToken: telegramToken,
        chatId: telegramChat,
      },
      {
        platform: "mattermost",
        enabled: mattermostEnabled,
        webhookUrl: mattermostUrl,
      },
      { platform: "teams", enabled: teamsEnabled, webhookUrl: teamsUrl },
    ];

    webhooksToSave.forEach((webhook) => {
      saveWebhookMutation.mutate(webhook);
    });
  };

  const handleDisable2FA = () => {
    disable2FAMutation.mutate();
  };

  const handleEnable2FA = () => {
    setLocation("/2fa-setup");
  };

  const logoutMutation = useMutation({
    mutationFn: async () => {
      if (isStandalone) {
        return await apiRequest("/api/auth/logout", "POST");
      } else {
        // For Replit auth, redirect to logout endpoint
        window.location.href = "/api/logout";
        return Promise.resolve();
      }
    },
    onSuccess: () => {
      if (isStandalone) {
        queryClient.clear();
        setLocation("/auth");
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to log out",
        variant: "destructive",
      });
    },
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your account and preferences
        </p>
      </div>

      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <User className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-xl font-semibold">Profile</h2>
        </div>
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={user?.profileImageUrl || ""} />
              <AvatarFallback className="bg-primary/10 text-primary text-xl">
                {user?.firstName?.[0] || user?.email?.[0] || "U"}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">
                {user?.firstName || user?.lastName
                  ? `${user?.firstName || ""} ${user?.lastName || ""}`.trim()
                  : "User"}
              </p>
              <p className="text-sm text-muted-foreground">{user?.email || ""}</p>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                defaultValue={
                  user?.firstName || user?.lastName
                    ? `${user?.firstName || ""} ${user?.lastName || ""}`.trim()
                    : ""
                }
                disabled
                data-testid="input-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                defaultValue={user?.email || ""}
                disabled
                data-testid="input-email"
              />
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Profile information is managed by your authentication provider.
          </p>
          <div className="pt-4 border-t">
            <Button
              variant="destructive"
              onClick={handleLogout}
              disabled={logoutMutation.isPending}
              data-testid="button-logout"
              className="w-full sm:w-auto"
            >
              <LogOut className="h-4 w-4 mr-2" />
              {logoutMutation.isPending ? "Logging out..." : "Log Out"}
            </Button>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-xl font-semibold">Security</h2>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Two-Factor Authentication</Label>
              <p className="text-sm text-muted-foreground">
                {user?.twoFactorEnabled
                  ? "Your account is protected with 2FA"
                  : "Add an extra layer of security"}
              </p>
            </div>
            {user?.twoFactorEnabled ? (
              <Button
                variant="outline"
                onClick={handleDisable2FA}
                disabled={disable2FAMutation.isPending}
                data-testid="button-disable-2fa"
              >
                Disable
              </Button>
            ) : (
              <Button onClick={handleEnable2FA} data-testid="button-enable-2fa">
                Enable
              </Button>
            )}
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <Bell className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-xl font-semibold">Webhook Notifications</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-6">
          Configure webhooks to receive alerts in your preferred platforms
        </p>
        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="discord-webhook">Discord Webhook</Label>
              <Switch
                id="discord-enabled"
                checked={discordEnabled}
                onCheckedChange={setDiscordEnabled}
                data-testid="switch-discord-enabled"
              />
            </div>
            <Input
              id="discord-webhook"
              placeholder="https://discord.com/api/webhooks/..."
              type="url"
              value={discordUrl}
              onChange={(e) => setDiscordUrl(e.target.value)}
              data-testid="input-discord-webhook"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="slack-webhook">Slack Webhook</Label>
              <Switch
                id="slack-enabled"
                checked={slackEnabled}
                onCheckedChange={setSlackEnabled}
                data-testid="switch-slack-enabled"
              />
            </div>
            <Input
              id="slack-webhook"
              placeholder="https://hooks.slack.com/services/..."
              type="url"
              value={slackUrl}
              onChange={(e) => setSlackUrl(e.target.value)}
              data-testid="input-slack-webhook"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="telegram-bot">Telegram Bot</Label>
              <Switch
                id="telegram-enabled"
                checked={telegramEnabled}
                onCheckedChange={setTelegramEnabled}
                data-testid="switch-telegram-enabled"
              />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <Input
                id="telegram-bot"
                placeholder="Bot Token"
                value={telegramToken}
                onChange={(e) => setTelegramToken(e.target.value)}
                data-testid="input-telegram-token"
              />
              <Input
                id="telegram-chat"
                placeholder="Chat ID"
                value={telegramChat}
                onChange={(e) => setTelegramChat(e.target.value)}
                data-testid="input-telegram-chat"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="mattermost-webhook">Mattermost Webhook</Label>
              <Switch
                id="mattermost-enabled"
                checked={mattermostEnabled}
                onCheckedChange={setMattermostEnabled}
                data-testid="switch-mattermost-enabled"
              />
            </div>
            <Input
              id="mattermost-webhook"
              placeholder="https://mattermost.example.com/hooks/..."
              type="url"
              value={mattermostUrl}
              onChange={(e) => setMattermostUrl(e.target.value)}
              data-testid="input-mattermost-webhook"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="teams-webhook">Microsoft Teams Webhook</Label>
              <Switch
                id="teams-enabled"
                checked={teamsEnabled}
                onCheckedChange={setTeamsEnabled}
                data-testid="switch-teams-enabled"
              />
            </div>
            <Input
              id="teams-webhook"
              placeholder="https://outlook.office.com/webhook/..."
              type="url"
              value={teamsUrl}
              onChange={(e) => setTeamsUrl(e.target.value)}
              data-testid="input-teams-webhook"
            />
          </div>

          <Button
            className="w-full"
            onClick={handleSaveWebhooks}
            disabled={saveWebhookMutation.isPending}
            data-testid="button-save-webhooks"
          >
            Save Webhook Settings
          </Button>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <Mail className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-xl font-semibold">Family Access</h2>
        </div>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Invite family members to view monitoring status
          </p>
          <div className="flex gap-2">
            <Input
              placeholder="family@example.com"
              type="email"
              data-testid="input-invite-email"
            />
            <Button data-testid="button-send-invite">Send Invite</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

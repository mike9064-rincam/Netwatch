import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Shield, Bell, User, Mail } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function SettingsPage() {
  const [, setLocation] = useLocation();
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

  const handleDisable2FA = () => {
    console.log("Disabling 2FA");
    setTwoFactorEnabled(false);
  };

  const handleEnable2FA = () => {
    console.log("Enabling 2FA");
    setLocation("/2fa-setup");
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
              <AvatarImage src="" />
              <AvatarFallback className="bg-primary/10 text-primary text-xl">
                JD
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">John Doe</p>
              <p className="text-sm text-muted-foreground">john.doe@example.com</p>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" defaultValue="John Doe" data-testid="input-name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                defaultValue="john.doe@example.com"
                data-testid="input-email"
              />
            </div>
          </div>
          <Button data-testid="button-save-profile">Save Changes</Button>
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
                {twoFactorEnabled
                  ? "Your account is protected with 2FA"
                  : "Add an extra layer of security"}
              </p>
            </div>
            {twoFactorEnabled ? (
              <Button
                variant="outline"
                onClick={handleDisable2FA}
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
                checked={emailNotifications}
                onCheckedChange={setEmailNotifications}
                data-testid="switch-discord-enabled"
              />
            </div>
            <Input
              id="discord-webhook"
              placeholder="https://discord.com/api/webhooks/..."
              type="url"
              data-testid="input-discord-webhook"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="slack-webhook">Slack Webhook</Label>
              <Switch
                id="slack-enabled"
                checked={pushNotifications}
                onCheckedChange={setPushNotifications}
                data-testid="switch-slack-enabled"
              />
            </div>
            <Input
              id="slack-webhook"
              placeholder="https://hooks.slack.com/services/..."
              type="url"
              data-testid="input-slack-webhook"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="telegram-bot">Telegram Bot</Label>
              <Switch
                id="telegram-enabled"
                data-testid="switch-telegram-enabled"
              />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <Input
                id="telegram-bot"
                placeholder="Bot Token"
                data-testid="input-telegram-token"
              />
              <Input
                id="telegram-chat"
                placeholder="Chat ID"
                data-testid="input-telegram-chat"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="mattermost-webhook">Mattermost Webhook</Label>
              <Switch
                id="mattermost-enabled"
                data-testid="switch-mattermost-enabled"
              />
            </div>
            <Input
              id="mattermost-webhook"
              placeholder="https://mattermost.example.com/hooks/..."
              type="url"
              data-testid="input-mattermost-webhook"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="teams-webhook">Microsoft Teams Webhook</Label>
              <Switch
                id="teams-enabled"
                data-testid="switch-teams-enabled"
              />
            </div>
            <Input
              id="teams-webhook"
              placeholder="https://outlook.office.com/webhook/..."
              type="url"
              data-testid="input-teams-webhook"
            />
          </div>

          <Button className="w-full" data-testid="button-save-webhooks">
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

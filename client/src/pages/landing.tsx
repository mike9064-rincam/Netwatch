import { Button } from "@/components/ui/button";
import { Activity, Shield, Bell, BarChart } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";

interface AuthMode {
  mode: "standalone" | "replit";
}

export default function LandingPage() {
  // Detect authentication mode
  const { data: authMode } = useQuery<AuthMode>({
    queryKey: ["/api/auth/mode"],
    retry: false,
  });

  const isStandalone = authMode?.mode === "standalone";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl">HomeLab Monitor</span>
          </div>
          {isStandalone ? (
            <Button asChild data-testid="button-login">
              <Link href="/auth">Sign In</Link>
            </Button>
          ) : (
            <Button asChild data-testid="button-login">
              <a href="/api/login">Sign In</a>
            </Button>
          )}
        </div>
      </header>

      <main className="flex-1">
        <section className="container mx-auto px-4 py-20 text-center">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-5xl font-bold mb-6">
              Monitor Your Home Lab & Network
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Real-time monitoring for your self-hosted services with secure authentication,
              2FA protection, and instant webhook notifications to Discord, Slack, Telegram, and more.
            </p>
            {isStandalone ? (
              <Button size="lg" asChild data-testid="button-get-started">
                <Link href="/auth">Get Started</Link>
              </Button>
            ) : (
              <Button size="lg" asChild data-testid="button-get-started">
                <a href="/api/login">Get Started</a>
              </Button>
            )}
          </div>
        </section>

        <section className="container mx-auto px-4 py-16">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="inline-flex p-4 rounded-full bg-primary/10 mb-4">
                <Activity className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Real-Time Monitoring</h3>
              <p className="text-muted-foreground">
                Track uptime, response times, and service health in real-time with WebSocket updates.
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex p-4 rounded-full bg-primary/10 mb-4">
                <Shield className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Secure Access</h3>
              <p className="text-muted-foreground">
                {isStandalone
                  ? "Protected with secure local authentication and two-factor authentication."
                  : "Protected with Google SSO and two-factor authentication for maximum security."}
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex p-4 rounded-full bg-primary/10 mb-4">
                <Bell className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Instant Alerts</h3>
              <p className="text-muted-foreground">
                Get notified instantly via Discord, Slack, Telegram, Teams, or Mattermost webhooks.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>© 2024 HomeLab Monitor. Built for home lab enthusiasts.</p>
        </div>
      </footer>
    </div>
  );
}

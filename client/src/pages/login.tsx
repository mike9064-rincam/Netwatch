import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { Activity } from "lucide-react";
import { useLocation } from "wouter";

export default function LoginPage() {
  const [, setLocation] = useLocation();

  const handleGoogleSignIn = () => {
    console.log("Google sign in initiated");
    // TODO: Implement actual Google OAuth flow
    setLocation("/2fa-verify");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center text-center">
          <div className="p-3 rounded-lg bg-primary/10 mb-4">
            <Activity className="h-12 w-12 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">HomeLab Monitor</h1>
          <p className="text-muted-foreground mt-2">
            Monitor your network and services in real-time
          </p>
        </div>

        <div className="space-y-4">
          <GoogleSignInButton onClick={handleGoogleSignIn} />
          <p className="text-xs text-center text-muted-foreground">
            Secure authentication with Google SSO and 2FA protection
          </p>
        </div>
      </div>
    </div>
  );
}

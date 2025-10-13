import { TwoFactorSetup } from "@/components/TwoFactorSetup";
import { useLocation } from "wouter";

export default function TwoFactorSetupPage() {
  const [, setLocation] = useLocation();

  const handleVerify = (code: string) => {
    console.log("2FA setup verified with code:", code);
    // TODO: Implement actual 2FA setup verification
    setLocation("/");
  };

  const handleSkip = () => {
    console.log("2FA setup skipped");
    setLocation("/");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <TwoFactorSetup onVerify={handleVerify} onSkip={handleSkip} />
    </div>
  );
}

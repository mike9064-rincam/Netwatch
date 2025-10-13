import { TwoFactorVerify } from "@/components/TwoFactorVerify";
import { useLocation } from "wouter";

export default function TwoFactorVerifyPage() {
  const [, setLocation] = useLocation();

  const handleVerify = (code: string) => {
    console.log("2FA verified with code:", code);
    // TODO: Implement actual 2FA verification
    setLocation("/2fa-setup");
  };

  const handleBackToLogin = () => {
    setLocation("/login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <TwoFactorVerify
        email="john.doe@example.com"
        onVerify={handleVerify}
        onBackToLogin={handleBackToLogin}
      />
    </div>
  );
}

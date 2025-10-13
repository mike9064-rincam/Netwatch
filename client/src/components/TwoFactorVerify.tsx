import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Shield } from "lucide-react";
import { useState } from "react";

interface TwoFactorVerifyProps {
  onVerify?: (code: string) => void;
  onBackToLogin?: () => void;
  email?: string;
}

export function TwoFactorVerify({
  onVerify,
  onBackToLogin,
  email = "user@example.com",
}: TwoFactorVerifyProps) {
  const [value, setValue] = useState("");

  const handleVerify = () => {
    console.log("Verifying 2FA code:", value);
    onVerify?.(value);
  };

  return (
    <Card className="p-6 max-w-md mx-auto">
      <div className="flex flex-col items-center gap-4 mb-6">
        <div className="p-3 rounded-full bg-primary/10">
          <Shield className="h-8 w-8 text-primary" />
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-semibold">Two-Factor Authentication</h2>
          <p className="text-sm text-muted-foreground mt-2">
            Enter the 6-digit code from your authenticator app
          </p>
          <p className="text-xs text-muted-foreground mt-1">{email}</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex justify-center">
          <InputOTP
            maxLength={6}
            value={value}
            onChange={(value) => setValue(value)}
            data-testid="input-otp-2fa"
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
        </div>

        <Button
          className="w-full"
          onClick={handleVerify}
          disabled={value.length !== 6}
          data-testid="button-verify-code"
        >
          Verify
        </Button>

        <Button
          variant="ghost"
          className="w-full"
          onClick={onBackToLogin}
          data-testid="button-back-to-login"
        >
          Back to login
        </Button>
      </div>
    </Card>
  );
}

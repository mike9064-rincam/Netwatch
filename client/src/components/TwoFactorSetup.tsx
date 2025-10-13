import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, Copy, Check } from "lucide-react";
import { useState } from "react";

interface TwoFactorSetupProps {
  qrCodeUrl?: string;
  secret?: string;
  onVerify?: (code: string) => void;
  onSkip?: () => void;
}

export function TwoFactorSetup({
  qrCodeUrl = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Crect width='200' height='200' fill='%23e5e7eb'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='14' fill='%236b7280'%3EQR Code%3C/text%3E%3C/svg%3E",
  secret = "JBSWY3DPEHPK3PXP",
  onVerify,
  onSkip,
}: TwoFactorSetupProps) {
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(secret);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVerify = () => {
    console.log("Verifying 2FA code:", code);
    onVerify?.(code);
  };

  return (
    <Card className="p-6 max-w-md mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-md bg-primary/10">
          <Shield className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-semibold">Set Up Two-Factor Authentication</h2>
          <p className="text-sm text-muted-foreground">
            Secure your account with 2FA
          </p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex flex-col items-center gap-4">
          <div className="p-4 bg-background rounded-lg border">
            <img src={qrCodeUrl} alt="QR Code" className="w-48 h-48" />
          </div>
          <p className="text-sm text-muted-foreground text-center">
            Scan this QR code with Google Authenticator or Authy
          </p>
        </div>

        <div className="space-y-2">
          <Label>Or enter this code manually:</Label>
          <div className="flex gap-2">
            <Input
              value={secret}
              readOnly
              className="font-mono"
              data-testid="input-2fa-secret"
            />
            <Button
              variant="outline"
              size="icon"
              onClick={handleCopy}
              data-testid="button-copy-secret"
            >
              {copied ? (
                <Check className="h-4 w-4 text-success" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="verification-code">Enter verification code:</Label>
          <Input
            id="verification-code"
            placeholder="000000"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            className="text-2xl font-mono tracking-wider text-center"
            maxLength={6}
            data-testid="input-2fa-code"
          />
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={onSkip}
            data-testid="button-skip-2fa"
          >
            Skip for now
          </Button>
          <Button
            className="flex-1"
            onClick={handleVerify}
            disabled={code.length !== 6}
            data-testid="button-verify-2fa"
          >
            Verify & Enable
          </Button>
        </div>
      </div>
    </Card>
  );
}

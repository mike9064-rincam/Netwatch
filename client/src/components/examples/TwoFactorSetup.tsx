import { TwoFactorSetup } from "../TwoFactorSetup";

export default function TwoFactorSetupExample() {
  return (
    <div className="p-4">
      <TwoFactorSetup
        onVerify={(code) => console.log("Verify:", code)}
        onSkip={() => console.log("Skip clicked")}
      />
    </div>
  );
}

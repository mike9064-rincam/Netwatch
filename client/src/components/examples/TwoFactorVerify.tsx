import { TwoFactorVerify } from "../TwoFactorVerify";

export default function TwoFactorVerifyExample() {
  return (
    <div className="p-4">
      <TwoFactorVerify
        email="user@example.com"
        onVerify={(code) => console.log("Verify:", code)}
        onBackToLogin={() => console.log("Back to login clicked")}
      />
    </div>
  );
}

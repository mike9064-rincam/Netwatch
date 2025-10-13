import { Button } from "@/components/ui/button";
import { SiGoogle } from "react-icons/si";

interface GoogleSignInButtonProps {
  onClick?: () => void;
}

export function GoogleSignInButton({ onClick }: GoogleSignInButtonProps) {
  return (
    <Button
      variant="outline"
      size="lg"
      className="w-full bg-card"
      onClick={onClick}
      data-testid="button-google-signin"
    >
      <SiGoogle className="mr-2 h-5 w-5" />
      Sign in with Google
    </Button>
  );
}

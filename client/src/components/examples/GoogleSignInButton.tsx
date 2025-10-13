import { GoogleSignInButton } from "../GoogleSignInButton";

export default function GoogleSignInButtonExample() {
  return (
    <div className="p-4 max-w-sm">
      <GoogleSignInButton onClick={() => console.log("Google sign in clicked")} />
    </div>
  );
}

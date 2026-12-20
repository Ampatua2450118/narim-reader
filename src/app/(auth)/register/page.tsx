import { AuthForm } from "@/components/layout/auth-form";
import { signUp } from "../actions";

export default function RegisterPage() {
  return (
    <AuthForm title="Create account" action={signUp} submitLabel="Register"
      footer={{ text: "Already registered?", href: "/login", label: "Sign in" }} />
  );
}

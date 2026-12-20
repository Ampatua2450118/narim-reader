import { AuthForm } from "@/components/layout/auth-form";
import { signIn } from "../actions";

export default function LoginPage() {
  return (
    <AuthForm title="Welcome back" action={signIn} submitLabel="Sign in"
      footer={{ text: "No account?", href: "/register", label: "Register" }}
      extraLink={{ href: "/forgot-password", label: "Forgot password?" }} />
  );
}

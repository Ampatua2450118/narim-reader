import { AuthForm } from "@/components/layout/auth-form";
import { requestReset } from "../actions";

export default function ForgotPasswordPage() {
  return (
    <AuthForm title="Reset password" action={requestReset} submitLabel="Send reset link" withPassword={false}
      footer={{ text: "Remembered it?", href: "/login", label: "Sign in" }} />
  );
}

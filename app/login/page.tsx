import { redirect } from "next/navigation";
import Logo from "@/components/Logo";
import LoginForm from "@/components/auth/LoginForm";
import { APP_NAME, APP_TAGLINE } from "@/lib/branding";
import { getCurrentUser } from "@/lib/server-auth";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <main className="grid min-h-screen place-items-center bg-muted/40 px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <Logo size={48} />
          <div>
            <p className="text-lg font-extrabold tracking-tight text-foreground">{APP_NAME}</p>
            <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">{APP_TAGLINE}</p>
          </div>
        </div>
        <LoginForm />
        <p className="text-center text-xs text-muted-foreground">
          LEMIGAS · Kementerian ESDM
        </p>
      </div>
    </main>
  );
}

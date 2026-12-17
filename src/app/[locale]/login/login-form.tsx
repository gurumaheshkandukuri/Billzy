"use client";

import { useState, useTransition } from "react";
import { Loader2, Receipt } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "@/i18n/navigation";
import { loginAction } from "@/lib/actions/auth";
import { loginSchema } from "@/lib/validators";

export function LoginForm() {
  const locale = useLocale();
  const tCommon = useTranslations("common");
  const tAuth = useTranslations("auth");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFieldErrors(parsed.error.flatten().fieldErrors);
      return;
    }

    startTransition(async () => {
      try {
        const result = await loginAction(locale, { email, password });
        if (result?.error) {
          const message = result.error.toLowerCase().includes("invalid")
            ? tAuth("invalidCredentials")
            : result.error;
          setFormError(message);
          if (result.fieldErrors) {
            setFieldErrors(result.fieldErrors);
          }
          toast.error(message);
        }
      } catch (err) {
        if (err && typeof err === "object" && "digest" in err) {
          throw err;
        }
        const message = tAuth("invalidCredentials");
        setFormError(message);
        toast.error(message);
      }
    });
  }

  return (
    <Card className="border-[#E4E4E0] bg-white">
      <CardHeader className="space-y-2">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-[#0F4C3A] text-white">
            <Receipt className="size-4" />
          </div>
          <span className="text-sm font-bold tracking-tight text-[#111827]">
            {tCommon("appName")}
          </span>
        </div>
        <CardTitle className="text-xl font-bold text-[#111827]">
          {tAuth("loginTitle")}
        </CardTitle>
        <CardDescription className="text-[#52525B]">
          {tAuth("loginSubtitle")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError ? (
            <div
              role="alert"
              className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {formError}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="email">{tAuth("email")}</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder={tAuth("emailPlaceholder")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(fieldErrors.email?.length)}
              disabled={isPending}
            />
            {fieldErrors.email?.[0] ? (
              <p className="text-xs text-destructive">{fieldErrors.email[0]}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">{tAuth("password")}</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(fieldErrors.password?.length)}
              disabled={isPending}
            />
            {fieldErrors.password?.[0] ? (
              <p className="text-xs text-destructive">
                {fieldErrors.password[0]}
              </p>
            ) : null}
          </div>

          <Button
            type="submit"
            className="min-h-11 w-full bg-[#0F4C3A] font-semibold text-white transition-colors hover:bg-[#0B3B2D]"
            size="lg"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                {tAuth("signingIn")}
              </>
            ) : (
              tAuth("signIn")
            )}
          </Button>
        </form>

        <div className="mt-6 space-y-2 border-t border-border pt-4 text-center text-sm text-muted-foreground">
          <p>
            {tAuth("noAccount")}{" "}
            <Link
              href="/register"
              className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
            >
              {tAuth("createAccount")}
            </Link>
          </p>
          <p>
            <Link
              href="/"
              className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              {tCommon("backToWelcome")}
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

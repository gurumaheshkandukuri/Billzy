"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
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
import { registerAction } from "@/lib/actions/auth";
import { registerSchema } from "@/lib/validators";

export function RegisterForm() {
  const locale = useLocale();
  const tCommon = useTranslations("common");
  const tAuth = useTranslations("auth");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setInfoMessage(null);
    setFieldErrors({});

    const parsed = registerSchema.safeParse({
      email,
      password,
      confirmPassword,
    });

    if (!parsed.success) {
      setFieldErrors(parsed.error.flatten().fieldErrors);
      return;
    }

    startTransition(async () => {
      try {
        const result = await registerAction(locale, {
          email,
          password,
          confirmPassword,
        });

        if (result?.error) {
          setFormError(result.error || tAuth("registrationFailed"));
          if (result.fieldErrors) {
            setFieldErrors(result.fieldErrors);
          }
          toast.error(result.error || tAuth("registrationFailed"));
          return;
        }

        if (result?.message === "CONFIRM_EMAIL") {
          const msg = tAuth("checkEmailConfirmation");
          setInfoMessage(msg);
          toast.success(msg);
        }
      } catch (err) {
        if (err && typeof err === "object" && "digest" in err) {
          throw err;
        }
        const message = tAuth("registrationFailed");
        setFormError(message);
        toast.error(message);
      }
    });
  }

  return (
    <Card className="rounded-lg border border-white/12 bg-[#0C251E]">
      <CardHeader className="space-y-2">
        <div className="flex items-center gap-2.5">
          <span className="size-2.5 bg-[#10B981]" aria-hidden="true" />
          <span className="font-mono text-xs font-bold tracking-[0.18em] text-[#F4F4F5] uppercase">
            {tCommon("appName")}
          </span>
        </div>
        <CardTitle className="text-xl font-bold tracking-tight text-[#F4F4F5]">
          {tAuth("registerTitle")}
        </CardTitle>
        <CardDescription className="text-[#9CA3AF]">
          {tAuth("registerSubtitle")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError ? (
            <div
              role="alert"
              className="rounded-md border border-[#EF4444]/40 bg-[#EF4444]/10 px-3.5 py-2.5 text-sm font-medium text-[#EF4444]"
            >
              {formError}
            </div>
          ) : null}

          {infoMessage ? (
            <div
              role="status"
              className="rounded-md border border-[#10B981]/40 bg-[#10B981]/10 px-3.5 py-2.5 text-sm font-medium text-[#10B981]"
            >
              {infoMessage}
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
              autoComplete="new-password"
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

          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword">{tAuth("confirmPassword")}</Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              aria-invalid={Boolean(fieldErrors.confirmPassword?.length)}
              disabled={isPending}
            />
            {fieldErrors.confirmPassword?.[0] ? (
              <p className="text-xs text-destructive">
                {fieldErrors.confirmPassword[0]}
              </p>
            ) : null}
          </div>

          <Button
            type="submit"
            className="min-h-11 w-full bg-[#10B981] font-mono text-xs font-bold uppercase tracking-wider text-[#042F2E] hover:bg-[#34D399]"
            size="lg"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                {tAuth("creatingAccount")}
              </>
            ) : (
              tAuth("createAccount")
            )}
          </Button>
        </form>

        <div className="mt-6 space-y-2 border-t border-border pt-4 text-center text-sm text-muted-foreground">
          <p>
            {tAuth("alreadyHaveAccount")}{" "}
            <Link
              href="/login"
              className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
            >
              {tAuth("signIn")}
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

"use client";

import { useState, useTransition } from "react";
import { Loader2, LogOut } from "lucide-react";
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
import { logoutAction, saveBusinessProfileAction } from "@/lib/actions/auth";
import { businessProfileSchema } from "@/lib/validators";

export function OnboardingForm() {
  const locale = useLocale();
  const tCommon = useTranslations("common");
  const tOnboarding = useTranslations("onboarding");

  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isPending, startTransition] = useTransition();
  const [isSigningOut, startSignOut] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const payload = {
      business_name: businessName,
      phone,
      address,
    };

    const parsed = businessProfileSchema.safeParse(payload);
    if (!parsed.success) {
      setFieldErrors(parsed.error.flatten().fieldErrors);
      return;
    }

    startTransition(async () => {
      try {
        const result = await saveBusinessProfileAction(locale, payload);
        if (result?.error) {
          const message = result.error || tOnboarding("saveFailed");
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
        const message = tOnboarding("saveFailed");
        setFormError(message);
        toast.error(message);
      }
    });
  }

  function handleSignOut() {
    startSignOut(async () => {
      await logoutAction(locale);
    });
  }

  return (
    <Card className="rounded-2xl border border-[#E2E8F0] bg-white">
      <CardHeader className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="size-2.5 rounded-sm bg-[#0F4C3A]" aria-hidden="true" />
            <span className="font-mono text-xs font-bold tracking-[0.18em] text-[#111827] uppercase">
              {tCommon("appName")}
            </span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleSignOut}
            disabled={isSigningOut || isPending}
          >
            <LogOut className="mr-1.5 size-3.5" />
            {tCommon("signOut")}
          </Button>
        </div>
        <CardTitle className="text-xl font-bold tracking-tight text-[#111827]">
          {tOnboarding("setupTitle")}
        </CardTitle>
        <CardDescription className="text-slate-600">
          {tOnboarding("setupSubtitle")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-[#DC2626]"
            >
              {formError}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="business_name">
              {tOnboarding("businessName")}
            </Label>
            <Input
              id="business_name"
              name="business_name"
              type="text"
              required
              placeholder={tOnboarding("businessNamePlaceholder")}
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              aria-invalid={Boolean(fieldErrors.business_name?.length)}
              disabled={isPending}
            />
            {fieldErrors.business_name?.[0] ? (
              <p className="text-xs text-destructive">
                {fieldErrors.business_name[0]}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone">{tOnboarding("businessPhone")}</Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              required
              placeholder={tOnboarding("businessPhonePlaceholder")}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              aria-invalid={Boolean(fieldErrors.phone?.length)}
              disabled={isPending}
            />
            {fieldErrors.phone?.[0] ? (
              <p className="text-xs text-destructive">{fieldErrors.phone[0]}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="address">{tOnboarding("businessAddress")}</Label>
              <span className="text-xs text-muted-foreground">
                {tCommon("optional")}
              </span>
            </div>
            <Input
              id="address"
              name="address"
              type="text"
              placeholder={tOnboarding("businessAddressPlaceholder")}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              aria-invalid={Boolean(fieldErrors.address?.length)}
              disabled={isPending}
            />
            {fieldErrors.address?.[0] ? (
              <p className="text-xs text-destructive">
                {fieldErrors.address[0]}
              </p>
            ) : null}
          </div>

          <Button
            type="submit"
            className="min-h-11 w-full bg-[#0F4C3A] font-semibold text-white hover:bg-[#0B3A2C]"
            size="lg"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                {tOnboarding("saving")}
              </>
            ) : (
              tOnboarding("saveAndContinue")
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

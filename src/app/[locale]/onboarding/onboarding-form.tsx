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
    <Card className="rounded-lg border border-white/12 bg-[#0C251E]">
      <CardHeader className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="size-2.5 bg-[#10B981]" aria-hidden="true" />
            <span className="font-mono text-xs font-bold tracking-[0.18em] text-[#F4F4F5] uppercase">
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
        <CardTitle className="text-xl font-bold tracking-tight text-[#F4F4F5]">
          {tOnboarding("setupTitle")}
        </CardTitle>
        <CardDescription className="text-[#9CA3AF]">
          {tOnboarding("setupSubtitle")}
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
            className="min-h-11 w-full bg-[#10B981] font-mono text-xs font-bold uppercase tracking-wider text-[#042F2E] hover:bg-[#34D399]"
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

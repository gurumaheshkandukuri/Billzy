"use client";

import { useState, type FormEvent } from "react";
import { Building2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PageTransition } from "@/components/shared/motion";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "@/i18n/navigation";
import { updateBusinessProfileAction } from "@/lib/actions/settings";
import { businessProfileSchema } from "@/lib/validators";
import type { Business } from "@/types/database";

interface BusinessSettingsFormProps {
  email: string;
  business: Business | null;
}

export function BusinessSettingsForm({
  email,
  business,
}: BusinessSettingsFormProps) {
  const router = useRouter();
  const [businessName, setBusinessName] = useState(
    business?.business_name ?? ""
  );
  const [phone, setPhone] = useState(business?.phone ?? "");
  const [address, setAddress] = useState(business?.address ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const parsed = businessProfileSchema.safeParse({
      business_name: businessName,
      phone,
      address,
    });

    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? "Invalid business profile details"
      );
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const result = await updateBusinessProfileAction(parsed.data);

      if (!result.success) {
        setError(result.error);
        toast.error(result.error);
        return;
      }

      toast.success("Business profile updated successfully.");
      router.refresh();
    } catch {
      const fallback = "Something went wrong. Please try again.";
      setError(fallback);
      toast.error(fallback);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <PageTransition className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-[#F4F4F5]">
          Settings
        </h1>
        <p className="text-sm text-[#9CA3AF]">
          Manage your business profile and receipt contact details.
        </p>
      </div>

      <Card className="max-w-2xl rounded-lg border border-white/12 bg-[#0C251E]">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-md border border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]">
              <Building2 className="size-4" />
            </div>
            <div>
              <CardTitle className="font-bold text-[#F4F4F5]">Business Profile</CardTitle>
              <CardDescription className="text-[#9CA3AF]">
                These details appear automatically on your shared WhatsApp and SMS bill receipts.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="account-email">Account Email</Label>
              <Input
                id="account-email"
                type="email"
                value={email}
                readOnly
                disabled
                className="bg-zinc-100 text-[#52525B]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="business-name">Business Name</Label>
              <Input
                id="business-name"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Sri Lakshmi General Store"
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="business-phone">Contact Phone</Label>
              <Input
                id="business-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 9876543210"
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="business-address">
                Business Address (Optional)
              </Label>
              <Input
                id="business-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Main Road, Vijayawada"
                disabled={isSubmitting}
              />
            </div>

            {error ? (
              <p className="text-sm font-medium text-destructive" role="alert">
                {error}
              </p>
            ) : null}
          </CardContent>

          <CardFooter className="border-t border-border pt-4">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="min-h-11 w-full bg-[#10B981] font-mono text-xs font-bold uppercase tracking-wider text-[#042F2E] hover:bg-[#34D399] sm:min-h-9 sm:w-auto"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </PageTransition>
  );
}

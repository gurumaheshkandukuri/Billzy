import { setRequestLocale } from "next-intl/server";
import { AuthPortal } from "@/components/auth/auth-portal";

export default async function RegisterPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <AuthPortal initialMode="register" />;
}

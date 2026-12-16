import { setRequestLocale } from "next-intl/server";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { RegisterForm } from "./register-form";

export default async function RegisterPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <LanguageSwitcher />
        </div>
        <RegisterForm />
      </div>
    </main>
  );
}

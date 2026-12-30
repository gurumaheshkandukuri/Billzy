"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ArrowLeft, Loader2, MessageSquare, Minus, Plus, Smartphone } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { usePortalTransition } from "@/components/shared/portal-transition";
import { Link } from "@/i18n/navigation";
import { loginAction, registerAction } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";
import { loginSchema, registerSchema } from "@/lib/validators";

type AuthMode = "login" | "register";
type ShopType = "kirana" | "medical" | "general";

const SWAP_SPRING = { type: "spring", stiffness: 260, damping: 28 } as const;

const SHOP_SAMPLES: Record<
  ShopType,
  { defaultName: string; item1: string; price1: number; item2: string; price2: number }
> = {
  kirana: {
    defaultName: "Sri Lakshmi Kirana",
    item1: "Rice 5kg",
    price1: 450,
    item2: "Sunflower Oil 1L",
    price2: 145,
  },
  medical: {
    defaultName: "City Care Medical",
    item1: "Paracetamol Strip",
    price1: 32,
    item2: "Vitamin C Tablets",
    price2: 110,
  },
  general: {
    defaultName: "Balaji General Store",
    item1: "Bath Soap (Pack)",
    price1: 120,
    item2: "Dishwash Gel 500ml",
    price2: 95,
  },
};

const formatInr = (value: number) =>
  `₹${value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

interface AuthPortalProps {
  initialMode: AuthMode;
}

export function AuthPortal({ initialMode }: AuthPortalProps) {
  const locale = useLocale();
  const tCommon = useTranslations("common");
  const tAuth = useTranslations("auth");
  const tPortal = useTranslations("auth.portal");
  const prefersReduced = useReducedMotion();
  const { navigateWithWipe } = usePortalTransition();
  const portalRootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReduced || !portalRootRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { clearProps: "transform" } });

      tl.from(
        "[data-portal-bar]",
        { y: -12, opacity: 0, duration: 0.4, ease: "power3.out" },
        0
      )
        .from(
          "[data-portal-blob]",
          {
            scale: 0.85,
            opacity: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: "power2.out",
          },
          0
        )
        .from(
          "[data-portal-panel]",
          {
            y: 28,
            scale: 0.98,
            opacity: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: "power3.out",
          },
          0.08
        )
        .from(
          "[data-portal-field]",
          {
            y: 12,
            opacity: 0,
            duration: 0.35,
            stagger: 0.04,
            ease: "power2.out",
          },
          0.24
        );
    }, portalRootRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  const [mode, setMode] = useState<AuthMode>(initialMode);

  // Form states
  const [shopName, setShopName] = useState("");
  const [shopType, setShopType] = useState<ShopType>("kirana");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isPending, startTransition] = useTransition();

  // Interactive Sign-In Counter Bill Preview
  const [qty1, setQty1] = useState(2);
  const [qty2, setQty2] = useState(1);
  const previewTotal = qty1 * 450 + qty2 * 145;

  function switchMode(nextMode: AuthMode) {
    if (nextMode === mode) return;
    setMode(nextMode);
    setFormError(null);
    setInfoMessage(null);
    setFieldErrors({});
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `/${locale}/${nextMode}`);
    }
  }

  function handleLoginSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setInfoMessage(null);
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
          if (result.fieldErrors) setFieldErrors(result.fieldErrors);
          toast.error(message);
        }
      } catch (err) {
        if (err && typeof err === "object" && "digest" in err) throw err;
        const message = tAuth("invalidCredentials");
        setFormError(message);
        toast.error(message);
      }
    });
  }

  function handleRegisterSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setInfoMessage(null);
    setFieldErrors({});

    const parsed = registerSchema.safeParse({ email, password, confirmPassword });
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
          const message = result.error || tAuth("registrationFailed");
          setFormError(message);
          if (result.fieldErrors) setFieldErrors(result.fieldErrors);
          toast.error(message);
          return;
        }
        if (result?.message === "CONFIRM_EMAIL") {
          const msg = tAuth("checkEmailConfirmation");
          setInfoMessage(msg);
          toast.success(msg);
        }
      } catch (err) {
        if (err && typeof err === "object" && "digest" in err) throw err;
        const message = tAuth("registrationFailed");
        setFormError(message);
        toast.error(message);
      }
    });
  }

  const activeSample = SHOP_SAMPLES[shopType];
  const displayedShopName = shopName.trim() || activeSample.defaultName;

  const isLogin = mode === "login";

  return (
    <div
      ref={portalRootRef}
      className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#F4F6F8] text-zinc-900"
    >
      {/* Subtle flat geometric backdrop shapes */}
      <span
        data-portal-blob
        aria-hidden="true"
        className="pointer-events-none fixed -top-32 -left-32 size-96 rounded-full bg-[#10B981]/12"
      />
      <span
        data-portal-blob
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-36 -right-28 size-[28rem] rounded-full bg-[#F59E0B]/12"
      />
      <span
        data-portal-blob
        aria-hidden="true"
        className="pointer-events-none fixed top-1/3 right-1/4 hidden size-48 rounded-full bg-[#10B981]/8 lg:block"
      />

      {/* Top Corner Bar */}
      <header
        data-portal-bar
        className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 pt-5 pb-3 sm:px-6"
      >
        <Link
          href="/"
          onClick={(e) => navigateWithWipe("/", e, "#050A12")}
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-zinc-200 bg-white px-3.5 text-xs font-semibold text-zinc-700 shadow-xs transition-colors hover:border-zinc-300 hover:text-zinc-900"
        >
          <ArrowLeft className="size-3.5" />
          <span className="hidden sm:inline">{tCommon("backToWelcome")}</span>
          <span className="sm:hidden">Billzy</span>
        </Link>

        <LanguageSwitcher tone="light" />
      </header>

      {/* Main 2-Panel Split Stage */}
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 items-center px-4 py-6 sm:px-6 lg:py-10">
        <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch">
          {/* SHOWCASE PANEL — Left on Login, Right on Register */}
          <motion.section
            data-portal-panel
            layout={!prefersReduced}
            transition={SWAP_SPRING}
            className={cn(
              "order-2 flex flex-col justify-between gap-6 rounded-3xl border border-zinc-200/80 bg-[#0F4C3A] p-6 text-white shadow-sm sm:p-8",
              isLogin ? "lg:order-1" : "lg:order-2"
            )}
          >
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2.5">
                <span className="size-3 bg-[#10B981]" aria-hidden="true" />
                <span className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-white">
                  {tCommon("appName")}
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={mode}
                  initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-2"
                >
                  <h2 className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
                    {isLogin
                      ? tPortal("showcaseLoginTitle")
                      : tPortal("showcaseRegisterTitle")}
                  </h2>
                  <p className="text-sm leading-relaxed text-emerald-100/85">
                    {isLogin
                      ? tPortal("showcaseLoginSubtitle")
                      : tPortal("showcaseRegisterSubtitle")}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Layered Interactive Card Graphic */}
            <div className="relative pt-3">
              {/* Subtle background stacked receipt card */}
              <div
                aria-hidden="true"
                className="absolute inset-x-4 top-0 h-full rounded-2xl border border-white/15 bg-white/10"
              />

              <AnimatePresence mode="wait">
                {isLogin ? (
                  <motion.div
                    key="login-preview"
                    initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="relative space-y-3 rounded-2xl border border-zinc-200 bg-[#FAF9F6] p-4 text-zinc-900 shadow-sm sm:p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                        {tPortal("livePreview")}
                      </span>
                      <span className="rounded bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-[#0F4C3A]">
                        #12
                      </span>
                    </div>

                    <div className="space-y-2">
                      {[
                        {
                          label: tPortal("sampleItem1"),
                          price: 450,
                          qty: qty1,
                          dec: () => setQty1((q) => Math.max(0, q - 1)),
                          inc: () => setQty1((q) => Math.min(10, q + 1)),
                        },
                        {
                          label: tPortal("sampleItem2"),
                          price: 145,
                          qty: qty2,
                          dec: () => setQty2((q) => Math.max(0, q - 1)),
                          inc: () => setQty2((q) => Math.min(10, q + 1)),
                        },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-zinc-900">
                              {row.label}
                            </p>
                            <p className="font-mono text-[11px] text-zinc-500 tabular-nums">
                              {formatInr(row.price)}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={row.dec}
                              aria-label={`Decrease ${row.label}`}
                              className="inline-flex size-8 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 active:scale-95"
                            >
                              <Minus className="size-3.5" />
                            </button>
                            <span className="w-4 text-center font-mono text-xs font-bold tabular-nums">
                              {row.qty}
                            </span>
                            <button
                              type="button"
                              onClick={row.inc}
                              aria-label={`Increase ${row.label}`}
                              className="inline-flex size-8 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 active:scale-95"
                            >
                              <Plus className="size-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between border-t border-dashed border-zinc-300 pt-2.5">
                      <span className="text-xs font-semibold text-zinc-600">
                        {tPortal("total")}
                      </span>
                      <span className="font-mono text-lg font-bold text-[#059669] tabular-nums">
                        {formatInr(previewTotal)}
                      </span>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="register-preview"
                    initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="relative space-y-3 rounded-2xl border border-zinc-200 bg-[#FAF9F6] p-4 text-zinc-900 shadow-sm sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                        {tPortal("firstReceipt")}
                      </span>
                      <div className="flex gap-1">
                        {(["kirana", "medical", "general"] as const).map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setShopType(type)}
                            className={cn(
                              "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                              shopType === type
                                ? "bg-[#0F4C3A] text-white"
                                : "bg-zinc-200/80 text-zinc-700 hover:bg-zinc-300/70"
                            )}
                          >
                            {tPortal(type)}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-3.5 text-xs">
                      <p className="truncate text-sm font-bold text-zinc-900">
                        {displayedShopName}
                      </p>
                      <p className="font-mono text-[10px] text-zinc-500">
                        Bill #1 · {tPortal(shopType)}
                      </p>
                      <div className="my-2 border-t border-dashed border-zinc-200" />
                      <div className="flex justify-between">
                        <span>{activeSample.item1}</span>
                        <span className="font-mono font-semibold tabular-nums">
                          {formatInr(activeSample.price1)}
                        </span>
                      </div>
                      <div className="mt-1 flex justify-between">
                        <span>{activeSample.item2}</span>
                        <span className="font-mono font-semibold tabular-nums">
                          {formatInr(activeSample.price2)}
                        </span>
                      </div>
                      <div className="my-2 border-t border-dashed border-zinc-200" />
                      <div className="flex justify-between font-bold">
                        <span>{tPortal("total")}</span>
                        <span className="font-mono text-[#059669] tabular-nums">
                          {formatInr(activeSample.price1 + activeSample.price2)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <span className="inline-flex min-h-8 items-center justify-center gap-1.5 rounded-full bg-[#16A34A] text-[11px] font-semibold text-white">
                        <MessageSquare className="size-3.5" />
                        WhatsApp
                      </span>
                      <span className="inline-flex min-h-8 items-center justify-center gap-1.5 rounded-full bg-[#0284C7] text-[11px] font-semibold text-white">
                        <Smartphone className="size-3.5" />
                        SMS
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.section>

          {/* AUTH FORM PANEL — Right on Login, Left on Register */}
          <motion.section
            data-portal-panel
            layout={!prefersReduced}
            transition={SWAP_SPRING}
            className={cn(
              "order-1 flex flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8",
              isLogin ? "lg:order-2" : "lg:order-1"
            )}
          >
            <div className="space-y-6">
              {/* Sliding Pill Mode Switcher */}
              <div
                className="grid grid-cols-2 rounded-full bg-zinc-100 p-1"
                role="tablist"
                aria-label="Authentication mode"
              >
                {(["login", "register"] as const).map((tab) => {
                  const active = mode === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => switchMode(tab)}
                      className={cn(
                        "relative min-h-10 rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600",
                        active ? "text-white" : "text-zinc-600 hover:text-zinc-900"
                      )}
                    >
                      {active ? (
                        <motion.span
                          layoutId="auth-mode-pill"
                          transition={
                            prefersReduced
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 420, damping: 32 }
                          }
                          className="absolute inset-0 rounded-full bg-[#0F4C3A]"
                        />
                      ) : null}
                      <span className="relative z-10">
                        {tab === "login" ? tPortal("tabLogin") : tPortal("tabRegister")}
                      </span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                {isLogin ? (
                  <motion.div
                    key="login-form"
                    initial={prefersReduced ? false : { opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, x: -10 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-5"
                  >
                    <div className="space-y-1">
                      <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
                        {tAuth("loginTitle")}
                      </h1>
                      <p className="text-sm text-zinc-600">{tAuth("loginSubtitle")}</p>
                    </div>

                    <form onSubmit={handleLoginSubmit} className="space-y-4" noValidate>
                      {formError ? (
                        <div
                          role="alert"
                          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
                        >
                          {formError}
                        </div>
                      ) : null}

                      <div data-portal-field className="space-y-1.5">
                        <label htmlFor="portal-login-email" className="text-sm font-medium text-zinc-800">
                          {tAuth("email")}
                        </label>
                        <input
                          id="portal-login-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          required
                          placeholder={tAuth("emailPlaceholder")}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          disabled={isPending}
                          className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition focus-visible:border-emerald-600 focus-visible:ring-2 focus-visible:ring-emerald-600/20 disabled:opacity-60"
                        />
                        {fieldErrors.email?.[0] ? (
                          <p className="text-xs text-red-600">{fieldErrors.email[0]}</p>
                        ) : null}
                      </div>

                      <div data-portal-field className="space-y-1.5">
                        <label htmlFor="portal-login-password" className="text-sm font-medium text-zinc-800">
                          {tAuth("password")}
                        </label>
                        <input
                          id="portal-login-password"
                          name="password"
                          type="password"
                          autoComplete="current-password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          disabled={isPending}
                          className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition focus-visible:border-emerald-600 focus-visible:ring-2 focus-visible:ring-emerald-600/20 disabled:opacity-60"
                        />
                        {fieldErrors.password?.[0] ? (
                          <p className="text-xs text-red-600">{fieldErrors.password[0]}</p>
                        ) : null}
                      </div>

                      <button
                        data-portal-field
                        type="submit"
                        disabled={isPending}
                        className="inline-flex h-12 w-full items-center justify-center rounded-full bg-emerald-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
                      >
                        {isPending ? (
                          <>
                            <Loader2 className="mr-2 size-4 animate-spin" />
                            {tAuth("signingIn")}
                          </>
                        ) : (
                          tAuth("signIn")
                        )}
                      </button>
                    </form>

                    <p className="pt-1 text-center text-sm text-zinc-600">
                      {tAuth("noAccount")}{" "}
                      <button
                        type="button"
                        onClick={() => switchMode("register")}
                        className="font-semibold text-[#0F4C3A] underline underline-offset-4 hover:text-emerald-700"
                      >
                        {tAuth("createAccount")}
                      </button>
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="register-form"
                    initial={prefersReduced ? false : { opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, x: 10 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-4"
                  >
                    <div className="space-y-1">
                      <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
                        {tAuth("registerTitle")}
                      </h1>
                      <p className="text-sm text-zinc-600">{tAuth("registerSubtitle")}</p>
                    </div>

                    <form onSubmit={handleRegisterSubmit} className="space-y-3.5" noValidate>
                      {formError ? (
                        <div
                          role="alert"
                          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
                        >
                          {formError}
                        </div>
                      ) : null}

                      {infoMessage ? (
                        <div
                          role="status"
                          className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-800"
                        >
                          {infoMessage}
                        </div>
                      ) : null}

                      <div data-portal-field className="space-y-1">
                        <label htmlFor="portal-shop-name" className="text-sm font-medium text-zinc-800">
                          {tPortal("shopName")}{" "}
                          <span className="text-xs font-normal text-zinc-400">
                            ({tCommon("optional")})
                          </span>
                        </label>
                        <input
                          id="portal-shop-name"
                          name="shopName"
                          type="text"
                          placeholder={tPortal("shopNamePlaceholder")}
                          value={shopName}
                          onChange={(e) => setShopName(e.target.value)}
                          disabled={isPending}
                          className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition focus-visible:border-emerald-600 focus-visible:ring-2 focus-visible:ring-emerald-600/20 disabled:opacity-60"
                        />
                      </div>

                      <div data-portal-field className="space-y-1">
                        <label htmlFor="portal-register-email" className="text-sm font-medium text-zinc-800">
                          {tAuth("email")}
                        </label>
                        <input
                          id="portal-register-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          required
                          placeholder={tAuth("emailPlaceholder")}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          disabled={isPending}
                          className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition focus-visible:border-emerald-600 focus-visible:ring-2 focus-visible:ring-emerald-600/20 disabled:opacity-60"
                        />
                        {fieldErrors.email?.[0] ? (
                          <p className="text-xs text-red-600">{fieldErrors.email[0]}</p>
                        ) : null}
                      </div>

                      <div data-portal-field className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="space-y-1">
                          <label htmlFor="portal-register-password" className="text-sm font-medium text-zinc-800">
                            {tAuth("password")}
                          </label>
                          <input
                            id="portal-register-password"
                            name="password"
                            type="password"
                            autoComplete="new-password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={isPending}
                            className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition focus-visible:border-emerald-600 focus-visible:ring-2 focus-visible:ring-emerald-600/20 disabled:opacity-60"
                          />
                          {fieldErrors.password?.[0] ? (
                            <p className="text-xs text-red-600">{fieldErrors.password[0]}</p>
                          ) : null}
                        </div>

                        <div className="space-y-1">
                          <label htmlFor="portal-register-confirm" className="text-sm font-medium text-zinc-800">
                            {tAuth("confirmPassword")}
                          </label>
                          <input
                            id="portal-register-confirm"
                            name="confirmPassword"
                            type="password"
                            autoComplete="new-password"
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            disabled={isPending}
                            className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition focus-visible:border-emerald-600 focus-visible:ring-2 focus-visible:ring-emerald-600/20 disabled:opacity-60"
                          />
                          {fieldErrors.confirmPassword?.[0] ? (
                            <p className="text-xs text-red-600">
                              {fieldErrors.confirmPassword[0]}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      <button
                        data-portal-field
                        type="submit"
                        disabled={isPending}
                        className="inline-flex h-12 w-full items-center justify-center rounded-full bg-emerald-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
                      >
                        {isPending ? (
                          <>
                            <Loader2 className="mr-2 size-4 animate-spin" />
                            {tAuth("creatingAccount")}
                          </>
                        ) : (
                          tAuth("createAccount")
                        )}
                      </button>
                    </form>

                    <p className="pt-1 text-center text-sm text-zinc-600">
                      {tAuth("alreadyHaveAccount")}{" "}
                      <button
                        type="button"
                        onClick={() => switchMode("login")}
                        className="font-semibold text-[#0F4C3A] underline underline-offset-4 hover:text-emerald-700"
                      >
                        {tAuth("signIn")}
                      </button>
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.section>
        </div>
      </main>
    </div>
  );
}

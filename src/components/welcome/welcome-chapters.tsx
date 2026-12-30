"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import {
  Package,
  Receipt as PhosphorReceipt,
  TrendUp,
  Users,
} from "@phosphor-icons/react";
import {
  ArrowDown,
  ArrowRight,
  MessageSquare,
  Minus,
  Plus,
  RotateCcw,
  Smartphone,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { BillzyLogo } from "@/components/shared/billzy-logo";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { usePortalTransition } from "@/components/shared/portal-transition";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const CHAPTER_THEMES = [
  {
    bg: "#050A12",
    surface: "#0B1220",
    border: "rgba(255, 255, 255, 0.14)",
    accent: "#F8FAFC",
    accentInk: "#050A12",
    radius: "0px",
  },
  {
    bg: "#08111F",
    surface: "#0E1A2E",
    border: "rgba(245, 158, 11, 0.24)",
    accent: "#F59E0B",
    accentInk: "#111827",
    radius: "4px",
  },
  {
    bg: "#1C090F",
    surface: "#291018",
    border: "rgba(251, 113, 133, 0.26)",
    accent: "#FB7185",
    accentInk: "#1C090F",
    radius: "0px",
  },
  {
    bg: "#061B1E",
    surface: "#0B2A2F",
    border: "rgba(45, 212, 191, 0.24)",
    accent: "#2DD4BF",
    accentInk: "#042F2E",
    radius: "10px",
  },
  {
    bg: "#0E0F24",
    surface: "#171936",
    border: "rgba(129, 140, 248, 0.26)",
    accent: "#818CF8",
    accentInk: "#0E0F24",
    radius: "14px",
  },
  {
    bg: "#1C120B",
    surface: "#281A10",
    border: "rgba(245, 158, 11, 0.26)",
    accent: "#F59E0B",
    accentInk: "#1C120B",
    radius: "16px",
  },
  {
    bg: "#061A14",
    surface: "#0C2A21",
    border: "rgba(16, 185, 129, 0.26)",
    accent: "#10B981",
    accentInk: "#042F2E",
    radius: "12px",
  },
] as const;

const CHAPTER_META = [
  { index: "01", key: "ch1" },
  { index: "02", key: "ch2" },
  { index: "03", key: "ch3" },
  { index: "04", key: "ch4" },
  { index: "05", key: "ch5" },
  { index: "06", key: "ch6" },
] as const;

const TOTAL_STAGES = CHAPTER_THEMES.length; // 0 (Intro) .. 6 (CH. 06)
const CHAPTER_COUNT = CHAPTER_META.length; // 6
const SLIDE_SPRING = { type: "spring", stiffness: 420, damping: 34 } as const;
const WHEEL_LOCK_MS = 760;

function getThemeVars(stageIndex: number): React.CSSProperties {
  const theme = CHAPTER_THEMES[stageIndex] ?? CHAPTER_THEMES[0];
  return {
    "--ch-bg": theme.bg,
    "--ch-surface": theme.surface,
    "--ch-border": theme.border,
    "--ch-accent": theme.accent,
    "--ch-accent-ink": theme.accentInk,
    "--ch-radius": theme.radius,
  } as React.CSSProperties;
}

const formatInr = (value: number) =>
  `₹${value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export function WelcomeChapters() {
  const tCommon = useTranslations("common");
  const tWelcome = useTranslations("welcome");
  const t = useTranslations("welcome.chapters");
  const { navigateWithWipe } = usePortalTransition();

  const rootRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const footerTagRef = useRef<HTMLDivElement>(null);
  const navLogoRef = useRef<HTMLDivElement>(null);
  const heroLogoRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const stageRefs = useRef<Array<HTMLElement | null>>([]);
  const activeStageRef = useRef(0);
  const isAnimatingRef = useRef(false);
  const lockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const ctxRef = useRef<gsap.Context | null>(null);

  const prefersReduced = useReducedMotion();
  const [activeStage, setActiveStage] = useState(0); // 0 = Intro, 1..6 = CH. 01..06
  const activeChapterIdx = Math.max(0, activeStage - 1);

  // Interactive CH. 01 Simulator State
  const [simQuantities, setSimQuantities] = useState<Record<string, number>>({
    rice: 2,
    oil: 1,
    sugar: 1,
  });
  const [showReceipt, setShowReceipt] = useState(false);

  // Interactive CH. 02–CH. 06 State
  const [compareTab, setCompareTab] = useState<"paper" | "sheet" | "billzy">("billzy");
  const [billStep, setBillStep] = useState<"add" | "qty" | "total">("qty");
  const [shareChannel, setShareChannel] = useState<"whatsapp" | "sms" | "both">("whatsapp");
  const [activeModule, setActiveModule] = useState<"products" | "customers" | "bills" | "totals">("products");
  const [activeCard, setActiveCard] = useState<
    "instant" | "private" | "language" | "share" | "mobile" | "free"
  >("private");

  const simItems = useMemo(
    () => [
      { id: "rice", name: t("simItem1"), price: 450 },
      { id: "oil", name: t("simItem2"), price: 145 },
      { id: "sugar", name: t("simItem3"), price: 90 },
    ],
    [t]
  );

  const simTotal = useMemo(
    () =>
      simItems.reduce(
        (sum, item) => sum + (simQuantities[item.id] ?? 0) * item.price,
        0
      ),
    [simItems, simQuantities]
  );

  function updateSimQty(id: string, delta: number) {
    setSimQuantities((prev) => ({
      ...prev,
      [id]: Math.max(0, Math.min(20, (prev[id] ?? 0) + delta)),
    }));
  }

  function resetSim() {
    setSimQuantities({ rice: 2, oil: 1, sugar: 1 });
    setShowReceipt(false);
  }

  // Initialize GSAP stage & context cleanup
  useEffect(() => {
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      const startStage = activeStageRef.current;

      stageRefs.current.forEach((el, idx) => {
        if (!el) return;
        gsap.set(el, {
          autoAlpha: idx === startStage ? 1 : 0,
          y: 0,
          pointerEvents: idx === startStage ? "auto" : "none",
        });
      });

      const initTheme = CHAPTER_THEMES[startStage] ?? CHAPTER_THEMES[0];
      gsap.set(rootRef.current, {
        backgroundColor: initTheme.bg,
      });

      // Docked navbar logo hidden on Intro (stage 0), visible on chapters (1..6)
      if (navLogoRef.current) {
        gsap.set(navLogoRef.current, { autoAlpha: startStage === 0 ? 0 : 1 });
      }
      if (heroLogoRef.current) {
        gsap.set(heroLogoRef.current, { x: 0, y: 0, scale: 1, autoAlpha: 1 });
      }
      if (railRef.current) {
        gsap.set(railRef.current, {
          autoAlpha: startStage === 0 ? 0 : 1,
          pointerEvents: startStage === 0 ? "none" : "auto",
        });
      }
      if (footerTagRef.current) {
        gsap.set(footerTagRef.current, { autoAlpha: startStage === 0 ? 0 : 1 });
      }
      if (progressBarRef.current) {
        gsap.set(progressBarRef.current, {
          scaleY: Math.max(1, startStage) / CHAPTER_COUNT,
          transformOrigin: "top",
        });
      }

      const initialReveals =
        stageRefs.current[startStage]?.querySelectorAll("[data-reveal]");
      if (initialReveals && initialReveals.length > 0) {
        gsap.from(initialReveals, {
          y: 18,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
        });
      }
    }, rootRef);

    ctxRef.current = ctx;

    return () => {
      if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
      ctx.revert();
      ctxRef.current = null;
    };
  }, [prefersReduced]);

  const goToStage = useCallback(
    (targetStage: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_STAGES - 1, targetStage));
      const current = activeStageRef.current;
      if (clamped === current) return;

      if (prefersReduced) {
        activeStageRef.current = clamped;
        setActiveStage(clamped);
        return;
      }

      if (isAnimatingRef.current) return;
      isAnimatingRef.current = true;
      if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
      lockTimerRef.current = setTimeout(() => {
        isAnimatingRef.current = false;
      }, WHEEL_LOCK_MS);

      const direction = clamped > current ? 1 : -1;
      const outEl = stageRefs.current[current];
      const inEl = stageRefs.current[clamped];

      activeStageRef.current = clamped;
      setActiveStage(clamped);

      const runTransition = () => {
        const tl = gsap.timeline({
          defaults: { overwrite: "auto" },
          onComplete: () => {
            if (outEl && !(current === 0 && clamped === 1)) {
              gsap.set(outEl, { pointerEvents: "none" });
            }
            if (inEl) {
              gsap.set(inEl, { pointerEvents: "auto" });
            }
          },
        });

        // Smooth viewport background tween (CSS vars update cleanly via activeStage)
        const nextTheme = CHAPTER_THEMES[clamped] ?? CHAPTER_THEMES[0];
        if (rootRef.current) {
          tl.to(
            rootRef.current,
            {
              backgroundColor: nextTheme.bg,
              duration: 0.65,
              ease: "power2.inOut",
            },
            0
          );
        }

        // Case A: Intro (0) -> CH. 01 (1) — Brand Docking Animation!
        if (current === 0 && clamped === 1) {
          const heroLogo = heroLogoRef.current;
          const navLogo = navLogoRef.current;
          const introFadeEls = outEl?.querySelectorAll("[data-intro-fade]");

          if (introFadeEls && introFadeEls.length > 0) {
            tl.to(
              introFadeEls,
              {
                opacity: 0,
                y: -16,
                duration: 0.3,
                ease: "power2.in",
              },
              0
            );
          }

          if (heroLogo && navLogo) {
            gsap.set(heroLogo, { x: 0, y: 0, scale: 1, autoAlpha: 1 });
            const heroRect = heroLogo.getBoundingClientRect();
            const navRect = navLogo.getBoundingClientRect();
            const dx =
              navRect.left + navRect.width / 2 - (heroRect.left + heroRect.width / 2);
            const dy =
              navRect.top + navRect.height / 2 - (heroRect.top + heroRect.height / 2);
            const targetScale =
              heroRect.height > 0 ? Math.max(0.14, navRect.height / heroRect.height) : 0.2;

            tl.to(
              heroLogo,
              {
                x: dx,
                y: dy,
                scale: targetScale,
                duration: 0.7,
                ease: "power3.inOut",
                onComplete: () => {
                  gsap.set(navLogo, { autoAlpha: 1 });
                  gsap.set(heroLogo, { autoAlpha: 0 });
                  if (outEl) {
                    gsap.set(outEl, { autoAlpha: 0, pointerEvents: "none" });
                  }
                },
              },
              0
            );
          } else if (outEl) {
            tl.to(outEl, { autoAlpha: 0, duration: 0.35 }, 0);
          }

          if (railRef.current) {
            tl.to(
              railRef.current,
              {
                autoAlpha: 1,
                pointerEvents: "auto",
                duration: 0.4,
                ease: "power2.out",
              },
              0.38
            );
          }
          if (footerTagRef.current) {
            tl.to(
              footerTagRef.current,
              { autoAlpha: 1, duration: 0.4, ease: "power2.out" },
              0.38
            );
          }
          if (progressBarRef.current) {
            tl.to(
              progressBarRef.current,
              { scaleY: 1 / CHAPTER_COUNT, duration: 0.45, ease: "power2.out" },
              0.35
            );
          }
          if (inEl) {
            tl.set(inEl, { pointerEvents: "auto" }, 0.3);
            tl.fromTo(
              inEl,
              { y: 32, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: 0.5, ease: "power3.out" },
              0.3
            );
            const reveals = inEl.querySelectorAll("[data-reveal]");
            if (reveals.length > 0) {
              tl.fromTo(
                reveals,
                { y: 18, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.45,
                  stagger: 0.06,
                  ease: "power3.out",
                  clearProps: "transform",
                },
                0.34
              );
            }
          }
          return;
        }

        // Case B: CH. 01 (1) -> Intro (0) — Reverse Brand Undocking!
        if (current === 1 && clamped === 0) {
          const heroLogo = heroLogoRef.current;
          const navLogo = navLogoRef.current;
          const introFadeEls = inEl?.querySelectorAll("[data-intro-fade]");

          if (railRef.current) {
            tl.to(
              railRef.current,
              { autoAlpha: 0, pointerEvents: "none", duration: 0.25 },
              0
            );
          }
          if (footerTagRef.current) {
            tl.to(footerTagRef.current, { autoAlpha: 0, duration: 0.25 }, 0);
          }
          if (outEl) {
            tl.to(
              outEl,
              { y: 32, autoAlpha: 0, duration: 0.32, ease: "power2.in" },
              0
            );
          }
          if (inEl) {
            tl.set(inEl, { autoAlpha: 1, y: 0, pointerEvents: "auto" }, 0);
          }
          if (heroLogo && navLogo) {
            gsap.set(navLogo, { autoAlpha: 0 });
            gsap.set(heroLogo, { autoAlpha: 1 });
            tl.to(
              heroLogo,
              {
                x: 0,
                y: 0,
                scale: 1,
                duration: 0.65,
                ease: "power3.inOut",
              },
              0.08
            );
          }
          if (introFadeEls && introFadeEls.length > 0) {
            tl.fromTo(
              introFadeEls,
              { opacity: 0, y: 16 },
              {
                opacity: 1,
                y: 0,
                duration: 0.42,
                stagger: 0.06,
                ease: "power3.out",
                clearProps: "transform",
              },
              0.32
            );
          }
          return;
        }

        // Case C: Standard Chapter -> Chapter (1..6 <-> 1..6)
        if (progressBarRef.current) {
          tl.to(
            progressBarRef.current,
            {
              scaleY: Math.max(1, clamped) / CHAPTER_COUNT,
              duration: 0.5,
              ease: "power2.out",
            },
            0
          );
        }

        if (outEl) {
          tl.to(
            outEl,
            {
              y: direction > 0 ? -36 : 36,
              autoAlpha: 0,
              duration: 0.35,
              ease: "power2.in",
            },
            0
          );
        }

        if (inEl) {
          tl.set(inEl, { pointerEvents: "auto" }, 0.22);
          tl.fromTo(
            inEl,
            { y: direction > 0 ? 36 : -36, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.5, ease: "power3.out" },
            0.22
          );

          const reveals = inEl.querySelectorAll("[data-reveal]");
          if (reveals.length > 0) {
            tl.fromTo(
              reveals,
              { y: direction > 0 ? 18 : -18, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.45,
                stagger: 0.06,
                ease: "power3.out",
                clearProps: "transform",
              },
              0.26
            );
          }
        }
      };

      if (ctxRef.current) {
        ctxRef.current.add(runTransition);
      } else {
        runTransition();
      }
    },
    [prefersReduced]
  );

  // Discrete wheel, keyboard, and touch swipe stage navigation
  useEffect(() => {
    if (prefersReduced) return;

    function handleWheel(e: WheelEvent) {
      if (Math.abs(e.deltaY) < 12) return;
      e.preventDefault();
      if (isAnimatingRef.current) return;
      const next = activeStageRef.current + (e.deltaY > 0 ? 1 : -1);
      goToStage(next);
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLButtonElement
      ) {
        return;
      }
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        goToStage(activeStageRef.current + 1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        goToStage(activeStageRef.current - 1);
      }
    }

    function handleTouchStart(e: TouchEvent) {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    }

    function handleTouchEnd(e: TouchEvent) {
      const startY = touchStartYRef.current;
      const endY = e.changedTouches[0]?.clientY ?? null;
      touchStartYRef.current = null;
      if (startY === null || endY === null) return;
      const delta = startY - endY;
      if (Math.abs(delta) < 50) return;
      goToStage(activeStageRef.current + (delta > 0 ? 1 : -1));
    }

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [goToStage, prefersReduced]);

  const activeTheme = CHAPTER_THEMES[activeStage] ?? CHAPTER_THEMES[0];
  const activeChapter = CHAPTER_META[activeChapterIdx] ?? CHAPTER_META[0];
  const compareAccent =
    compareTab === "paper"
      ? "#F43F5E"
      : compareTab === "sheet"
        ? "#F59E0B"
        : "#10B981";

  const chrome = (
    <>
      <span
        className="corner-bracket top-2.5 left-2.5 border-t-2 border-l-2 transition-colors duration-500"
        style={{ borderColor: "var(--ch-accent)" }}
        aria-hidden="true"
      />
      <span
        className="corner-bracket top-2.5 right-2.5 border-t-2 border-r-2 transition-colors duration-500"
        style={{ borderColor: "var(--ch-accent)" }}
        aria-hidden="true"
      />
      <span
        className="corner-bracket bottom-2.5 left-2.5 border-b-2 border-l-2 transition-colors duration-500"
        style={{ borderColor: "var(--ch-accent)" }}
        aria-hidden="true"
      />
      <span
        className="corner-bracket bottom-2.5 right-2.5 border-b-2 border-r-2 transition-colors duration-500"
        style={{ borderColor: "var(--ch-accent)" }}
        aria-hidden="true"
      />

      <header
        className="fixed inset-x-0 top-0 z-40 border-b bg-black/30 backdrop-blur-md transition-colors duration-500"
        style={{ borderColor: "var(--ch-border)" }}
      >
        <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center justify-between gap-2 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => goToStage(0)}
            aria-label="Back to top"
            className="focus:outline-none"
          >
            <BillzyLogo
              ref={navLogoRef}
              variant="nav"
              label={tCommon("appName")}
              accentColor={activeTheme.accent}
            />
          </button>

          <div className="flex items-center gap-2">
            <LanguageSwitcher className="hidden sm:inline-flex" />
            <Link
              href="/login"
              onClick={(e) => navigateWithWipe("/login", e, "#F4F6F8")}
              style={{
                borderColor: "var(--ch-border)",
                borderRadius: "var(--ch-radius)",
              }}
              className="inline-flex min-h-9 items-center border px-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#F4F4F5] transition-all duration-300 hover:bg-white/5"
            >
              {tWelcome("signIn")}
            </Link>
            <Link
              href="/register"
              onClick={(e) => navigateWithWipe("/register", e, "#F4F6F8")}
              style={{
                backgroundColor: "var(--ch-accent)",
                color: "var(--ch-accent-ink)",
                borderRadius: "var(--ch-radius)",
              }}
              className="inline-flex min-h-9 items-center px-3 font-mono text-[11px] font-bold uppercase tracking-wider transition-all duration-300 hover:opacity-90"
            >
              {tWelcome("getStarted")}
            </Link>
          </div>
        </div>

        {!prefersReduced && activeStage > 0 ? (
          <div className="flex items-center justify-between border-t border-white/10 px-4 py-1.5 lg:hidden">
            <span
              className="font-mono text-[10px] font-bold tracking-wider tabular-nums transition-colors duration-300"
              style={{ color: "var(--ch-accent)" }}
            >
              CH. {activeChapter.index} / 06
            </span>
            <div className="flex items-center gap-1.5">
              {CHAPTER_META.map((ch, idx) => (
                <button
                  key={ch.index}
                  type="button"
                  onClick={() => goToStage(idx + 1)}
                  aria-label={`Jump to chapter ${ch.index}`}
                  style={
                    activeStage === idx + 1
                      ? { backgroundColor: "var(--ch-accent)" }
                      : undefined
                  }
                  className={cn(
                    "h-1.5 transition-all",
                    activeStage === idx + 1 ? "w-5" : "w-1.5 bg-white/25"
                  )}
                />
              ))}
            </div>
          </div>
        ) : null}
      </header>

      {!prefersReduced ? (
        <aside
          ref={railRef}
          className="fixed left-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-start gap-4 lg:flex"
          aria-label="Chapters"
        >
          <span className="font-mono text-[9px] font-semibold tracking-[0.2em] text-[#9CA3AF] uppercase [writing-mode:vertical-rl] rotate-180">
            {t("railLabel")}
          </span>
          <div className="relative flex flex-col gap-2.5 pl-3">
            <span
              className="absolute left-0 top-0 h-full w-px bg-white/12"
              aria-hidden="true"
            />
            <span
              ref={progressBarRef}
              className="absolute left-0 top-0 h-full w-px transition-colors duration-500"
              style={{ backgroundColor: "var(--ch-accent)" }}
              aria-hidden="true"
            />
            {CHAPTER_META.map((ch, idx) => {
              const isActive = activeStage === idx + 1;
              return (
                <button
                  key={ch.index}
                  type="button"
                  onClick={() => goToStage(idx + 1)}
                  aria-current={isActive ? "step" : undefined}
                  style={isActive ? { color: "var(--ch-accent)" } : undefined}
                  className={cn(
                    "font-mono text-[11px] tracking-wider transition-colors tabular-nums",
                    isActive
                      ? "font-bold"
                      : "font-medium text-[#9CA3AF] hover:text-[#F4F4F5]"
                  )}
                >
                  CH. {ch.index}
                </button>
              );
            })}
          </div>
        </aside>
      ) : null}

      <div
        ref={footerTagRef}
        className="fixed right-5 bottom-4 z-30 hidden font-mono text-[10px] tracking-[0.14em] uppercase sm:block transition-colors duration-500"
        style={{ color: "var(--ch-accent)" }}
      >
        {t(`${activeChapter.key}.footerTag`)}
      </div>
    </>
  );

  // Stage 0 — Cinematic Intro Hero
  const introStage = (
    <div className="flex min-h-[calc(100dvh-8rem)] flex-col items-center justify-center text-center">
      <div className="flex flex-1 flex-col items-center justify-center gap-5 px-2">
        <p
          data-reveal
          data-intro-fade
          className="font-mono text-xs font-semibold tracking-[0.26em] text-[#F59E0B] uppercase"
        >
          {t("intro.eyebrow")}
        </p>

        <div className="py-1">
          <BillzyLogo
            ref={heroLogoRef}
            variant="hero"
            label={tCommon("appName")}
            accentColor="#10B981"
          />
        </div>

        <p
          data-reveal
          data-intro-fade
          className="max-w-lg text-sm leading-relaxed text-[#9CA3AF] sm:text-base"
        >
          {t("intro.tagline")}
        </p>

        <div data-reveal data-intro-fade className="pt-2 sm:hidden">
          <LanguageSwitcher />
        </div>
      </div>

      <div
        data-reveal
        data-intro-fade
        className="flex flex-col items-center gap-3 pb-2"
      >
        <button
          type="button"
          onClick={() => goToStage(1)}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F4F4F5] transition-colors hover:border-[#10B981] hover:bg-[#10B981]/10"
        >
          {t("intro.scrollCue")}
          <ArrowDown className="size-3.5 text-[#10B981]" />
        </button>
        <span
          className="h-8 w-px bg-gradient-to-b from-[#10B981]/80 to-transparent animate-pulse"
          aria-hidden="true"
        />
      </div>
    </div>
  );

  // CH. 01 — Balanced 2-Column Hero with Live Counter Bill Simulator
  const ch1 = (
    <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-10">
      <div className="space-y-5 lg:col-span-6">
        <p
          data-reveal
          className="font-mono text-xs font-semibold tracking-[0.16em] text-[#F59E0B] uppercase"
        >
          {t("ch1.kicker")}
        </p>
        <h1
          data-reveal
          className="text-3xl font-bold leading-[1.06] tracking-tight text-[#F4F4F5] uppercase sm:text-5xl"
        >
          {t("ch1.title")}
        </h1>
        <p
          data-reveal
          className="border-l border-[#3B82F6]/60 pl-3.5 font-mono text-xs font-bold tracking-[0.12em] text-[#F59E0B] uppercase"
        >
          {t("ch1.accent")}
        </p>
        <p
          data-reveal
          className="max-w-lg text-sm leading-relaxed text-[#9CA3AF]"
        >
          {t("ch1.description")}
        </p>

        <div data-reveal className="flex flex-wrap items-center gap-2.5 pt-1">
          <Link
            href="/register"
            onClick={(e) => navigateWithWipe("/register", e, "#F4F6F8")}
            className="inline-flex min-h-11 items-center rounded-md bg-[#10B981] px-5 font-mono text-xs font-bold uppercase tracking-wider text-[#042F2E] transition-colors hover:bg-[#34D399]"
          >
            {tWelcome("getStarted")}
            <ArrowRight className="ml-2 size-4" />
          </Link>
          <Link
            href="/login"
            onClick={(e) => navigateWithWipe("/login", e, "#F4F6F8")}
            className="inline-flex min-h-11 items-center rounded-md border border-white/20 px-5 font-mono text-xs font-semibold uppercase tracking-wider text-[#F4F4F5] transition-colors hover:border-white/40 hover:bg-white/5"
          >
            {tWelcome("signIn")}
          </Link>
          {!prefersReduced ? (
            <button
              type="button"
              onClick={() => goToStage(2)}
              className="hidden min-h-11 items-center gap-1.5 rounded-md border border-white/12 px-3.5 font-mono text-[11px] uppercase tracking-wider text-[#9CA3AF] transition-colors hover:border-white/30 hover:text-[#F4F4F5] sm:inline-flex"
            >
              {t("scrollNext")}
              <ArrowDown className="size-3.5" />
            </button>
          ) : null}
        </div>

        <div data-reveal className="sm:hidden">
          <LanguageSwitcher />
        </div>
      </div>

      <div data-reveal className="relative lg:col-span-6">
        <motion.span
          animate={prefersReduced ? undefined : { y: [0, -4, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-3 left-4 z-10 inline-flex items-center gap-1.5 rounded border border-[#10B981]/35 bg-[#08111F] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#10B981]"
        >
          <span className="size-1.5 rounded-full bg-[#10B981]" />
          {t("simChipMath")}
        </motion.span>
        <motion.span
          animate={prefersReduced ? undefined : { y: [0, 4, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-3 right-4 z-10 inline-flex items-center gap-1.5 rounded border border-[#F59E0B]/35 bg-[#08111F] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#F59E0B]"
        >
          <span className="size-1.5 rounded-full bg-[#F59E0B]" />
          {t("simChipCurrency")}
        </motion.span>

        <div
          className="relative border p-4 sm:p-5 transition-all duration-500"
          style={{
            backgroundColor: "var(--ch-surface)",
            borderColor: "var(--ch-border)",
            borderRadius: "var(--ch-radius)",
          }}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
            <span className="font-mono text-[11px] font-bold tracking-wider text-[#F4F4F5]">
              {t("simHeader")}
            </span>
            <span className="rounded border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#9CA3AF]">
              {t("simBadge")}
            </span>
          </div>

          <AnimatePresence mode="wait">
            {!showReceipt ? (
              <motion.div
                key="builder"
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="space-y-2.5"
              >
                {simItems.map((item) => {
                  const qty = simQuantities[item.id] ?? 0;
                  const lineTotal = qty * item.price;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-md border border-white/10 bg-black/25 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#F4F4F5] sm:text-sm">
                          {item.name}
                        </p>
                        <p className="font-mono text-[11px] text-[#9CA3AF] tabular-nums">
                          {formatInr(item.price)}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateSimQty(item.id, -1)}
                          aria-label={`Decrease ${item.name}`}
                          className="inline-flex size-8 items-center justify-center rounded border border-white/15 bg-white/5 text-[#F4F4F5] transition-colors hover:border-white/30 active:scale-95"
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span className="w-5 text-center font-mono text-xs font-bold text-[#F4F4F5] tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateSimQty(item.id, 1)}
                          aria-label={`Increase ${item.name}`}
                          className="inline-flex size-8 items-center justify-center rounded border border-white/15 bg-white/5 text-[#F4F4F5] transition-colors hover:border-[#10B981] active:scale-95"
                        >
                          <Plus className="size-3.5" />
                        </button>
                        <span className="ml-1 w-16 text-right font-mono text-xs font-bold text-[#10B981] tabular-nums sm:w-20">
                          {formatInr(lineTotal)}
                        </span>
                      </div>
                    </div>
                  );
                })}

                <div className="flex items-center justify-between border-t border-white/10 pt-3">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                    {t("simGrandTotal")}
                  </span>
                  <motion.span
                    key={simTotal}
                    initial={prefersReduced ? false : { scale: 1.06, color: "#F59E0B" }}
                    animate={{ scale: 1, color: "#F4F4F5" }}
                    transition={{ duration: 0.2 }}
                    className="font-mono text-xl font-bold tabular-nums"
                  >
                    {formatInr(simTotal)}
                  </motion.span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowReceipt(true)}
                  disabled={simTotal === 0}
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-[#10B981] px-4 font-mono text-xs font-bold uppercase tracking-wider text-[#042F2E] transition-colors hover:bg-[#34D399] disabled:opacity-40"
                >
                  {t("simGenerate")}
                  <ArrowRight className="ml-2 size-4" />
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="receipt"
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-3"
              >
                <div className="space-y-2 rounded-md border border-dashed border-zinc-300 bg-[#FAF9F6] p-3.5 text-xs text-zinc-900">
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{t("simReceiptTitle")}</span>
                    <span className="rounded bg-zinc-200 px-1.5 py-0.5 font-mono text-[10px] font-bold">
                      #BILL-001
                    </span>
                  </div>
                  <div className="border-t border-dashed border-zinc-300" />
                  {simItems
                    .filter((i) => (simQuantities[i.id] ?? 0) > 0)
                    .map((item) => (
                      <div key={item.id} className="flex justify-between">
                        <span>
                          {item.name} × {simQuantities[item.id]}
                        </span>
                        <span className="font-mono font-semibold tabular-nums">
                          {formatInr((simQuantities[item.id] ?? 0) * item.price)}
                        </span>
                      </div>
                    ))}
                  <div className="border-t border-dashed border-zinc-300" />
                  <div className="flex justify-between text-sm font-bold">
                    <span>{t("simGrandTotal")}</span>
                    <span className="font-mono text-[#059669] tabular-nums">
                      {formatInr(simTotal)}
                    </span>
                  </div>
                </div>

                <p className="text-center font-mono text-[10px] text-[#9CA3AF]">
                  {t("simReceiptReady")}
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <span className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded bg-[#16A34A] font-mono text-[11px] font-bold text-white">
                    <MessageSquare className="size-3.5" />
                    WhatsApp
                  </span>
                  <span className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded bg-[#0284C7] font-mono text-[11px] font-bold text-white">
                    <Smartphone className="size-3.5" />
                    SMS
                  </span>
                </div>

                <button
                  type="button"
                  onClick={resetSim}
                  className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-md border border-white/15 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#F4F4F5] transition-colors hover:border-white/35 hover:bg-white/5"
                >
                  <RotateCcw className="size-3.5" />
                  {t("simReset")}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );

  // CH. 02 — Comparison Toggle
  const ch2 = (
    <div className="space-y-6">
      <div className="grid items-end gap-4 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-7">
          <p
            data-reveal
            className="font-mono text-xs font-semibold tracking-[0.16em] text-[#F43F5E] uppercase"
          >
            {t("ch2.kicker")}
          </p>
          <h2
            data-reveal
            className="text-3xl font-bold leading-[1.06] tracking-tight text-[#F4F4F5] uppercase sm:text-5xl"
          >
            {t("ch2.title")}
          </h2>
        </div>
        <div data-reveal className="border-l border-[#F43F5E]/50 pl-4 lg:col-span-5">
          <p className="font-mono text-xs font-bold tracking-[0.14em] text-[#F43F5E] uppercase">
            {t("ch2.accent")}
          </p>
        </div>
      </div>

      <div
        data-reveal
        className="border-l-4 p-4 sm:p-6 transition-all duration-500"
        style={{
          backgroundColor: "var(--ch-surface)",
          borderColor: "var(--ch-accent)",
          borderRadius: "var(--ch-radius)",
        }}
      >
        <div className="mb-5 inline-flex flex-wrap gap-1 rounded-md border border-white/12 bg-black/40 p-1">
          {(["paper", "sheet", "billzy"] as const).map((key) => {
            const isActive = compareTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setCompareTab(key)}
                className={cn(
                  "relative min-h-10 rounded px-3.5 font-mono text-xs font-semibold uppercase tracking-wider transition-colors",
                  isActive ? "text-[#F4F4F5]" : "text-[#9CA3AF] hover:text-[#F4F4F5]"
                )}
              >
                {isActive ? (
                  <motion.span
                    layoutId="ch2-tab"
                    transition={SLIDE_SPRING}
                    className="absolute inset-0 rounded border"
                    style={{
                      borderColor: compareAccent,
                      backgroundColor: `${compareAccent}22`,
                    }}
                  />
                ) : null}
                <span className="relative z-10">{t(`ch2.tabs.${key}`)}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={compareTab}
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.18 }}
            className="grid gap-3 sm:grid-cols-3"
          >
            {(["speed", "accuracy", "sharing"] as const).map((col) => (
              <div
                key={col}
                className="rounded-md border bg-white/[0.02] p-4"
                style={{ borderColor: `${compareAccent}55` }}
              >
                <p
                  className="font-mono text-[10px] font-bold uppercase tracking-[0.14em]"
                  style={{ color: compareAccent }}
                >
                  {t(`ch2.cols.${col}`)}
                </p>
                <p className="mt-2 text-sm font-medium text-[#F4F4F5]">
                  {t(`ch2.${compareTab}.${col}`)}
                </p>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );

  // CH. 03 — Itemized Billing Preview
  const ch3Rows =
    billStep === "add"
      ? [
          { name: t("simItem1"), qty: "1", price: "₹450.00", total: "₹450.00", active: true },
          { name: t("simItem2"), qty: "—", price: "₹145.00", total: "Tap +", active: false },
        ]
      : billStep === "qty"
        ? [
            { name: t("simItem1"), qty: "2", price: "₹450.00", total: "₹900.00", active: true },
            { name: t("simItem2"), qty: "1", price: "₹145.00", total: "₹145.00", active: true },
          ]
        : [
            { name: t("simItem1"), qty: "2", price: "₹450.00", total: "₹900.00", active: false },
            { name: t("simItem2"), qty: "1", price: "₹145.00", total: "₹145.00", active: false },
          ];
  const ch3Total = billStep === "add" ? "₹450.00" : "₹1,045.00";

  const ch3 = (
    <div className="space-y-6">
      <div className="grid items-end gap-4 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-7">
          <p
            data-reveal
            className="font-mono text-xs font-semibold tracking-[0.16em] text-[#14B8A6] uppercase"
          >
            {t("ch3.kicker")}
          </p>
          <h2
            data-reveal
            className="text-3xl font-bold leading-[1.06] tracking-tight text-[#F4F4F5] uppercase sm:text-5xl"
          >
            {t("ch3.title")}
          </h2>
        </div>
        <div data-reveal className="border-l border-[#14B8A6]/50 pl-4 lg:col-span-5">
          <p className="font-mono text-xs font-bold tracking-[0.14em] text-[#14B8A6] uppercase">
            {t("ch3.accent")}
          </p>
        </div>
      </div>

      <div
        data-reveal
        className="border p-4 sm:p-6 transition-all duration-500"
        style={{
          backgroundColor: "var(--ch-surface)",
          borderColor: "var(--ch-border)",
          borderRadius: "var(--ch-radius)",
        }}
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex flex-wrap gap-1 rounded-md border border-white/12 bg-black/40 p-1">
            {(["add", "qty", "total"] as const).map((key) => {
              const isActive = billStep === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setBillStep(key)}
                  className={cn(
                    "relative min-h-10 rounded px-3.5 font-mono text-xs font-semibold uppercase tracking-wider transition-colors",
                    isActive ? "text-[#042F2E]" : "text-[#9CA3AF] hover:text-[#F4F4F5]"
                  )}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="ch3-tab"
                      transition={SLIDE_SPRING}
                      className="absolute inset-0 rounded bg-[#14B8A6]"
                    />
                  ) : null}
                  <span className="relative z-10">{t(`ch3.tabs.${key}`)}</span>
                </button>
              );
            })}
          </div>
          <span className="rounded border border-white/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#9CA3AF]">
            {t("previewLabel")}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.p
            key={billStep}
            initial={prefersReduced ? false : { opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, x: 6 }}
            transition={{ duration: 0.16 }}
            className="mb-3 font-mono text-xs text-[#14B8A6]"
          >
            {t(`ch3.captions.${billStep}`)}
          </motion.p>
        </AnimatePresence>

        <div className="overflow-hidden rounded-md border border-white/12">
          {ch3Rows.map((row) => (
            <div
              key={row.name}
              className={cn(
                "grid grid-cols-12 items-center border-b border-white/10 px-3 py-3 text-xs transition-colors last:border-b-0 sm:px-4 sm:text-sm",
                row.active ? "bg-[#14B8A6]/15" : "bg-transparent"
              )}
            >
              <span className="col-span-5 font-medium text-[#F4F4F5]">{row.name}</span>
              <span className="col-span-2 text-center font-mono text-[#9CA3AF] tabular-nums">
                {row.qty}
              </span>
              <span className="col-span-2 hidden text-right font-mono text-[#9CA3AF] tabular-nums sm:block">
                {row.price}
              </span>
              <span className="col-span-5 text-right font-mono font-bold text-[#14B8A6] tabular-nums sm:col-span-3">
                {row.total}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-white/12 pt-3">
          <span className="font-mono text-xs uppercase tracking-wider text-[#9CA3AF]">
            {t("ch3.status")}
          </span>
          <motion.span
            key={ch3Total}
            initial={prefersReduced ? false : { scale: 1.08, color: "#14B8A6" }}
            animate={{ scale: 1, color: "#F4F4F5" }}
            className="font-mono text-xl font-bold tabular-nums"
          >
            {ch3Total}
          </motion.span>
        </div>
      </div>
    </div>
  );

  // CH. 04 — Sharing Channels
  const ch4 = (
    <div className="space-y-6">
      <div className="grid items-end gap-4 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-7">
          <p
            data-reveal
            className="font-mono text-xs font-semibold tracking-[0.16em] text-[#818CF8] uppercase"
          >
            {t("ch4.kicker")}
          </p>
          <h2
            data-reveal
            className="text-3xl font-bold leading-[1.06] tracking-tight text-[#F4F4F5] uppercase sm:text-5xl"
          >
            {t("ch4.title")}
          </h2>
        </div>
        <div data-reveal className="border-l border-[#6366F1]/50 pl-4 lg:col-span-5">
          <p className="font-mono text-xs font-bold tracking-[0.14em] text-[#818CF8] uppercase">
            {t("ch4.accent")}
          </p>
        </div>
      </div>

      <div
        data-reveal
        className="border p-4 sm:p-6 transition-all duration-500"
        style={{
          backgroundColor: "var(--ch-surface)",
          borderColor: "var(--ch-border)",
          borderRadius: "var(--ch-radius)",
        }}
      >
        <div className="mb-4 inline-flex flex-wrap gap-1 rounded-md border border-white/12 bg-black/40 p-1">
          {(["whatsapp", "sms", "both"] as const).map((ch) => {
            const isActive = shareChannel === ch;
            return (
              <button
                key={ch}
                type="button"
                onClick={() => setShareChannel(ch)}
                className={cn(
                  "relative min-h-10 rounded px-3.5 font-mono text-xs font-semibold uppercase tracking-wider transition-colors",
                  isActive ? "text-white" : "text-[#9CA3AF] hover:text-[#F4F4F5]"
                )}
              >
                {isActive ? (
                  <motion.span
                    layoutId="ch4-tab"
                    transition={SLIDE_SPRING}
                    className="absolute inset-0 rounded"
                    style={{
                      backgroundColor:
                        ch === "whatsapp" ? "#16A34A" : ch === "sms" ? "#0284C7" : "#6366F1",
                    }}
                  />
                ) : null}
                <span className="relative z-10">{t(`ch4.tabs.${ch}`)}</span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-7">
            {[
              { id: "whatsapp" as const, code: "P0", color: "#16A34A", label: t("ch4.lanes.whatsapp"), desc: t("ch4.lanes.whatsappDesc") },
              { id: "sms" as const, code: "P1", color: "#0284C7", label: t("ch4.lanes.sms"), desc: t("ch4.lanes.smsDesc") },
              { id: "both" as const, code: "P2", color: "#6366F1", label: t("ch4.lanes.both"), desc: t("ch4.lanes.bothDesc") },
            ].map((lane) => {
              const highlighted = shareChannel === lane.id || shareChannel === "both";
              return (
                <button
                  key={lane.id}
                  type="button"
                  onClick={() => setShareChannel(lane.id)}
                  className={cn(
                    "w-full rounded-md border p-3.5 text-left transition-colors",
                    highlighted ? "border-white/30 bg-white/[0.04]" : "border-white/10 bg-white/[0.01] opacity-65"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="inline-flex min-w-9 items-center justify-center rounded px-1.5 py-0.5 font-mono text-[10px] font-bold text-white"
                      style={{ backgroundColor: lane.color }}
                    >
                      {lane.code}
                    </span>
                    <span className="text-sm font-semibold text-[#F4F4F5]">{lane.label}</span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#9CA3AF]">{lane.desc}</p>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      animate={{ scaleX: highlighted ? 1 : 0.28 }}
                      style={{ backgroundColor: lane.color, transformOrigin: "left" }}
                      transition={SLIDE_SPRING}
                      className="h-full w-full rounded-full"
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-md border border-dashed border-zinc-300 bg-[#FAF9F6] p-4 font-mono text-xs text-zinc-900 lg:col-span-5">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
              {shareChannel === "whatsapp"
                ? t("ch4.lanes.whatsapp")
                : shareChannel === "sms"
                  ? t("ch4.lanes.sms")
                  : t("ch4.lanes.both")}
            </p>
            <div className="space-y-1 text-[11px] leading-relaxed">
              <p className="font-bold">BILLZY · #12</p>
              <p>----------------</p>
              <p>{t("simItem1")} × 2 — ₹900.00</p>
              <p>{t("simItem2")} × 1 — ₹145.00</p>
              <p>----------------</p>
              <p className="font-bold text-[#059669]">{t("simGrandTotal")}: ₹1,045.00</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // CH. 05 — Workflow Modules
  const moduleDefs = [
    { id: "products" as const, num: "01", Icon: Package },
    { id: "customers" as const, num: "02", Icon: Users },
    { id: "bills" as const, num: "03", Icon: PhosphorReceipt },
    { id: "totals" as const, num: "04", Icon: TrendUp },
  ];

  const ch5 = (
    <div className="space-y-5">
      <div className="grid items-end gap-4 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-7">
          <p
            data-reveal
            className="font-mono text-xs font-semibold tracking-[0.16em] text-[#F59E0B] uppercase"
          >
            {t("ch5.kicker")}
          </p>
          <h2
            data-reveal
            className="text-3xl font-bold leading-[1.06] tracking-tight text-[#F4F4F5] uppercase sm:text-5xl"
          >
            {t("ch5.title")}
          </h2>
        </div>
        <div data-reveal className="border-l border-[#F59E0B]/50 pl-4 lg:col-span-5">
          <p className="font-mono text-xs font-bold tracking-[0.14em] text-[#F59E0B] uppercase">
            {t("ch5.accent")}
          </p>
        </div>
      </div>

      <div data-reveal className="grid gap-3 sm:grid-cols-2">
        {moduleDefs.map(({ id, num, Icon }) => {
          const isSelected = activeModule === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveModule(id)}
              style={{
                backgroundColor: isSelected ? "rgba(245, 158, 11, 0.14)" : "var(--ch-surface)",
                borderColor: isSelected ? "var(--ch-accent)" : "var(--ch-border)",
                borderRadius: "var(--ch-radius)",
              }}
              className="border p-4 text-left transition-all duration-300"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold text-[#F59E0B]">
                  {num}
                </span>
                <Icon weight={isSelected ? "fill" : "regular"} className="size-5 text-[#F59E0B]" />
              </div>
              <p className="text-base font-bold text-[#F4F4F5]">{t(`ch5.items.${id}.title`)}</p>
              <p className="mt-1 text-xs text-[#9CA3AF]">{t(`ch5.items.${id}.desc`)}</p>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeModule}
          initial={prefersReduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.16 }}
          className="rounded-md border border-[#F59E0B]/40 bg-black/40 px-4 py-3"
        >
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#F59E0B]">
            {t("ch5.inspectorLabel")}: {t(`ch5.items.${activeModule}.title`)}
          </span>
          <p className="mt-1 text-sm text-[#F4F4F5]">
            {t(`ch5.items.${activeModule}.detail`)}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );

  // CH. 06 — Shop-Owner Benefits
  const cardDefs = [
    { id: "instant" as const, num: "01" },
    { id: "private" as const, num: "02" },
    { id: "language" as const, num: "03" },
    { id: "share" as const, num: "04" },
    { id: "mobile" as const, num: "05" },
    { id: "free" as const, num: "06" },
  ];

  const ch6 = (
    <div className="space-y-6">
      <div className="grid items-end gap-4 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-7">
          <p
            data-reveal
            className="font-mono text-xs font-semibold tracking-[0.16em] text-[#10B981] uppercase"
          >
            {t("ch6.kicker")}
          </p>
          <h2
            data-reveal
            className="text-3xl font-bold leading-[1.06] tracking-tight text-[#F4F4F5] uppercase sm:text-5xl"
          >
            {t("ch6.title")}
          </h2>
        </div>
        <div data-reveal className="border-l border-[#10B981]/50 pl-4 lg:col-span-5">
          <p className="font-mono text-xs font-bold tracking-[0.14em] text-[#10B981] uppercase">
            {t("ch6.accent")}
          </p>
        </div>
      </div>

      <div data-reveal className="space-y-3">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {cardDefs.map((item) => {
            const isSelected = activeCard === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveCard(item.id)}
                style={{
                  backgroundColor: isSelected ? "rgba(16, 185, 129, 0.16)" : "var(--ch-surface)",
                  borderColor: isSelected ? "var(--ch-accent)" : "var(--ch-border)",
                  borderRadius: "var(--ch-radius)",
                }}
                className="border p-3.5 text-left transition-all duration-300"
              >
                <p className="font-mono text-[10px] font-bold text-[#10B981]">
                  {item.num}
                </p>
                <p className="mt-1.5 text-xs font-semibold text-[#F4F4F5]">
                  {t(`ch6.cards.${item.id}.title`)}
                </p>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeCard}
            initial={prefersReduced ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="rounded-md border border-[#10B981]/35 bg-black/40 px-4 py-2.5 font-mono text-xs text-[#F4F4F5]"
          >
            <span className="font-bold text-[#10B981]">
              {t("ch6.roleLabel")}:{" "}
            </span>
            {t(`ch6.cards.${activeCard}.desc`)}
          </motion.div>
        </AnimatePresence>
      </div>

      <div data-reveal className="flex flex-col gap-3 pt-1 sm:flex-row">
        <Link
          href="/register"
          onClick={(e) => navigateWithWipe("/register", e, "#F4F6F8")}
          className="inline-flex min-h-12 items-center justify-center rounded-md bg-[#10B981] px-7 font-mono text-xs font-bold uppercase tracking-wider text-[#042F2E] transition-colors hover:bg-[#34D399]"
        >
          {t("ch6.primaryCta")}
          <ArrowRight className="ml-2 size-4" />
        </Link>
        <Link
          href="/login"
          onClick={(e) => navigateWithWipe("/login", e, "#F4F6F8")}
          className="inline-flex min-h-12 items-center justify-center rounded-md border border-white/20 px-7 font-mono text-xs font-semibold uppercase tracking-wider text-[#F4F4F5] transition-colors hover:border-white/40 hover:bg-white/5"
        >
          {tWelcome("signIn")}
        </Link>
      </div>
    </div>
  );

  const dotGridStyle = {
    backgroundImage: "radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)",
    backgroundSize: "28px 28px",
  };

  if (prefersReduced) {
    return (
      <div className="min-h-screen bg-[#071A15] text-[#F4F4F5]" style={dotGridStyle}>
        {chrome}
        <main className="mx-auto max-w-6xl space-y-20 px-4 pt-24 pb-20 sm:px-8">
          <section>{introStage}</section>
          <section>{ch1}</section>
          <section>{ch2}</section>
          <section>{ch3}</section>
          <section>{ch4}</section>
          <section>{ch5}</section>
          <section>{ch6}</section>
        </main>
      </div>
    );
  }

  const stageNodes = [introStage, ch1, ch2, ch3, ch4, ch5, ch6];

  return (
    <div
      ref={rootRef}
      data-chapter={activeStage}
      style={{
        ...getThemeVars(activeStage),
        backgroundColor: activeTheme.bg,
        ...dotGridStyle,
      }}
      className="relative h-[100dvh] w-full overflow-hidden text-[#F4F4F5] transition-colors duration-700 ease-in-out"
    >
      {chrome}
      {stageNodes.map((node, idx) => (
        <section
          key={idx === 0 ? "intro" : CHAPTER_META[idx - 1].index}
          ref={(el) => {
            stageRefs.current[idx] = el;
          }}
          aria-label={
            idx === 0
              ? "Intro"
              : `Chapter ${CHAPTER_META[idx - 1].index}`
          }
          className="absolute inset-0 flex items-center px-4 pt-20 pb-12 will-change-transform sm:px-8 lg:pl-28 lg:pr-12"
        >
          <div className="mx-auto w-full max-w-6xl">{node}</div>
        </section>
      ))}
    </div>
  );
}

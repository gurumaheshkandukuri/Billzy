"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import gsap from "gsap";
import { BillzyLogo } from "@/components/shared/billzy-logo";
import { usePathname, useRouter } from "@/i18n/navigation";

interface PortalTransitionContextValue {
  navigateWithWipe: (
    href: string,
    event?: MouseEvent<HTMLElement>,
    targetColor?: string
  ) => void;
}

const PortalTransitionContext = createContext<PortalTransitionContextValue>({
  navigateWithWipe: () => {},
});

export function usePortalTransition() {
  return useContext(PortalTransitionContext);
}

function isDarkHex(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return r * 0.299 + g * 0.587 + b * 0.114 < 128;
}

export function PortalTransitionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const pageWrapRef = useRef<HTMLDivElement>(null);
  const accentLayerRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const fillLayerRef = useRef<HTMLDivElement>(null);
  const markWrapRef = useRef<HTMLDivElement>(null);
  const markPulseRef = useRef<HTMLSpanElement>(null);

  const isTransitioningRef = useRef(false);
  const waitingForRouteRef = useRef(false);
  const pushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const failsafeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPathnameRef = useRef(pathname);

  const [markDark, setMarkDark] = useState(false);

  const clearTimers = useCallback(() => {
    if (pushTimerRef.current) {
      clearTimeout(pushTimerRef.current);
      pushTimerRef.current = null;
    }
    if (failsafeTimerRef.current) {
      clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }
  }, []);

  const revealOverlay = useCallback(() => {
    clearTimers();
    waitingForRouteRef.current = false;

    const pageWrap = pageWrapRef.current;
    const accentLayer = accentLayerRef.current;
    const ring = ringRef.current;
    const fillLayer = fillLayerRef.current;
    const markWrap = markWrapRef.current;

    if (pageWrap) {
      gsap.set(pageWrap, { scale: 1, opacity: 1, clearProps: "transform" });
    }

    if (!fillLayer) {
      isTransitioningRef.current = false;
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        if (accentLayer) {
          gsap.set(accentLayer, {
            visibility: "hidden",
            pointerEvents: "none",
            opacity: 1,
            clipPath: "circle(0% at 50% 50%)",
          });
        }
        if (ring) {
          gsap.set(ring, {
            visibility: "hidden",
            opacity: 0,
            scale: 0,
          });
        }
        gsap.set(fillLayer, {
          visibility: "hidden",
          pointerEvents: "none",
          opacity: 1,
          clipPath: "circle(0% at 50% 50%)",
        });
        if (markWrap) {
          gsap.set(markWrap, {
            visibility: "hidden",
            opacity: 0,
            scale: 0.85,
          });
        }
        isTransitioningRef.current = false;
      },
    });

    if (markWrap) {
      tl.to(
        markWrap,
        {
          scale: 1.08,
          opacity: 0,
          duration: 0.22,
          ease: "power2.in",
        },
        0
      );
    }

    if (accentLayer) {
      tl.to(accentLayer, { opacity: 0, duration: 0.28, ease: "power2.out" }, 0.04);
    }
    if (ring) {
      tl.to(ring, { opacity: 0, duration: 0.24, ease: "power2.out" }, 0);
    }

    tl.to(
      fillLayer,
      {
        opacity: 0,
        duration: 0.34,
        ease: "power2.out",
      },
      0.06
    );
  }, [clearTimers]);

  // Beat 4 triggers as soon as the destination route mounts
  useEffect(() => {
    if (pathname !== lastPathnameRef.current) {
      lastPathnameRef.current = pathname;
      if (waitingForRouteRef.current) {
        revealOverlay();
      }
    }
  }, [pathname, revealOverlay]);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  const navigateWithWipe = useCallback(
    (
      href: string,
      event?: MouseEvent<HTMLElement>,
      targetColor = "#F4F6F8"
    ) => {
      if (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
          return;
        }
        event.preventDefault();
      }

      if (typeof window === "undefined") {
        router.push(href);
        return;
      }

      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const fillLayer = fillLayerRef.current;
      const accentLayer = accentLayerRef.current;
      const ring = ringRef.current;
      const markWrap = markWrapRef.current;
      const markPulse = markPulseRef.current;
      const pageWrap = pageWrapRef.current;

      if (prefersReduced || !fillLayer || !accentLayer) {
        router.push(href);
        return;
      }

      if (isTransitioningRef.current) return;
      isTransitioningRef.current = true;
      clearTimers();

      const goingDark = isDarkHex(targetColor);
      const accentColor = goingDark ? "#F59E0B" : "#10B981";
      setMarkDark(goingDark);

      const x = event ? event.clientX : Math.round(window.innerWidth / 2);
      const y = event ? event.clientY : Math.round(window.innerHeight / 2);
      const clickedEl = event?.currentTarget ?? null;

      const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );
      const finalRadius = Math.ceil(maxRadius * 1.12);

      gsap.killTweensOf([accentLayer, fillLayer, ring, markWrap, markPulse, pageWrap].filter(Boolean));

      // Initialize overlay stack
      gsap.set(accentLayer, {
        visibility: "visible",
        pointerEvents: "auto",
        backgroundColor: accentColor,
        opacity: 1,
        clipPath: `circle(0px at ${x}px ${y}px)`,
      });

      gsap.set(fillLayer, {
        visibility: "visible",
        pointerEvents: "auto",
        backgroundColor: targetColor,
        opacity: 1,
        clipPath: `circle(0px at ${x}px ${y}px)`,
      });

      if (ring) {
        gsap.set(ring, {
          visibility: "visible",
          left: x,
          top: y,
          width: 44,
          height: 44,
          xPercent: -50,
          yPercent: -50,
          scale: 0.2,
          borderColor: accentColor,
          opacity: 0.95,
        });
      }

      if (markWrap) {
        gsap.set(markWrap, {
          visibility: "visible",
          opacity: 0,
          scale: 0.85,
        });
      }
      if (markPulse) {
        gsap.set(markPulse, { scaleX: 0, transformOrigin: "left" });
      }

      let didPush = false;
      const triggerPush = () => {
        if (didPush) return;
        didPush = true;
        waitingForRouteRef.current = true;
        router.push(href);

        // Failsafe if navigation stays on the same path or takes too long
        failsafeTimerRef.current = setTimeout(() => {
          if (waitingForRouteRef.current) {
            revealOverlay();
          }
        }, 1200);
      };

      const tl = gsap.timeline();

      // Beat 1 — Magnetic press on clicked trigger + gentle outgoing pull (0.00s – 0.25s)
      if (clickedEl) {
        tl.to(
          clickedEl,
          { scale: 0.94, duration: 0.08, ease: "power2.out" },
          0
        ).to(
          clickedEl,
          { scale: 1, duration: 0.14, ease: "power2.out", clearProps: "transform" },
          0.08
        );
      }
      if (pageWrap) {
        tl.to(
          pageWrap,
          { scale: 0.97, opacity: 0.85, duration: 0.25, ease: "power2.in" },
          0
        );
      }

      // Beat 2 — Concentric Shockwave & Iris Wipe (0.06s – 0.65s)
      tl.to(
        accentLayer,
        {
          clipPath: `circle(${finalRadius}px at ${x}px ${y}px)`,
          duration: 0.52,
          ease: "expo.inOut",
        },
        0.06
      );

      if (ring) {
        tl.to(
          ring,
          {
            scale: Math.max(1.5, (maxRadius * 2.25) / 44),
            opacity: 0,
            duration: 0.52,
            ease: "expo.inOut",
          },
          0.11
        );
      }

      tl.to(
        fillLayer,
        {
          clipPath: `circle(${finalRadius}px at ${x}px ${y}px)`,
          duration: 0.52,
          ease: "expo.inOut",
        },
        0.13
      );

      // Beat 3 — Brand Mark Peak Moment (0.38s – 0.68s)
      if (markWrap) {
        tl.to(
          markWrap,
          {
            opacity: 1,
            scale: 1,
            duration: 0.22,
            ease: "back.out(1.6)",
          },
          0.38
        );
      }
      if (markPulse) {
        tl.to(
          markPulse,
          {
            scaleX: 1,
            duration: 0.26,
            ease: "power2.out",
          },
          0.42
        );
      }

      tl.call(triggerPush, undefined, 0.68);

      // Hard timer fallback so throttled tabs still navigate and clear cleanly
      pushTimerRef.current = setTimeout(triggerPush, 740);
      failsafeTimerRef.current = setTimeout(() => {
        if (isTransitioningRef.current) {
          revealOverlay();
        }
      }, 1800);
    },
    [clearTimers, revealOverlay, router]
  );

  return (
    <PortalTransitionContext.Provider value={{ navigateWithWipe }}>
      <div ref={pageWrapRef} className="min-h-full flex flex-col flex-1 will-change-transform">
        {children}
      </div>

      {/* Clipped fixed overlay container so expanding shockwave rings never cause scrollbars */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[9998] overflow-hidden pointer-events-none"
      >
        {/* Ring 1: Leading-edge accent iris layer */}
        <div
          ref={accentLayerRef}
          aria-hidden="true"
          className="absolute inset-0 z-[9998] pointer-events-none"
          style={{
            visibility: "hidden",
            clipPath: "circle(0% at 50% 50%)",
          }}
        />

        {/* Main destination fill iris layer */}
        <div
          ref={fillLayerRef}
          aria-hidden="true"
          className="absolute inset-0 z-[9999] pointer-events-none"
          style={{
            visibility: "hidden",
            clipPath: "circle(0% at 50% 50%)",
          }}
        />

        {/* Ring 2: Secondary trailing hairline ring */}
        <div
          ref={ringRef}
          aria-hidden="true"
          className="absolute z-[10000] pointer-events-none rounded-full border-2"
          style={{
            visibility: "hidden",
            opacity: 0,
          }}
        />

        {/* Beat 3: Centered Brand Mark Peak */}
        <div
          ref={markWrapRef}
          aria-hidden="true"
          className="absolute inset-0 z-[10001] flex flex-col items-center justify-center gap-3 pointer-events-none"
          style={{
            visibility: "hidden",
            opacity: 0,
          }}
        >
          <BillzyLogo
            variant="nav"
            accentColor={markDark ? "#F59E0B" : "#10B981"}
            className={markDark ? "[&_span:last-child]:text-[#F4F4F5]" : "[&_span:last-child]:text-[#0F4C3A]"}
          />
          <span className="h-0.5 w-20 overflow-hidden rounded-full bg-current/15">
            <span
              ref={markPulseRef}
              className="block h-full w-full"
              style={{ backgroundColor: markDark ? "#F59E0B" : "#10B981" }}
            />
          </span>
        </div>
      </div>
    </PortalTransitionContext.Provider>
  );
}

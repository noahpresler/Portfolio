"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

type NotchState = "resting" | "stirring" | "crying" | "pinned";

interface ChapterMeta {
  id: NotchState;
  num: string;
  title: string;
  headline: string;
  shortDesc: string;
  detail: string;
}

const CHAPTERS: ChapterMeta[] = [
  {
    id: "resting",
    num: "01",
    title: "Resting",
    headline: "Always in view. Peace of mind.",
    shortDesc: "Peace of mind",
    detail:
      "Tucked quietly into the MacBook notch with a live crib preview and nap timer, leaving your whole screen untouched.",
  },
  {
    id: "stirring",
    num: "02",
    title: "Stirring",
    headline: "When baby stirs, the Nanit Notch does too.",
    shortDesc: "Expands on motion",
    detail:
      "Motion opens the live view smoothly with room temperature and humidity. Glance up without switching apps.",
  },
  {
    id: "crying",
    num: "03",
    title: "Crying",
    headline: "Five seconds before it unmutes.",
    shortDesc: "5s cancel",
    detail:
      "Crying starts a calm 5-second countdown with Stay muted so it never interrupts a call, or tap Listen right away. You can also set it to always stay muted.",
  },
  {
    id: "pinned",
    num: "04",
    title: "Pinned PiP",
    headline: "Pin it. Drag it anywhere.",
    shortDesc: "Liquid Glass",
    detail:
      "Detach from the notch into a translucent Liquid Glass window floating over your work, then snap back in one click.",
  },
];

const DMG_URL =
  "https://github.com/noahpresler/nanit-bridge/releases/latest/download/NanitNotch.dmg";
const PAGE_URL = "https://presler.me/nanit-notch";
const REPO_URL = "https://github.com/noahpresler/nanit-bridge";
const AGENT_PROMPT =
  "Set up nanit-bridge on this computer by following https://github.com/noahpresler/nanit-bridge/blob/main/skills/nanit-setup/SKILL.md, then install the Mac app from its latest release. Ask me before connecting it to Miara.";
const PAIR_COMMAND =
  ".venv/bin/python bridge.py pair";

type ClientEnv = "mac" | "ios-share" | "share" | "non-mac";

function ShareIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path d="M8 10.5V2.5M5 5.2L8 2.2l3 3" />
      <path d="M3.5 8.5v4a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5v-4" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <rect x="5.5" y="5.5" width="7.5" height="7.5" rx="1.5" />
      <path d="M10.5 5.5V4a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      stroke="#30d158"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path d="M3.5 8.5l3 3 6-6.5" />
    </svg>
  );
}

function DockIcons() {
  return (
    <div className="nn-dock" aria-hidden="true">
      <div
        className="nn-dock-app active"
        style={{ background: "linear-gradient(180deg,#5BA7E6,#2D74C4)" }}
      >
        <svg viewBox="0 0 16 16" fill="none">
          <path
            d="M5 5.5v2M11 5.5v2M5 10.5c1.5 1.5 4.5 1.5 6 0"
            stroke="#fff"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div
        className="nn-dock-app active"
        style={{ background: "linear-gradient(180deg,#E8EDF2,#C8D1DC)" }}
      >
        <svg viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="5.5" stroke="#2D74C4" strokeWidth="1.3" />
          <path
            d="M10.5 5.5L8.8 8.8 5.5 10.5 7.2 7.2 10.5 5.5Z"
            fill="#D9483B"
          />
        </svg>
      </div>
      <div
        className="nn-dock-app"
        style={{ background: "linear-gradient(180deg,#5BC96D,#349E48)" }}
      >
        <svg viewBox="0 0 16 16" fill="none">
          <path
            d="M8 3.5c2.8 0 5 1.8 5 4.1 0 2.3-2.2 4.1-5 4.1-.7 0-1.4-.1-2-.4L3.8 12l.7-1.7C3.6 9.6 3 8.6 3 7.6 3 5.3 5.2 3.5 8 3.5Z"
            fill="#fff"
          />
        </svg>
      </div>
      <div
        className="nn-dock-app active"
        style={{ background: "linear-gradient(180deg,#F5E09C,#E0B754)" }}
      >
        <svg viewBox="0 0 16 16" fill="none">
          <path
            d="M4.5 5.5h7M4.5 8.2h7M4.5 10.9h4.5"
            stroke="#5A4514"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div
        className="nn-dock-app"
        style={{ background: "linear-gradient(180deg,#3D3E44,#232429)" }}
      >
        <svg viewBox="0 0 16 16" fill="none">
          <path
            d="M4.5 5.5L7.5 8l-3 2.5M8.5 10.5h3"
            stroke="#E5E5EA"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="nn-dock-sep" />
      <div
        className="nn-dock-app"
        style={{ background: "linear-gradient(180deg,#7B7E85,#51545B)" }}
      >
        <svg viewBox="0 0 16 16" fill="none">
          <path
            d="M5 5.5h6l-.6 6.5H5.6L5 5.5ZM4 5.5h8"
            stroke="#F2F2F7"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}

export function NanitNotchExperience() {
  const prefersReducedMotion = useReducedMotion();
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const desktopBoundsRef = useRef<HTMLDivElement>(null);

  const [activeState, setActiveState] = useState<NotchState>("resting");
  const [mobileState, setMobileState] = useState<NotchState>("resting");
  const [introRevealed, setIntroRevealed] = useState(false);
  const [hoverPeek, setHoverPeek] = useState(false);
  const [externalDisplay, setExternalDisplay] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [cryingCanceled, setCryingCanceled] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyFailedId, setCopyFailedId] = useState<string | null>(null);
  const [showAgentSheet, setShowAgentSheet] = useState(false);
  const manualOverrideUntil = useRef<number>(0);
  const mobileOverrideUntil = useRef<number>(0);
  const copyTimerRef = useRef<number | null>(null);

  // SSR-safe platform + Web Share detection (non-Mac visitors get Send to Mac / Copy Mac link)
  const clientEnv = useSyncExternalStore<ClientEnv>(
    () => () => {},
    () => {
      const ua = navigator.userAgent || "";
      const isIPadOS = /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
      const isIOS = /iPhone|iPad|iPod/i.test(ua) || isIPadOS;
      const isMac = /Macintosh|Mac OS X/i.test(ua) && !isIOS;
      if (isMac) return "mac";
      const canShare = typeof navigator.share === "function";
      if (canShare) return isIOS ? "ios-share" : "share";
      return "non-mac";
    },
    () => "mac"
  );
  const isNonMac = clientEnv !== "mac";
  const canNativeShare = clientEnv === "ios-share" || clientEnv === "share";
  const isIOSShare = clientEnv === "ios-share";

  // Scroll-driven chapter transitions on desktop sticky MacBook Pro
  const { scrollYProgress } = useScroll({
    target: scrollTrackRef,
    offset: ["start 54px", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    mass: 0.5,
  });

  // Gentle Apple hardware scale + lift as the sticky track engages
  const macScale = useTransform(smoothProgress, [0, 0.08, 1], [0.975, 1, 1]);
  const ch0Progress = useTransform(smoothProgress, [0, 0.18], [0, 1]);
  const ch1Progress = useTransform(smoothProgress, [0.18, 0.46], [0, 1]);
  const ch2Progress = useTransform(smoothProgress, [0.46, 0.74], [0, 1]);
  const ch3Progress = useTransform(smoothProgress, [0.74, 1], [0, 1]);
  const chapterProgressBars = [ch0Progress, ch1Progress, ch2Progress, ch3Progress];

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (prefersReducedMotion) return;
    if (Date.now() < manualOverrideUntil.current) return;
    let next: NotchState = "resting";
    if (latest < 0.18) next = "resting";
    else if (latest < 0.46) next = "stirring";
    else if (latest < 0.74) next = "crying";
    else next = "pinned";

    setActiveState((prev) => {
      if (prev === next) return prev;
      if (next === "crying") {
        setCryingCanceled(false);
        setIsListening(false);
        setCountdown(5);
      }
      return next;
    });
  });

  // Live 5-second crying countdown timer (works on both desktop and mobile)
  const isCryingActive = activeState === "crying" || mobileState === "crying";
  useEffect(() => {
    if (!isCryingActive || cryingCanceled || isListening || countdown <= 0) {
      return;
    }
    const timer = window.setTimeout(() => {
      if (countdown <= 1) {
        setCountdown(0);
        setIsListening(true);
      } else {
        setCountdown((c) => c - 1);
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [isCryingActive, cryingCanceled, isListening, countdown]);

  // First-impression bloom: start as the normal bare MacBook Pro camera notch,
  // then smoothly grow outward into the Nanit Notch after ~650ms so the user
  // immediately understands where it lives.
  const notchEarsVisible = prefersReducedMotion || introRevealed || activeState !== "resting" || mobileState !== "resting";
  useEffect(() => {
    if (prefersReducedMotion) return;
    const t = window.setTimeout(() => setIntroRevealed(true), 650);
    return () => window.clearTimeout(t);
  }, [prefersReducedMotion]);

  // Mobile scroll-driven chapter choreography inside ONE locked sticky viewport:
  // MacBook Pro + chapter pills + story headline stay pinned together so copy never
  // scrolls away before the notch morph completes.
  const { scrollYProgress: mobileScrollProgress } = useScroll({
    target: mobileTrackRef,
    offset: ["start 54px", "end end"],
  });

  const mobileSmoothProgress = useSpring(mobileScrollProgress, {
    stiffness: 200,
    damping: 30,
    mass: 0.5,
  });

  useMotionValueEvent(mobileScrollProgress, "change", (latest) => {
    if (prefersReducedMotion) return;
    if (typeof window !== "undefined" && window.innerWidth >= 768) return;
    if (Date.now() < mobileOverrideUntil.current) return;
    let next: NotchState = "resting";
    if (latest < 0.22) next = "resting";
    else if (latest < 0.5) next = "stirring";
    else if (latest < 0.78) next = "crying";
    else next = "pinned";

    setMobileState((prev) => {
      if (prev === next) return prev;
      if (next === "crying") {
        setCryingCanceled(false);
        setIsListening(false);
        setCountdown(5);
      }
      return next;
    });
  });

  const selectMobileChapter = (next: NotchState, scrollToChapter = false) => {
    mobileOverrideUntil.current = Date.now() + 850;
    setMobileState(next);
    if (next === "crying") {
      setCryingCanceled(false);
      setIsListening(false);
      setCountdown(5);
    }
    if (scrollToChapter && mobileTrackRef.current && !prefersReducedMotion) {
      const rect = mobileTrackRef.current.getBoundingClientRect();
      const trackTop = rect.top + window.scrollY;
      const trackScrollable = mobileTrackRef.current.offsetHeight - window.innerHeight;
      const targets: Record<NotchState, number> = {
        resting: 0.06,
        stirring: 0.36,
        crying: 0.64,
        pinned: 0.92,
      };
      if (trackScrollable > 80) {
        window.scrollTo({
          top: trackTop + trackScrollable * targets[next],
          behavior: "smooth",
        });
      }
    }
  };

  const selectChapter = (next: NotchState, scrollToChapter = false) => {
    manualOverrideUntil.current = Date.now() + 900;
    setActiveState(next);
    setHoverPeek(false);
    if (next === "crying") {
      setCryingCanceled(false);
      setIsListening(false);
      setCountdown(5);
    }
    if (scrollToChapter && scrollTrackRef.current && !prefersReducedMotion) {
      const rect = scrollTrackRef.current.getBoundingClientRect();
      const trackTop = rect.top + window.scrollY;
      const trackScrollable = scrollTrackRef.current.offsetHeight - window.innerHeight;
      const targets: Record<NotchState, number> = {
        resting: 0.04,
        stirring: 0.32,
        crying: 0.6,
        pinned: 0.9,
      };
      if (trackScrollable > 100) {
        window.scrollTo({
          top: trackTop + trackScrollable * targets[next],
          behavior: "smooth",
        });
      }
    }
  };

  const copyText = async (id: string, value: string): Promise<boolean> => {
    setCopyFailedId((curr) => (curr === id ? null : curr));
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard API unavailable");
      }
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 2500);
      return true;
    } catch {
      setCopiedId((curr) => (curr === id ? null : curr));
      setCopyFailedId(id);
      return false;
    }
  };

  const handleSendToMac = async (id: "hero-link" | "setup-link") => {
    if (canNativeShare) {
      try {
        await navigator.share({
          title: "Nanit Notch for Mac",
          text: "Open on your Mac to download Nanit Notch",
          url: PAGE_URL,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
      }
    }
    await copyText(id, PAGE_URL);
  };

  const springTransition = prefersReducedMotion
    ? { duration: 0.18 }
    : { type: "spring" as const, stiffness: 360, damping: 30, mass: 0.9 };

  const activeChapterMeta =
    CHAPTERS.find((c) => c.id === activeState) ?? CHAPTERS[0];
  const mobileChapterMeta =
    CHAPTERS.find((c) => c.id === mobileState) ?? CHAPTERS[0];

  const isExpandedInNotch =
    activeState === "stirring" ||
    activeState === "crying" ||
    (activeState === "resting" && hoverPeek);

  return (
    <div className="nn-page">
      {/* Translucent Liquid Glass Top Nav */}
      <header className="nn-nav">
        <div className="nn-nav-inner">
          <a href="#top" className="nn-brand">
            Nanit Notch
          </a>
          <nav className="nn-nav-links" aria-label="Primary">
            <a href="#states" className="nn-hide-sm">
              Overview
            </a>
            <a href="#how-it-works" className="nn-hide-sm">
              How it works
            </a>
            <a href="#setup" className="nn-hide-sm">
              Setup
            </a>
            <a href={REPO_URL} target="_blank" rel="noreferrer">
              GitHub
            </a>
            {!isNonMac && (
              <a href={DMG_URL} className="nn-nav-cta">
                Download
              </a>
            )}
          </nav>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="nn-hero">
          <div className="nn-wrap">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.15 : 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1 className="nn-h1">Your Nanit camera, inside the MacBook notch.</h1>
              <p className="nn-sub">
                Opens automatically when a nap starts, expands on motion or crying, and stays muted until you listen. Free and open source.
              </p>

              <div className="nn-cta-row">
                {isNonMac ? (
                  <>
                    <button
                      type="button"
                      className={`nn-btn nn-btn-primary${copiedId === "hero-link" ? " is-done" : ""}`}
                      onClick={() => handleSendToMac("hero-link")}
                    >
                      {copiedId === "hero-link" ? (
                        <>
                          <CheckIcon />
                          <span>Link copied</span>
                        </>
                      ) : canNativeShare ? (
                        <>
                          <ShareIcon />
                          <span>Send to Mac</span>
                        </>
                      ) : (
                        <>
                          <CopyIcon />
                          <span>Copy Mac link</span>
                        </>
                      )}
                    </button>
                    <a
                      href={REPO_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="nn-btn nn-btn-glass"
                    >
                      View source
                    </a>
                  </>
                ) : (
                  <>
                    <a href={DMG_URL} className="nn-btn nn-btn-primary">
                      Download for Mac
                    </a>
                    <button
                      type="button"
                      className="nn-btn nn-btn-glass"
                      onClick={() => setShowAgentSheet(true)}
                    >
                      Set up with AI agent
                    </button>
                  </>
                )}
              </div>

              {isNonMac ? (
                <>
                  <p
                    className={`nn-hero-meta${
                      copiedId === "hero-link"
                        ? " is-success"
                        : copyFailedId === "hero-link"
                        ? " is-error"
                        : ""
                    }`}
                    role={
                      copiedId === "hero-link" || copyFailedId === "hero-link"
                        ? "status"
                        : undefined
                    }
                    aria-live="polite"
                  >
                    {copiedId === "hero-link"
                      ? "Copied — open presler.me/nanit-notch on your Mac"
                      : copyFailedId === "hero-link"
                      ? "Clipboard blocked — tap to copy:"
                      : isIOSShare
                      ? "macOS 14+ · AirDrop or share to your Mac"
                      : canNativeShare
                      ? "macOS 14+ · Share to open on your Mac"
                      : "macOS 14+ · Open on your Mac to download"}
                  </p>
                  {copyFailedId === "hero-link" && (
                    <input
                      type="text"
                      readOnly
                      value={PAGE_URL}
                      aria-label="Nanit Notch page link"
                      className="nn-manual-copy"
                      onClick={(e) => e.currentTarget.select()}
                      onFocus={(e) => e.currentTarget.select()}
                    />
                  )}
                </>
              ) : (
                <p className="nn-hero-meta">
                  macOS 14+ · Universal Apple Silicon &amp; Intel · Auto-updates via Sparkle
                </p>
              )}
            </motion.div>
          </div>
        </section>

        {/* Mobile (<768px) Single Locked Sticky Viewport: MacBook Pro + Copy Stay Together on Scroll */}
        <section
          ref={mobileTrackRef}
          className="nn-mobile-stage nn-mob-scroll-track"
          aria-label="Interactive MacBook notch scroll story"
        >
          <div className="nn-mob-sticky-viewport">
            <div className="nn-wrap">
              <div className="nn-mob-mbp-wrap">
                <div className="nn-mob-mbp-lid">
                  <div className="nn-mob-mbp-screen">
                    {/* Authentic macOS Menu Bar */}
                    <div className="nn-mob-menubar">
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ fontWeight: 600 }}></span>
                        <span style={{ fontWeight: 600 }}>Safari</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center" }}>
                        <span style={{ fontVariantNumeric: "tabular-nums" }}>3:22 PM</span>
                      </div>
                    </div>

                    {/* Hardware camera notch */}
                    <div className="nn-mob-hw-notch" aria-hidden="true">
                      <div className="nn-mob-hw-cam" />
                    </div>

                    {/* Real Background macOS Notes Window on Left */}
                    <motion.div
                      aria-hidden="true"
                      animate={{
                        scale: mobileState === "stirring" || mobileState === "crying" ? 0.985 : 1,
                        opacity: mobileState === "stirring" || mobileState === "crying" ? 0.86 : 1,
                      }}
                      transition={{ duration: 0.25 }}
                      style={{
                        position: "absolute",
                        top: 30,
                        left: 12,
                        width: "48%",
                        height: "65%",
                        borderRadius: 8,
                        background: "rgba(250,250,252,0.86)",
                        backdropFilter: "blur(16px)",
                        border: "0.5px solid rgba(255,255,255,0.7)",
                        boxShadow: "0 8px 20px rgba(0,0,0,0.3)",
                        overflow: "hidden",
                        display: "grid",
                        gridTemplateColumns: "34% 1fr",
                        zIndex: 2,
                      }}
                    >
                      <div
                        style={{
                          background: "rgba(235,235,240,0.7)",
                          borderRight: "0.5px solid rgba(0,0,0,0.08)",
                          padding: "6px 5px",
                        }}
                      >
                        <div style={{ display: "flex", gap: 3 }}>
                          <span style={{ width: 4.5, height: 4.5, borderRadius: "50%", background: "#FF5F57" }} />
                          <span style={{ width: 4.5, height: 4.5, borderRadius: "50%", background: "#FEBC2E" }} />
                          <span style={{ width: 4.5, height: 4.5, borderRadius: "50%", background: "#28C840" }} />
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 9 }}>
                          <div style={{ height: 3.5, width: "80%", borderRadius: 2, background: "rgba(0,0,0,0.16)" }} />
                          <div style={{ height: 3.5, width: "60%", borderRadius: 2, background: "rgba(0,0,0,0.12)" }} />
                          <div style={{ height: 3.5, width: "70%", borderRadius: 2, background: "rgba(0,0,0,0.12)" }} />
                        </div>
                      </div>
                      <div style={{ padding: "8px 8px" }}>
                        <div style={{ height: 5, width: "55%", borderRadius: 2.5, background: "rgba(0,0,0,0.22)", marginBottom: 7 }} />
                        <div style={{ display: "flex", flexDirection: "column", gap: 4.5 }}>
                          <div style={{ height: 3.5, width: "90%", borderRadius: 2, background: "rgba(0,0,0,0.12)" }} />
                          <div style={{ height: 3.5, width: "78%", borderRadius: 2, background: "rgba(0,0,0,0.12)" }} />
                          <div style={{ height: 3.5, width: "84%", borderRadius: 2, background: "rgba(0,0,0,0.12)" }} />
                          <div style={{ height: 3.5, width: "62%", borderRadius: 2, background: "rgba(0,0,0,0.1)" }} />
                        </div>
                      </div>
                    </motion.div>

                    {/* Subtle Dark macOS Window on Right */}
                    <motion.div
                      aria-hidden="true"
                      animate={{
                        scale: mobileState === "stirring" || mobileState === "crying" ? 0.985 : 1,
                        opacity: mobileState === "stirring" || mobileState === "crying" ? 0.86 : 1,
                      }}
                      transition={{ duration: 0.25 }}
                      style={{
                        position: "absolute",
                        top: 40,
                        right: 10,
                        width: "36%",
                        height: "56%",
                        borderRadius: 8,
                        background: "rgba(24,26,32,0.78)",
                        backdropFilter: "blur(16px)",
                        border: "0.5px solid rgba(255,255,255,0.18)",
                        padding: 6,
                        zIndex: 2,
                      }}
                    >
                      <div style={{ display: "flex", gap: 3, marginBottom: 8 }}>
                        <span style={{ width: 4.5, height: 4.5, borderRadius: "50%", background: "#FF5F57" }} />
                        <span style={{ width: 4.5, height: 4.5, borderRadius: "50%", background: "#FEBC2E" }} />
                        <span style={{ width: 4.5, height: 4.5, borderRadius: "50%", background: "#28C840" }} />
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 4.5 }}>
                        <div style={{ height: 4, width: "64%", borderRadius: 2, background: "rgba(255,255,255,0.26)" }} />
                        <div style={{ height: 3.5, width: "86%", borderRadius: 2, background: "rgba(255,255,255,0.14)" }} />
                        <div style={{ height: 3.5, width: "72%", borderRadius: 2, background: "rgba(255,255,255,0.14)" }} />
                      </div>
                    </motion.div>

                    {/* REAL MORPHING NOTCH STATES INSIDE THE MACBOOK SCREEN (Flex-centered wrapper avoids left:50%/x:-50% FLIP drift) */}
                    <LayoutGroup id="mobile-mac">
                      {mobileState !== "pinned" ? (
                        <div
                          style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            right: 0,
                            display: "flex",
                            justifyContent: "center",
                            pointerEvents: "none",
                            zIndex: 12,
                          }}
                        >
                        <motion.div
                          layout="position"
                          layoutId="mob-nanit-surface"
                          initial={false}
                          animate={{
                            width:
                              mobileState === "resting"
                                ? notchEarsVisible
                                  ? 174
                                  : 66
                                : 204,
                          }}
                          transition={springTransition}
                          style={{
                            pointerEvents: "auto",
                            height: mobileState === "resting" ? 20 : "auto",
                            background:
                              mobileState === "resting"
                                ? "#000000"
                                : "linear-gradient(180deg, #000000 0px, #0a0b0e 26px, #0e0f13 100%)",
                            borderBottomLeftRadius: mobileState === "resting" ? (notchEarsVisible ? 10 : 6) : 14,
                            borderBottomRightRadius: mobileState === "resting" ? (notchEarsVisible ? 10 : 6) : 14,
                            borderTopWidth: 0,
                            borderLeftWidth: "0.5px",
                            borderRightWidth: "0.5px",
                            borderBottomWidth: "0.5px",
                            borderStyle: "solid",
                            borderColor:
                              mobileState === "crying"
                                ? "rgba(255,81,71,0.6)"
                                : mobileState === "stirring"
                                ? "rgba(255,159,10,0.54)"
                                : notchEarsVisible
                                ? "rgba(255,255,255,0.2)"
                                : "transparent",
                            padding: mobileState === "resting" ? "0 8px" : "22px 8px 8px",
                            zIndex: 12,
                            boxShadow:
                              mobileState === "resting"
                                ? notchEarsVisible
                                  ? "0 6px 14px rgba(0,0,0,0.48)"
                                  : "none"
                                : "0 14px 30px rgba(0,0,0,0.58)",
                            overflow: "hidden",
                          }}
                        >
                          {mobileState === "resting" ? (
                            <motion.div
                              initial={false}
                              animate={{ opacity: notchEarsVisible ? 1 : 0 }}
                              transition={{ duration: 0.22, delay: notchEarsVisible ? 0.1 : 0 }}
                              style={{
                                height: "100%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                              }}
                            >
                              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#5AC8FA" }} />
                                <div
                                  style={{
                                    width: 17,
                                    height: 11,
                                    borderRadius: 2.5,
                                    overflow: "hidden",
                                    position: "relative",
                                    border: "0.5px solid rgba(255,255,255,0.28)",
                                  }}
                                >
                                  <Image
                                    src="/nanit-notch/crib-preview.jpg"
                                    alt="Resting crib thumbnail"
                                    fill
                                    sizes="24px"
                                    style={{ objectFit: "cover" }}
                                  />
                                </div>
                              </div>
                              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                <span
                                  style={{
                                    fontSize: 8.5,
                                    fontWeight: 600,
                                    color: "#F5F5F7",
                                    fontVariantNumeric: "tabular-nums",
                                  }}
                                >
                                  1h 08m
                                </span>
                                <span className="nn-wave" style={{ height: 8 }} aria-hidden="true">
                                  <i style={{ height: 3, width: 1.5, background: "#A1A1A6" }} />
                                  <i style={{ height: 6, width: 1.5, background: "#A1A1A6" }} />
                                  <i style={{ height: 3, width: 1.5, background: "#A1A1A6" }} />
                                </span>
                              </div>
                            </motion.div>
                          ) : (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ duration: 0.18 }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "baseline",
                                  marginBottom: 4,
                                }}
                              >
                                <span style={{ fontSize: 9.5, fontWeight: 600, color: "#F5F5F7" }}>
                                  Maya{" "}
                                  <span style={{ color: "#A1A1A6", fontWeight: 400, fontVariantNumeric: "tabular-nums" }}>
                                    70°F · 46%
                                  </span>
                                </span>
                                <span
                                  style={{
                                    fontSize: 9,
                                    fontWeight: 600,
                                    color: "var(--nn-teal)",
                                    fontVariantNumeric: "tabular-nums",
                                  }}
                                >
                                  1h 08m
                                </span>
                              </div>
                              <div
                                style={{
                                  position: "relative",
                                  height: 82,
                                  borderRadius: 7,
                                  overflow: "hidden",
                                  border: `0.5px solid ${
                                    mobileState === "crying"
                                      ? "rgba(255,81,71,0.5)"
                                      : "rgba(255,159,10,0.45)"
                                  }`,
                                }}
                              >
                                <Image
                                  src="/nanit-notch/crib-preview.jpg"
                                  alt="Synthetic infrared crib camera"
                                  fill
                                  sizes="210px"
                                  style={{ objectFit: "cover" }}
                                  priority
                                />
                                <span
                                  style={{
                                    position: "absolute",
                                    top: 4,
                                    left: 4,
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 3,
                                    fontSize: 7.5,
                                    fontWeight: 600,
                                    color: "#FFFFFF",
                                    background: "rgba(0,0,0,0.65)",
                                    padding: "1.5px 5px",
                                    borderRadius: 999,
                                  }}
                                >
                                  <span
                                    style={{
                                      width: 4,
                                      height: 4,
                                      borderRadius: "50%",
                                      background: mobileState === "crying" ? "#FF5147" : "#FF9F0A",
                                    }}
                                  />
                                  Live
                                </span>
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  marginTop: 5,
                                }}
                              >
                                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                  <span className="nn-wave" style={{ height: 8 }} aria-hidden="true">
                                    <i style={{ height: 4, width: 1.5, background: mobileState === "crying" ? "var(--nn-coral)" : "var(--nn-amber)" }} />
                                    <i style={{ height: 8, width: 1.5, background: mobileState === "crying" ? "var(--nn-coral)" : "var(--nn-amber)" }} />
                                    <i style={{ height: 5, width: 1.5, background: mobileState === "crying" ? "var(--nn-coral)" : "var(--nn-amber)" }} />
                                  </span>
                                  <span
                                    style={{
                                      fontSize: 8.5,
                                      fontWeight: 600,
                                      color: mobileState === "crying" ? "var(--nn-coral)" : "var(--nn-amber)",
                                    }}
                                  >
                                    {mobileState === "crying"
                                      ? isListening
                                        ? "Listening"
                                        : cryingCanceled
                                        ? "Muted"
                                        : `Crying · ${countdown}s`
                                      : isListening
                                      ? "Listening"
                                      : "Stirring"}
                                  </span>
                                </div>
                                <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
                                  {mobileState === "crying" && !cryingCanceled && !isListening && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setCryingCanceled(true);
                                        setIsListening(false);
                                      }}
                                      style={{
                                        fontSize: 7.5,
                                        fontWeight: 500,
                                        color: "#F5F5F7",
                                        background: "rgba(255,255,255,0.16)",
                                        border: "none",
                                        padding: "2px 5px",
                                        borderRadius: 999,
                                        cursor: "pointer",
                                      }}
                                    >
                                      Stay muted
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setIsListening((v) => !v);
                                    }}
                                    style={{
                                      fontSize: 7.5,
                                      fontWeight: 600,
                                      color: "#FFFFFF",
                                      background: isListening ? "var(--nn-green-btn)" : "var(--nn-blue)",
                                      border: "none",
                                      padding: "2px 6px",
                                      borderRadius: 999,
                                      cursor: "pointer",
                                    }}
                                  >
                                    {isListening ? "Mute" : "Listen"}
                                  </button>
                                </div>
                              </div>
                              {mobileState === "crying" && !cryingCanceled && !isListening && (
                                <div
                                  style={{
                                    height: 2,
                                    background: "rgba(255,81,71,0.25)",
                                    borderRadius: 999,
                                    marginTop: 5,
                                    overflow: "hidden",
                                  }}
                                >
                                  <motion.div
                                    key={countdown}
                                    initial={{ width: `${(countdown / 5) * 100}%` }}
                                    animate={{ width: `${Math.max(0, ((countdown - 1) / 5) * 100)}%` }}
                                    transition={{ duration: 0.95, ease: "linear" }}
                                    style={{ height: "100%", background: "#FF5147", borderRadius: 999 }}
                                  />
                                </div>
                              )}
                            </motion.div>
                          )}
                        </motion.div>
                        </div>
                      ) : (
                        <motion.div
                          layoutId="mob-nanit-surface"
                          transition={springTransition}
                          className="nn-glass-dark"
                          onClick={() => selectMobileChapter("resting", true)}
                          style={{
                            position: "absolute",
                            right: 10,
                            bottom: 32,
                            width: 148,
                            borderRadius: 12,
                            padding: 7,
                            zIndex: 14,
                          }}
                        >
                          <div
                            style={{
                              width: 22,
                              height: 2.5,
                              borderRadius: 999,
                              background: "rgba(255,255,255,0.42)",
                              margin: "0 auto 4px",
                            }}
                          />
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "baseline",
                              marginBottom: 4,
                            }}
                          >
                            <span style={{ fontSize: 9, fontWeight: 600, color: "#F5F5F7" }}>Maya</span>
                            <span style={{ fontSize: 8.5, fontWeight: 600, color: "#5AC8FA", fontVariantNumeric: "tabular-nums" }}>
                              1h 08m
                            </span>
                          </div>
                          <div
                            style={{
                              position: "relative",
                              height: 58,
                              borderRadius: 6,
                              overflow: "hidden",
                              border: "0.5px solid rgba(255,255,255,0.22)",
                            }}
                          >
                            <Image
                              src="/nanit-notch/crib-preview.jpg"
                              alt="Pinned floating crib window"
                              fill
                              sizes="150px"
                              style={{ objectFit: "cover" }}
                            />
                          </div>
                        </motion.div>
                      )}
                    </LayoutGroup>

                    {/* Mini Liquid Glass macOS Dock with subtle inline SVG app marks */}
                    <div className="nn-mob-dock" aria-hidden="true">
                      <div className="nn-mob-dock-dot" style={{ background: "linear-gradient(180deg,#5BA7E6,#2D74C4)" }}>
                        <svg viewBox="0 0 16 16" fill="none"><path d="M5 5.5v2M11 5.5v2M5 10.5c1.5 1.5 4.5 1.5 6 0" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" /></svg>
                      </div>
                      <div className="nn-mob-dock-dot" style={{ background: "linear-gradient(180deg,#E8EDF2,#C8D1DC)" }}>
                        <svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5.5" stroke="#2D74C4" strokeWidth="1.5" /><path d="M10.5 5.5L8.8 8.8 5.5 10.5 7.2 7.2 10.5 5.5Z" fill="#D9483B" /></svg>
                      </div>
                      <div className="nn-mob-dock-dot" style={{ background: "linear-gradient(180deg,#5BC96D,#349E48)" }}>
                        <svg viewBox="0 0 16 16" fill="none"><path d="M8 3.5c2.8 0 5 1.8 5 4.1 0 2.3-2.2 4.1-5 4.1-.7 0-1.4-.1-2-.4L3.8 12l.7-1.7C3.6 9.6 3 8.6 3 7.6 3 5.3 5.2 3.5 8 3.5Z" fill="#fff" /></svg>
                      </div>
                      <div className="nn-mob-dock-dot" style={{ background: "linear-gradient(180deg,#F5E09C,#E0B754)" }}>
                        <svg viewBox="0 0 16 16" fill="none"><path d="M4.5 5.5h7M4.5 8.2h7M4.5 10.9h4.5" stroke="#5A4514" strokeWidth="1.5" strokeLinecap="round" /></svg>
                      </div>
                      <div className="nn-mob-dock-dot" style={{ background: "linear-gradient(180deg,#3D3E44,#232429)" }}>
                        <svg viewBox="0 0 16 16" fill="none"><path d="M4.5 5.5L7.5 8l-3 2.5M8.5 10.5h3" stroke="#E5E5EA" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="nn-mob-mbp-base" />
              </div>

              {/* Compact Interactive Chapter Pills synced with Scroll */}
              <div className="nn-mob-pill-progress" role="tablist" aria-label="Monitor state">
                {CHAPTERS.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    role="tab"
                    aria-selected={mobileState === ch.id}
                    className={`nn-mob-pill-tab ${mobileState === ch.id ? "active" : ""}`}
                    onClick={() => selectMobileChapter(ch.id, true)}
                  >
                    {ch.id === "pinned" ? "Pin" : ch.title}
                  </button>
                ))}
              </div>

              {!prefersReducedMotion && (
                <div className="nn-mob-progress-track" aria-hidden="true">
                  <motion.div
                    className="nn-mob-progress-fill"
                    style={{ scaleX: mobileSmoothProgress }}
                  />
                </div>
              )}

              {/* Locked Story Panel right underneath — cross-fades cleanly in sync with the notch morph so copy NEVER scrolls away */}
              <div className="nn-mob-story-panel">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={mobileChapterMeta.id}
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          letterSpacing: "0.05em",
                          textTransform: "uppercase",
                          color: "var(--nn-blue-text)",
                        }}
                      >
                        {mobileChapterMeta.num} · {mobileChapterMeta.title}
                      </span>
                      {mobileState === "crying" ? (
                        isListening ? (
                          <span
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              color: "var(--nn-green-btn)",
                            }}
                          >
                            Listening
                          </span>
                        ) : cryingCanceled ? (
                          <span
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              color: "var(--nn-ink-2)",
                            }}
                          >
                            Muted
                          </span>
                        ) : (
                          <span
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              color: "var(--nn-red-text)",
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            Unmuting in {countdown}s
                          </span>
                        )
                      ) : mobileState === "pinned" ? (
                        <span style={{ fontSize: 11, color: "var(--nn-ink-2)" }}>
                          Scroll for setup
                        </span>
                      ) : (
                        <span style={{ fontSize: 11, color: "var(--nn-ink-2)" }}>
                          Scroll to continue
                        </span>
                      )}
                    </div>
                    <h2 className="nn-mob-story-headline">{mobileChapterMeta.headline}</h2>
                    <p className="nn-mob-story-body">{mobileChapterMeta.detail}</p>

                    {mobileState === "crying" && (
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: 8,
                          marginTop: 12,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setCryingCanceled(true);
                            setIsListening(false);
                          }}
                          className="nn-btn nn-btn-glass"
                          style={{ height: 44, fontSize: 13.5, padding: "0 12px" }}
                        >
                          {cryingCanceled ? "Muted" : "Stay muted"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsListening((v) => !v)}
                          className="nn-btn nn-btn-primary"
                          style={{
                            height: 44,
                            fontSize: 13.5,
                            padding: "0 12px",
                            background: isListening ? "var(--nn-green-btn)" : undefined,
                          }}
                        >
                          {isListening ? "Mute" : "Listen"}
                        </button>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* Desktop Sticky Space Black MacBook Pro Scroll Showcase */}
        <section
          id="states"
          ref={scrollTrackRef}
          className="nn-scroll-track"
          aria-label="Interactive MacBook Pro notch states"
        >
          <div className="nn-sticky-viewport">
            <div className="nn-stage-shell">
              <motion.div
                className="nn-mbp-wrap"
                style={prefersReducedMotion ? undefined : { scale: macScale }}
              >
                <div className="nn-mbp-lid">
                  <div className="nn-mbp-screen" ref={desktopBoundsRef}>
                    {/* Authentic macOS Translucent Menu Bar */}
                    <div className="nn-menubar">
                      <div className="nn-mb-group">
                        <span className="nn-mb-bold"></span>
                        <span className="nn-mb-bold">Safari</span>
                        <span>File</span>
                        <span>Edit</span>
                        <span className="nn-mb-hide-md">View</span>
                        <span className="nn-mb-hide-md">Window</span>
                      </div>
                      <div className="nn-mb-group">
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <path
                            d="M2.5 6.2C5.6 3.5 10.4 3.5 13.5 6.2M4.7 8.8C6.6 7.1 9.4 7.1 11.3 8.8M7 11.4a1.4 1.4 0 0 1 2 0"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                          />
                        </svg>
                        <span>94%</span>
                        <span style={{ fontVariantNumeric: "tabular-nums" }}>Tue 3:22 PM</span>
                      </div>
                    </div>

                    {/* Hardware Camera Notch (hidden when External display is toggled) */}
                    {!externalDisplay && (
                      <div className="nn-hw-notch" aria-hidden="true">
                        <div className="nn-hw-cam" />
                      </div>
                    )}

                    {/* Real Background macOS Desktop Windows (subtly recede when notch alert expands) */}
                    <motion.div
                      className="nn-bg-win-left"
                      aria-hidden="true"
                      animate={{
                        scale: isExpandedInNotch ? 0.985 : 1,
                        opacity: isExpandedInNotch ? 0.88 : 1,
                      }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div
                        style={{
                          background: "rgba(235,235,240,0.68)",
                          borderRight: "0.5px solid rgba(0,0,0,0.08)",
                          padding: "13px 12px",
                        }}
                      >
                        <div className="nn-traffic">
                          <i style={{ background: "#FF5F57" }} />
                          <i style={{ background: "#FEBC2E" }} />
                          <i style={{ background: "#28C840" }} />
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 9, marginTop: 18 }}>
                          <div style={{ height: 7, width: "80%", borderRadius: 4, background: "rgba(0,0,0,0.16)" }} />
                          <div style={{ height: 7, width: "62%", borderRadius: 4, background: "rgba(0,0,0,0.12)" }} />
                          <div style={{ height: 7, width: "74%", borderRadius: 4, background: "rgba(0,0,0,0.12)" }} />
                          <div style={{ height: 7, width: "54%", borderRadius: 4, background: "rgba(0,0,0,0.1)" }} />
                        </div>
                      </div>
                      <div style={{ padding: "18px 18px" }}>
                        <div style={{ height: 10, width: "52%", borderRadius: 5, background: "rgba(0,0,0,0.22)", marginBottom: 14 }} />
                        <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                          <div style={{ height: 7, width: "92%", borderRadius: 4, background: "rgba(0,0,0,0.12)" }} />
                          <div style={{ height: 7, width: "82%", borderRadius: 4, background: "rgba(0,0,0,0.12)" }} />
                          <div style={{ height: 7, width: "88%", borderRadius: 4, background: "rgba(0,0,0,0.12)" }} />
                          <div style={{ height: 7, width: "68%", borderRadius: 4, background: "rgba(0,0,0,0.1)" }} />
                          <div style={{ height: 7, width: "76%", borderRadius: 4, background: "rgba(0,0,0,0.1)" }} />
                        </div>
                      </div>
                    </motion.div>

                    <motion.div
                      className="nn-bg-win-right"
                      aria-hidden="true"
                      animate={{
                        scale: isExpandedInNotch ? 0.985 : 1,
                        opacity: isExpandedInNotch ? 0.88 : 1,
                      }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div className="nn-traffic" style={{ marginBottom: 16 }}>
                        <i style={{ background: "#FF5F57" }} />
                        <i style={{ background: "#FEBC2E" }} />
                        <i style={{ background: "#28C840" }} />
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        <div style={{ height: 8, width: "58%", borderRadius: 4, background: "rgba(255,255,255,0.26)" }} />
                        <div style={{ height: 7, width: "88%", borderRadius: 4, background: "rgba(255,255,255,0.13)" }} />
                        <div style={{ height: 7, width: "74%", borderRadius: 4, background: "rgba(255,255,255,0.13)" }} />
                        <div style={{ height: 7, width: "82%", borderRadius: 4, background: "rgba(255,255,255,0.11)" }} />
                      </div>
                    </motion.div>

                    {/* Persistent Morphing Notch ↔ Detached Liquid Glass PiP (Flex-centered wrapper avoids left:50%/x:-50% FLIP drift) */}
                    <LayoutGroup id="desktop-mac">
                      {activeState !== "pinned" ? (
                        <div
                          style={{
                            position: "absolute",
                            top: externalDisplay ? 38 : 0,
                            left: 0,
                            right: 0,
                            display: "flex",
                            justifyContent: "center",
                            pointerEvents: "none",
                            zIndex: 12,
                          }}
                        >
                        <motion.div
                          layout="position"
                          layoutId="desktop-nanit-surface"
                          initial={false}
                          animate={{
                            width: isExpandedInNotch
                              ? 356
                              : externalDisplay
                              ? 256
                              : notchEarsVisible
                              ? 292
                              : 118,
                          }}
                          onMouseEnter={() => activeState === "resting" && setHoverPeek(true)}
                          onMouseLeave={() => setHoverPeek(false)}
                          transition={springTransition}
                          style={{
                            pointerEvents: "auto",
                            background: isExpandedInNotch
                              ? externalDisplay
                                ? "linear-gradient(180deg, rgba(20,21,25,0.96) 0%, rgba(12,13,16,0.98) 100%)"
                                : "linear-gradient(180deg, #000000 0px, #0a0b0e 36px, #0e0f13 100%)"
                              : externalDisplay
                              ? "linear-gradient(180deg, rgba(36,36,40,0.88) 0%, rgba(18,19,23,0.93) 100%)"
                              : "#000000",
                            backdropFilter: "blur(28px) saturate(190%)",
                            WebkitBackdropFilter: "blur(28px) saturate(190%)",
                            borderRadius: externalDisplay
                              ? isExpandedInNotch
                                ? 20
                                : 999
                              : isExpandedInNotch
                              ? "0 0 22px 22px"
                              : notchEarsVisible
                              ? "0 0 14px 14px"
                              : "0 0 10px 10px",
                            borderTopWidth: externalDisplay ? "0.5px" : 0,
                            borderLeftWidth: "0.5px",
                            borderRightWidth: "0.5px",
                            borderBottomWidth: "0.5px",
                            borderStyle: "solid",
                            borderColor:
                              activeState === "crying"
                                ? "rgba(255,81,71,0.56)"
                                : activeState === "stirring"
                                ? "rgba(255,159,10,0.5)"
                                : notchEarsVisible || externalDisplay
                                ? "rgba(255,255,255,0.2)"
                                : "transparent",
                            padding: isExpandedInNotch
                              ? externalDisplay
                                ? "14px 14px 14px"
                                : "36px 14px 14px"
                              : externalDisplay
                              ? "7px 14px"
                              : "0 12px",
                            height: isExpandedInNotch ? "auto" : externalDisplay ? 38 : notchEarsVisible ? 32 : 30,
                            zIndex: 12,
                            overflow: "hidden",
                            boxShadow:
                              notchEarsVisible || isExpandedInNotch || externalDisplay
                                ? "0 22px 48px rgba(0,0,0,0.56), inset 0 -0.5px 0 rgba(255,255,255,0.12)"
                                : "none",
                            cursor: activeState === "resting" ? "pointer" : "default",
                          }}
                        >
                          {!isExpandedInNotch ? (
                            <motion.div
                              initial={false}
                              animate={{ opacity: notchEarsVisible || externalDisplay ? 1 : 0 }}
                              transition={{ duration: 0.24, delay: notchEarsVisible ? 0.12 : 0 }}
                              style={{
                                height: "100%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                              }}
                            >
                              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <span
                                  style={{
                                    width: 7,
                                    height: 7,
                                    borderRadius: "50%",
                                    background: "#5AC8FA",
                                  }}
                                />
                                <div
                                  style={{
                                    width: 28,
                                    height: 17,
                                    borderRadius: 4,
                                    overflow: "hidden",
                                    position: "relative",
                                    border: "0.5px solid rgba(255,255,255,0.28)",
                                  }}
                                >
                                  <Image
                                    src="/nanit-notch/crib-preview.jpg"
                                    alt="Mini crib stream"
                                    fill
                                    sizes="32px"
                                    style={{ objectFit: "cover" }}
                                  />
                                </div>
                                {externalDisplay && (
                                  <span style={{ fontSize: 12, fontWeight: 500, color: "#F5F5F7" }}>
                                    Asleep
                                  </span>
                                )}
                              </div>

                              <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                                <span
                                  style={{
                                    fontSize: 12.5,
                                    fontWeight: 600,
                                    color: "#F5F5F7",
                                    fontVariantNumeric: "tabular-nums",
                                  }}
                                >
                                  1h 08m
                                </span>
                                <span className="nn-wave" style={{ height: 11 }} aria-hidden="true">
                                  <i style={{ height: 4, background: "#A1A1A6" }} />
                                  <i style={{ height: 8, background: "#A1A1A6" }} />
                                  <i style={{ height: 4, background: "#A1A1A6" }} />
                                </span>
                              </div>
                            </motion.div>
                          ) : (
                            <div>
                              {/* Header row */}
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "baseline",
                                  marginBottom: 8,
                                }}
                              >
                                <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                                  <span style={{ fontSize: 14, fontWeight: 600, color: "#F5F5F7" }}>
                                    Maya
                                  </span>
                                  <span
                                    style={{
                                      fontSize: 11.5,
                                      color: "#A1A1A6",
                                      fontVariantNumeric: "tabular-nums",
                                    }}
                                  >
                                    70°F · 46%
                                  </span>
                                </div>
                                <span
                                  style={{
                                    fontSize: 13.5,
                                    fontWeight: 600,
                                    color: "#5AC8FA",
                                    fontVariantNumeric: "tabular-nums",
                                  }}
                                >
                                  1h 08m
                                </span>
                              </div>

                              {/* Live Crib Stream */}
                              <div
                                style={{
                                  position: "relative",
                                  height: 164,
                                  borderRadius: 12,
                                  overflow: "hidden",
                                  border: `0.5px solid ${
                                    activeState === "crying"
                                      ? "rgba(255,81,71,0.52)"
                                      : activeState === "stirring"
                                      ? "rgba(255,159,10,0.48)"
                                      : "rgba(255,255,255,0.16)"
                                  }`,
                                }}
                              >
                                <Image
                                  src="/nanit-notch/crib-preview.jpg"
                                  alt="Synthetic infrared crib camera"
                                  fill
                                  sizes="340px"
                                  style={{ objectFit: "cover" }}
                                  priority
                                />
                                <div
                                  style={{
                                    position: "absolute",
                                    top: 8,
                                    left: 8,
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 5,
                                    fontSize: 10.5,
                                    fontWeight: 600,
                                    color: "#FFFFFF",
                                    background: "rgba(0,0,0,0.62)",
                                    backdropFilter: "blur(12px)",
                                    border: "0.5px solid rgba(255,255,255,0.2)",
                                    padding: "3px 8px",
                                    borderRadius: 999,
                                  }}
                                >
                                  <span
                                    style={{
                                      width: 6,
                                      height: 6,
                                      borderRadius: "50%",
                                      background:
                                        activeState === "crying"
                                          ? "#FF5147"
                                          : activeState === "stirring"
                                          ? "#FF9F0A"
                                          : "#30D158",
                                    }}
                                  />
                                  Live
                                </div>
                              </div>

                              {/* Controls Row */}
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  marginTop: 10,
                                  gap: 8,
                                }}
                              >
                                <div>
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 6,
                                      fontSize: 12,
                                      fontWeight: 600,
                                      color:
                                        activeState === "crying"
                                          ? "#FF5147"
                                          : activeState === "stirring"
                                          ? "#FF9F0A"
                                          : "#C7C7CC",
                                    }}
                                  >
                                    <span className="nn-wave" aria-hidden="true">
                                      <i
                                        style={{
                                          height: 5,
                                          background:
                                            activeState === "crying"
                                              ? "#FF5147"
                                              : activeState === "stirring"
                                              ? "#FF9F0A"
                                              : "#A1A1A6",
                                        }}
                                      />
                                      <i
                                        style={{
                                          height: 11,
                                          background:
                                            activeState === "crying"
                                              ? "#FF5147"
                                              : activeState === "stirring"
                                              ? "#FF9F0A"
                                              : "#A1A1A6",
                                        }}
                                      />
                                      <i
                                        style={{
                                          height: 7,
                                          background:
                                            activeState === "crying"
                                              ? "#FF5147"
                                              : activeState === "stirring"
                                              ? "#FF9F0A"
                                              : "#A1A1A6",
                                        }}
                                      />
                                    </span>
                                    <span>
                                      {activeState === "crying"
                                        ? isListening
                                          ? "Listening"
                                          : cryingCanceled
                                          ? "Muted"
                                          : "Crying"
                                        : activeState === "stirring"
                                        ? "Stirring"
                                        : isListening
                                        ? "Listening"
                                        : "Muted"}
                                    </span>
                                  </div>
                                  {activeState === "crying" && !cryingCanceled && !isListening && (
                                    <div
                                      style={{
                                        fontSize: 11,
                                        color: "#A1A1A6",
                                        fontVariantNumeric: "tabular-nums",
                                        marginTop: 1,
                                      }}
                                    >
                                      Unmuting in {countdown}s
                                    </div>
                                  )}
                                </div>

                                <div style={{ display: "flex", gap: 6 }}>
                                  {activeState === "crying" && !cryingCanceled && !isListening ? (
                                    <button
                                      type="button"
                                      className="nn-pill-btn"
                                      onClick={() => {
                                        setCryingCanceled(true);
                                        setIsListening(false);
                                      }}
                                    >
                                      Stay muted
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      className="nn-pill-btn"
                                      onClick={() => selectChapter("pinned")}
                                    >
                                      Pin
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    className={`nn-pill-primary ${
                                      isListening ? "nn-pill-listening" : ""
                                    }`}
                                    onClick={() => setIsListening((v) => !v)}
                                  >
                                    {isListening ? "Mute" : "Listen"}
                                  </button>
                                </div>
                              </div>

                              {/* Live 5s Crying Countdown Progress Bar */}
                              {activeState === "crying" && !cryingCanceled && !isListening && (
                                <div
                                  style={{
                                    height: 3,
                                    background: "rgba(255,81,71,0.24)",
                                    borderRadius: 999,
                                    marginTop: 9,
                                    overflow: "hidden",
                                  }}
                                >
                                  <motion.div
                                    key={countdown}
                                    initial={{ width: `${(countdown / 5) * 100}%` }}
                                    animate={{
                                      width: `${Math.max(0, ((countdown - 1) / 5) * 100)}%`,
                                    }}
                                    transition={{ duration: 0.95, ease: "linear" }}
                                    style={{
                                      height: "100%",
                                      background: "#FF5147",
                                      borderRadius: 999,
                                    }}
                                  />
                                </div>
                              )}
                            </div>
                          )}
                        </motion.div>
                        </div>
                      ) : (
                        <motion.div
                          layout
                          layoutId="desktop-nanit-surface"
                          drag
                          dragConstraints={desktopBoundsRef}
                          dragElastic={0.08}
                          transition={springTransition}
                          className="nn-glass-dark"
                          style={{
                            position: "absolute",
                            right: 26,
                            bottom: 66,
                            width: 264,
                            borderRadius: 18,
                            padding: 12,
                            zIndex: 14,
                            cursor: "grab",
                          }}
                          whileDrag={{ cursor: "grabbing", scale: 1.02 }}
                        >
                          <div
                            style={{
                              width: 34,
                              height: 4,
                              borderRadius: 999,
                              background: "rgba(255,255,255,0.42)",
                              margin: "0 auto 8px",
                            }}
                          />
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "baseline",
                              marginBottom: 7,
                            }}
                          >
                            <span style={{ fontSize: 13, fontWeight: 600, color: "#F5F5F7" }}>
                              Maya
                            </span>
                            <span
                              style={{
                                fontSize: 12.5,
                                fontWeight: 600,
                                color: "#5AC8FA",
                                fontVariantNumeric: "tabular-nums",
                              }}
                            >
                              1h 08m
                            </span>
                          </div>
                          <div
                            style={{
                              height: 112,
                              borderRadius: 10,
                              overflow: "hidden",
                              position: "relative",
                              border: "0.5px solid rgba(255,255,255,0.2)",
                              pointerEvents: "none",
                            }}
                          >
                            <Image
                              src="/nanit-notch/crib-preview.jpg"
                              alt="Draggable pinned crib window"
                              fill
                              sizes="250px"
                              style={{ objectFit: "cover" }}
                            />
                          </div>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              marginTop: 9,
                            }}
                          >
                            <span style={{ fontSize: 10.5, color: "#A1A1A6" }}>
                              Drag anywhere
                            </span>
                            <div style={{ display: "flex", gap: 6 }}>
                              <button
                                type="button"
                                className="nn-pill-btn"
                                onClick={() => selectChapter("resting")}
                              >
                                Unpin
                              </button>
                              <button
                                type="button"
                                className={`nn-pill-primary ${
                                  isListening ? "nn-pill-listening" : ""
                                }`}
                                onClick={() => setIsListening((v) => !v)}
                              >
                                {isListening ? "Mute" : "Listen"}
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </LayoutGroup>

                    <DockIcons />
                  </div>
                </div>
                <div className="nn-mbp-base" />
              </motion.div>

              {/* Single Unified Chapter Bar + Story Headline + Display Mode Switch */}
              <div className="nn-chapter-controls">
                <div className="nn-chapter-meta-row">
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontFamily: "var(--nn-sf-display)",
                        fontSize: 20,
                        fontWeight: 600,
                        letterSpacing: "-0.025em",
                        color: "#1D1D1F",
                        lineHeight: 1.2,
                      }}
                    >
                      {activeChapterMeta.headline}
                    </div>
                    <div style={{ fontSize: 13, color: "#59595E", marginTop: 2 }}>
                      {activeChapterMeta.detail}
                    </div>
                  </div>
                  <div className="nn-display-switch nn-glass-light" role="group" aria-label="Display type">
                    <button
                      type="button"
                      className={`nn-display-btn ${!externalDisplay ? "active" : ""}`}
                      onClick={() => setExternalDisplay(false)}
                    >
                      MacBook Notch
                    </button>
                    <button
                      type="button"
                      className={`nn-display-btn ${externalDisplay ? "active" : ""}`}
                      onClick={() => setExternalDisplay(true)}
                    >
                      Studio Display
                    </button>
                  </div>
                </div>

                <div className="nn-chapter-grid" role="tablist" aria-label="Notch states">
                  {CHAPTERS.map((ch, idx) => (
                    <button
                      key={ch.id}
                      type="button"
                      role="tab"
                      aria-selected={activeState === ch.id}
                      className={`nn-chapter-btn ${activeState === ch.id ? "active" : ""}`}
                      onClick={() => selectChapter(ch.id, true)}
                    >
                      <div className="nn-chap-num">{ch.num}</div>
                      <div className="nn-chap-title">{ch.title}</div>
                      <div className="nn-chap-desc">{ch.shortDesc}</div>
                      {!prefersReducedMotion && (
                        <div className="nn-chap-progress-track" aria-hidden="true">
                          <motion.div
                            className="nn-chap-progress-fill"
                            style={{ scaleX: chapterProgressBars[idx] }}
                          />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Architecture Section */}
        <section id="how-it-works" className="nn-section">
          <div className="nn-wrap">
            <div className="nn-eyebrow">One camera stream</div>
            <h2 className="nn-h2">Works on home Wi-Fi or remotely over Tailscale.</h2>
            <p className="nn-lead">
              Nanit Notch shares a single upstream connection through nanit-bridge, so it never kicks off your Nanit iOS app or burns extra camera slots.
            </p>

            <div className="nn-arch-grid">
              <div className="nn-arch-card">
                <div className="nn-arch-tag">Camera</div>
                <div className="nn-arch-title">Nanit Pro</div>
                <p className="nn-arch-body">
                  Stays on its normal home Wi-Fi connection. One shared stream delivers live video, audio, room temperature, and humidity.
                </p>
              </div>

              <div className="nn-arch-lane" aria-hidden="true">
                <div className="nn-arch-pulse" />
              </div>

              <div className="nn-arch-card">
                <div className="nn-arch-tag">Bridge</div>
                <div className="nn-arch-title">nanit-bridge</div>
                <p className="nn-arch-body">
                  Runs quietly on a home Mac or server. Found on home Wi-Fi with Bonjour, or from anywhere on your Tailscale. No bridge yet? The Mac app sets one up.
                </p>
              </div>

              <div className="nn-arch-lane" aria-hidden="true">
                <div className="nn-arch-pulse" />
              </div>

              <div className="nn-arch-card">
                <div className="nn-arch-tag">Your Mac</div>
                <div className="nn-arch-title">Nanit Notch</div>
                <p className="nn-arch-body">
                  Native SwiftUI app for macOS 14+. Direct low-latency WebRTC video, a 5-second auto-unmute you can cancel or turn off, and native Start at Login.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Setup Section */}
        <section id="setup" className="nn-section nn-section-alt">
          <div className="nn-wrap">
            <div className="nn-eyebrow">Install in minutes</div>
            <h2 className="nn-h2">Download directly, or let your coding agent set it up.</h2>
            <p className="nn-lead">
              Install the universal Mac app and it sets up the bridge from the notch, or hand the repo’s setup guide to Claude Code, Codex, Antigravity or Cursor.
            </p>

            <div className="nn-setup-grid">
              <div className="nn-setup-card">
                <div>
                  <div className="nn-arch-tag">Mac app</div>
                  <div className="nn-arch-title" style={{ fontSize: 22 }}>
                    Nanit Notch for macOS
                  </div>
                  <p className="nn-arch-body" style={{ marginTop: 8 }}>
                    Finds nanit-bridge on this Mac, home Wi-Fi or your Tailscale, and Macs on your Tailscale account connect with no pairing. No bridge yet? It installs one from the notch, no Terminal. It asks before updating an older bridge, then keeps it up to date while your baby is awake. For a bridge on someone else’s account, run this there and paste the link. Signed, notarized, and it updates itself.
                  </p>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div className="nn-code-box">
                    <code style={{ whiteSpace: "nowrap" }}>{PAIR_COMMAND}</code>
                    <button
                      type="button"
                      className="nn-copy-btn"
                      onClick={() => copyText("pair-cmd", PAIR_COMMAND)}
                    >
                      {copiedId === "pair-cmd" ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    {isNonMac ? (
                      <>
                        <button
                          type="button"
                          className={`nn-btn nn-btn-primary${copiedId === "setup-link" ? " is-done" : ""}`}
                          onClick={() => handleSendToMac("setup-link")}
                        >
                          {copiedId === "setup-link" ? (
                            <>
                              <CheckIcon />
                              <span>Link copied</span>
                            </>
                          ) : canNativeShare ? (
                            <>
                              <ShareIcon />
                              <span>Send to Mac</span>
                            </>
                          ) : (
                            <>
                              <CopyIcon />
                              <span>Copy Mac link</span>
                            </>
                          )}
                        </button>
                        <a
                          href={`${REPO_URL}/releases/latest`}
                          target="_blank"
                          rel="noreferrer"
                          className="nn-btn nn-btn-glass"
                        >
                          Release notes
                        </a>
                        {copiedId === "setup-link" && (
                          <p className="nn-hero-meta is-success" role="status" aria-live="polite" style={{ width: "100%", marginTop: 2, textAlign: "center" }}>
                            Copied — open presler.me/nanit-notch on your Mac
                          </p>
                        )}
                        {copyFailedId === "setup-link" && (
                          <div style={{ width: "100%", textAlign: "center" }}>
                            <p className="nn-hero-meta is-error" role="status" aria-live="polite" style={{ marginTop: 2 }}>
                              Clipboard blocked — tap to copy:
                            </p>
                            <input
                              type="text"
                              readOnly
                              value={PAGE_URL}
                              aria-label="Nanit Notch page link"
                              className="nn-manual-copy"
                              onClick={(e) => e.currentTarget.select()}
                              onFocus={(e) => e.currentTarget.select()}
                            />
                          </div>
                        )}
                        <a href={DMG_URL} className="nn-quiet-link">
                          Download NanitNotch.dmg anyway
                        </a>
                      </>
                    ) : (
                      <>
                        <a href={DMG_URL} className="nn-btn nn-btn-primary">
                          Download NanitNotch.dmg
                        </a>
                        <a
                          href={`${REPO_URL}/releases/latest`}
                          target="_blank"
                          rel="noreferrer"
                          className="nn-btn nn-btn-glass"
                        >
                          Release notes
                        </a>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="nn-setup-card">
                <div>
                  <div className="nn-arch-tag">Guided agent skill</div>
                  <div className="nn-arch-title" style={{ fontSize: 22 }}>
                    Set up with any coding agent
                  </div>
                  <p className="nn-arch-body" style={{ marginTop: 8 }}>
                    The repository’s setup guide works in any coding agent. It installs nanit-bridge, starts it at login, and asks before connecting Miara.
                  </p>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div className="nn-code-box">
                    <code style={{ whiteSpace: "normal" }}>{AGENT_PROMPT}</code>
                    <button
                      type="button"
                      className="nn-copy-btn"
                      onClick={() => copyText("agent-prompt", AGENT_PROMPT)}
                    >
                      {copiedId === "agent-prompt" ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="nn-btn nn-btn-primary"
                      onClick={() => copyText("agent-prompt", AGENT_PROMPT)}
                    >
                      {copiedId === "agent-prompt" ? "Copied prompt" : "Copy agent prompt"}
                    </button>
                    <a
                      href={`${REPO_URL}/blob/main/skills/nanit-setup/SKILL.md`}
                      target="_blank"
                      rel="noreferrer"
                      className="nn-btn nn-btn-glass"
                    >
                      Read setup skill
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="nn-footer">
        <div className="nn-wrap nn-footer-inner">
          <div>
            Nanit Notch · Open source under MIT · Unofficial Nanit client running locally on your hardware · Synthetic crib preview
          </div>
          <div className="nn-footer-links">
            <a href={REPO_URL} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href={`${REPO_URL}/releases/latest`} target="_blank" rel="noreferrer">
              Releases
            </a>
            <Link href="/">presler.me</Link>
          </div>
        </div>
      </footer>

      {/* Liquid Glass AI Agent Setup Modal */}
      <AnimatePresence>
        {showAgentSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setShowAgentSheet(false)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 80,
              background: "rgba(0,0,0,0.36)",
              backdropFilter: "blur(8px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 20,
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="agent-modal-title"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
              transition={springTransition}
              onClick={(e) => e.stopPropagation()}
              className="nn-glass-light"
              style={{
                width: "100%",
                maxWidth: 540,
                borderRadius: 24,
                padding: 28,
                background: "rgba(255,255,255,0.92)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 10,
                }}
              >
                <span className="nn-arch-tag">Guided agent setup</span>
                <button
                  type="button"
                  onClick={() => setShowAgentSheet(false)}
                  aria-label="Close dialog"
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 999,
                    border: "0.5px solid rgba(0,0,0,0.12)",
                    background: "rgba(0,0,0,0.05)",
                    color: "#1D1D1F",
                    fontSize: 16,
                    cursor: "pointer",
                  }}
                >
                  ×
                </button>
              </div>
              <h3
                id="agent-modal-title"
                style={{
                  fontFamily: "var(--nn-sf-display)",
                  fontSize: 24,
                  fontWeight: 600,
                  letterSpacing: "-0.025em",
                  color: "#1D1D1F",
                }}
              >
                Paste this into any coding agent
              </h3>
              <p style={{ fontSize: 14, color: "#59595E", marginTop: 6, lineHeight: 1.48 }}>
                Your agent follows the repository’s setup guide, installs the bridge on your home Mac and starts it at login. Macs on your Tailscale account find it with no pairing.
              </p>
              <div className="nn-code-box" style={{ marginTop: 16 }}>
                <code style={{ whiteSpace: "normal" }}>{AGENT_PROMPT}</code>
                <button
                  type="button"
                  className="nn-copy-btn"
                  onClick={() => copyText("modal-prompt", AGENT_PROMPT)}
                >
                  {copiedId === "modal-prompt" ? "Copied" : "Copy"}
                </button>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 10,
                  marginTop: 18,
                }}
              >
                <a
                  href={`${REPO_URL}/blob/main/skills/nanit-setup/SKILL.md`}
                  target="_blank"
                  rel="noreferrer"
                  className="nn-btn nn-btn-glass"
                  style={{ height: 38, fontSize: 13.5 }}
                >
                  Inspect skill
                </a>
                <button
                  type="button"
                  className="nn-btn nn-btn-primary"
                  style={{ height: 38, fontSize: 13.5 }}
                  onClick={() => copyText("modal-prompt", AGENT_PROMPT)}
                >
                  {copiedId === "modal-prompt" ? "Copied prompt" : "Copy prompt"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

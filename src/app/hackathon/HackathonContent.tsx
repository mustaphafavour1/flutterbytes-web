"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, Images, Ticket, Trophy } from "lucide-react";
import AnimateOnScroll from "@/components/AnimateOnScroll";
import {
  HACKATHON_APPLY_URL, TICKETS_URL, HACKATHON_OPENS, HACKATHON_CLOSES,
  WINNERS_START, WINNERS_END, hackathonPhase, type HackathonPhase,
} from "@/data/hackathon";
import { PHOTOS_2026_URL } from "@/data/gallery";
import { btnPrimary, GRADIENT_RING, GLASS_PANEL } from "./styles";

const DAY = 86_400_000;
const EASE_GENTLE = [0.4, 0, 0.2, 1] as const; // soft ease-in-out for "Read more"

/* ─────────────────────────── content ─────────────────────────── */

const HERO: Record<HackathonPhase, { status: string; h1a: string; h1b: string; sub: string }> = {
  open: {
    status: "Applications open",
    h1a: "Build it. Ship it.",
    h1b: "Get crowned on stage.",
    sub: "A one-week solo hackathon. Build on Serverpod, ship to Serverpod Cloud, win up to $400.",
  },
  closed: {
    status: "Applications closed",
    h1a: "Submissions are in.",
    h1b: "Judging is underway.",
    sub: "The top three are announced live at FlutterBytes 2026, Nov 6–7.",
  },
  ended: {
    status: "Hackathon concluded",
    h1a: "That's a wrap.",
    h1b: "Winners crowned on stage.",
    sub: "MediLink, Pathfinder and Quiz Night took the top three, announced live at FlutterBytes 2026 in Lagos.",
  },
};

type Line = { kind: "cmd" | "ok" | "live" | "next" | "comment"; text: string };

const TERMINAL: Record<HackathonPhase, { title: string; lines: Line[] }> = {
  open: {
    title: "ship-it.sh",
    lines: [
      { kind: "cmd", text: "serverpod create my_product" },
      { kind: "ok", text: "project created" },
      { kind: "cmd", text: "scloud deploy" },
      { kind: "ok", text: "live on Serverpod Cloud" },
      { kind: "comment", text: "submit: project ID, live link, demo video" },
      { kind: "ok", text: "entry in; judging starts Oct 30" },
    ],
  },
  closed: {
    title: "status.log",
    lines: [
      { kind: "cmd", text: "cat status.log" },
      { kind: "ok", text: "applications closed" },
      { kind: "live", text: "judging in progress" },
      { kind: "next", text: "winners: live at FBC, Nov 6–7" },
    ],
  },
  ended: {
    title: "winners.log",
    lines: [
      { kind: "cmd", text: "cat winners.log" },
      { kind: "ok", text: "1st: MediLink" },
      { kind: "ok", text: "2nd: Pathfinder" },
      { kind: "ok", text: "3rd: Quiz Night" },
      { kind: "comment", text: "crowned live at FBC 2026, Lagos" },
    ],
  },
};

const PRIZES = [
  { place: "1st", total: "$400", cash: "$200", credits: "$200", color: "#E5C07B", podium: "sm:h-44", order: "order-1 sm:order-2", featured: true },
  { place: "2nd", total: "$200", cash: "$100", credits: "$100", color: "#94A3B8", podium: "sm:h-32", order: "order-2 sm:order-1", featured: false },
  { place: "3rd", total: "$100", cash: "$50",  credits: "$50",  color: "#B87333", podium: "sm:h-24", order: "order-3",            featured: false },
];
type Prize = (typeof PRIZES)[number];

/** Announced at FlutterBytes 2026; shown once the hackathon has ended. */
const WINNERS = [
  {
    place: "1st",
    name: "Hermès THON",
    project: "MediLink",
    url: "https://medilink.serverpod.space/",
    summary: "An AI-powered digital healthcare platform that connects patients with verified doctors for accessible and coordinated medical care.",
    more: "It supports symptom reporting, virtual consultations, home nursing requests, hospital referrals, and secure digital prescriptions. Built with Flutter and Serverpod, MediLink aims to make healthcare more accessible, efficient, and reliable.",
  },
  {
    place: "2nd",
    name: "Michael Omijie",
    project: "Pathfinder",
    url: "https://pathfinder-flutterbytes.vercel.app/",
    summary: "An adaptive learning platform designed for Nigerian schools.",
    more: "It personalizes lessons and quizzes based on students' preferred learning styles while giving teachers tools to manage classes, share learning materials, and monitor student progress. Powered by Serverpod Cloud, Pathfinder aims to make learning more engaging and inclusive.",
  },
  {
    place: "3rd",
    name: "Clement Babaniyi",
    project: "Quiz Night",
    url: "https://quiznight.serverpod.space/",
    summary: "A real-time multiplayer quiz platform inspired by traditional school quiz competitions.",
    more: "Hosts can generate questions using AI, while participants join through a simple game code or QR scan. With timed answers, elimination rounds, live leaderboards, and an exciting final buzzer round, Quiz Night brings a competitive and interactive twist to online quizzes.",
  },
];
type Winner = (typeof WINNERS)[number];

/* ─────────────────────────── styles & motion ─────────────────────────── */

const stagger = (gap: number): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: 0.05 } },
});

const rise: Variants = {
  hidden: { opacity: 0, y: 48, filter: "blur(10px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { type: "spring", stiffness: 110, damping: 20, mass: 0.9 } },
};

const grow: Variants = {
  hidden: { scaleY: 0, opacity: 0 },
  show: { scaleY: 1, opacity: 1, transition: { type: "spring", stiffness: 90, damping: 18, delay: 0.2 } },
};

/* ─────────────────────────── pieces ─────────────────────────── */

function Eyebrow({ children, center = false }: { children: React.ReactNode; center?: boolean }) {
  return (
    <p className={`font-mono text-[11px] uppercase tracking-[0.2em] text-fbc-blue mb-3 ${center ? "text-center" : ""}`}>
      {children}
    </p>
  );
}

function ApplyLink({ className, children }: { className: string; children: React.ReactNode }) {
  return <Link href={HACKATHON_APPLY_URL} className={className}>{children}</Link>;
}

function Countdown({ target, serverNow, offset, label }: { target: number; serverNow: number; offset: number; label: string }) {
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    const tick = () => setNow(Date.now() + offset);
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [offset]);

  const diff = Math.max(0, target - now);
  const units: [number, string][] = [
    [Math.floor(diff / DAY), "days"],
    [Math.floor((diff % DAY) / 3_600_000), "hrs"],
    [Math.floor((diff % 3_600_000) / 60_000), "min"],
    [Math.floor((diff % 60_000) / 1000), "sec"],
  ];
  return (
    <div className="flex items-center gap-3">
      <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-fbc-muted/70 whitespace-nowrap">{label}</span>
      <div className="flex gap-1.5">
        {units.map(([v, l]) => (
          <div key={l} className="w-11 sm:w-12 rounded-lg border border-fbc-border bg-fbc-card/70 backdrop-blur py-1.5 text-center">
            <div className="font-gigasans font-semibold text-base sm:text-lg text-fbc-blue tabular-nums leading-none">
              {String(v).padStart(2, "0")}
            </div>
            <div className="text-fbc-muted text-[8px] uppercase tracking-wider mt-1">{l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Terminal({ title, lines }: { title: string; lines: Line[] }) {
  const mark: Record<Line["kind"], { sym: string; cls: string }> = {
    cmd: { sym: "❯", cls: "text-fbc-blue" },
    ok: { sym: "✓", cls: "text-emerald-500" },
    live: { sym: "●", cls: "text-amber-500" },
    next: { sym: "○", cls: "text-fbc-muted" },
    comment: { sym: "#", cls: "text-fbc-muted/60" },
  };
  return (
    <div className="grad-ring relative rounded-[28px] p-3 shadow-2xl" style={GRADIENT_RING}>
      <div className="rounded-2xl overflow-hidden" style={GLASS_PANEL}>
        <div className="flex items-center gap-1.5 px-4 py-3.5 border-b border-fbc-border/60" style={{ background: "rgb(var(--color-navy) / 0.35)" }}>
          <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
          <span className="ml-3 font-mono text-[11px] text-fbc-muted/70">{title}</span>
        </div>
        <div className="px-5 sm:px-6 pt-7 pb-8 min-h-[284px] font-mono text-[12px] sm:text-[13px] leading-8">
          {lines.map((l, i) => {
            const m = mark[l.kind];
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.35, duration: 0.3 }}
                className={`flex gap-2 whitespace-pre-wrap break-words ${l.kind === "cmd" ? "" : "pl-4"}`}
              >
                <span className={`${m.cls} flex-shrink-0`}>{m.sym}</span>
                <span className={l.kind === "cmd" ? "text-fbc-white" : l.kind === "comment" ? "text-fbc-muted/60 italic" : "text-fbc-muted"}>
                  {l.text}
                </span>
              </motion.div>
            );
          })}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 + lines.length * 0.35 }}
            className="flex items-center gap-2"
          >
            <span className="text-fbc-blue">❯</span>
            <span className="inline-block w-2 h-4 bg-fbc-blue animate-cursor-blink" />
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/** FBC × Serverpod sticker: white in light mode, dark in dark mode. */
function CoBrandSticker() {
  const spLogo = {
    width: 104,
    height: 77,
    className: "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 max-w-none",
  };
  return (
    <div className="absolute -top-5 right-3 sm:-right-3 z-20 flex items-center gap-2 rounded-full bg-white dark:bg-fbc-card border border-slate-200 dark:border-fbc-border pl-3.5 pr-2 h-10 shadow-xl">
      <Image src="/logo-light.png" alt="FlutterBytes" width={654} height={129} className="h-5 w-auto dark:hidden" priority />
      <Image src="/logo-dark.png" alt="FlutterBytes" width={654} height={129} className="h-5 w-auto hidden dark:block" priority />
      <span className="font-mono text-[10px] text-slate-400 dark:text-fbc-muted">×</span>

      {/* light mode: logo as-is */}
      <span className="relative block h-6 w-[84px] overflow-hidden dark:hidden">
        <Image src="/sponsors/serverpod.png" alt="Serverpod" {...spLogo} style={{ width: 104, height: 77 }} priority />
      </span>
      {/* dark mode: same logo; blue mark untouched, black wordmark turned white */}
      <span className="relative hidden dark:block h-6 w-[84px] overflow-hidden">
        <Image src="/sponsors/serverpod.png" alt="" aria-hidden="true" {...spLogo}
          style={{ width: 104, height: 77, clipPath: "inset(0 73% 0 0)" }} priority />
        <Image src="/sponsors/serverpod.png" alt="Serverpod" {...spLogo}
          style={{ width: 104, height: 77, clipPath: "inset(0 0 0 27%)", filter: "brightness(0) invert(1)" }} priority />
      </span>
    </div>
  );
}

function PrimaryCta({ phase }: { phase: HackathonPhase }) {
  if (phase === "open") {
    return (
      <ApplyLink className={btnPrimary}>
        Apply now <ArrowRight size={17} />
      </ApplyLink>
    );
  }
  if (phase === "closed") {
    return (
      <a href={TICKETS_URL} target="_blank" rel="noopener noreferrer" className={btnPrimary}>
        <Ticket size={17} /> Get tickets
      </a>
    );
  }
  return (
    <a href="#winners" className={btnPrimary}>
      Meet the winners <ArrowDown size={17} />
    </a>
  );
}

/* Prizes & winners share these */
const featuredGlow = { "--hl": "rgba(229,192,123,0.95)", "--hl-extra": "0 0 40px rgba(229,192,123,0.1)" } as React.CSSProperties;
const prizeOf = (place: string) => PRIZES.find((p) => p.place === place)!;

function PlaceChip({ p }: { p: Prize }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-semibold uppercase tracking-widest"
      style={{ color: p.color, background: `${p.color}1f` }}
    >
      {p.featured && <Trophy size={13} />}
      {p.place}
    </span>
  );
}

function PrizeBoxes({ p }: { p: Prize }) {
  return (
    <div className="grid grid-cols-2 gap-2 text-left">
      <div className="hairline rounded-xl bg-fbc-navy/40 px-3 py-2">
        <p className="text-fbc-muted text-[10px] uppercase tracking-wider">Cash</p>
        <p className="font-gigasans font-semibold text-fbc-white">{p.cash}</p>
      </div>
      <div className="hairline rounded-xl bg-fbc-navy/40 px-3 py-2">
        <p className="text-fbc-muted text-[10px] uppercase tracking-wider">Cloud credits</p>
        <p className="font-gigasans font-semibold text-fbc-white">{p.credits}</p>
      </div>
    </div>
  );
}

/** Podium block: fill and border both fade out towards the bottom; faded, tilted 1st / 2nd / 3rd. */
function Podium({ p }: { p: Prize }) {
  return (
    <motion.div
      variants={grow}
      className={`grad-ring hidden sm:flex relative mt-3 rounded-t-2xl items-center justify-center overflow-hidden origin-bottom ${p.podium}`}
      style={{
        background: `linear-gradient(to bottom, ${p.color}26, transparent)`,
        "--ring-w": "1px",
        "--ring-bg": `linear-gradient(to bottom, ${p.color}, transparent)`,
      } as React.CSSProperties}
      aria-hidden="true"
    >
      <span
        className="font-gigasans font-black text-7xl leading-none select-none opacity-[0.12]"
        style={{ color: p.color, transform: "rotate(-30deg)" }}
      >
        {p.place}
      </span>
    </motion.div>
  );
}

function WinnerCard({ w }: { w: Winner }) {
  const [open, setOpen] = useState(false);
  const p = prizeOf(w.place);
  return (
    <div className="hairline rounded-3xl bg-fbc-card p-6 text-center" style={p.featured ? featuredGlow : undefined}>
      <PlaceChip p={p} />
      <h3 className="font-gigasans font-bold text-3xl text-fbc-white leading-tight mt-4">{w.project}</h3>
      <p className="text-sm text-fbc-muted mt-1">by <span className="text-fbc-white">{w.name}</span></p>
      <p className="text-sm text-fbc-muted leading-relaxed mt-4 sm:min-h-[4.25rem]">{w.summary}</p>
      <AnimatePresence initial={false}>
        {open && (
          <motion.p
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE_GENTLE }}
            className="overflow-hidden text-sm text-fbc-muted leading-relaxed"
          >
            <span className="block pt-2">{w.more}</span>
          </motion.p>
        )}
      </AnimatePresence>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="mt-2 text-xs font-semibold text-fbc-blue hover:underline underline-offset-2"
      >
        {open ? "Show less" : "Read more"}
      </button>
      <div className="mt-5"><PrizeBoxes p={p} /></div>
      <a
        href={w.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group mt-5 inline-flex items-center gap-1.5 rounded-full border border-fbc-border px-5 py-2.5 text-sm font-semibold text-fbc-white hover:border-fbc-blue/60 transition-colors"
      >
        Visit {w.project}
        <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </a>
    </div>
  );
}

/* ─────────────────────────── page ─────────────────────────── */

export default function HackathonContent({ serverNow }: { serverNow: number }) {
  const [now, setNow] = useState(serverNow);
  const [offset, setOffset] = useState(0);

  // Live clock (+ optional ?preview=open|closed|ended to see each variant early).
  useEffect(() => {
    let off = 0;
    const p = new URLSearchParams(window.location.search).get("preview") as HackathonPhase | null;
    const anchors: Record<HackathonPhase, number> = {
      open: HACKATHON_OPENS + 3 * DAY,
      closed: HACKATHON_CLOSES + 3_600_000,
      ended: WINNERS_END + DAY,
    };
    if (p && p in anchors && hackathonPhase(Date.now()) !== p) off = anchors[p] - Date.now();
    setOffset(off);
    const tick = () => setNow(Date.now() + off);
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);

  const phase = hackathonPhase(now);
  const hero = HERO[phase];
  const term = TERMINAL[phase];

  const countdown =
    phase === "open"
      ? { label: "Closes in", target: HACKATHON_CLOSES }
      : phase === "closed" && now < WINNERS_START
      ? { label: "Winners in", target: WINNERS_START }
      : null;

  return (
    <>
      {/* ───────── HERO (vertically centred) ───────── */}
      <section className="relative overflow-hidden sec-plain min-h-[94svh] flex items-center pt-24 pb-16 sm:pb-20">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(42,157,244,0.12) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
          aria-hidden="true"
        />
        <div className="absolute -top-24 right-0 w-[30rem] h-[30rem] rounded-full bg-fbc-blue/15 blur-[120px] pointer-events-none" aria-hidden="true" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-14 items-center">
          {/* Left: message */}
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-fbc-border/70 px-2.5 py-1 mb-6">
              <span className="relative flex h-1.5 w-1.5">
                {phase === "open" && (
                  <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75 animate-ping" />
                )}
                <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${phase === "open" ? "bg-emerald-500" : "bg-fbc-muted"}`} />
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-fbc-muted">{hero.status}</span>
            </div>

            <motion.h1
              key={phase}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="font-gigasans font-bold text-4xl sm:text-5xl xl:text-[3.25rem] leading-[1.05] tracking-tight text-balance text-fbc-white mb-5"
            >
              <span className="block">{hero.h1a}</span>
              <span className="block text-fbc-blue">{hero.h1b}</span>
            </motion.h1>

            <p className="text-fbc-muted text-sm sm:text-base leading-relaxed max-w-md mb-8">{hero.sub}</p>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <PrimaryCta phase={phase} />
            </div>
            {phase === "open" && (
              <p className="text-fbc-muted/60 text-xs mt-4">Closes Fri, Oct 30 · 11:59pm WAT</p>
            )}
          </div>

          {/* Right: glass terminal + co-brand sticker + countdown.
              On desktop the countdown hangs below the snippet, out of the flow,
              so the headline lines up with the snippet's centre only. */}
          <div className="relative w-full lg:w-[85%] mx-auto">
            <div className="absolute -inset-8 rounded-[48px] bg-gradient-to-br from-fbc-blue/30 via-fbc-sky/15 to-transparent blur-3xl pointer-events-none" aria-hidden="true" />
            <div className="relative">
              <CoBrandSticker />
              <Terminal key={phase} title={term.title} lines={term.lines} />
            </div>
            {countdown && (
              <div className="relative mt-6 flex justify-end lg:absolute lg:top-full lg:right-0">
                <Countdown target={countdown.target} serverNow={serverNow} offset={offset} label={countdown.label} />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ───────── WINNERS (once the hackathon has ended) ───────── */}
      {phase === "ended" && (
        <section id="winners" className="relative sec-bg-1 py-16 sm:py-24 scroll-mt-16 overflow-hidden">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[36rem] h-72 rounded-full bg-[#E5C07B]/10 blur-[120px] pointer-events-none" aria-hidden="true" />
          <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <AnimateOnScroll>
              <div className="text-center mb-12">
                <Eyebrow center>Winners</Eyebrow>
                <h2 className="font-gigasans font-bold text-3xl md:text-5xl text-fbc-white mb-3">Meet the winners</h2>
                <p className="text-fbc-muted max-w-lg mx-auto">Three builders, three products live on Serverpod Cloud.</p>
              </div>
            </AnimateOnScroll>

            {/* DOM order is 1st → 2nd → 3rd, so they reveal in that order (layout still puts 1st in the middle) */}
            <motion.div
              variants={stagger(0.25)}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-80px" }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
            >
              {WINNERS.map((w) => {
                const p = prizeOf(w.place);
                return (
                  <motion.div key={w.place} variants={rise} className={`group flex flex-col ${p.order}`}>
                    <WinnerCard w={w} />
                    <Podium p={p} />
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </section>
      )}

      {/* ───────── THAT'S A WRAP: the event in pictures ───────── */}
      {phase === "ended" && (
        <section className="relative sec-bg-2 py-20 sm:py-24 overflow-hidden">
          <div className="relative max-w-2xl mx-auto px-4 sm:px-6 text-center">
            <AnimateOnScroll>
              <h2 className="font-gigasans font-bold text-4xl md:text-5xl text-fbc-white leading-tight mb-4">That&apos;s a wrap.</h2>
              <p className="text-fbc-muted text-sm sm:text-base mb-8">
                Thank you to every builder who shipped. Relive FlutterBytes 2026, from the stage to the hallways.
              </p>
              <div className="flex justify-center">
                <a href={PHOTOS_2026_URL} target="_blank" rel="noopener noreferrer" className={btnPrimary}>
                  <Images size={17} /> Explore FlutterBytes 2026 in pictures <ArrowUpRight size={17} />
                </a>
              </div>
            </AnimateOnScroll>
          </div>
        </section>
      )}
    </>
  );
}

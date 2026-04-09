import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  CheckCircle2,
  Copy,
  FileText,
  Layers,
  Mail,
  Moon,
  Send,
  Sparkles,
  Sun,
  Wand2,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { useTheme } from "../hooks/useTheme";

// ── Props ─────────────────────────────────────────────────────────────────────
interface LandingPageProps {
  login: () => void;
  isLoggingIn: boolean;
  onTryFree: () => void;
}

// ── Data ──────────────────────────────────────────────────────────────────────
const STATS = [
  { value: "50+", label: "Email Templates" },
  { value: "10x", label: "Faster Writing" },
  { value: "100%", label: "Free to Use" },
];

const FEATURES = [
  {
    icon: Wand2,
    title: "Smart Tone Matching",
    desc: "11 tones from formal to friendly. One click adapts your message to your audience perfectly.",
    iconClass: "feature-icon-blue",
  },
  {
    icon: Layers,
    title: "One-Click Templates",
    desc: "216 ready-to-use templates across 15 categories. Find your starting point in seconds.",
    iconClass: "feature-icon-amber",
  },
  {
    icon: Zap,
    title: "Instant Preview",
    desc: "See exactly how your email looks before you send. No surprises in the inbox.",
    iconClass: "feature-icon-green",
  },
];

const STEPS = [
  {
    n: 1,
    icon: FileText,
    title: "Pick a Template",
    desc: "Choose from 216 templates or start blank — your call.",
  },
  {
    n: 2,
    icon: Sparkles,
    title: "Describe What You Need",
    desc: "Tell the AI your goal. It writes a polished email in seconds.",
  },
  {
    n: 3,
    icon: Send,
    title: "Copy & Send",
    desc: "One tap to copy. Paste into any email client and you're done.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "I send 30+ cold emails a week. EmailCraft cut my writing time in half — and my reply rate actually went up.",
    name: "Marcus T.",
    role: "Sales Manager, B2B SaaS",
    initials: "MT",
    avatarClass: "bg-primary text-primary-foreground",
    quoteClass: "text-primary/50",
  },
  {
    quote:
      "The tone settings are a game changer. Formal board memo to friendly team update in two clicks.",
    name: "Priya N.",
    role: "Head of People Ops",
    initials: "PN",
    avatarClass: "bg-accent text-accent-foreground",
    quoteClass: "text-accent/50",
  },
  {
    quote:
      "No more staring at a blank email for 20 minutes. EmailCraft just gets what I'm trying to say.",
    name: "Daniel R.",
    role: "Founder, Product Studio",
    initials: "DR",
    avatarClass: "bg-success text-primary-foreground",
    quoteClass: "text-success/50",
  },
];

// ── Floating email preview card ───────────────────────────────────────────────
function EmailCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 32, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full max-w-[340px] mx-auto"
    >
      {/* Glow aura */}
      <div
        className="absolute -inset-10 pointer-events-none rounded-3xl bg-primary/10 blur-2xl"
        aria-hidden="true"
      />
      {/* Card shell */}
      <div className="relative rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
        {/* Chrome bar */}
        <div className="flex items-center gap-2 px-4 py-3 bg-primary">
          <div className="flex gap-1.5" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <span key={i} className="w-2.5 h-2.5 rounded-full bg-white/20" />
            ))}
          </div>
          <span className="mx-auto text-white/75 text-[11px] font-medium tracking-wide">
            New Email Draft
          </span>
          <Mail className="w-3.5 h-3.5 text-white/40 flex-shrink-0" />
        </div>

        {/* Header fields */}
        <div className="px-4 py-3 space-y-2 border-b border-border">
          {[
            { label: "To", val: "sarah.chen@acme.com" },
            {
              label: "Subject",
              val: "Following up on our proposal",
              bold: true,
            },
          ].map(({ label, val, bold }) => (
            <div key={label} className="flex items-start gap-3">
              <span className="text-[10px] text-muted-foreground font-medium w-12 flex-shrink-0 pt-0.5">
                {label}
              </span>
              <span
                className={`text-xs leading-snug ${bold ? "font-semibold text-foreground" : "text-foreground/75"}`}
              >
                {val}
                {bold && (
                  <span className="inline-block w-0.5 h-3 bg-primary ml-0.5 animate-pulse align-middle" />
                )}
              </span>
            </div>
          ))}
        </div>

        {/* Body */}
        <div className="px-4 py-3.5">
          <p className="text-[11px] text-foreground/75 leading-relaxed">
            Hi Sarah,
            <br />
            <br />I wanted to follow up on the proposal from last week. Based on
            your Q3 growth goals, we can deliver a{" "}
            <span className="text-primary font-semibold">35% improvement</span>{" "}
            in response rates within 30 days.
            <br />
            <br />
            Would you have 20 minutes this week?
          </p>
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 flex items-center justify-between border-t border-border bg-muted/30">
          <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest text-muted-foreground">
            <Sparkles className="w-2.5 h-2.5 text-accent" />
            EmailCraft AI
          </span>
          <span className="flex items-center gap-1 text-success font-semibold text-[9px]">
            <CheckCircle2 className="w-2.5 h-2.5" />
            Ready to send
          </span>
        </div>
      </div>

      {/* Floating badge: Copied */}
      <motion.div
        initial={{ opacity: 0, y: -8, x: 8 }}
        animate={{ opacity: 1, y: 0, x: 0 }}
        transition={{ delay: 0.8, duration: 0.5 }}
        className="absolute -top-3 -right-2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-bold shadow-lg bg-accent text-accent-foreground"
        aria-hidden="true"
      >
        <Copy className="w-2.5 h-2.5" />
        Copied!
      </motion.div>

      {/* Floating badge: Time */}
      <motion.div
        initial={{ opacity: 0, y: 8, x: -8 }}
        animate={{ opacity: 1, y: 0, x: 0 }}
        transition={{ delay: 1, duration: 0.5 }}
        className="absolute -bottom-3 -left-2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-card border border-border text-[11px] font-medium shadow-lg text-foreground"
        aria-hidden="true"
      >
        <Zap className="w-2.5 h-2.5 text-accent" />
        Written in 14s
      </motion.div>
    </motion.div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function LandingPage({
  login,
  isLoggingIn,
  onTryFree,
}: LandingPageProps) {
  const { toggleTheme, isDark } = useTheme();
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col overflow-x-hidden">
      {/* ═══════════════════════════════════════════════════════════════════════
          NAVBAR
      ═══════════════════════════════════════════════════════════════════════ */}
      <header
        className="sticky top-0 z-50 bg-background/85 backdrop-blur-xl border-b border-border/50"
        data-ocid="landing.navbar.section"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shadow-sm bg-primary">
              <Mail className="w-4 h-4 text-primary-foreground" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display font-bold text-base tracking-tight text-foreground">
                EmailCraft
              </span>
              <span className="text-[9px] text-muted-foreground mt-0.5">
                Made by Pratham Sharma
              </span>
            </div>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                isDark ? "Switch to light mode" : "Switch to dark mode"
              }
              data-ocid="landing.theme_toggle.button"
              className="w-9 h-9 flex items-center justify-center rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-all duration-150"
            >
              {isDark ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={login}
              disabled={isLoggingIn}
              data-ocid="landing.sign_in.button"
              className="hidden sm:flex h-9 px-4 items-center text-sm font-medium rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-all duration-150 disabled:opacity-50"
            >
              Sign in
            </button>
            <Button
              onClick={onTryFree}
              data-ocid="landing.get_started.button"
              size="sm"
              className="h-9 px-4 text-sm font-semibold rounded-xl shadow-sm"
            >
              Try it free
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ═════════════════════════════════════════════════════════════════════
            HERO — bold mobile-first layout, email card on right
        ═════════════════════════════════════════════════════════════════════ */}
        <section
          className="relative overflow-hidden"
          data-ocid="landing.hero.section"
        >
          {/* Background mesh */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: [
                "radial-gradient(ellipse 100% 70% at 30% -20%, oklch(var(--primary) / 0.13), transparent 65%)",
                "radial-gradient(ellipse 60% 50% at 90% 70%, oklch(var(--accent) / 0.08), transparent 70%)",
              ].join(", "),
            }}
            aria-hidden="true"
          />
          {/* Subtle dot grid */}
          <div
            className="absolute inset-0 pointer-events-none opacity-40"
            style={{
              backgroundImage:
                "radial-gradient(oklch(var(--primary) / 0.15) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
            aria-hidden="true"
          />

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 pb-14 sm:pb-20">
            <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
              {/* ── Text column ── */}
              <div className="flex-1 min-w-0 text-center lg:text-left">
                {/* Pill badge */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.35 }}
                  className="inline-flex items-center gap-2 mb-5 px-3.5 py-1.5 rounded-full border text-xs font-bold uppercase tracking-widest border-accent/45 bg-accent/10 text-accent-foreground/80"
                >
                  <Sparkles className="w-3 h-3" />
                  AI-Powered Email Writer
                </motion.div>

                {/* Headline */}
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.06 }}
                  className="font-display font-extrabold tracking-tight leading-[1.06] mb-5 text-foreground"
                  style={{ fontSize: "clamp(2.5rem, 9vw, 4rem)" }}
                >
                  Write emails that
                  <br />
                  <span className="relative inline-block">
                    <span className="text-primary">actually get</span>
                    {/* Underline wiggle */}
                    <svg
                      className="absolute left-0 -bottom-1.5 w-full"
                      height="7"
                      viewBox="0 0 240 7"
                      fill="none"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M2 5 Q30 1.5 60 4.5 Q90 7.5 120 4.5 Q150 1.5 180 4.5 Q210 7.5 238 3"
                        stroke="currentColor"
                        className="text-accent"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <br />
                  <span className="text-primary">replies.</span>
                </motion.h1>

                {/* Sub-headline */}
                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.13 }}
                  className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-8 max-w-lg mx-auto lg:mx-0"
                >
                  Smart tone matching, 216 templates, and instant preview. Craft
                  the perfect email in under 30 seconds.
                </motion.p>

                {/* CTAs */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.2 }}
                  className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start"
                >
                  <Button
                    size="lg"
                    onClick={onTryFree}
                    data-ocid="landing.hero_start.button"
                    className="h-14 sm:h-12 px-8 text-base font-bold rounded-xl shadow-lg active:scale-95 transition-transform gap-2"
                  >
                    Start Writing Free
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                  <a
                    href="#how-it-works"
                    data-ocid="landing.hero_how.link"
                    className="inline-flex items-center justify-center h-14 sm:h-12 px-7 text-base font-medium gap-2 rounded-xl border border-border bg-transparent text-foreground hover:bg-muted/50 transition-all duration-150 active:scale-95"
                  >
                    How it works
                  </a>
                </motion.div>

                {/* Trust indicators */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="mt-6 flex items-center gap-4 justify-center lg:justify-start"
                >
                  {["No signup needed", "100% Free", "Works instantly"].map(
                    (t) => (
                      <span
                        key={t}
                        className="flex items-center gap-1.5 text-xs text-muted-foreground"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-success flex-shrink-0" />
                        {t}
                      </span>
                    ),
                  )}
                </motion.div>
              </div>

              {/* ── Email card column ── */}
              <div className="w-full flex justify-center lg:w-auto lg:flex-shrink-0">
                <EmailCard />
              </div>
            </div>
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════════
            STATS BAR — divides hero from features
        ═════════════════════════════════════════════════════════════════════ */}
        <section
          className="border-y border-border bg-primary/5"
          data-ocid="landing.stats.section"
        >
          <div className="max-w-3xl mx-auto px-4">
            <div className="flex divide-x divide-border">
              {STATS.map(({ value, label }, i) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                  className="flex-1 flex flex-col items-center justify-center py-7 sm:py-8 gap-1"
                >
                  <span
                    className="font-display font-black leading-none text-primary"
                    style={{ fontSize: "clamp(1.7rem, 5vw, 2.5rem)" }}
                  >
                    {value}
                  </span>
                  <span className="text-[11px] sm:text-xs text-muted-foreground font-medium text-center">
                    {label}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════════
            FEATURES — 3 cards
        ═════════════════════════════════════════════════════════════════════ */}
        <section
          className="py-16 sm:py-24 bg-background"
          data-ocid="landing.features.section"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-12 sm:mb-14"
            >
              <p className="text-[11px] font-bold uppercase tracking-widest mb-3 text-primary/70">
                What makes it great
              </p>
              <h2
                className="font-display font-extrabold tracking-tight text-foreground leading-tight"
                style={{ fontSize: "clamp(1.8rem, 4vw, 2.75rem)" }}
              >
                Everything you need.
                <br />
                <span className="text-primary">Nothing you don&apos;t.</span>
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {FEATURES.map(({ icon: Icon, title, desc, iconClass }, i) => (
                <motion.div
                  key={title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: i * 0.09 }}
                  onMouseEnter={() => setHoveredCard(i)}
                  onMouseLeave={() => setHoveredCard(null)}
                  className="group relative rounded-2xl border border-border bg-card p-7 flex flex-col gap-5 cursor-default transition-all duration-200"
                  style={{
                    boxShadow:
                      hoveredCard === i
                        ? "0 16px 40px -8px oklch(var(--primary) / 0.12)"
                        : "0 1px 3px oklch(0 0 0 / 0.05)",
                    transform: hoveredCard === i ? "translateY(-3px)" : "none",
                  }}
                  data-ocid={`landing.feature.card.${(i + 1) as 1 | 2 | 3}`}
                >
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${iconClass}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-foreground mb-2 leading-snug">
                      {title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════════
            HOW IT WORKS — numbered steps with connecting line
        ═════════════════════════════════════════════════════════════════════ */}
        <section
          id="how-it-works"
          className="py-16 sm:py-24 border-t border-border bg-muted/40"
          data-ocid="landing.how_it_works.section"
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-12 sm:mb-16"
            >
              <p className="text-[11px] font-bold uppercase tracking-widest mb-3 text-primary/70">
                Simple as 1-2-3
              </p>
              <h2
                className="font-display font-extrabold tracking-tight text-foreground leading-tight"
                style={{ fontSize: "clamp(1.8rem, 4vw, 2.75rem)" }}
              >
                How It Works
              </h2>
            </motion.div>

            <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-6">
              {/* Connector line — desktop only */}
              <div
                className="hidden sm:block absolute top-9 left-[calc(16.67%+2rem)] right-[calc(16.67%+2rem)] h-px bg-primary/18 pointer-events-none"
                aria-hidden="true"
              />

              {STEPS.map(({ n, icon: Icon, title, desc }, i) => (
                <motion.div
                  key={n}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: i * 0.1 }}
                  className="flex flex-col items-center text-center gap-4"
                  data-ocid={`landing.step.item.${(i + 1) as 1 | 2 | 3}`}
                >
                  <div className="relative flex-shrink-0">
                    <div
                      className="rounded-full border-2 border-primary/25 bg-card flex items-center justify-center shadow-sm"
                      style={{ width: "4.5rem", height: "4.5rem" }}
                    >
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-black bg-primary text-primary-foreground">
                      {n}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-foreground mb-1.5">
                      {title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════════
            TESTIMONIALS
        ═════════════════════════════════════════════════════════════════════ */}
        <section
          className="py-16 sm:py-24 bg-background"
          data-ocid="landing.testimonials.section"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-12"
            >
              <p className="text-[11px] font-bold uppercase tracking-widest mb-3 text-primary/70">
                What people say
              </p>
              <h2
                className="font-display font-extrabold tracking-tight text-foreground"
                style={{ fontSize: "clamp(1.8rem, 4vw, 2.75rem)" }}
              >
                Loved by professionals
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {TESTIMONIALS.map(
                (
                  { quote, name, role, initials, avatarClass, quoteClass },
                  i,
                ) => (
                  <motion.div
                    key={name}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, delay: i * 0.09 }}
                    className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-4 shadow-sm"
                    data-ocid={`landing.testimonial.item.${(i + 1) as 1 | 2 | 3}`}
                  >
                    {/* Opening quote */}
                    <span
                      className={`text-5xl font-serif leading-none select-none -mb-2 ${quoteClass}`}
                      aria-hidden="true"
                    >
                      &ldquo;
                    </span>
                    <p className="text-sm text-foreground/80 leading-relaxed flex-1">
                      {quote}
                    </p>
                    <div className="flex items-center gap-3 pt-1 border-t border-border">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold ${avatarClass}`}
                      >
                        {initials}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {name}
                        </p>
                        <p className="text-xs text-muted-foreground">{role}</p>
                      </div>
                    </div>
                  </motion.div>
                ),
              )}
            </div>
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════════
            FINAL CTA — dark overlay section
        ═════════════════════════════════════════════════════════════════════ */}
        <section
          className="relative overflow-hidden py-20 sm:py-28 bg-primary"
          data-ocid="landing.final_cta.section"
        >
          {/* Grid texture */}
          <div
            className="absolute inset-0 pointer-events-none opacity-10"
            style={{
              backgroundImage:
                "linear-gradient(oklch(1 0 0 / 0.5) 1px, transparent 1px), linear-gradient(90deg, oklch(1 0 0 / 0.5) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
            aria-hidden="true"
          />
          {/* Amber glow */}
          <div
            className="absolute -left-24 top-1/2 -translate-y-1/2 w-80 h-80 rounded-full pointer-events-none bg-accent/20 blur-3xl"
            aria-hidden="true"
          />
          {/* Blue glow */}
          <div
            className="absolute -right-24 top-1/2 -translate-y-1/2 w-80 h-80 rounded-full pointer-events-none bg-primary-foreground/10 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative max-w-2xl mx-auto px-4 sm:px-6 text-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.65 }}
            >
              <p className="text-[11px] font-bold uppercase tracking-widest mb-5 text-primary-foreground/35">
                Get started today
              </p>
              <h2
                className="font-display font-extrabold tracking-tight leading-[1.1] mb-5 text-primary-foreground"
                style={{ fontSize: "clamp(2.2rem, 7vw, 3.5rem)" }}
              >
                Your next great email
                <br />
                <span className="text-accent">is one click away.</span>
              </h2>
              <p className="text-sm sm:text-base leading-relaxed mb-10 max-w-md mx-auto text-primary-foreground/50">
                Join professionals who write faster, sound more polished, and
                never stare at a blank email again.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  size="lg"
                  onClick={onTryFree}
                  data-ocid="landing.final_cta.button"
                  className="h-14 sm:h-12 px-8 text-base font-bold gap-2 rounded-xl active:scale-95 transition-transform border-0 bg-accent text-accent-foreground hover:bg-accent/90"
                >
                  Start Writing Free
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <button
                  type="button"
                  onClick={login}
                  disabled={isLoggingIn}
                  data-ocid="landing.final_signin.button"
                  className="h-14 sm:h-12 px-6 text-sm font-medium rounded-xl border border-primary-foreground/20 text-primary-foreground/60 bg-transparent hover:bg-primary-foreground/10 transition-all duration-150 disabled:opacity-50 active:scale-95"
                >
                  Already have an account? Sign in
                </button>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* ═══════════════════════════════════════════════════════════════════════
          FOOTER
      ═══════════════════════════════════════════════════════════════════════ */}
      <footer className="bg-card border-t border-border py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-primary">
              <Mail className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display font-bold text-sm tracking-tight text-foreground">
                EmailCraft
              </span>
              <span className="text-[10px] text-muted-foreground mt-0.5">
                Made by Pratham Sharma
              </span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            © {new Date().getFullYear()} EmailCraft. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

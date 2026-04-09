import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Mail,
  RotateCcw,
  Save,
  Search,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { CATEGORIES, TEMPLATES } from "../data/templates";
import { useSaveEmail, useSettings } from "../hooks/useQueries";
import type { EmailEntry } from "../types";
import { generateEmail } from "../utils/emailGenerator";

const TONES = [
  "Professional",
  "Friendly",
  "Casual",
  "Formal",
  "Warm",
  "Direct",
  "Assertive",
  "Empathetic",
  "Enthusiastic",
  "Apologetic",
  "Diplomatic",
];

const LENGTHS = ["Short", "Medium", "Long"];

const RECIPIENT_PRONOUNS = ["she/her", "he/him", "they/them", "don't specify"];
const YOUR_PRONOUNS = ["she/her", "he/him", "they/them", "custom"];

interface WizardState {
  recipientName: string;
  recipientPronouns: string;
  context: string;
  templateId: string;
  tone: string;
  length: string;
  yourName: string;
  yourTitle: string;
  yourCompany: string;
  yourPronouns: string;
  yourPronounsCustom: string;
  signOff: string;
  subject: string;
  body: string;
}

const DEFAULT_STATE: WizardState = {
  recipientName: "",
  recipientPronouns: "they/them",
  context: "",
  templateId: "",
  tone: "Professional",
  length: "Medium",
  yourName: "",
  yourTitle: "",
  yourCompany: "",
  yourPronouns: "they/them",
  yourPronounsCustom: "",
  signOff: "Best regards",
  subject: "",
  body: "",
};

const STEP_LABELS = [
  "Recipient",
  "Email type",
  "Tone & length",
  "Your details",
  "Review & edit",
];

interface Props {
  loadedEntry?: EmailEntry | null;
  onLoadConsumed?: () => void;
}

function renderBodyWithHighlights(text: string) {
  const parts = text.split(/(\[[^\]]+\])/g);
  return parts.map((part, i) => {
    const key = `part-${i}`;
    return part.startsWith("[") && part.endsWith("]") ? (
      <span key={key} className="text-warning font-medium">
        {part}
      </span>
    ) : (
      <span key={key}>{part}</span>
    );
  });
}

export default function ComposeWizard({ loadedEntry, onLoadConsumed }: Props) {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [wizard, setWizard] = useState<WizardState>(DEFAULT_STATE);
  const [previewMode, setPreviewMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [loadedFromHistory, setLoadedFromHistory] = useState(false);
  const [historyBannerDismissed, setHistoryBannerDismissed] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { data: settings } = useSettings();
  const saveEmail = useSaveEmail();

  // Sync settings into wizard defaults
  useEffect(() => {
    if (settings) {
      setWizard((w) => ({
        ...w,
        yourName: w.yourName || settings.fullName || "",
        yourTitle: w.yourTitle || settings.jobTitle || "",
        yourCompany: w.yourCompany || settings.company || "",
        signOff:
          w.signOff !== "Best regards"
            ? w.signOff
            : settings.signOff || "Best regards",
        tone:
          w.tone !== "Professional"
            ? w.tone
            : settings.defaultTone || "Professional",
        yourPronouns:
          w.yourPronouns !== "they/them"
            ? w.yourPronouns
            : settings.defaultPronouns || "they/them",
      }));
    }
  }, [settings]);

  const consumeLoaded = useCallback(() => {
    onLoadConsumed?.();
  }, [onLoadConsumed]);

  // Load from history
  useEffect(() => {
    if (loadedEntry) {
      setWizard((w) => ({
        ...w,
        recipientName: loadedEntry.recipientName,
        tone: loadedEntry.tone,
        subject: loadedEntry.subject,
        body: loadedEntry.emailBody,
      }));
      setStep(5);
      setLoadedFromHistory(true);
      setHistoryBannerDismissed(false);
      consumeLoaded();
    }
  }, [loadedEntry, consumeLoaded]);

  // Scroll to top on step change - note: scrollRef.current is intentionally not in deps
  // biome-ignore lint/correctness/useExhaustiveDependencies: scrollRef is a stable ref
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  const set = (k: keyof WizardState, v: string) =>
    setWizard((w) => ({ ...w, [k]: v }));

  const stepComplete = (n: number): boolean => {
    if (n === 1) return wizard.recipientName.trim() !== "";
    if (n === 2) return wizard.templateId !== "";
    if (n === 3) return true;
    if (n === 4) return true;
    return false;
  };

  const canNavigateTo = (num: number): boolean => {
    if (num === step) return false;
    if (num < step) return true;
    for (let i = step; i < num; i++) {
      if (!stepComplete(i)) return false;
    }
    return true;
  };

  const goToStep = (n: 1 | 2 | 3 | 4 | 5) => {
    if (canNavigateTo(n)) setStep(n);
  };

  const generateAndAdvance = () => {
    const result = generateEmail({
      templateId: wizard.templateId,
      recipientName: wizard.recipientName,
      recipientPronouns: wizard.recipientPronouns,
      context: wizard.context,
      tone: wizard.tone,
      length: wizard.length,
      yourName: wizard.yourName,
      yourTitle: wizard.yourTitle,
      yourCompany: wizard.yourCompany,
      signOff: wizard.signOff,
      yourPronouns:
        wizard.yourPronouns !== "custom"
          ? wizard.yourPronouns
          : wizard.yourPronounsCustom,
    });
    setWizard((w) => ({ ...w, subject: result.subject, body: result.body }));
    setStep(5);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(wizard.body);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = async () => {
    try {
      await saveEmail.mutateAsync({
        subject: wizard.subject,
        recipientName: wizard.recipientName,
        tone: wizard.tone,
        emailBody: wizard.body,
      });
      toast.success("Saved to history");
    } catch {
      toast.error("Failed to save");
    }
  };

  const handleMailto = () => {
    const url = `mailto:?subject=${encodeURIComponent(wizard.subject)}&body=${encodeURIComponent(wizard.body)}`;
    window.open(url);
  };

  const handleClear = () => {
    setWizard(DEFAULT_STATE);
    setStep(1);
    setPreviewMode(false);
    setLoadedFromHistory(false);
  };

  const filteredTemplates = TEMPLATES.filter((t) => {
    const matchesCategory =
      selectedCategory === "All" || t.category === selectedCategory;
    const matchesSearch = t.label.toLowerCase().includes(search.toLowerCase());
    const matchesTag = !selectedTag || t.tags.includes(selectedTag);
    return matchesCategory && matchesSearch && matchesTag;
  });

  const visibleCategories =
    selectedCategory === "All"
      ? CATEGORIES.filter((cat) =>
          filteredTemplates.some((t) => t.category === cat),
        )
      : [selectedCategory];

  // Progress bar percentage
  const progressPct = ((step - 1) / 4) * 100;

  return (
    <TooltipProvider>
      <div className="max-w-3xl mx-auto" ref={scrollRef}>
        {/* History loaded banner */}
        {loadedFromHistory && !historyBannerDismissed && (
          <div
            data-ocid="compose.history_banner.panel"
            className="mb-4 flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/8 px-4 py-3 text-sm text-foreground"
          >
            <Info className="w-4 h-4 mt-0.5 flex-shrink-0 text-primary" />
            <span className="flex-1">
              You&apos;re editing a saved email. Use the step bar to go back and
              make changes.
            </span>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => setHistoryBannerDismissed(true)}
              className="text-muted-foreground hover:text-foreground transition-colors w-8 h-8 flex items-center justify-center flex-shrink-0 touch-target"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ── Progress bar (linear, full width) ── */}
        <div className="mb-6 sm:mb-8">
          {/* Linear progress bar */}
          <div className="relative w-full h-1 bg-border rounded-full overflow-hidden mb-3">
            <motion.div
              className="absolute inset-y-0 left-0 bg-primary rounded-full"
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            />
          </div>

          {/* Step label row: mobile shows compact text, desktop shows full stepper */}
          <div className="flex items-center justify-between sm:justify-center gap-0">
            {/* Mobile: Step X of Y — Name */}
            <div className="sm:hidden flex items-center justify-between w-full">
              <p className="text-xs font-semibold text-primary">
                Step {step} of 5 — {STEP_LABELS[step - 1]}
              </p>
              <p className="text-xs text-muted-foreground">
                {Math.round(progressPct)}% complete
              </p>
            </div>

            {/* Desktop: full step indicators with labels */}
            <div className="hidden sm:flex items-center justify-center">
              {STEP_LABELS.map((label, i) => {
                const num = (i + 1) as 1 | 2 | 3 | 4 | 5;
                const isCompleted = num < step;
                const isActive = num === step;
                const canNav = canNavigateTo(num);
                return (
                  <div key={num} className="flex items-center">
                    <button
                      type="button"
                      data-ocid={`wizard.step.${num}`}
                      onClick={() => (canNav ? goToStep(num) : undefined)}
                      className={cn(
                        "flex flex-col items-center gap-1.5 px-2 sm:px-3 transition-opacity",
                        canNav
                          ? "cursor-pointer opacity-100"
                          : isActive
                            ? "opacity-100"
                            : "opacity-35 cursor-not-allowed",
                      )}
                      disabled={!canNav && !isActive}
                    >
                      <span
                        className={cn(
                          "step-indicator",
                          isCompleted
                            ? "completed"
                            : isActive
                              ? "active"
                              : "upcoming",
                        )}
                      >
                        {isCompleted ? <Check className="w-4 h-4" /> : num}
                      </span>
                      <span
                        className={cn(
                          "text-[11px] font-medium whitespace-nowrap leading-none",
                          isActive
                            ? "text-foreground"
                            : "text-muted-foreground",
                        )}
                      >
                        {label}
                      </span>
                    </button>
                    {i < 4 && (
                      <div
                        className={cn(
                          "h-px w-6 sm:w-10 mb-5 transition-colors flex-shrink-0",
                          isCompleted ? "bg-primary" : "bg-border",
                        )}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">
                    Who are you emailing?
                  </h2>
                  <p className="text-muted-foreground text-sm mt-1">
                    Tell us about the recipient so we can personalise your
                    email.
                  </p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="recipient-name">
                      Recipient&apos;s name
                    </Label>
                    <Input
                      id="recipient-name"
                      data-ocid="step1.recipient_name.input"
                      value={wizard.recipientName}
                      onChange={(e) => set("recipientName", e.target.value)}
                      placeholder="e.g. Alex, Dr. Smith, Sarah"
                      autoCapitalize="words"
                      autoComplete="name"
                      className="min-h-[44px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Their pronouns</Label>
                    <Select
                      value={wizard.recipientPronouns}
                      onValueChange={(v) => set("recipientPronouns", v)}
                    >
                      <SelectTrigger
                        data-ocid="step1.recipient_pronouns.select"
                        className="min-h-[44px]"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {RECIPIENT_PRONOUNS.map((p) => (
                          <SelectItem key={p} value={p}>
                            {p}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="context">
                      Relationship / context{" "}
                      <span className="text-muted-foreground font-normal">
                        (optional)
                      </span>
                    </Label>
                    <Textarea
                      id="context"
                      data-ocid="step1.context.textarea"
                      value={wizard.context}
                      onChange={(e) => set("context", e.target.value)}
                      placeholder="e.g. colleague I met last week, potential client in fintech, old university friend"
                      className="min-h-[120px]"
                    />
                  </div>
                </div>
                {/* Mobile sticky next button */}
                <div className="sm:hidden fixed bottom-16 left-0 right-0 z-30 px-4 pb-3 pt-2 bg-background/95 backdrop-blur border-t border-border">
                  <Button
                    data-ocid="wizard.next.button"
                    onClick={() => setStep(2)}
                    disabled={!wizard.recipientName.trim()}
                    className="gap-2 w-full h-12 text-base font-semibold rounded-xl"
                  >
                    Next — {STEP_LABELS[1]} <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
                <div className="hidden sm:flex flex-row gap-3 justify-end">
                  <Button
                    data-ocid="wizard.next.button"
                    onClick={() => setStep(2)}
                    disabled={!wizard.recipientName.trim()}
                    className="gap-2"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
                {/* Extra bottom padding on mobile so sticky bar doesn't cover content */}
                <div className="sm:hidden h-20" />
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">
                    What kind of email?
                  </h2>
                  <p className="text-muted-foreground text-sm mt-1">
                    Choose from {TEMPLATES.length}+ templates across{" "}
                    {CATEGORIES.length} categories.
                  </p>
                </div>

                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  <Input
                    data-ocid="step2.search.input"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setSelectedTag(null);
                    }}
                    placeholder="Search templates..."
                    className="pl-9 min-h-[44px]"
                  />
                </div>

                {/* Active tag filter banner */}
                {selectedTag && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>Filtered by tag:</span>
                    <span className="inline-flex items-center gap-1 bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                      #{selectedTag}
                      <button
                        type="button"
                        data-ocid="step2.tag_clear.button"
                        onClick={() => setSelectedTag(null)}
                        className="ml-0.5 hover:text-primary/70"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  </div>
                )}

                {/* Category filter pills: horizontal scroll, no wrap */}
                <div className="overflow-x-auto scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0 pb-1">
                  <div className="flex gap-2 min-w-max sm:flex-wrap sm:min-w-0">
                    {["All", ...CATEGORIES].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        data-ocid="step2.category_filter.tab"
                        onClick={() => {
                          setSelectedCategory(cat);
                          setSearch("");
                          setSelectedTag(null);
                        }}
                        className={cn(
                          "px-3 py-2 rounded-full text-xs font-medium transition-all duration-150 border whitespace-nowrap min-h-[36px]",
                          selectedCategory === cat
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground",
                        )}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tag hint */}
                <p className="text-xs text-muted-foreground -mb-1">
                  <span className="inline-flex items-center gap-1">
                    <Info className="w-3 h-3" />
                    Click a tag to filter by topic
                  </span>
                </p>

                {/* Template grid by category */}
                <div className="space-y-5">
                  {filteredTemplates.length === 0 ? (
                    <div
                      data-ocid="step2.templates.empty_state"
                      className="text-center py-10 text-muted-foreground text-sm"
                    >
                      {search
                        ? `No templates match "${search}".`
                        : "No templates match the current filter."}
                    </div>
                  ) : (
                    visibleCategories.map((cat) => {
                      const catTemplates = filteredTemplates.filter(
                        (t) => t.category === cat,
                      );
                      if (catTemplates.length === 0) return null;
                      return (
                        <div key={cat}>
                          <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                            {cat}
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                            {catTemplates.map((t) => {
                              const globalIndex =
                                TEMPLATES.findIndex((x) => x.id === t.id) + 1;
                              return (
                                <button
                                  type="button"
                                  key={t.id}
                                  data-ocid={`step2.template.item.${globalIndex}`}
                                  onClick={() => {
                                    set("templateId", t.id);
                                  }}
                                  className={cn(
                                    "text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all duration-150 flex flex-col gap-1.5 active:scale-[0.98]",
                                    wizard.templateId === t.id
                                      ? "border-primary bg-primary/8 text-primary"
                                      : "border-border bg-card hover:border-primary/40 hover:bg-muted/50 hover:shadow-card",
                                  )}
                                >
                                  <span>{t.label}</span>
                                  <div className="flex flex-wrap gap-1">
                                    {t.tags.map((tag) => (
                                      <button
                                        type="button"
                                        key={tag}
                                        data-ocid="step2.tag.button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setSelectedTag(
                                            tag === selectedTag ? null : tag,
                                          );
                                          setSelectedCategory("All");
                                          setSearch("");
                                        }}
                                        className={cn(
                                          "text-[10px] px-1.5 py-0.5 rounded font-normal cursor-pointer transition-colors min-h-[32px] flex items-center",
                                          selectedTag === tag
                                            ? "bg-primary/20 text-primary"
                                            : "bg-muted text-muted-foreground hover:bg-accent/15 hover:text-accent-foreground",
                                        )}
                                      >
                                        #{tag}
                                      </button>
                                    ))}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Mobile sticky next */}
                <div className="sm:hidden fixed bottom-16 left-0 right-0 z-30 px-4 pb-3 pt-2 bg-background/95 backdrop-blur border-t border-border">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      data-ocid="wizard.back.button"
                      onClick={() => setStep(1)}
                      className="gap-1.5 h-12 px-4 rounded-xl"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Button
                      data-ocid="wizard.next.button"
                      onClick={() => setStep(3)}
                      disabled={!wizard.templateId}
                      className="gap-2 flex-1 h-12 text-base font-semibold rounded-xl"
                    >
                      Next — {STEP_LABELS[2]}{" "}
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="hidden sm:flex flex-col gap-3">
                  <div className="flex items-center justify-between pt-1">
                    <Button
                      variant="outline"
                      data-ocid="wizard.back.button"
                      onClick={() => setStep(1)}
                      className="gap-2"
                    >
                      <ChevronLeft className="w-4 h-4" /> Back
                    </Button>
                    <div className="flex flex-col items-end gap-1">
                      <Button
                        data-ocid="wizard.next.button"
                        onClick={() => setStep(3)}
                        disabled={!wizard.templateId}
                        className="gap-2"
                      >
                        Next <ChevronRight className="w-4 h-4" />
                      </Button>
                      <p className="text-xs text-muted-foreground">
                        Or click a template to select and continue
                      </p>
                    </div>
                  </div>
                </div>
                <div className="sm:hidden h-20" />
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">
                    Tone &amp; length
                  </h2>
                  <p className="text-muted-foreground text-sm mt-1">
                    Choose how your email should sound and how long it should
                    be.
                  </p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-3">
                    <Label>Tone</Label>
                    {/* Horizontal scroll on mobile, wrap on desktop */}
                    <div className="overflow-x-auto scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0 pb-1">
                      <div className="flex gap-2 min-w-max sm:flex-wrap sm:min-w-0">
                        {TONES.map((t, i) => (
                          <button
                            type="button"
                            key={t}
                            data-ocid={`step3.tone.item.${i + 1}`}
                            onClick={() => set("tone", t)}
                            className={cn(
                              "tone-chip whitespace-nowrap",
                              wizard.tone === t && "active",
                            )}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Length</Label>
                    <Select
                      value={wizard.length}
                      onValueChange={(v) => set("length", v)}
                    >
                      <SelectTrigger
                        data-ocid="step3.length.select"
                        className="w-40 min-h-[44px]"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {LENGTHS.map((l) => (
                          <SelectItem key={l} value={l}>
                            {l}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Mobile sticky nav */}
                <div className="sm:hidden fixed bottom-16 left-0 right-0 z-30 px-4 pb-3 pt-2 bg-background/95 backdrop-blur border-t border-border">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      data-ocid="wizard.back.button"
                      onClick={() => setStep(2)}
                      className="gap-1.5 h-12 px-4 rounded-xl"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Button
                      data-ocid="wizard.next.button"
                      onClick={() => setStep(4)}
                      className="gap-2 flex-1 h-12 text-base font-semibold rounded-xl"
                    >
                      Next — {STEP_LABELS[3]}{" "}
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="hidden sm:flex flex-col-reverse sm:flex-row justify-between gap-2">
                  <Button
                    variant="outline"
                    data-ocid="wizard.back.button"
                    onClick={() => setStep(2)}
                    className="gap-2 w-full sm:w-auto"
                  >
                    <ChevronLeft className="w-4 h-4" /> Back
                  </Button>
                  <Button
                    data-ocid="wizard.next.button"
                    onClick={() => setStep(4)}
                    className="gap-2 w-full sm:w-auto"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
                <div className="sm:hidden h-20" />
              </div>
            )}

            {step === 4 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">
                    Your details
                  </h2>
                  <p className="text-muted-foreground text-sm mt-1">
                    Pre-filled from your settings. Edit for this email only.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Your full name</Label>
                    <Input
                      value={wizard.yourName}
                      onChange={(e) => set("yourName", e.target.value)}
                      placeholder="e.g. Alex Johnson"
                      className="min-h-[44px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Job title</Label>
                    <Input
                      value={wizard.yourTitle}
                      onChange={(e) => set("yourTitle", e.target.value)}
                      placeholder="e.g. Product Manager"
                      className="min-h-[44px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Company</Label>
                    <Input
                      value={wizard.yourCompany}
                      onChange={(e) => set("yourCompany", e.target.value)}
                      placeholder="e.g. Acme Corp"
                      className="min-h-[44px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Sign-off</Label>
                    <Input
                      value={wizard.signOff}
                      onChange={(e) => set("signOff", e.target.value)}
                      placeholder="e.g. Best regards"
                      className="min-h-[44px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Your pronouns</Label>
                    <Select
                      value={wizard.yourPronouns}
                      onValueChange={(v) => set("yourPronouns", v)}
                    >
                      <SelectTrigger className="min-h-[44px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {YOUR_PRONOUNS.map((p) => (
                          <SelectItem key={p} value={p}>
                            {p}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {wizard.yourPronouns === "custom" && (
                      <Input
                        value={wizard.yourPronounsCustom}
                        onChange={(e) =>
                          set("yourPronounsCustom", e.target.value)
                        }
                        placeholder="Enter your pronouns"
                        className="mt-2 min-h-[44px]"
                      />
                    )}
                  </div>
                </div>

                {/* Mobile sticky generate */}
                <div className="sm:hidden fixed bottom-16 left-0 right-0 z-30 px-4 pb-3 pt-2 bg-background/95 backdrop-blur border-t border-border">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      data-ocid="wizard.back.button"
                      onClick={() => setStep(3)}
                      className="gap-1.5 h-12 px-4 rounded-xl"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Button
                      data-ocid="wizard.next.button"
                      onClick={generateAndAdvance}
                      className="gap-2 flex-1 h-12 text-base font-semibold rounded-xl"
                    >
                      Generate email <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="hidden sm:flex flex-col-reverse sm:flex-row justify-between gap-2">
                  <Button
                    variant="outline"
                    data-ocid="wizard.back.button"
                    onClick={() => setStep(3)}
                    className="gap-2 w-full sm:w-auto"
                  >
                    <ChevronLeft className="w-4 h-4" /> Back
                  </Button>
                  <Button
                    data-ocid="wizard.next.button"
                    onClick={generateAndAdvance}
                    className="gap-2 w-full sm:w-auto"
                  >
                    Generate email <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
                <div className="sm:hidden h-20" />
              </div>
            )}

            {step === 5 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">
                    Review &amp; edit
                  </h2>
                  <p className="text-muted-foreground text-sm mt-1">
                    Edit the generated email, then copy or send it.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject">Subject line</Label>
                  <Input
                    id="subject"
                    data-ocid="step5.subject.input"
                    value={wizard.subject}
                    onChange={(e) => set("subject", e.target.value)}
                    className="font-medium min-h-[44px]"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Email body</Label>
                    <button
                      type="button"
                      onClick={() => setPreviewMode((p) => !p)}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all min-h-[36px]",
                        previewMode
                          ? "bg-accent/10 border-accent/30 text-warning hover:bg-accent/20"
                          : "bg-card border-border text-muted-foreground hover:text-foreground hover:border-primary/40",
                      )}
                      data-ocid="step5.highlight_toggle.toggle"
                    >
                      {previewMode ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                      {previewMode
                        ? "Stop highlighting"
                        : "Highlight placeholders"}
                    </button>
                  </div>

                  {previewMode ? (
                    <div
                      data-ocid="step5.body.editor"
                      className="min-h-[200px] sm:min-h-[340px] w-full rounded-xl border border-border bg-card px-4 py-3 text-sm font-mono whitespace-pre-wrap leading-relaxed"
                    >
                      {renderBodyWithHighlights(wizard.body)}
                    </div>
                  ) : (
                    <Textarea
                      data-ocid="step5.body.editor"
                      value={wizard.body}
                      onChange={(e) => set("body", e.target.value)}
                      className="font-mono text-sm leading-relaxed resize-y min-h-[200px] sm:min-h-[340px]"
                    />
                  )}
                </div>

                {/* Action buttons */}
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 pt-1">
                  <Button
                    data-ocid="step5.copy.button"
                    variant="outline"
                    onClick={handleCopy}
                    className="gap-2 rounded-xl active:scale-[0.97] transition-transform"
                  >
                    {copied ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    {copied ? "Copied!" : "Copy"}
                  </Button>
                  <Button
                    data-ocid="step5.save.button"
                    variant="outline"
                    onClick={handleSave}
                    disabled={saveEmail.isPending}
                    className="gap-2 rounded-xl active:scale-[0.97] transition-transform"
                  >
                    {saveEmail.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    Save
                  </Button>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        data-ocid="step5.mail.button"
                        variant="outline"
                        onClick={handleMailto}
                        className="gap-2 rounded-xl active:scale-[0.97] transition-transform"
                      >
                        <Mail className="w-4 h-4" />
                        Open in mail
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      Opens a pre-filled draft in your default email client.
                    </TooltipContent>
                  </Tooltip>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        data-ocid="step5.clear.button"
                        variant="ghost"
                        className="gap-2 text-muted-foreground sm:ml-auto rounded-xl"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Clear
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent data-ocid="compose.clear_confirm.dialog">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Reset composer?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will reset all steps and clear your email. This
                          cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel data-ocid="compose.clear_confirm.cancel_button">
                          Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                          data-ocid="compose.clear_confirm.confirm_button"
                          onClick={handleClear}
                        >
                          Reset
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>

                <div className="flex justify-start pt-1">
                  <Button
                    variant="outline"
                    data-ocid="wizard.back.button"
                    onClick={() => setStep(4)}
                    className="gap-2 rounded-xl"
                  >
                    <ChevronLeft className="w-4 h-4" /> Edit details
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </TooltipProvider>
  );
}

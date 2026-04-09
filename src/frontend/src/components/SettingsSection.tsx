import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { Loader2, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useSaveSettings, useSettings } from "../hooks/useQueries";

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

const PRONOUNS_OPTIONS = ["she/her", "he/him", "they/them", "custom"];

interface Props {
  onDirtyChange?: (dirty: boolean) => void;
}

export default function SettingsSection({ onDirtyChange }: Props) {
  const { data: settings, isLoading } = useSettings();
  const saveSettings = useSaveSettings();

  const [form, setForm] = useState({
    fullName: "",
    jobTitle: "",
    company: "",
    signOff: "Best regards",
    defaultTone: "Professional",
    defaultPronouns: "they/them",
    customPronouns: "",
  });
  const [savedForm, setSavedForm] = useState(form);

  useEffect(() => {
    if (settings) {
      const loaded = {
        fullName: settings.fullName || "",
        jobTitle: settings.jobTitle || "",
        company: settings.company || "",
        signOff: settings.signOff || "Best regards",
        defaultTone: settings.defaultTone || "Professional",
        defaultPronouns: PRONOUNS_OPTIONS.includes(
          settings.defaultPronouns || "",
        )
          ? settings.defaultPronouns || "they/them"
          : "custom",
        customPronouns: PRONOUNS_OPTIONS.includes(
          settings.defaultPronouns || "",
        )
          ? ""
          : settings.defaultPronouns || "",
      };
      setForm(loaded);
      setSavedForm(loaded);
    }
  }, [settings]);

  const isDirty =
    form.fullName !== savedForm.fullName ||
    form.jobTitle !== savedForm.jobTitle ||
    form.company !== savedForm.company ||
    form.signOff !== savedForm.signOff ||
    form.defaultTone !== savedForm.defaultTone ||
    form.defaultPronouns !== savedForm.defaultPronouns ||
    form.customPronouns !== savedForm.customPronouns;

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  const setField = (k: keyof typeof form, v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async () => {
    const pronounsValue =
      form.defaultPronouns === "custom"
        ? form.customPronouns || "they/them"
        : form.defaultPronouns;
    try {
      await saveSettings.mutateAsync({
        fullName: form.fullName,
        jobTitle: form.jobTitle,
        company: form.company,
        signOff: form.signOff,
        defaultTone: form.defaultTone,
        defaultPronouns: pronounsValue,
      });
      setSavedForm(form);
      toast.success("Settings saved");
    } catch {
      toast.error("Failed to save settings");
    }
  };

  if (isLoading) {
    return (
      <div
        className="flex items-center justify-center h-48"
        data-ocid="settings.loading_state"
      >
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto pb-28 sm:pb-8">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Your details are pre-filled into every email you compose.
        </p>
        {isDirty && (
          <p className="text-xs text-warning mt-2 font-medium">
            You have unsaved changes.
          </p>
        )}
      </div>

      {/* ── Desktop: card layout ── */}
      <div className="hidden sm:block bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        {/* Identity */}
        <div className="px-5 py-5">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground mb-4">
            Identity
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="settings-name-d" className="text-sm font-medium">
                Full name
              </Label>
              <Input
                id="settings-name-d"
                data-ocid="settings.name.input"
                value={form.fullName}
                onChange={(e) => setField("fullName", e.target.value)}
                placeholder="e.g. Alex Johnson"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="settings-title-d" className="text-sm font-medium">
                Job title
              </Label>
              <Input
                id="settings-title-d"
                data-ocid="settings.jobtitle.input"
                value={form.jobTitle}
                onChange={(e) => setField("jobTitle", e.target.value)}
                placeholder="e.g. Product Manager"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="settings-company-d"
                className="text-sm font-medium"
              >
                Company / organisation
              </Label>
              <Input
                id="settings-company-d"
                data-ocid="settings.company.input"
                value={form.company}
                onChange={(e) => setField("company", e.target.value)}
                placeholder="e.g. Acme Corp"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="settings-signoff-d"
                className="text-sm font-medium"
              >
                Preferred sign-off
              </Label>
              <Input
                id="settings-signoff-d"
                data-ocid="settings.signoff.input"
                value={form.signOff}
                onChange={(e) => setField("signOff", e.target.value)}
                placeholder="e.g. Best regards"
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Preferences */}
        <div className="px-5 py-5 space-y-5">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Preferences
          </p>

          <div className="space-y-2.5">
            <Label className="text-sm font-medium">Default tone</Label>
            <div className="flex flex-wrap gap-2">
              {TONES.map((t) => (
                <button
                  key={t}
                  type="button"
                  data-ocid="settings.tone.toggle"
                  onClick={() => setField("defaultTone", t)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium border transition-all min-h-[36px]",
                    form.defaultTone === t
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground bg-transparent",
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <Label className="text-sm font-medium">Your pronouns</Label>
            <div className="flex flex-wrap gap-2">
              {PRONOUNS_OPTIONS.map((p) => (
                <button
                  key={p}
                  type="button"
                  data-ocid="settings.pronouns.toggle"
                  onClick={() => setField("defaultPronouns", p)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium border capitalize transition-all min-h-[36px]",
                    form.defaultPronouns === p
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground bg-transparent",
                  )}
                >
                  {p === "custom" ? "Custom" : p}
                </button>
              ))}
            </div>
            {form.defaultPronouns === "custom" && (
              <Input
                data-ocid="settings.custom_pronouns.input"
                value={form.customPronouns}
                onChange={(e) => setField("customPronouns", e.target.value)}
                placeholder="Enter your pronouns"
                className="mt-1 max-w-xs"
              />
            )}
          </div>
        </div>

        <Separator />

        {/* Save action */}
        <div className="px-5 py-4 bg-muted/30 flex items-center justify-between gap-3">
          {isDirty ? (
            <p className="text-xs text-warning font-medium">Unsaved changes</p>
          ) : (
            <p className="text-xs text-muted-foreground">All changes saved.</p>
          )}
          <Button
            onClick={handleSave}
            disabled={saveSettings.isPending || !isDirty}
            data-ocid="settings.save.button"
            className="gap-2 rounded-xl"
          >
            {saveSettings.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saveSettings.isPending ? "Saving…" : "Save settings"}
          </Button>
        </div>
      </div>

      {/* ── Mobile: accordion layout ── */}
      <div className="sm:hidden space-y-2">
        <Accordion
          type="multiple"
          defaultValue={["identity"]}
          className="space-y-2"
        >
          {/* Identity */}
          <AccordionItem
            value="identity"
            className="bg-card border border-border rounded-2xl overflow-hidden px-0"
          >
            <AccordionTrigger className="px-4 py-4 text-sm font-semibold hover:no-underline">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                Identity
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="settings-name-m"
                    className="text-sm font-medium"
                  >
                    Full name
                  </Label>
                  <Input
                    id="settings-name-m"
                    data-ocid="settings.name.input"
                    value={form.fullName}
                    onChange={(e) => setField("fullName", e.target.value)}
                    placeholder="e.g. Alex Johnson"
                    className="min-h-[48px]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="settings-title-m"
                    className="text-sm font-medium"
                  >
                    Job title
                  </Label>
                  <Input
                    id="settings-title-m"
                    value={form.jobTitle}
                    onChange={(e) => setField("jobTitle", e.target.value)}
                    placeholder="e.g. Product Manager"
                    className="min-h-[48px]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="settings-company-m"
                    className="text-sm font-medium"
                  >
                    Company / organisation
                  </Label>
                  <Input
                    id="settings-company-m"
                    value={form.company}
                    onChange={(e) => setField("company", e.target.value)}
                    placeholder="e.g. Acme Corp"
                    className="min-h-[48px]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="settings-signoff-m"
                    className="text-sm font-medium"
                  >
                    Preferred sign-off
                  </Label>
                  <Input
                    id="settings-signoff-m"
                    data-ocid="settings.signoff.input"
                    value={form.signOff}
                    onChange={(e) => setField("signOff", e.target.value)}
                    placeholder="e.g. Best regards"
                    className="min-h-[48px]"
                  />
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Preferences */}
          <AccordionItem
            value="preferences"
            className="bg-card border border-border rounded-2xl overflow-hidden px-0"
          >
            <AccordionTrigger className="px-4 py-4 text-sm font-semibold hover:no-underline">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                Preferences
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <div className="space-y-5">
                <div className="space-y-2.5">
                  <Label className="text-sm font-medium">Default tone</Label>
                  {/* Horizontal scroll on mobile */}
                  <div className="overflow-x-auto scrollbar-hide -mx-4 px-4 pb-1">
                    <div className="flex gap-2 min-w-max">
                      {TONES.map((t) => (
                        <button
                          key={t}
                          type="button"
                          data-ocid="settings.tone.toggle"
                          onClick={() => setField("defaultTone", t)}
                          className={cn(
                            "px-3 py-2 rounded-full text-xs font-medium border transition-all min-h-[40px] whitespace-nowrap",
                            form.defaultTone === t
                              ? "bg-primary text-primary-foreground border-primary shadow-sm"
                              : "border-border text-muted-foreground bg-transparent",
                          )}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <Label className="text-sm font-medium">Your pronouns</Label>
                  <div className="flex flex-wrap gap-2">
                    {PRONOUNS_OPTIONS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        data-ocid="settings.pronouns.toggle"
                        onClick={() => setField("defaultPronouns", p)}
                        className={cn(
                          "px-3 py-2 rounded-full text-xs font-medium border capitalize transition-all min-h-[40px]",
                          form.defaultPronouns === p
                            ? "bg-primary text-primary-foreground border-primary shadow-sm"
                            : "border-border text-muted-foreground bg-transparent",
                        )}
                      >
                        {p === "custom" ? "Custom" : p}
                      </button>
                    ))}
                  </div>
                  {form.defaultPronouns === "custom" && (
                    <Input
                      data-ocid="settings.custom_pronouns.input"
                      value={form.customPronouns}
                      onChange={(e) =>
                        setField("customPronouns", e.target.value)
                      }
                      placeholder="Enter your pronouns"
                      className="mt-1 min-h-[48px]"
                    />
                  )}
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      {/* Floating sticky save bar on mobile - larger and more prominent */}
      {isDirty && (
        <div
          className="sm:hidden fixed bottom-16 left-0 right-0 z-40 px-4 py-3 bg-card/95 backdrop-blur-md border-t border-border shadow-elevated"
          style={{
            paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))",
          }}
        >
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xs text-warning font-semibold flex-1">
              Unsaved changes — tap to save
            </span>
          </div>
          <Button
            onClick={handleSave}
            disabled={saveSettings.isPending}
            data-ocid="settings.save.button"
            className="w-full h-13 text-base font-semibold gap-2 rounded-xl"
            style={{ minHeight: "52px" }}
          >
            {saveSettings.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Save className="w-5 h-5" />
            )}
            {saveSettings.isPending ? "Saving…" : "Save Settings"}
          </Button>
        </div>
      )}

      {/* Desktop inline save */}
      <div className="hidden sm:block mt-4">
        <div className="flex items-center justify-between gap-3 bg-card border border-border rounded-2xl px-5 py-4">
          {isDirty ? (
            <p className="text-xs text-warning font-medium">Unsaved changes</p>
          ) : (
            <p className="text-xs text-muted-foreground">All changes saved.</p>
          )}
          <Button
            onClick={handleSave}
            disabled={saveSettings.isPending || !isDirty}
            data-ocid="settings.save.button"
            className="gap-2 rounded-xl"
          >
            {saveSettings.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saveSettings.isPending ? "Saving…" : "Save settings"}
          </Button>
        </div>
      </div>
    </div>
  );
}

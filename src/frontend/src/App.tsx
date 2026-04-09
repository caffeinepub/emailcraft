import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import {
  History,
  Loader2,
  LogOut,
  Mail,
  Moon,
  PenLine,
  Settings,
  Sun,
  User,
} from "lucide-react";
import type React from "react";
import { useState } from "react";
import ComposeWizard from "./components/ComposeWizard";
import HistorySection from "./components/HistorySection";
import LandingPage from "./components/LandingPage";
import PreviewWizard from "./components/PreviewWizard";
import SettingsSection from "./components/SettingsSection";
import { useTheme } from "./hooks/useTheme";
import type { EmailEntry } from "./types";

type Section = "compose" | "history" | "settings";

const NAV_ITEMS = [
  { key: "compose" as Section, icon: PenLine, label: "Compose" },
  { key: "history" as Section, icon: History, label: "History" },
  { key: "settings" as Section, icon: Settings, label: "Settings" },
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function App() {
  const { login, clear, loginStatus, identity, isInitializing } =
    useInternetIdentity();
  const { toggleTheme, isDark } = useTheme();
  const [section, setSection] = useState<Section>("compose");
  const [loadedEntry, setLoadedEntry] = useState<EmailEntry | null>(null);
  const [settingsDirty, setSettingsDirty] = useState(false);
  const [pendingSection, setPendingSection] = useState<Section | null>(null);

  const handleSectionChange = (next: Section) => {
    if (section === "settings" && settingsDirty && next !== "settings") {
      setPendingSection(next);
    } else {
      setSection(next);
    }
  };

  const isLoggingIn = loginStatus === "logging-in";
  const [previewMode, setPreviewMode] = useState(false);

  const handleLoadEntry = (entry: EmailEntry) => {
    setLoadedEntry(entry);
    setSection("compose");
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!identity && !previewMode) {
    return (
      <LandingPage
        login={login}
        isLoggingIn={isLoggingIn}
        onTryFree={() => setPreviewMode(true)}
      />
    );
  }

  if (!identity && previewMode) {
    return (
      <PreviewWizard onSignUp={login} onBack={() => setPreviewMode(false)} />
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <Toaster />

      {/* ── Desktop sidebar (lg+) ── */}
      <aside
        className="hidden lg:flex flex-col w-60 flex-shrink-0 border-r border-border bg-card fixed top-0 left-0 h-full z-40"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        {/* Logo */}
        <div className="px-5 py-5 border-b border-border flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center flex-shrink-0 shadow-sm">
              <Mail className="w-4 h-4 text-primary-foreground" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-base tracking-tight leading-tight">
                EmailCraft
              </span>
              <span className="text-[10px] text-muted-foreground leading-tight">
                Made by Pratham Sharma
              </span>
            </div>
          </div>
        </div>

        {/* Nav links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              type="button"
              data-ocid={`${key}.link`}
              onClick={() => handleSectionChange(key)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150",
                section === key
                  ? "bg-primary/10 text-primary border-l-[3px] border-primary pl-[calc(0.75rem-3px)]"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted border-l-[3px] border-transparent pl-[calc(0.75rem-3px)]",
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </button>
          ))}
        </nav>

        {/* Theme toggle */}
        <div className="px-3 py-2 border-t border-border flex-shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            data-ocid="theme.toggle"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-150 border-l-[3px] border-transparent pl-[calc(0.75rem-3px)]"
            aria-label="Toggle theme"
          >
            {isDark ? (
              <Sun className="w-4 h-4 flex-shrink-0" />
            ) : (
              <Moon className="w-4 h-4 flex-shrink-0" />
            )}
            {isDark ? "Light mode" : "Dark mode"}
          </button>
        </div>

        {/* Logout at bottom */}
        <div className="px-3 py-4 border-t border-border flex-shrink-0">
          <button
            type="button"
            onClick={clear}
            data-ocid="logout.button"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-150 border-l-[3px] border-transparent pl-[calc(0.75rem-3px)]"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            Log out
          </button>
        </div>
      </aside>

      {/* ── Right side: header (mobile/tablet) + main content ── */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-60">
        {/* Mobile/tablet header (hidden on lg) */}
        <header className="lg:hidden sticky top-0 z-50 bg-card border-b border-border flex-shrink-0">
          <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
                <Mail className="w-4 h-4 text-primary-foreground" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-sm tracking-tight leading-tight">
                  EmailCraft
                </span>
                <span className="text-[9px] text-muted-foreground leading-tight">
                  {getGreeting()} 👋
                </span>
              </div>
            </div>
            {/* Theme toggle for mobile/tablet */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              data-ocid="theme.toggle.mobile"
              className="w-9 h-9 flex items-center justify-center rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-150"
            >
              {isDark ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>
        </header>

        {/* Main content */}
        <main
          className="flex-1 w-full px-4 py-4 sm:py-8 lg:py-10 pb-28 sm:pb-28 lg:pb-10"
          style={{ maxWidth: "100%" }}
        >
          <div className="max-w-5xl mx-auto">
            {section === "compose" && (
              <ComposeWizard
                loadedEntry={loadedEntry}
                onLoadConsumed={() => setLoadedEntry(null)}
              />
            )}
            {section === "history" && (
              <HistorySection onLoad={handleLoadEntry} />
            )}
            {section === "settings" && (
              <SettingsSection onDirtyChange={setSettingsDirty} />
            )}
          </div>

          {/* Settings dirty-state navigation warning */}
          <AlertDialog
            open={!!pendingSection}
            onOpenChange={(open) => {
              if (!open) setPendingSection(null);
            }}
          >
            <AlertDialogContent data-ocid="settings.unsaved_changes.dialog">
              <AlertDialogHeader>
                <AlertDialogTitle>Unsaved changes</AlertDialogTitle>
                <AlertDialogDescription>
                  You have unsaved changes in Settings. Leave without saving?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel
                  data-ocid="settings.unsaved_changes.cancel_button"
                  onClick={() => setPendingSection(null)}
                >
                  Stay
                </AlertDialogCancel>
                <AlertDialogAction
                  data-ocid="settings.unsaved_changes.confirm_button"
                  onClick={() => {
                    if (pendingSection) {
                      setSection(pendingSection);
                      setPendingSection(null);
                      setSettingsDirty(false);
                    }
                  }}
                >
                  Leave without saving
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </main>

        {/* ── FAB for quick compose — mobile only, hidden on compose tab ── */}
        {section !== "compose" && (
          <div className="lg:hidden fixed bottom-20 right-4 z-40">
            <button
              type="button"
              onClick={() => setSection("compose")}
              data-ocid="fab.compose.button"
              className="w-14 h-14 rounded-full bg-primary shadow-lg flex items-center justify-center text-primary-foreground active:scale-90 transition-transform duration-150"
              aria-label="Compose email"
            >
              <PenLine className="w-6 h-6" />
            </button>
          </div>
        )}

        {/* ── Mobile/tablet bottom navigation (hidden on lg) ── */}
        <nav
          className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-t border-border"
          style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
        >
          <div className="flex items-stretch h-16">
            {(
              [
                ...NAV_ITEMS,
                { key: "account" as const, icon: User, label: "Account" },
              ] as {
                key: Section | "account";
                icon: React.ElementType;
                label: string;
              }[]
            ).map(({ key, icon: Icon, label }) => {
              const isActive = key === "account" ? false : section === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() =>
                    key === "account"
                      ? clear()
                      : handleSectionChange(key as Section)
                  }
                  data-ocid={
                    key === "account"
                      ? "logout.button.mobile"
                      : `${key}.link.mobile`
                  }
                  className={cn(
                    "flex-1 flex flex-col items-center justify-center gap-0.5 transition-all duration-200 relative py-2",
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {/* Active indicator bar at top */}
                  <span
                    className={cn(
                      "absolute top-0 left-1/2 -translate-x-1/2 h-[3px] rounded-b-full transition-all duration-200",
                      isActive ? "w-10 bg-primary" : "w-0 bg-transparent",
                    )}
                  />
                  <span
                    className={cn(
                      "flex items-center justify-center w-9 h-7 rounded-xl transition-all duration-150",
                      isActive ? "bg-primary/15 scale-105" : "bg-transparent",
                    )}
                  >
                    <Icon
                      className={cn(
                        "w-4.5 h-4.5 transition-all duration-150",
                        isActive ? "text-primary" : "",
                      )}
                      size={18}
                    />
                  </span>
                  <span
                    className={cn(
                      "text-[10px] font-medium leading-none transition-all duration-200",
                      isActive ? "text-primary" : "",
                    )}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}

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
import { cn } from "@/lib/utils";
import { FolderOpen, Inbox, Loader2, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useClearHistory,
  useDeleteEmail,
  useHistory,
} from "../hooks/useQueries";
import type { EmailEntry } from "../types";

interface Props {
  onLoad: (entry: EmailEntry) => void;
}

function formatDate(nanos: bigint): string {
  const ms = Number(nanos / 1_000_000n);
  return new Date(ms).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function HistorySection({ onLoad }: Props) {
  const { data: history, isLoading } = useHistory();
  const deleteEmail = useDeleteEmail();
  const clearHistory = useClearHistory();
  const [search, setSearch] = useState("");

  const handleDelete = async (id: bigint) => {
    try {
      await deleteEmail.mutateAsync(id);
      toast.success("Email deleted");
    } catch {
      toast.error("Failed to delete email");
    }
  };

  const handleClearAll = async () => {
    try {
      await clearHistory.mutateAsync();
      toast.success("History cleared");
    } catch {
      toast.error("Failed to clear history");
    }
  };

  if (isLoading) {
    return (
      <div
        className="flex items-center justify-center h-48"
        data-ocid="history.loading_state"
      >
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const entries = history || [];

  const filteredEntries = search.trim()
    ? entries.filter(
        (e) =>
          e.subject.toLowerCase().includes(search.toLowerCase()) ||
          e.emailBody.toLowerCase().includes(search.toLowerCase()),
      )
    : entries;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">History</h1>
          <p className="text-muted-foreground mt-0.5 text-sm">
            {entries.length} saved {entries.length === 1 ? "email" : "emails"}
          </p>
        </div>
        {entries.length > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                disabled={clearHistory.isPending}
                data-ocid="history.clear_all.button"
                className="gap-2 text-destructive border-destructive/30 hover:bg-destructive/5 min-h-[40px] rounded-xl"
              >
                {clearHistory.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">Clear all</span>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent data-ocid="history.clear_confirm.dialog">
              <AlertDialogHeader>
                <AlertDialogTitle>Clear all history?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete all your saved emails. This
                  cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel data-ocid="history.clear_confirm.cancel_button">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  data-ocid="history.clear_confirm.confirm_button"
                  onClick={handleClearAll}
                  className="bg-destructive hover:bg-destructive/90"
                >
                  Delete all
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {/* Sticky search bar */}
      {entries.length > 0 && (
        <div className="sticky top-12 lg:top-0 z-20 bg-background/95 backdrop-blur pb-3 -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              data-ocid="history.search.search_input"
              placeholder="Search by subject or content…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 min-h-[44px] rounded-xl"
              autoComplete="off"
              autoCorrect="off"
            />
          </div>
        </div>
      )}

      {entries.length === 0 ? (
        <div
          data-ocid="history.empty_state"
          className="flex flex-col items-center justify-center py-24 text-center"
        >
          <div className="mb-6">
            <div
              className="w-20 h-20 rounded-3xl flex items-center justify-center shadow-elevated"
              style={{ background: "oklch(0.94 0.008 250)" }}
            >
              <Inbox
                className="w-10 h-10"
                style={{ color: "oklch(0.55 0.04 255)" }}
              />
            </div>
          </div>
          <h3 className="text-lg font-bold mb-2">No emails saved yet</h3>
          <p className="text-muted-foreground text-sm max-w-xs leading-relaxed">
            Emails you compose and save will appear here so you can revisit or
            reuse them anytime.
          </p>
        </div>
      ) : filteredEntries.length === 0 ? (
        <div
          data-ocid="history.search.empty_state"
          className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground"
        >
          <Search className="w-8 h-8 mb-3 opacity-30" />
          <p className="text-sm">No emails match &quot;{search}&quot;.</p>
        </div>
      ) : (
        <ul data-ocid="history.list" className="space-y-3">
          {filteredEntries.map((entry, i) => (
            <li
              key={String(entry.id)}
              data-ocid={`history.item.${i + 1}`}
              className={cn(
                "bg-card border border-border rounded-2xl overflow-hidden",
                "transition-all duration-200 hover:border-primary/30 hover:shadow-elevated hover:-translate-y-0.5",
                "active:scale-[0.99]",
              )}
            >
              {/* Tappable main area loads the entry */}
              <button
                type="button"
                className="w-full text-left"
                onClick={() => onLoad(entry)}
                data-ocid={`history.load.button.${i + 1}`}
              >
                {/* Card top: subject + tone badge */}
                <div className="px-4 sm:px-5 pt-4 pb-2 flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2 flex-wrap">
                      <span className="font-semibold text-sm leading-snug">
                        {entry.subject}
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide uppercase bg-primary/10 text-primary shrink-0">
                        {entry.tone}
                      </span>
                    </div>
                    {/* Recipient + date meta row */}
                    <div className="flex items-center gap-2 mt-1.5 text-xs text-muted-foreground">
                      <span>
                        To{" "}
                        <span className="font-medium text-foreground">
                          {entry.recipientName}
                        </span>
                      </span>
                      <span className="w-1 h-1 rounded-full bg-border" />
                      <span>{formatDate(entry.createdAt)}</span>
                    </div>
                  </div>
                  {/* Load icon hint */}
                  <FolderOpen className="w-4 h-4 text-muted-foreground/50 mt-0.5 flex-shrink-0" />
                </div>

                {/* Preview text: 3-4 lines on desktop, 2 on mobile */}
                <p className="px-4 sm:px-5 pb-3 text-sm text-muted-foreground line-clamp-2 sm:line-clamp-4 leading-relaxed text-left">
                  {entry.emailBody.substring(0, 240)}
                  {entry.emailBody.length > 240 ? "…" : ""}
                </p>
              </button>

              {/* Card footer: actions */}
              <div className="px-4 sm:px-5 py-2.5 border-t border-border/60 flex items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">
                  Tap to load
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  data-ocid={`history.delete_button.${i + 1}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(entry.id);
                  }}
                  disabled={deleteEmail.isPending}
                  className="text-muted-foreground hover:text-destructive hover:bg-destructive/5 h-9 w-9 p-0 rounded-xl"
                  aria-label="Delete email"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

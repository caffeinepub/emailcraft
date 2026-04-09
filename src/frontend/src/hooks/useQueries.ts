import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { EmailEntry, EmailSettings } from "../types";
import { useActor } from "./useActor";

// Backend actor interface — methods match the canister's public interface
interface AppActor {
  getSettings(): Promise<EmailSettings | null>;
  saveSettings(settings: EmailSettings): Promise<void>;
  getHistory(): Promise<EmailEntry[]>;
  saveEmail(
    subject: string,
    recipientName: string,
    tone: string,
    emailBody: string,
  ): Promise<EmailEntry>;
  deleteEmail(id: bigint): Promise<void>;
  clearHistory(): Promise<void>;
}

function getActor(actor: unknown): AppActor {
  return actor as AppActor;
}

export function useSettings() {
  const { actor, isFetching } = useActor();
  return useQuery<EmailSettings | null>({
    queryKey: ["settings"],
    queryFn: async () => {
      if (!actor) return null;
      return getActor(actor).getSettings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveSettings() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (settings: EmailSettings) => {
      if (!actor) throw new Error("Not authenticated");
      return getActor(actor).saveSettings(settings);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
    },
  });
}

export function useHistory() {
  const { actor, isFetching } = useActor();
  return useQuery<EmailEntry[]>({
    queryKey: ["history"],
    queryFn: async () => {
      if (!actor) return [];
      return getActor(actor).getHistory();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveEmail() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (args: {
      subject: string;
      recipientName: string;
      tone: string;
      emailBody: string;
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return getActor(actor).saveEmail(
        args.subject,
        args.recipientName,
        args.tone,
        args.emailBody,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["history"] });
    },
  });
}

export function useDeleteEmail() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not authenticated");
      return getActor(actor).deleteEmail(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["history"] });
    },
  });
}

export function useClearHistory() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not authenticated");
      return getActor(actor).clearHistory();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["history"] });
    },
  });
}

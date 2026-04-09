// Local domain types for EmailCraft
// These mirror what the backend stores — kept here since backend.d.ts is auto-generated

export interface EmailEntry {
  id: bigint;
  subject: string;
  recipientName: string;
  tone: string;
  emailBody: string;
  createdAt: bigint;
}

export interface EmailSettings {
  fullName: string;
  jobTitle: string;
  company: string;
  signOff: string;
  defaultTone: string;
  defaultPronouns: string;
}

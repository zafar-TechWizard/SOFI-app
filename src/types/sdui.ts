export interface CallPayload {
  id: string;
  type: 'action_call';
  name: string;
  phoneNumber: string;
}

export interface MessagePayload {
  id: string;
  type: 'action_message';
  name: string;
  phoneNumber: string;
  messageBody: string;
}

export type SDUIPayload = CallPayload | MessagePayload;

// ── SOFi outbox cards (received via Firebase Realtime Database) ────────────

export interface FileCardPayload {
  id: string;
  type: 'file';
  subtype: 'markdown' | 'text' | 'pdf';
  title: string;
  /** Inline content — present for markdown/text cards under 400 KB */
  content?: string;
  /** Firebase Storage public URL — present for PDFs and large files */
  storage_url?: string;
  file_size_bytes?: number;
  large_file?: boolean;
  created_at: number; // Unix ms
  read: boolean;
  dismissed: boolean;
}

// ── Phase 2 card types ────────────────────────────────────────────────────────

export interface ReminderCardPayload {
  id: string;
  type: 'reminder';
  title: string;
  body?: string;
  due_at: number; // Unix ms timestamp for the deadline
  created_at: number;
  read: boolean;
  dismissed: boolean;
}

export interface ActionConfirmPayload {
  id: string;
  type: 'action';
  subtype: 'confirm';
  title: string;
  question: string;
  card_id: string; // used to write response to /sofi/responses/{card_id}
  created_at: number;
  read: boolean;
  dismissed: boolean;
}

export interface ActionChoosePayload {
  id: string;
  type: 'action';
  subtype: 'choose';
  title: string;
  question?: string;
  options: string[]; // up to 4
  card_id: string;
  created_at: number;
  read: boolean;
  dismissed: boolean;
}

export interface AlertPayload {
  id: string;
  type: 'alert';
  severity: 'urgent' | 'warning' | 'info';
  title: string;
  body?: string;
  created_at: number;
  read: boolean;
  dismissed: boolean;
}

export interface ReferencePayload {
  id: string;
  type: 'reference';
  title: string;
  url: string;
  description?: string;
  domain?: string;
  created_at: number;
  read: boolean;
  dismissed: boolean;
}

export interface StatusPayload {
  id: string;
  type: 'status';
  title: string;
  result: 'success' | 'failed' | 'partial';
  summary: string;
  card_id?: string; // if set, full output can be fetched from Firebase
  created_at: number;
  read: boolean;
  dismissed: boolean;
}

export type OutboxCard =
  | FileCardPayload
  | ReminderCardPayload
  | ActionConfirmPayload
  | ActionChoosePayload
  | AlertPayload
  | ReferencePayload
  | StatusPayload;

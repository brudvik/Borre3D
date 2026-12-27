/** @file The shapes the API sends and receives. */

/** What was sent in. */
export type Kind = 'information' | 'correction' | 'picture' | 'memory';

/** How far the administrator has come with a contribution. */
export type Status = 'new' | 'reviewing' | 'used' | 'declined';

/** The next step of first-run setup. */
export interface SetupStatus {
  /** The step, or null when setup is done. */
  step: 'database' | 'passkey' | null;
  /** True when this browser must give the code from the server. */
  codeRequired: boolean;
  /** Where the code is on the server. */
  codeFile: string | null;
}

/** The MySQL details from setup. */
export interface DatabaseDetails {
  code: string;
  host: string;
  port: number;
  database: string;
  userName: string;
  password: string;
  /** An account that may create the database. It is used once and never stored. */
  adminUserName: string | null;
  adminPassword: string | null;
}

/** One line in the inbox. */
export interface ContributionLine {
  id: string;
  kind: Kind;
  status: Status;
  houseId: string | null;
  place: string | null;
  excerpt: string;
  name: string | null;
  sentAtUtc: string;
  fileCount: number;
}

/** A page of the inbox. */
export interface ContributionPage {
  items: ContributionLine[];
  total: number;
  /** Number of contributions with each status; a status nobody has is missing. */
  counts: Partial<Record<Status, number>>;
}

/** A file that was sent in. */
export interface FileView {
  id: string;
  fileName: string;
  contentType: string;
  size: number;
  /** True for pictures the browser can show. */
  canShow: boolean;
  /** True when exactly the same file also came with another contribution. */
  sentBefore: boolean;
}

/** A whole contribution. */
export interface Contribution {
  id: string;
  kind: Kind;
  status: Status;
  houseId: string | null;
  place: string | null;
  message: string;
  name: string | null;
  contact: string | null;
  credit: string | null;
  note: string | null;
  sentAtUtc: string;
  changedAtUtc: string | null;
  files: FileView[];
}

/** The limits for files. */
export interface UploadLimits {
  maxFiles: number;
  maxFileBytes: number;
  maxTotalBytes: number;
  extensions: string[];
}

/** One of the administrator's passkeys. */
export interface Passkey {
  id: string;
  name: string;
  /** The address it works on. */
  host: string;
  createdAtUtc: string;
  lastUsedAtUtc: string | null;
}

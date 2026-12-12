export type Category =
  | 'phone'
  | 'idcard'
  | 'bankcard'
  | 'crypto'
  | 'dictionary'
  | 'email'
  | 'network'
  | 'identity'
  | 'apikey'
  | 'secret'
  | 'pem'
  | 'dsn'
  | 'suspicious'

export type Confidence = 'high' | 'medium' | 'low'

/**
 * Why a rule fired, in the terms a user can check. Each reason is a fact the
 * detector already used to decide — the checksum it ran, the label it matched,
 * the entropy it measured — so the tooltip explains the decision instead of
 * restating the pattern.
 */
export type HitReason =
  /** A checksum or structural validation passed (Luhn, MOD 11-2, mod-97…). */
  | 'checksum'
  /** The value sat behind an explicit label (`密码：`, `姓名：`). */
  | 'label'
  /** The value matched a vendor prefix (`sk-`, `ghp_`, `LTAI`…). */
  | 'prefix'
  /** The value was inside a recognised context (`password =`, `Bearer`). */
  | 'context'
  /** The value's entropy and character mix crossed the threshold. */
  | 'entropy'
  /** The value matched a fixed shape (email, IP, MAC, PEM block). */
  | 'shape'
  /** The value came from the user's own dictionary. */
  | 'dictionary'

export interface Hit {
  category: Category
  ruleId: string
  start: number
  end: number
  value: string
  confidence: Confidence
  defaultChecked: boolean
  /** Set when the rule matched on an explicit label; wins shape-only overlaps. */
  anchored?: boolean
  /** Human-readable rule name, when the rule has one. */
  label?: string
  /** Why the rule fired; drives the explanation tooltip. */
  reason?: HitReason
  /** For dictionary hits: the entry's note, used in the placeholder. */
  dictionaryNote?: string
  /** Set on hits produced by the user's dictionary rules. */
  fromDictionary?: boolean
}

export interface DetectOptions {
  categories: Record<Category, boolean>
  highEntropy: 'off' | 'hint' | 'check'
  /** User-declared terms, compiled into rules for this scan. */
  dictionary?: readonly import('../store/dictionary.ts').DictionaryEntry[]
}

export interface Rule {
  id: string
  /** Human-readable name shown in the item row; falls back to the id. */
  label?: string
  category: Category
  confidence: Confidence
  defaultChecked: boolean
  pattern: RegExp
  /** Capture group index to use as the hit value instead of the whole match. */
  group?: number
  /**
   * Case-insensitive substrings, any of which must appear in the draft before
   * the pattern is worth running. Pure speed gate (a vendor word that the
   * pattern itself already requires); it can never change which hits a rule
   * would produce.
   */
  keywords?: readonly string[]
  /**
   * Shrink the hit to the match's non-whitespace core. gitleaks patterns end
   * with a separator alternative (`[\x60'"\s;]|$`) that can capture the
   * trailing newline; redacting that would join two draft lines.
   */
  trim?: boolean
  /**
   * Lower wins an overlap against a rule that is not anchored this way.
   * A labelled rule (`证券账户：A123456789`) knows its context; an unlabelled
   * pattern (`台湾身份证 A123456789`) only knows the shape, so the labelled
   * one must win even when both cover the same span.
   */
  anchored?: boolean
  /**
   * Why this rule fires, for the explanation tooltip. Most rules are one of
   * these by construction; a rule that validates sets `checksum`, a labelled
   * rule sets `label`, and so on.
   */
  reason?: HitReason
  /** For dictionary rules: the entry's note, carried onto the hit. */
  dictionaryNote?: string
  /** Set on rules built from the user's dictionary. */
  fromDictionary?: boolean
  validate?: (value: string) => boolean
  exclude?: (value: string) => boolean
  confidenceFor?: (value: string) => Confidence
}

export interface HitGroup {
  category: Category
  ruleId: string
  value: string
  preview: string
  count: number
  hits: Hit[]
  confidence: Confidence
  defaultChecked: boolean
  /** Human-readable rule name, when the rule has one. */
  label?: string
  /** Why the rule fired; drives the explanation tooltip. */
  reason?: HitReason
  /** For dictionary hits: the entry's note, used in the placeholder. */
  dictionaryNote?: string
}

/** Display order used by the settings page and the record breakdown. */
export const CATEGORY_ORDER: readonly Category[] = [
  'phone',
  'idcard',
  'bankcard',
  'crypto',
  'dictionary',
  'email',
  'network',
  'identity',
  'apikey',
  'secret',
  'pem',
  'dsn',
  'suspicious',
]

export type Category =
  | 'phone'
  | 'idcard'
  | 'bankcard'
  | 'apikey'
  | 'secret'
  | 'pem'
  | 'dsn'
  | 'suspicious'

export type Confidence = 'high' | 'medium' | 'low'

export interface Hit {
  category: Category
  ruleId: string
  start: number
  end: number
  value: string
  confidence: Confidence
  defaultChecked: boolean
}

export interface DetectOptions {
  categories: Record<Category, boolean>
  highEntropy: 'off' | 'hint' | 'check'
}

export interface Rule {
  id: string
  category: Category
  confidence: Confidence
  defaultChecked: boolean
  pattern: RegExp
  /** Capture group index to use as the hit value instead of the whole match. */
  group?: number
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
}

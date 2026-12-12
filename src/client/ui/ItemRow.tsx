import type { HitGroup, HitReason } from '../detector/types.ts'
import type { Translator } from '../kit.ts'

/** One detected group inside the expanded RedactBar list. */
export interface ItemRowProps {
  readonly group: HitGroup
  readonly t: Translator
  /** Initial checkbox state: the group's `defaultChecked` from the detector. */
  readonly defaultChecked: boolean
  /** Notified on toggle; the selection lives in RedactBar's local state. */
  readonly onToggle?: (checked: boolean) => void
  /** Hide this group for the rest of the session (a false positive). */
  readonly onIgnore?: () => void
}

/** Locale key for each reason, so the tooltip is translated. */
const REASON_KEY: Record<HitReason, string> = {
  checksum: 'reason.checksum',
  label: 'reason.label',
  prefix: 'reason.prefix',
  context: 'reason.context',
  entropy: 'reason.entropy',
  shape: 'reason.shape',
  dictionary: 'reason.dictionary',
}

/**
 * One row per hit group: checkbox, category, masked preview, and a rule name
 * whose tooltip explains *why* the rule fired — the checksum it verified, the
 * label it matched, the prefix it recognised. Only `group.preview` is ever
 * rendered; the raw hit value stays out of the DOM.
 */
export function ItemRow({ group, t, defaultChecked, onToggle, onIgnore }: ItemRowProps): JSX.Element {
  const label = `${t(`category.${group.category}`)} ${group.preview}`
  const ruleName = group.label ?? group.ruleId
  const reason = group.reason === undefined ? undefined : t(REASON_KEY[group.reason])
  const tooltip = reason === undefined ? group.ruleId : `${group.ruleId} · ${reason}`
  return (
    <div className="dshgb-item">
      <label className="dshgb-item-main">
        <input
          type="checkbox"
          defaultChecked={defaultChecked}
          aria-label={label}
          onChange={(event) => onToggle?.(event.target.checked)}
        />
        <span className="dshgb-item-cat">{t(`category.${group.category}`)}</span>
        <span className="dshgb-item-value">{group.preview}</span>
        <span className="dshgb-item-rule" title={tooltip}>
          {ruleName}
        </span>
      </label>
      {onIgnore !== undefined && (
        <button
          type="button"
          className="dshgb-item-ignore"
          title={t('dock.ignoreItemHint')}
          aria-label={`${t('dock.ignoreItem')} ${label}`}
          onClick={onIgnore}
        >
          {t('dock.ignoreItem')}
        </button>
      )}
    </div>
  )
}

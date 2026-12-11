import type { HitGroup } from '../detector/types.ts'
import type { Translator } from '../kit.ts'

/** One detected group inside the expanded RedactBar list. */
export interface ItemRowProps {
  readonly group: HitGroup
  readonly t: Translator
  /** Initial checkbox state: the group's `defaultChecked` from the detector. */
  readonly defaultChecked: boolean
  /** Notified on toggle; the selection lives in RedactBar's local state. */
  readonly onToggle?: (checked: boolean) => void
}

/**
 * One row per hit group: checkbox + category label + masked preview + rule id.
 * Only `group.preview` is ever rendered — the raw hit value stays out of the DOM.
 */
export function ItemRow({ group, t, defaultChecked, onToggle }: ItemRowProps): JSX.Element {
  const label = `${t(`category.${group.category}`)} ${group.preview}`
  return (
    <label className="dshgb-item">
      <input
        type="checkbox"
        defaultChecked={defaultChecked}
        aria-label={label}
        onChange={(event) => onToggle?.(event.target.checked)}
      />
      <span className="dshgb-item-cat">{t(`category.${group.category}`)}</span>
      <span className="dshgb-item-value">{group.preview}</span>
      <span className="dshgb-item-rule" title={group.ruleId}>
        {group.label ?? group.ruleId}
      </span>
    </label>
  )
}

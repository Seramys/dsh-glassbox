import type { Receipt } from '../store/receipts.ts'
import type { Translator } from '../kit.ts'

/** Props for the floating receipt card. */
export interface ReceiptCardProps {
  readonly receipts: readonly Receipt[]
  readonly t: Translator
  readonly onClose: () => void
}

/**
 * The floating card behind "已脱敏 n 项 · 查看": one table per receipt, each
 * row `masked → placeholder`. Every value on the card is masked or a
 * placeholder — the raw value never reaches this surface (it left the draft
 * the moment the replacement happened).
 */
export function ReceiptCard({ receipts, t, onClose }: ReceiptCardProps): JSX.Element {
  return (
    <div className="dshgb-receipt" role="dialog" aria-label={t('receipt.title')}>
      <div className="dshgb-receipt-head">
        <span className="dshgb-receipt-title">{t('receipt.title')}</span>
        <button type="button" className="dshgb-btn" onClick={onClose} aria-label={t('dock.collapse')}>
          {t('dock.collapse')}
        </button>
      </div>
      <p className="dshgb-receipt-note">{t('receipt.note')}</p>
      {receipts.length === 0 && <p className="dshgb-receipt-empty">{t('receipt.empty')}</p>}
      {receipts.map((receipt) => (
        <div key={receipt.id} className="dshgb-receipt-entry">
          <div className="dshgb-receipt-time">
            {new Date(receipt.at).toLocaleTimeString()}
          </div>
          <table className="dshgb-receipt-table">
            <tbody>
              {receipt.items.map((item, index) => (
                <tr key={index}>
                  <td className="dshgb-receipt-masked">{item.masked}</td>
                  <td className="dshgb-receipt-arrow" aria-hidden="true">
                    →
                  </td>
                  <td className="dshgb-receipt-placeholder">{item.placeholder}</td>
                  <td className="dshgb-receipt-cat">{t(`category.${item.category}`)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  )
}

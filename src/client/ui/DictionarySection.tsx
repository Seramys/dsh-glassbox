import { useEffect, useState } from 'react'
import type { Category } from '../detector/types.ts'
import type { Translator } from '../kit.ts'
import { DICTIONARY_MAX, type DictionaryEntry, type DictionaryStore } from '../store/dictionary.ts'

/** Categories a dictionary entry can report as. */
const ENTRY_CATEGORIES: readonly (Category | 'dictionary')[] = [
  'dictionary',
  'identity',
  'secret',
  'apikey',
  'dsn',
]

/** Props for the dictionary manager inside the settings section. */
export interface DictionarySectionProps {
  readonly t: Translator
  readonly store: DictionaryStore
}

/**
 * The custom dictionary manager: a list of terms with add / remove, plus
 * JSON import and export. Import replaces the whole dictionary (with a
 * confirmation) because a merge of two term lists is hard to undo.
 */
export function DictionarySection({ t, store }: DictionarySectionProps): JSX.Element {
  const [entries, setEntries] = useState<readonly DictionaryEntry[]>(() => store.get())
  const [value, setValue] = useState('')
  const [category, setCategory] = useState<Category | 'dictionary'>('dictionary')
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => store.subscribe((list) => setEntries(list)), [store])

  const add = (): void => {
    const ok = store.add({ value: value.trim(), category, ...(note !== '' ? { note } : {}) })
    if (!ok) {
      setError(t('dictionary.error'))
      return
    }
    setValue('')
    setNote('')
    setError(null)
  }

  const importFile = async (file: File): Promise<void> => {
    try {
      const parsed: unknown = JSON.parse(await file.text())
      const count = store.import(parsed)
      setError(count === 0 ? t('dictionary.error') : null)
    } catch {
      setError(t('dictionary.error'))
    }
  }

  return (
    <fieldset className="dshgb-dictionary">
      <legend>{t('dictionary.legend')}</legend>

      {entries.length > 0 && (
        <ul className="dshgb-dictionary-list">
          {entries.map((entry) => (
            <li key={entry.value}>
              <span className="dshgb-dictionary-value">{entry.value}</span>
              <span className="dshgb-dictionary-cat">{t(`category.${entry.category}`)}</span>
              {entry.note !== undefined && (
                <span className="dshgb-dictionary-note">{entry.note}</span>
              )}
              <button
                type="button"
                className="dshgb-dictionary-remove"
                aria-label={`${t('dictionary.remove')} ${entry.value}`}
                onClick={() => store.remove(entry.value)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      {entries.length === 0 && <p className="dshgb-dictionary-empty">{t('dictionary.empty')}</p>}

      <div className="dshgb-dictionary-add">
        <input
          type="text"
          className="dshgb-dictionary-input"
          aria-label={t('dictionary.valueLabel')}
          placeholder={t('dictionary.valuePlaceholder')}
          value={value}
          maxLength={200}
          onChange={(event) => setValue(event.target.value)}
        />
        <select
          className="dshgb-dictionary-cat-select"
          aria-label={t('dictionary.categoryLabel')}
          value={category}
          onChange={(event) => setCategory(event.target.value as Category | 'dictionary')}
        >
          {ENTRY_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {t(`category.${cat}`)}
            </option>
          ))}
        </select>
        <input
          type="text"
          className="dshgb-dictionary-note"
          aria-label={t('dictionary.noteLabel')}
          placeholder={t('dictionary.notePlaceholder')}
          value={note}
          maxLength={40}
          onChange={(event) => setNote(event.target.value)}
        />
        <button
          type="button"
          className="dshgb-settings-btn"
          disabled={value.trim() === ''}
          onClick={add}
        >
          {t('dictionary.add')}
        </button>
      </div>
      {error !== null && (
        <p className="dshgb-dictionary-error" role="alert">
          {error}
        </p>
      )}

      <div className="dshgb-dictionary-io">
        <button
          type="button"
          className="dshgb-settings-btn"
          onClick={() => {
            const blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.download = 'dsh-glassbox-dictionary.json'
            link.click()
            URL.revokeObjectURL(url)
          }}
        >
          {t('dictionary.export')}
        </button>
        <button
          type="button"
          className="dshgb-settings-btn"
          onClick={() => {
            const input = document.createElement('input')
            input.type = 'file'
            input.accept = 'application/json'
            input.onchange = () => {
              const file = input.files?.[0]
              if (file !== undefined) void importFile(file)
            }
            input.click()
          }}
        >
          {t('dictionary.import')}
        </button>
        <button
          type="button"
          className="dshgb-settings-btn"
          onClick={() => store.clear()}
          disabled={entries.length === 0}
        >
          {t('dictionary.clear')}
        </button>
        <span className="dshgb-dictionary-count">
          {entries.length}/{DICTIONARY_MAX}
        </span>
      </div>
    </fieldset>
  )
}

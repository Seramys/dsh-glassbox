import { useEffect, useState } from 'react'
import type { Category } from '../detector/types.ts'
import type { Translator } from '../kit.ts'
import { DICTIONARY_MAX, type DictionaryEntry, type DictionaryStore } from '../store/dictionary.ts'
import { Select } from './Select.tsx'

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
    <div className="dshgb-dictionary">
      <div className="dshgb-dict-head">
        <span className="dshgb-dict-count">
          <span className="dshgb-dict-count-num">{entries.length}</span>
          <span className="dshgb-dict-count-max">/ {DICTIONARY_MAX}</span>
        </span>
        <span className="dshgb-dict-count-label">{t('dictionary.countLabel')}</span>
      </div>

      {entries.length === 0
        ? (
            <div className="dshgb-dict-empty">
              <span className="dshgb-dict-empty-mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 5.5h10.5A2 2 0 0 1 17.5 7.5v11H6.5A1.5 1.5 0 0 1 5 17Z" />
                  <path d="M5 17a1.5 1.5 0 0 1 1.5-1.5h11M8.5 9h5.5" />
                </svg>
              </span>
              <span>{t('dictionary.empty')}</span>
            </div>
          )
        : (
            <ul className="dshgb-dictionary-list">
              {entries.map((entry) => (
                <li key={entry.value} className="dshgb-dict-row">
                  <span className="dshgb-dictionary-value">{entry.value}</span>
                  <span className="dshgb-dict-badge">{t(`category.${entry.category}`)}</span>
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

      <div className="dshgb-dictionary-add">
        <input
          type="text"
          className="dshgb-dictionary-input"
          aria-label={t('dictionary.valueLabel')}
          placeholder={t('dictionary.valuePlaceholder')}
          value={value}
          maxLength={200}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && value.trim() !== '') add()
          }}
        />
        <Select
          label={t('dictionary.categoryLabel')}
          preferAbove
          value={category}
          options={ENTRY_CATEGORIES.map((cat) => ({ value: cat, label: t(`category.${cat}`) }))}
          onChange={(next) => setCategory(next)}
        />
        <input
          type="text"
          className="dshgb-dictionary-note dshgb-dictionary-note-input"
          aria-label={t('dictionary.noteLabel')}
          placeholder={t('dictionary.notePlaceholder')}
          value={note}
          maxLength={40}
          onChange={(event) => setNote(event.target.value)}
        />
        <button
          type="button"
          className="dshgb-settings-btn dshgb-dict-addbtn"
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
          className="dshgb-settings-btn dshgb-dict-clearbtn"
          onClick={() => store.clear()}
          disabled={entries.length === 0}
        >
          {t('dictionary.clear')}
        </button>
      </div>
    </div>
  )
}

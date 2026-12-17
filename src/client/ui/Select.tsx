/**
 * A dropdown that can actually be styled.
 *
 * A native `<select>`'s popup is drawn by the browser/OS: its border, hover
 * highlight and item padding ignore every CSS rule (that blue row is the
 * platform's own). This component draws the list itself so it matches the card
 * language, while keeping the ARIA listbox pattern and full keyboard support:
 * Enter/Space opens, arrows move, Home/End jump, Escape closes, and a click
 * outside closes without selecting.
 *
 * ## Why the list lives in a portal
 *
 * Cards clip their own content (`overflow: hidden`, for the hover sheen), so a
 * list rendered inside the card would be cut off at the card's edge. It is
 * mounted on `document.body` and positioned from the trigger's rect instead,
 * and follows the trigger on scroll and resize.
 *
 * ## Why focus does not scroll
 *
 * `element.focus()` scrolls the focused node into view by default, which made
 * the whole page jump every time a dropdown opened. Every focus call here
 * passes `preventScroll`.
 */
import { useCallback, useEffect, useLayoutEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export interface SelectOption<T extends string> {
  readonly value: T
  readonly label: string
}

export interface SelectProps<T extends string> {
  /** Accessible name for the trigger and the list. */
  readonly label: string
  readonly value: T
  readonly options: ReadonlyArray<SelectOption<T>>
  onChange(value: T): void
  readonly className?: string | undefined
  /**
   * Open upward whenever there is room, regardless of how much sits below.
   * A select at the foot of a small card uses this so the list stays over the
   * card instead of hanging underneath it.
   */
  readonly preferAbove?: boolean | undefined
}

interface Placement {
  readonly top: number
  readonly left: number
  readonly width: number
  /** True when the list opens upward because there is no room below. */
  readonly above: boolean
}

export function Select<T extends string>({ label, value, options, onChange, className, preferAbove = false }: SelectProps<T>): JSX.Element {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(() => Math.max(0, options.findIndex((option) => option.value === value)))
  const [placement, setPlacement] = useState<Placement>({ top: 0, left: 0, width: 0, above: false })
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const listId = useId()

  const current = options.find((option) => option.value === value) ?? options[0]

  const place = useCallback(() => {
    const node = trigger.current
    if (node === null) return
    const rect = node.getBoundingClientRect()
    const roomBelow = window.innerHeight - rect.bottom
    const above = preferAbove ? rect.top > 180 : roomBelow < 240 && rect.top > roomBelow
    setPlacement({
      top: above ? rect.top - 5 : rect.bottom + 5,
      left: rect.left,
      width: rect.width,
      above,
    })
  }, [preferAbove])

  useLayoutEffect(() => {
    if (!open) return
    place()
    // The list is fixed to the viewport, so it has to follow the trigger when
    // anything scrolls (including the page's own body).
    const onScroll = (): void => { place() }
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onScroll)
    }
  }, [open, place])

  // Move focus into the list so the arrow keys work, without scrolling.
  useEffect(() => {
    if (open) list.current?.focus({ preventScroll: true })
  }, [open])

  // Close on an outside click or on Escape, whichever comes first.
  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent): void => {
      const target = event.target as Node
      if (root.current?.contains(target) === true) return
      if (list.current?.contains(target) === true) return
      setOpen(false)
    }
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        setOpen(false)
        trigger.current?.focus({ preventScroll: true })
      }
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const openList = (): void => {
    setActive(Math.max(0, options.findIndex((option) => option.value === value)))
    setOpen(true)
  }

  const choose = (index: number): void => {
    const option = options[index]
    if (option === undefined) return
    onChange(option.value)
    setOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }

  const onTriggerKey = (event: React.KeyboardEvent<HTMLButtonElement>): void => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openList()
    }
  }

  const onListKey = (event: React.KeyboardEvent<HTMLDivElement>): void => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((index) => Math.min(options.length - 1, index + 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((index) => Math.max(0, index - 1))
    } else if (event.key === 'Home') {
      event.preventDefault()
      setActive(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      setActive(options.length - 1)
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      choose(active)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setOpen(false)
      trigger.current?.focus({ preventScroll: true })
    } else if (event.key === 'Tab') {
      setOpen(false)
    }
  }

  return (
    <div className={`dshgb-select${className === undefined ? '' : ` ${className}`}`} ref={root}>
      <button
        type="button"
        ref={trigger}
        className="dshgb-select-trigger"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => { if (open) setOpen(false); else openList() }}
        onKeyDown={onTriggerKey}
      >
        <span className="dshgb-select-value">{current?.label ?? ''}</span>
        <svg className="dshgb-select-chevron" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
          <path d="m4 6.5 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && createPortal(
        <div
          /* The list is portalled to <body>, outside the page's `.dshgb-scope`
             element, so it has to carry that class itself — otherwise every
             `--dshgb-*` token is undefined here, which paints the panel
             transparent and drops the hover background. */
          className="dshgb-scope dshgb-select-list"
          role="listbox"
          id={listId}
          aria-label={label}
          tabIndex={-1}
          ref={list}
          style={{
            top: placement.above ? undefined : placement.top,
            bottom: placement.above ? window.innerHeight - placement.top : undefined,
            left: placement.left,
            width: Math.max(placement.width, 150),
          }}
          onKeyDown={onListKey}
        >
          {options.map((option, index) => (
            <div
              key={option.value}
              role="option"
              aria-selected={option.value === value}
              className="dshgb-select-option"
              data-active={index === active ? 'true' : undefined}
              data-selected={option.value === value ? 'true' : undefined}
              onPointerEnter={() => { setActive(index) }}
              onClick={() => { choose(index) }}
            >
              <span>{option.label}</span>
              {option.value === value && (
                <svg className="dshgb-select-tick" viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
                  <path d="M2 6.2 4.8 9 10 3.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
          ))}
        </div>,
        document.body,
      )}
    </div>
  )
}

'use client'

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'

export const DROPDOWN_TRIGGER =
  'flex items-center gap-1.5 border border-rule px-2 py-1 text-[0.65rem] uppercase tracking-[0.14em] text-muted transition-colors hover:border-ink hover:text-ink aria-expanded:border-ink aria-expanded:bg-ink aria-expanded:text-paper'

export const DROPDOWN_MENU =
  'dropdown-menu absolute right-0 top-full z-20 mt-2 min-w-36 border border-rule bg-paper p-1.5'

export const DROPDOWN_ITEM =
  'dropdown-item flex w-full items-center gap-2 px-2 py-1.5 text-left text-xs transition-colors hover:bg-ink/5 aria-checked:bg-ink/5'

export type DropdownOption<T extends string = string> = {
  value: T
  label: string
  icon?: ReactNode
}

type DropdownProps<T extends string> = {
  ariaLabel: string
  menuClassName?: string
  onChange: (value: T) => void
  options: ReadonlyArray<DropdownOption<T>>
  trigger: ReactNode | ((open: boolean) => ReactNode)
  triggerClassName?: string
  value: T
}

export function Dropdown<T extends string>({
  ariaLabel,
  menuClassName,
  onChange,
  options,
  trigger,
  triggerClassName,
  value,
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLUListElement>(null)
  const triggerId = useId()
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    const menu = menuRef.current
    const current =
      menu?.querySelector<HTMLElement>('[aria-checked="true"]') ??
      menu?.querySelector<HTMLElement>('[role="menuitemradio"]')
    current?.focus()

    function onMouseDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', onMouseDown)
    return () => document.removeEventListener('mousedown', onMouseDown)
  }, [open])

  function menuItems() {
    return [
      ...(menuRef.current?.querySelectorAll<HTMLElement>(
        '[role="menuitemradio"]',
      ) ?? []),
    ]
  }

  function moveFocus(offset: 1 | -1) {
    const items = menuItems()
    if (items.length === 0) return
    const index = items.indexOf(document.activeElement as HTMLElement)
    const next =
      index === -1 ? 0 : (index + offset + items.length) % items.length
    items[next]?.focus()
  }

  function choose(next: T) {
    onChange(next)
    setOpen(false)
    triggerRef.current?.focus()
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      setOpen(false)
      triggerRef.current?.focus()
      return
    }

    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        setOpen(true)
      }
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      moveFocus(1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      moveFocus(-1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      menuItems()[0]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      const items = menuItems()
      items[items.length - 1]?.focus()
    }
  }

  return (
    <div
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(false)
        }
      }}
      onKeyDown={onKeyDown}
      ref={containerRef}
    >
      <button
        aria-controls={open ? menuId : undefined}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={ariaLabel}
        className={`${DROPDOWN_TRIGGER}${triggerClassName ? ` ${triggerClassName}` : ''}`}
        id={triggerId}
        onClick={() => setOpen((current) => !current)}
        ref={triggerRef}
        type="button"
      >
        {typeof trigger === 'function' ? trigger(open) : trigger}
      </button>

      {open ? (
        <ul
          aria-labelledby={triggerId}
          className={`${DROPDOWN_MENU}${menuClassName ? ` ${menuClassName}` : ''}`}
          id={menuId}
          ref={menuRef}
          role="menu"
        >
          {options.map((option, index) => (
            <li key={option.value} role="none">
              <button
                aria-checked={value === option.value}
                className={DROPDOWN_ITEM}
                onClick={() => choose(option.value)}
                role="menuitemradio"
                style={{ animationDelay: `${index * 18}ms` }}
                tabIndex={-1}
                type="button"
              >
                {option.icon}
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

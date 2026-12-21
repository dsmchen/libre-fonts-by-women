'use client'

import { useId, useState } from 'react'

const DEFAULT_SAMPLE = 'The quick brown fox jumps over the lazy dog'

export function FontSpecimen({ family }: { family?: string }) {
  const [text, setText] = useState(DEFAULT_SAMPLE)
  const inputId = useId()

  return (
    <div>
      <p
        className="page-enter page-enter-late min-h-[1.2em] wrap-break-word text-[clamp(1.75rem,4.5vw,3.5rem)] leading-[1.1]"
        style={family ? { fontFamily: `'${family}'` } : undefined}
      >
        {text.trim() ? text : '\u00a0'}
      </p>

      <div className="mt-6">
        <label
          className="text-[0.65rem] uppercase tracking-[0.14em] text-muted"
          htmlFor={inputId}
        >
          Edit sample
        </label>
        <div className="mt-2 flex items-center gap-3 border border-rule bg-paper px-3 py-2 transition-colors focus-within:border-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
          <svg
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0 text-muted"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            viewBox="0 0 24 24"
          >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
          <input
            className="min-w-0 flex-1 bg-transparent text-base placeholder:text-muted focus:outline-none"
            id={inputId}
            onChange={(event) => setText(event.target.value)}
            placeholder="Type to preview…"
            type="text"
            value={text}
          />
          <button
            className="shrink-0 border border-rule px-2 py-1 text-[0.6rem] uppercase tracking-[0.14em] text-muted transition-colors hover:border-ink hover:text-ink"
            onClick={() => setText(DEFAULT_SAMPLE)}
            type="button"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  )
}
